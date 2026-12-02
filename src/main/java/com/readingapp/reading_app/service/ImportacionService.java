package com.readingapp.reading_app.service;

import com.readingapp.reading_app.model.Libro;
import com.readingapp.reading_app.model.Resena;
import com.readingapp.reading_app.model.Seguimiento;
import com.readingapp.reading_app.model.Usuario;
import com.readingapp.reading_app.model.Valoracion;
import com.readingapp.reading_app.model.enums.EstadoLectura;
import com.readingapp.reading_app.repository.LibroRepository;
import com.readingapp.reading_app.repository.ResenaRepository;
import com.readingapp.reading_app.repository.SeguimientoRepository;
import com.readingapp.reading_app.repository.UsuarioRepository;
import com.readingapp.reading_app.repository.ValoracionRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.util.HtmlUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class ImportacionService {

    private static final int MAX_FILAS = 5000;
    private static final int MAX_LEYENDO = 10;

    private final GoogleBooksService googleBooksService;
    private final UsuarioRepository usuarioRepository;
    private final LibroRepository libroRepository;
    private final SeguimientoRepository seguimientoRepository;
    private final ValoracionRepository valoracionRepository;
    private final ResenaRepository resenaRepository;
    private final TransactionTemplate transaccion;
    private final Map<Long, Map<String, Object>> estados = new ConcurrentHashMap<>();

    @PersistenceContext
    private EntityManager entityManager;

    record Fila(String titulo, String autor, String isbn, EstadoLectura estado, BigDecimal nota, String resena, LocalDate fecha) {}

    public Map<String, Object> iniciar(Long idusuario, String csv) {
        if (Boolean.TRUE.equals(estado(idusuario).get("enCurso"))) {
            throw new IllegalArgumentException("Ya tienes una importación en marcha");
        }
        List<Fila> filas = leer(csv);
        if (filas.isEmpty()) throw new IllegalArgumentException("El archivo no tiene ningún libro");
        if (filas.size() > MAX_FILAS) throw new IllegalArgumentException("El archivo tiene más de " + MAX_FILAS + " libros");

        estados.put(idusuario, Map.of("enCurso", true, "total", filas.size(), "procesados", 0));
        Thread.ofVirtual().start(() -> importar(idusuario, filas));
        return estados.get(idusuario);
    }

    public Map<String, Object> estado(Long idusuario) {
        return estados.getOrDefault(idusuario, Map.of("enCurso", false));
    }

    private void importar(Long idusuario, List<Fila> filas) {
        int importados = 0, yaEstaban = 0;
        List<String> noEncontrados = new ArrayList<>();
        String aviso = null;
        for (int i = 0; i < filas.size(); i++) {
            Fila fila = filas.get(i);
            try {
                Optional<Long> idlibro = googleBooksService.resolverLibro(fila.isbn(), fila.titulo(), fila.autor());
                if (idlibro.isEmpty()) {
                    noEncontrados.add(fila.titulo() + " (" + fila.autor() + ")");
                } else if (Boolean.TRUE.equals(transaccion.execute(e -> guardar(idusuario, idlibro.get(), fila)))) {
                    importados++;
                } else {
                    yaEstaban++;
                }
            } catch (GoogleBooksService.CuotaAgotadaException e) {
                aviso = "Se ha agotado la búsqueda de libros por hoy y faltan " + (filas.size() - i)
                        + " libros. Sube el mismo archivo mañana: los que ya están se saltarán.";
                break;
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            } catch (Exception e) {
                log.warn("Error al importar '{}': {}", fila.titulo(), e.getMessage());
                noEncontrados.add(fila.titulo() + " (" + fila.autor() + ")");
            }
            estados.put(idusuario, Map.of("enCurso", true, "total", filas.size(), "procesados", i + 1));
        }
        Map<String, Object> fin = new LinkedHashMap<>();
        fin.put("enCurso", false);
        fin.put("total", filas.size());
        fin.put("importados", importados);
        fin.put("yaEstaban", yaEstaban);
        fin.put("noEncontrados", noEncontrados);
        if (aviso != null) fin.put("aviso", aviso);
        estados.put(idusuario, fin);
    }

    private boolean guardar(Long idusuario, Long idlibro, Fila fila) {
        if (seguimientoRepository.findTopByUsuarioIdusuarioAndLibroIdlibroOrderByIdseguimientoDesc(idusuario, idlibro).isPresent()) {
            return false;
        }
        Usuario usuario = usuarioRepository.getReferenceById(idusuario);
        Libro libro = libroRepository.getReferenceById(idlibro);
        EstadoLectura estado = fila.estado() == EstadoLectura.LEYENDO
                && seguimientoRepository.countLibrosLeyendoActualmente(idusuario) >= MAX_LEYENDO
                ? EstadoLectura.PENDIENTE : fila.estado();

        seguimientoRepository.save(Seguimiento.builder()
                .usuario(usuario).libro(libro).estado(estado).numPagina(0)
                .fecha(fila.fecha()).lecturaAntigua(true).build());

        if (estado == EstadoLectura.LEIDO && fila.nota() != null) {
            if (fila.resena() != null) {
                resenaRepository.save(Resena.builder()
                        .usuario(usuario).libro(libro).texto(fila.resena()).puntuacion(fila.nota())
                        .leidopreviamente(true).esPublica(false).fechaCreacion(fila.fecha().atStartOfDay()).build());
            } else if (valoracionRepository.findByUsuarioIdusuarioAndLibroIdlibro(idusuario, idlibro).isEmpty()) {
                valoracionRepository.save(Valoracion.builder()
                        .usuario(usuario).libro(libro).puntuacion(fila.nota()).fecha(fila.fecha().atStartOfDay()).build());
            }
        }
        return true;
    }

    static List<Fila> leer(String csv) {
        List<List<String>> filas = Csv.leer(csv);
        if (filas.isEmpty()) return List.of();
        Map<String, Integer> columnas = new HashMap<>();
        List<String> cabecera = filas.getFirst();
        for (int i = 0; i < cabecera.size(); i++) columnas.putIfAbsent(cabecera.get(i).trim().toLowerCase(), i);

        Integer titulo = columnas.get("title");
        Integer autor = columnas.getOrDefault("author", columnas.get("authors"));
        if (titulo == null || autor == null) {
            throw new IllegalArgumentException("No reconocemos el archivo. Sube el CSV que exportan Goodreads o StoryGraph.");
        }

        List<Fila> resultado = new ArrayList<>();
        for (List<String> fila : filas.subList(1, filas.size())) {
            String t = valor(fila, titulo), a = valor(fila, autor);
            if (t == null || a == null) continue;
            if (a.contains(",") && columnas.containsKey("authors")) a = a.split(",")[0].trim();

            String isbn = Optional.ofNullable(isbn(valor(fila, columnas.get("isbn13"))))
                    .or(() -> Optional.ofNullable(isbn(valor(fila, columnas.get("isbn/uid")))))
                    .orElse(isbn(valor(fila, columnas.get("isbn"))));
            EstadoLectura estado = estado(Optional.ofNullable(valor(fila, columnas.get("exclusive shelf")))
                    .orElse(valor(fila, columnas.get("read status"))));
            BigDecimal nota = nota(Optional.ofNullable(valor(fila, columnas.get("my rating")))
                    .orElse(valor(fila, columnas.get("star rating"))));
            String resena = limpiarResena(Optional.ofNullable(valor(fila, columnas.get("my review")))
                    .orElse(valor(fila, columnas.get("review"))));
            LocalDate fecha = Optional.ofNullable(fecha(valor(fila, columnas.get("date read"))))
                    .or(() -> Optional.ofNullable(fecha(valor(fila, columnas.get("last date read")))))
                    .or(() -> Optional.ofNullable(fecha(valor(fila, columnas.get("date added")))))
                    .orElse(LocalDate.now());
            resultado.add(new Fila(t, a, isbn, estado, nota, resena, fecha));
        }
        return resultado;
    }

    private static String valor(List<String> fila, Integer columna) {
        if (columna == null || columna >= fila.size()) return null;
        String v = fila.get(columna).trim();
        return v.isEmpty() ? null : v;
    }

    private static String isbn(String valor) {
        if (valor == null) return null;
        String limpio = valor.replaceAll("[^0-9Xx]", "").toUpperCase();
        return limpio.length() == 10 || limpio.length() == 13 ? limpio : null;
    }

    private static EstadoLectura estado(String valor) {
        if (valor == null) return EstadoLectura.PENDIENTE;
        return switch (valor.trim().toLowerCase()) {
            case "read" -> EstadoLectura.LEIDO;
            case "currently-reading" -> EstadoLectura.LEYENDO;
            case "did-not-finish", "dnf", "abandoned" -> EstadoLectura.ABANDONADO;
            default -> EstadoLectura.PENDIENTE;
        };
    }

    private static BigDecimal nota(String valor) {
        if (valor == null) return null;
        try {
            double n = Double.parseDouble(valor.replace(',', '.'));
            if (n <= 0) return null;
            return BigDecimal.valueOf(Math.min(5, Math.max(0.5, Math.round(n * 2) / 2.0))).setScale(1, RoundingMode.UNNECESSARY);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static LocalDate fecha(String valor) {
        if (valor == null) return null;
        String primera = valor.split("[,;]")[0].trim().replace('-', '/');
        try {
            LocalDate fecha = LocalDate.parse(primera, DateTimeFormatter.ofPattern("yyyy/M/d"));
            return fecha.isAfter(LocalDate.now()) ? null : fecha;
        } catch (DateTimeParseException e) {
            return null;
        }
    }

    private static String limpiarResena(String valor) {
        if (valor == null) return null;
        String texto = HtmlUtils.htmlUnescape(valor.replaceAll("(?i)<br\\s*/?>", "\n").replaceAll("<[^>]+>", "")).trim();
        return texto.isEmpty() ? null : texto;
    }

    @Transactional(readOnly = true)
    public String exportar(Long idusuario) {
        List<?> filas = entityManager.createNativeQuery("""
                SELECT l.titulo, a.nombre, l.isbn, s.estado, s.fecha,
                       COALESCE(r.puntuacion, v.puntuacion), r.texto
                FROM (SELECT DISTINCT ON (idlibro) * FROM seguimiento WHERE idusuario = :id
                      ORDER BY idlibro, idseguimiento DESC) s
                JOIN libro l ON l.idlibro = s.idlibro
                JOIN autor a ON a.idautor = l.idautor
                LEFT JOIN LATERAL (SELECT puntuacion, texto FROM resena
                                   WHERE idusuario = :id AND idlibro = l.idlibro
                                   ORDER BY fecha_creacion DESC LIMIT 1) r ON true
                LEFT JOIN valoracion v ON v.idusuario = :id AND v.idlibro = l.idlibro
                ORDER BY s.fecha DESC""").setParameter("id", idusuario).getResultList();

        StringBuilder csv = new StringBuilder("Title,Author,ISBN13,My Rating,Date Read,Date Added,Exclusive Shelf,My Review\n");
        for (Object fila : filas) {
            Object[] c = (Object[]) fila;
            String estado = switch (String.valueOf(c[3])) {
                case "LEIDO" -> "read";
                case "LEYENDO" -> "currently-reading";
                case "ABANDONADO" -> "did-not-finish";
                default -> "to-read";
            };
            String fecha = c[4] == null ? null : c[4].toString().replace('-', '/');
            csv.append(String.join(",", Csv.campo(c[0]), Csv.campo(c[1]), Csv.campo(c[2]),
                    Csv.campo(c[5] == null ? null : ((BigDecimal) c[5]).stripTrailingZeros().toPlainString()),
                    Csv.campo("read".equals(estado) ? fecha : null), Csv.campo(fecha), Csv.campo(estado), Csv.campo(c[6])))
                    .append('\n');
        }
        return csv.toString();
    }
}
