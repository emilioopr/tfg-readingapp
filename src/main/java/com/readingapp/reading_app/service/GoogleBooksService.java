package com.readingapp.reading_app.service;

import com.readingapp.reading_app.dto.EdicionDTO;
import com.readingapp.reading_app.dto.LibroDTO;
import com.readingapp.reading_app.model.Autor;
import com.readingapp.reading_app.model.Edicion;
import com.readingapp.reading_app.model.Libro;
import com.readingapp.reading_app.model.Usuario;
import com.readingapp.reading_app.model.enums.Categoria;
import com.readingapp.reading_app.repository.AutorRepository;
import com.readingapp.reading_app.repository.EdicionRepository;
import com.readingapp.reading_app.repository.LibroRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.time.Year;
import org.springframework.web.util.HtmlUtils;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
public class GoogleBooksService {

    private final RestTemplate restTemplate;
    private final AutorRepository autorRepository;
    private final LibroRepository libroRepository;
    private final OpenLibraryService openLibraryService;
    private final NotificacionService notificacionService;
    private final EdicionRepository edicionRepository;
    private final TransactionTemplate transaccion;

    @Value("${google.books.api.key}")
    private String apiKey;

    private static final Duration DURACION_CACHE = Duration.ofHours(6);
    private static final int MAX_ENTRADAS_CACHE = 1000;
    public static final int AGOTADA = -1;
    private record EntradaCache(List<Map<String, Object>> items, Instant caduca) {}
    private final Map<String, EntradaCache> cacheBusquedas = new ConcurrentHashMap<>();

    private static final String GOOGLE_BOOKS_URL =
            "https://www.googleapis.com/books/v1/volumes?q={query}&startIndex={startIndex}&maxResults={maxResults}&langRestrict={lang}&key={key}";
    private static final String GOOGLE_SEARCH_URL =
            "https://www.googleapis.com/books/v1/volumes?q={query}&startIndex={startIndex}&maxResults=40&printType=books&key={key}";
    private static final String GOOGLE_CURADO_URL =
            "https://www.googleapis.com/books/v1/volumes?q={query}&maxResults=20&langRestrict=es&printType=books&key={key}";
    private static final String GOOGLE_VOLUME_URL =
            "https://www.googleapis.com/books/v1/volumes/{id}?key={key}";

    public int importarPorCategoria(String query, int cantidad, String idioma) {
        int importados = 0;
        int maxResultsPorPagina = 40;

        for (int startIndex = 0; startIndex < cantidad; startIndex += maxResultsPorPagina) {
            int resultadosAPedir = Math.min(maxResultsPorPagina, cantidad - startIndex);

            try {
                Map<String, Object> response = restTemplate.getForObject(
                        GOOGLE_BOOKS_URL,
                        Map.class,
                        query, startIndex, resultadosAPedir, idioma, apiKey
                );

                if (response == null || !response.containsKey("items")) {
                    log.info("No hay más resultados para '{}' en índice {}", query, startIndex);
                    break;
                }

                List<Map<String, Object>> items = (List<Map<String, Object>>) response.get("items");

                for (Map<String, Object> item : items) {
                    try {
                        if (Boolean.TRUE.equals(transaccion.execute(estado -> guardarLibro(item)))) {
                            importados++;
                        }
                    } catch (Exception e) {
                        log.warn("Error al procesar libro: {}", e.getMessage());
                    }
                }

                Thread.sleep(500);

            } catch (Exception e) {
                log.error("Error en la petición a Google Books: {}", e.getMessage());
                break;
            }
        }

        log.info("Importación completada: {} libros importados para '{}'", importados, query);
        return importados;
    }

    public Map<String, Integer> importarMultiplesCategorias(List<String> categorias, int cantidadPorCategoria, String idioma) {
        Map<String, Integer> resultado = new LinkedHashMap<>();

        for (String categoria : categorias) {
            String query = "subject:\"" + categoria.replace("\"", "") + "\"";
            int importados = importarPorCategoria(query, cantidadPorCategoria, idioma);
            resultado.put(categoria, importados);
        }

        return resultado;
    }

    public record EntradaCatalogo(String titulo, String autor, String genero) {}

    public List<EntradaCatalogo> leerCatalogoInicial() {
        try (var lector = new BufferedReader(new InputStreamReader(
                new ClassPathResource("catalogo/inicial.txt").getInputStream(), StandardCharsets.UTF_8))) {
            List<EntradaCatalogo> entradas = new ArrayList<>();
            String seccion = null;
            for (String linea : lector.lines().map(String::trim).toList()) {
                if (linea.startsWith("#")) {
                    seccion = linea.substring(1).trim();
                    continue;
                }
                String[] partes = linea.split("\\s*\\|\\s*", 2);
                if (partes.length == 2) entradas.add(new EntradaCatalogo(partes[0], partes[1], seccion));
            }
            return entradas;
        } catch (IOException e) {
            throw new IllegalStateException("No se pudo leer el catálogo inicial", e);
        }
    }

    public Map<String, Object> importarCatalogo(List<EntradaCatalogo> libros) {
        int importados = 0, existentes = 0, reclasificados = 0;
        List<String> noEncontrados = new ArrayList<>();
        for (EntradaCatalogo libro : libros) {
            String nombre = libro.titulo() + " (" + libro.autor() + ")";
            try {
                switch (importarCurado(libro)) {
                    case IMPORTADO -> importados++;
                    case EXISTENTE -> existentes++;
                    case RECLASIFICADO -> { existentes++; reclasificados++; }
                    case NO_ENCONTRADO -> noEncontrados.add(nombre);
                }
                Thread.sleep(1000);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            } catch (CuotaAgotadaException e) {
                throw e;
            } catch (Exception e) {
                log.warn("Error al importar '{}': {}", nombre, e.getMessage());
                noEncontrados.add(nombre);
            }
        }
        log.info("Catálogo: {} importados, {} ya existían, {} no encontrados: {}", importados, existentes, noEncontrados.size(), noEncontrados);
        Map<String, Object> resultado = new LinkedHashMap<>();
        resultado.put("importados", importados);
        resultado.put("existentes", existentes);
        resultado.put("reclasificados", reclasificados);
        resultado.put("noEncontrados", noEncontrados);
        return resultado;
    }

    public static class CuotaAgotadaException extends RuntimeException {
        public CuotaAgotadaException() {
            super("se ha agotado la cuota diaria de Google Books. Vuelve a intentarlo mañana; los libros ya importados se conservan");
        }
    }

    public enum ResultadoCurado { IMPORTADO, EXISTENTE, RECLASIFICADO, NO_ENCONTRADO }

    private ResultadoCurado reclasificar(Libro libro, String genero) {
        if (genero == null || Categoria.de(genero).isEmpty() || genero.equals(libro.getGenero())) return ResultadoCurado.EXISTENTE;
        libro.setGenero(genero);
        libroRepository.save(libro);
        return ResultadoCurado.RECLASIFICADO;
    }

    private static final Pattern NO_ES_LIBRO_COMPLETO =
            Pattern.compile("(?i)cap[ií]tulo|fragmento|muestra|extracto|avance|sample|preview");

    public ResultadoCurado importarCurado(EntradaCatalogo entrada) throws InterruptedException {
        String titulo = entrada.titulo(), autor = entrada.autor();
        Optional<Libro> existente = libroRepository.buscarPorTituloYAutorNormalizado(titulo, autor);
        if (existente.isPresent()) return reclasificar(existente.get(), entrada.genero());
        String consulta = "intitle:\"" + titulo.replace("\"", "") + "\" inauthor:\"" + autor.replace("\"", "") + "\"";
        Map<String, Object> response = consultarConReintentos(consulta);
        if (response == null || !response.containsKey("items")) return ResultadoCurado.NO_ENCONTRADO;

        Map<String, Object> mejor = null;
        double mejorPuntos = Double.NEGATIVE_INFINITY;
        Integer primerAnio = null;
        Integer paginasOtraEdicion = null;
        String portadaOtraEdicion = null, sinopsisOtraEdicion = null;
        for (Map<String, Object> item : (List<Map<String, Object>>) response.get("items")) {
            LibroDTO.BusquedaResponse dto = toBusquedaDTO(item);
            if (dto == null || !RelevanciaBusqueda.mismaObra(titulo, autor, dto.getTitulo(), dto.getNombreAutor())) continue;
            Map<String, Object> info = (Map<String, Object>) item.get("volumeInfo");

            Integer anio = extraerAnio((String) info.get("publishedDate"));
            if (anio != null && anio >= 1450 && anio <= Year.now().getValue() && (primerAnio == null || anio < primerAnio)) {
                primerAnio = anio;
            }
            if (paginasOtraEdicion == null && dto.getNumPaginas() != null && dto.getNumPaginas() >= 40
                    && "es".equals(info.get("language")) && !NO_ES_LIBRO_COMPLETO.matcher(dto.getTitulo()).find()) {
                paginasOtraEdicion = dto.getNumPaginas();
            }

            if (!"es".equals(info.get("language")) || NO_ES_LIBRO_COMPLETO.matcher(dto.getTitulo()).find()) continue;
            if (dto.getNumPaginas() != null && dto.getNumPaginas() > 0 && dto.getNumPaginas() < 40) continue;
            boolean conSinopsis = dto.getSinopsis() != null && dto.getSinopsis().length() >= 80;
            if (portadaOtraEdicion == null) portadaOtraEdicion = dto.getPortada();
            if (sinopsisOtraEdicion == null && conSinopsis) sinopsisOtraEdicion = dto.getSinopsis();

            Number valoraciones = (Number) info.get("ratingsCount");
            double puntos = RelevanciaBusqueda.puntuar(titulo, new RelevanciaBusqueda.Candidato(
                    dto.getTitulo(), dto.getNombreAutor(), valoraciones != null ? valoraciones.intValue() : null,
                    dto.getPortada() != null, conSinopsis, "es"));
            if (dto.getPortada() != null) puntos += 20;
            if (conSinopsis) puntos += 20;
            if (RelevanciaBusqueda.normalizar(dto.getTitulo()).equals(RelevanciaBusqueda.normalizar(titulo))) puntos += 10;
            if (dto.getNumPaginas() != null && dto.getNumPaginas() > 0) puntos += 2;
            if (puntos > mejorPuntos) {
                mejor = item;
                mejorPuntos = puntos;
            }
        }

        if (mejor == null || portadaOtraEdicion == null || sinopsisOtraEdicion == null) return ResultadoCurado.NO_ENCONTRADO;
        Map<String, Object> info = (Map<String, Object>) mejor.get("volumeInfo");
        if (extraerPortada(info) == null) info.put("imageLinks", Map.of("thumbnail", portadaOtraEdicion));
        String sinopsis = (String) info.get("description");
        if (sinopsis == null || sinopsis.length() < 80) info.put("description", sinopsisOtraEdicion);
        info.put("title", titulo);
        info.put("authors", List.of(autor));
        if (primerAnio != null) info.put("publishedDate", String.valueOf(primerAnio));
        Number paginas = (Number) info.get("pageCount");
        if ((paginas == null || paginas.intValue() <= 0) && paginasOtraEdicion != null) info.put("pageCount", paginasOtraEdicion);
        if (Categoria.de(entrada.genero()).isPresent()) info.put("categories", List.of(entrada.genero()));

        Map<String, Object> elegido = mejor;
        boolean guardado = Boolean.TRUE.equals(transaccion.execute(estado ->
                buscarLocalEquivalente(elegido).isEmpty() && guardarLibro(elegido)));
        return guardado ? ResultadoCurado.IMPORTADO : ResultadoCurado.EXISTENTE;
    }

    private static final Pattern SERIE_GOODREADS = Pattern.compile("\\s*\\([^)]*#[^)]*\\)\\s*$");

    public Optional<Long> resolverLibro(String isbn, String titulo, String autor) throws InterruptedException {
        String tituloLimpio = SERIE_GOODREADS.matcher(titulo).replaceAll("").trim();
        if (isbn != null) {
            Optional<Libro> porIsbn = libroRepository.findFirstByIsbn(isbn);
            if (porIsbn.isPresent()) return porIsbn.map(Libro::getIdlibro);
        }
        Optional<Libro> local = libroRepository.buscarPorTituloYAutorNormalizado(tituloLimpio, autor);
        if (local.isPresent()) return local.map(Libro::getIdlibro);

        Map<String, Object> elegido = null;
        if (isbn != null) {
            elegido = itemsDe(consultarConReintentos(GOOGLE_SEARCH_URL, "isbn:" + isbn, 0, apiKey)).stream()
                    .filter(it -> toBusquedaDTO(it) != null).findFirst().orElse(null);
            Thread.sleep(300);
        }
        if (elegido == null) {
            String consulta = "intitle:\"" + tituloLimpio.replace("\"", "") + "\" inauthor:\"" + autor.replace("\"", "") + "\"";
            double mejorPuntos = Double.NEGATIVE_INFINITY;
            for (Map<String, Object> item : itemsDe(consultarConReintentos(GOOGLE_SEARCH_URL, consulta, 0, apiKey))) {
                LibroDTO.BusquedaResponse dto = toBusquedaDTO(item);
                if (dto == null || !RelevanciaBusqueda.mismaObra(tituloLimpio, autor, dto.getTitulo(), dto.getNombreAutor())) continue;
                Map<String, Object> info = (Map<String, Object>) item.get("volumeInfo");
                Number valoraciones = (Number) info.get("ratingsCount");
                boolean conSinopsis = dto.getSinopsis() != null && dto.getSinopsis().length() >= 80;
                double puntos = RelevanciaBusqueda.puntuar(tituloLimpio, new RelevanciaBusqueda.Candidato(
                        dto.getTitulo(), dto.getNombreAutor(), valoraciones != null ? valoraciones.intValue() : null,
                        dto.getPortada() != null, conSinopsis, (String) info.get("language")));
                if (dto.getPortada() != null) puntos += 20;
                if (conSinopsis) puntos += 20;
                if (puntos > mejorPuntos) {
                    elegido = item;
                    mejorPuntos = puntos;
                }
            }
            Thread.sleep(300);
        }
        if (elegido == null) return Optional.empty();

        Map<String, Object> item = elegido;
        return Optional.ofNullable(transaccion.execute(estado -> buscarLocalEquivalente(item)
                .or(() -> {
                    guardarLibro(item);
                    return buscarLocalEquivalente(item);
                })
                .map(Libro::getIdlibro)
                .orElse(null)));
    }

    private static List<Map<String, Object>> itemsDe(Map<String, Object> respuesta) {
        return respuesta == null || !respuesta.containsKey("items") ? List.of() : (List<Map<String, Object>>) respuesta.get("items");
    }

    private Map<String, Object> consultarConReintentos(String consulta) throws InterruptedException {
        return consultarConReintentos(GOOGLE_CURADO_URL, consulta, apiKey);
    }

    private Map<String, Object> consultarConReintentos(String url, Object... variables) throws InterruptedException {
        for (int intento = 0; ; intento++) {
            try {
                return restTemplate.getForObject(url, Map.class, variables);
            } catch (HttpClientErrorException.TooManyRequests | HttpServerErrorException | ResourceAccessException e) {
                if (e instanceof HttpClientErrorException.TooManyRequests limite
                        && limite.getResponseBodyAsString().contains("per day")) {
                    throw new CuotaAgotadaException();
                }
                if (intento == 4) throw e;
                log.info("Google Books no responde ({}), reintento {}", e.getMessage(), intento + 1);
                Thread.sleep(5000L << intento);
            }
        }
    }

    @Transactional(readOnly = true)
    public List<EdicionDTO.Response> buscarEdiciones(Long idlibro) {
        Libro libro = libroRepository.findById(idlibro)
                .orElseThrow(() -> new EntityNotFoundException("Libro no encontrado"));
        String titulo = libro.getTitulo(), autor = libro.getAutor().getNombre();
        String principal = titulo.split("[:.(/]")[0].replace("\"", "").trim();
        String consulta = "intitle:\"" + principal + "\" inauthor:\"" + autor.replace("\"", "") + "\"";

        Map<String, EdicionDTO.Response> ediciones = new LinkedHashMap<>();
        for (Map<String, Object> item : pedirGoogle(consulta, 0)) {
            LibroDTO.BusquedaResponse dto = toBusquedaDTO(item);
            if (dto == null || dto.getIdExterno() == null || dto.getIdExterno().equals(libro.getIdapiexterna())) continue;
            if (!RelevanciaBusqueda.mismaObra(titulo, autor, dto.getTitulo(), dto.getNombreAutor())) continue;
            if (NO_ES_LIBRO_COMPLETO.matcher(dto.getTitulo()).find()) continue;
            Integer paginas = dto.getNumPaginas() != null && dto.getNumPaginas() > 0 ? dto.getNumPaginas() : null;
            if ((paginas != null && paginas < 40) || (paginas == null && dto.getPortada() == null)) continue;
            ediciones.putIfAbsent(dto.getIdExterno(), toEdicionDTO(item));
        }
        return ediciones.values().stream()
                .sorted(Comparator.comparing((EdicionDTO.Response e) -> !"es".equals(e.getIdioma()))
                        .thenComparing(e -> e.getPortada() == null)
                        .thenComparing(e -> e.getNumPaginas() == null))
                .toList();
    }

    @Transactional
    public Edicion obtenerEdicion(Libro libro, String idExterno) {
        Optional<Edicion> guardada = edicionRepository.findByIdapiexterna(idExterno);
        if (guardada.isPresent()) {
            if (!guardada.get().getLibro().getIdlibro().equals(libro.getIdlibro())) {
                throw new IllegalArgumentException("Esa edición es de otro libro");
            }
            return guardada.get();
        }
        Map<String, Object> item;
        try {
            item = restTemplate.getForObject(GOOGLE_VOLUME_URL, Map.class, idExterno, apiKey);
        } catch (HttpClientErrorException | HttpServerErrorException e) {
            throw new EntityNotFoundException("Edición no encontrada");
        }
        LibroDTO.BusquedaResponse dto = item == null ? null : toBusquedaDTO(item);
        if (dto == null || !RelevanciaBusqueda.mismaObra(libro.getTitulo(), libro.getAutor().getNombre(), dto.getTitulo(), dto.getNombreAutor())) {
            throw new IllegalArgumentException("Esa edición no corresponde a este libro");
        }
        EdicionDTO.Response e = toEdicionDTO(item);
        return edicionRepository.save(Edicion.builder()
                .idapiexterna(e.getIdExterno())
                .titulo(recortar(e.getTitulo(), 300))
                .editorial(recortar(e.getEditorial(), 200))
                .anioPublicacion(e.getAnioPublicacion())
                .numPaginas(e.getNumPaginas())
                .isbn(e.getIsbn())
                .portada(recortar(e.getPortada(), 500))
                .idioma(recortar(e.getIdioma(), 10))
                .libro(libro)
                .build());
    }

    private EdicionDTO.Response toEdicionDTO(Map<String, Object> item) {
        Map<String, Object> info = (Map<String, Object>) item.get("volumeInfo");
        return EdicionDTO.Response.builder()
                .idExterno((String) item.get("id"))
                .titulo((String) info.get("title"))
                .editorial((String) info.get("publisher"))
                .anioPublicacion(extraerAnio((String) info.get("publishedDate")))
                .numPaginas(info.get("pageCount") instanceof Number n && n.intValue() > 0 ? n.intValue() : null)
                .portada(extraerPortada(info))
                .idioma((String) info.get("language"))
                .isbn(extraerIsbn(info))
                .build();
    }

    private static String recortar(String texto, int max) {
        return texto == null || texto.length() <= max ? texto : texto.substring(0, max);
    }

    @Transactional
    public boolean importarPorIsbn(String isbn) {
        try {
            if (libroRepository.existsByIsbn(isbn)) {
                log.info("Libro con ISBN {} ya existe en la BD", isbn);
                return false;
            }

            Map<String, Object> response = restTemplate.getForObject(
                    GOOGLE_BOOKS_URL,
                    Map.class,
                    "isbn:" + isbn, 0, 1, "", apiKey
            );

            if (response == null || !response.containsKey("items")) {
                return false;
            }

            List<Map<String, Object>> items = (List<Map<String, Object>>) response.get("items");
            return guardarLibro(items.get(0));

        } catch (Exception e) {
            log.error("Error al importar ISBN {}: {}", isbn, e.getMessage());
            return false;
        }
    }

    public Map<String, Object> buscarEnGoogle(String query, int titulo, int autor, int general) {
        List<Map<String, Object>> candidatos = new ArrayList<>();
        String frase = "\"" + query.replace("\"", "") + "\"";

        if (titulo != AGOTADA) {
            List<Map<String, Object>> items = pedirGoogle("intitle:" + frase, titulo);
            if (items.isEmpty()) items = pedirGoogle("intitle:" + frase, titulo);
            titulo = items.isEmpty() ? AGOTADA : titulo + items.size();
            candidatos.addAll(items);
        }
        if (autor != AGOTADA) {
            List<Map<String, Object>> items = pedirGoogle("inauthor:" + frase, autor);
            autor = items.isEmpty() ? AGOTADA : autor + items.size();
            candidatos.addAll(items);
        }

        int peticiones = 0;
        while (general != AGOTADA && candidatos.size() < 20 && peticiones < 3) {
            peticiones++;
            List<Map<String, Object>> items = pedirGoogle(query, general);
            general = items.isEmpty() ? AGOTADA : general + items.size();
            candidatos.addAll(items);
        }

        return Map.of("resultados", ordenarPorRelevancia(candidatos, query),
                "siguiente", Map.of("titulo", titulo, "autor", autor, "general", general),
                "hayMas", titulo != AGOTADA || autor != AGOTADA || general != AGOTADA);
    }

    private List<Map<String, Object>> pedirGoogle(String query, int startIndex) {
        String clave = query.trim().toLowerCase() + "|" + startIndex;
        EntradaCache enCache = cacheBusquedas.get(clave);
        if (enCache != null && enCache.caduca().isAfter(Instant.now())) return enCache.items();

        try {
            Map<String, Object> response = restTemplate.getForObject(GOOGLE_SEARCH_URL, Map.class, query, startIndex, apiKey);
            if (response == null || !response.containsKey("items")) return List.of();
            List<Map<String, Object>> items = (List<Map<String, Object>>) response.get("items");
            guardarEnCache(clave, items);
            return items;
        } catch (Exception e) {
            log.error("Error buscando en Google Books: {}", e.getMessage());
            return List.of();
        }
    }

    private void guardarEnCache(String clave, List<Map<String, Object>> items) {
        if (cacheBusquedas.size() >= MAX_ENTRADAS_CACHE) {
            cacheBusquedas.values().removeIf(e -> e.caduca().isBefore(Instant.now()));
            if (cacheBusquedas.size() >= MAX_ENTRADAS_CACHE) cacheBusquedas.clear();
        }
        cacheBusquedas.put(clave, new EntradaCache(items, Instant.now().plus(DURACION_CACHE)));
    }

    private List<LibroDTO.BusquedaResponse> ordenarPorRelevancia(List<Map<String, Object>> items, String query) {
        record Valido(LibroDTO.BusquedaResponse libro, Map<String, Object> info, int posicion) {}
        record Puntuado(LibroDTO.BusquedaResponse libro, double puntos, int posicion) {}

        List<Valido> validos = new ArrayList<>();
        Set<String> vistos = new HashSet<>();
        for (int i = 0; i < items.size(); i++) {
            Map<String, Object> item = items.get(i);
            String idExterno = (String) item.get("id");
            if (idExterno == null || !vistos.add(idExterno)) continue;

            LibroDTO.BusquedaResponse dto = toBusquedaDTO(item);
            if (dto == null || buscarLocalEquivalente(item).isPresent()) continue;
            validos.add(new Valido(dto, (Map<String, Object>) item.get("volumeInfo"), i));
        }

        boolean busquedaDeAutor = RelevanciaBusqueda.esBusquedaDeAutor(query,
                validos.stream().map(v -> v.libro().getNombreAutor()).toList(),
                validos.stream().map(v -> v.libro().getTitulo()).toList());

        List<Puntuado> puntuados = new ArrayList<>();
        for (Valido v : validos) {
            Number valoraciones = (Number) v.info().get("ratingsCount");
            double puntos = RelevanciaBusqueda.puntuar(query, new RelevanciaBusqueda.Candidato(
                            v.libro().getTitulo(), v.libro().getNombreAutor(),
                            valoraciones != null ? valoraciones.intValue() : null,
                            v.libro().getPortada() != null, v.libro().getSinopsis() != null,
                            (String) v.info().get("language")),
                    busquedaDeAutor);
            puntuados.add(new Puntuado(v.libro(), puntos, v.posicion()));
        }

        puntuados.sort(Comparator.comparingDouble(Puntuado::puntos).reversed().thenComparingInt(Puntuado::posicion));

        List<LibroDTO.BusquedaResponse> resultado = new ArrayList<>();
        for (Puntuado p : puntuados) {
            LibroDTO.BusquedaResponse libro = p.libro();
            boolean repetido = resultado.stream().anyMatch(r -> RelevanciaBusqueda.mismaObra(
                    r.getTitulo(), r.getNombreAutor(), libro.getTitulo(), libro.getNombreAutor()));
            if (!repetido) resultado.add(libro);
        }
        return resultado;
    }

    @Transactional
    public Long importarPorIdExterno(String idExterno) {
        Map<String, Object> item = restTemplate.getForObject(GOOGLE_VOLUME_URL, Map.class, idExterno, apiKey);
        if (item == null) throw new EntityNotFoundException("Libro no encontrado en Google Books");

        Optional<Libro> existente = buscarLocalEquivalente(item);
        if (existente.isPresent()) return existente.get().getIdlibro();

        guardarLibro(item);

        return buscarLocalEquivalente(item)
                .map(Libro::getIdlibro)
                .orElseThrow(() -> new IllegalArgumentException("No se pudo importar el libro"));
    }

    private Optional<Libro> buscarLocalEquivalente(Map<String, Object> item) {
        String idExterno = (String) item.get("id");
        if (idExterno != null) {
            Optional<Libro> porId = libroRepository.findFirstByIdapiexterna(idExterno);
            if (porId.isPresent()) return porId;
        }

        Map<String, Object> volumeInfo = (Map<String, Object>) item.get("volumeInfo");
        if (volumeInfo == null) return Optional.empty();

        String isbn = extraerIsbn(volumeInfo);
        if (isbn != null) {
            Optional<Libro> porIsbn = libroRepository.findFirstByIsbn(isbn);
            if (porIsbn.isPresent()) return porIsbn;
        }

        String titulo = (String) volumeInfo.get("title");
        if (titulo == null) return Optional.empty();
        List<String> autores = (List<String>) volumeInfo.get("authors");
        String nombreAutor = (autores != null && !autores.isEmpty()) ? autores.get(0) : "Desconocido";

        return libroRepository.buscarPorTituloYAutorNormalizado(titulo, nombreAutor);
    }

    private LibroDTO.BusquedaResponse toBusquedaDTO(Map<String, Object> item) {
        Map<String, Object> volumeInfo = (Map<String, Object>) item.get("volumeInfo");
        if (volumeInfo == null || volumeInfo.get("title") == null) return null;

        List<String> autores = (List<String>) volumeInfo.get("authors");
        if (autores == null || autores.isEmpty()) return null;

        List<String> categorias = (List<String>) volumeInfo.get("categories");

        return LibroDTO.BusquedaResponse.builder()
                .idExterno((String) item.get("id"))
                .titulo((String) volumeInfo.get("title"))
                .nombreAutor(autores.get(0))
                .portada(extraerPortada(volumeInfo))
                .sinopsis(limpiarSinopsis((String) volumeInfo.get("description")))
                .numPaginas(volumeInfo.get("pageCount") != null ? ((Number) volumeInfo.get("pageCount")).intValue() : null)
                .genero(categorias != null && !categorias.isEmpty() ? categorias.get(0) : null)
                .externo(true)
                .build();
    }

    /** Google Books manda algunas sinopsis en HTML (<p>, <b>, <br>…): se guardan como texto con saltos de línea. */
    static String limpiarSinopsis(String html) {
        if (html == null) return null;
        String texto = html
                .replaceAll("(?i)<br\\s*/?>", "\n")
                .replaceAll("(?i)</p>|</div>|</li>", "\n\n")
                .replaceAll("<[^>]*>", "");
        texto = HtmlUtils.htmlUnescape(texto).replace('\u00A0', ' ');
        return texto.replaceAll("[ \t]*\n[ \t]*", "\n").replaceAll("[ \t]{2,}", " ")
                .replaceAll("\n{3,}", "\n\n").strip();
    }

    private boolean guardarLibro(Map<String, Object> item) {
        Map<String, Object> volumeInfo = (Map<String, Object>) item.get("volumeInfo");
        if (volumeInfo == null) return false;

        String titulo = (String) volumeInfo.get("title");
        if (titulo == null) return false;

        String idExterno = (String) item.get("id");
        if (idExterno != null && libroRepository.existsByIdapiexterna(idExterno)) {
            log.info("Rechazado por ID externo: {}", titulo);
            return false;
        }

        List<String> autores = (List<String>) volumeInfo.get("authors");
        String nombreAutor = (autores != null && !autores.isEmpty()) ? autores.get(0) : "Desconocido";

        if (libroRepository.existsByTituloYAutorNormalizado(titulo, nombreAutor)) {
            log.info("Rechazado por título+autor duplicado: {}", titulo);
            return false;
        }

        String isbn = extraerIsbn(volumeInfo);
        if (isbn != null && libroRepository.existsByIsbn(isbn)) {
            log.info("Rechazado por ISBN duplicado: {}", titulo);
            return false;
        }

        Autor autor = obtenerOCrearAutor(nombreAutor);

        String sinopsis = limpiarSinopsis((String) volumeInfo.get("description"));
        Integer paginas = volumeInfo.get("pageCount") instanceof Number n && n.intValue() > 0 ? n.intValue() : null;
        Integer anio = extraerAnio((String) volumeInfo.get("publishedDate"));

        List<String> categorias = (List<String>) volumeInfo.get("categories");
        String genero = (categorias != null && !categorias.isEmpty()) ? categorias.get(0) : null;

        Libro libro = Libro.builder()
                .idapiexterna(idExterno)
                .titulo(titulo)
                .sinopsis(sinopsis)
                .anioPublicacion(anio)
                .numPaginas(paginas)
                .isbn(isbn)
                .portada(extraerPortada(volumeInfo))
                .genero(genero)
                .autor(autor)
                .build();

        libroRepository.save(libro);
        log.info("GUARDADO OK: '{}' de '{}'", titulo, autor.getNombre());

        if (autor.getSeguidoresList() != null) {
            for (Usuario seguidor : autor.getSeguidoresList()) {
                notificacionService.crearNotificacionNuevoLibro(libro, seguidor);
            }
        }
        return true;
    }

    private Autor obtenerOCrearAutor(String nombre) {
        String nombreNormalizado = nombre.trim().replaceAll("\\s+", " ");

        return autorRepository.findByNombreNormalizado(nombreNormalizado)
                .orElseGet(() -> {
                    Autor autor = Autor.builder()
                            .nombre(nombreNormalizado)
                            .seguidores(0)
                            .build();
                    autor = autorRepository.save(autor);
                    try {
                        openLibraryService.enriquecerAutor(autor);
                    } catch (Exception e) {
                        log.warn("No se pudo enriquecer autor {}: {}", nombreNormalizado, e.getMessage());
                    }
                    return autor;
                });
    }

    private String extraerPortada(Map<String, Object> volumeInfo) {
        Map<String, Object> imageLinks = (Map<String, Object>) volumeInfo.get("imageLinks");
        if (imageLinks == null) return null;
        String url = (String) imageLinks.getOrDefault("thumbnail", imageLinks.get("smallThumbnail"));
        return url != null ? url.replace("http://", "https://") : null;
    }

    private Integer extraerAnio(String fecha) {
        if (fecha == null || fecha.length() < 4) return null;
        try {
            return Integer.parseInt(fecha.substring(0, 4));
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private String extraerIsbn(Map<String, Object> volumeInfo) {
        List<Map<String, String>> identifiers = (List<Map<String, String>>) volumeInfo.get("industryIdentifiers");
        if (identifiers == null) return null;

        for (Map<String, String> id : identifiers) {
            if ("ISBN_13".equals(id.get("type"))) return id.get("identifier");
        }
        for (Map<String, String> id : identifiers) {
            if ("ISBN_10".equals(id.get("type"))) return id.get("identifier");
        }
        return null;
    }
}