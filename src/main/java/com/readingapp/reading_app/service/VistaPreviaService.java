package com.readingapp.reading_app.service;

import com.readingapp.reading_app.model.Libro;
import com.readingapp.reading_app.model.Lista;
import com.readingapp.reading_app.model.Resena;
import com.readingapp.reading_app.model.Usuario;
import com.readingapp.reading_app.repository.LibroRepository;
import com.readingapp.reading_app.repository.ListaRepository;
import com.readingapp.reading_app.repository.ResenaRepository;
import com.readingapp.reading_app.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.HtmlUtils;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VistaPreviaService {

    private static final String DESCRIPCION_GENERAL = "Lleva la cuenta de lo que lees y lo que te dejan los libros: "
            + "lecturas, rachas, reseñas, citas y listas.";

    private final LibroRepository libroRepository;
    private final ResenaRepository resenaRepository;
    private final ListaRepository listaRepository;
    private final UsuarioRepository usuarioRepository;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    private record Tarjeta(String titulo, String descripcion, String imagen, String ruta, String tipo) {}

    @Transactional(readOnly = true)
    public String pagina(String tipo, Long id) {
        Tarjeta tarjeta = switch (tipo) {
            case "libro" -> libroRepository.findById(id).map(this::deLibro).orElse(null);
            case "resena" -> resenaRepository.findById(id).filter(r -> Boolean.TRUE.equals(r.getEsPublica()))
                    .map(this::deResena).orElse(null);
            case "lista" -> listaRepository.findById(id).filter(l -> Boolean.TRUE.equals(l.getEsPublica()))
                    .map(this::deLista).orElse(null);
            case "usuario" -> usuarioRepository.findById(id).filter(u -> !Boolean.TRUE.equals(u.getSuspendido()))
                    .map(this::deUsuario).orElse(null);
            default -> null;
        };
        return html(tarjeta != null ? tarjeta : new Tarjeta("Bookmark", DESCRIPCION_GENERAL, null, "/", "website"));
    }

    private Tarjeta deLibro(Libro libro) {
        String autor = libro.getAutor().getNombre() + (libro.getAnioPublicacion() != null ? ", " + libro.getAnioPublicacion() : "");
        String descripcion = libro.getSinopsis() != null ? autor + ". " + libro.getSinopsis() : autor;
        return new Tarjeta(libro.getTitulo() + " — " + libro.getAutor().getNombre(), descripcion,
                portada(libro.getPortada()), "/libro/" + libro.getIdlibro(), "book");
    }

    private Tarjeta deResena(Resena resena) {
        String texto = Boolean.TRUE.equals(resena.getTieneSpoiler()) ? "Contiene spoilers." : Objects.toString(resena.getTexto(), "");
        String estrellas = estrellas(resena.getPuntuacion());
        return new Tarjeta("Reseña de «" + resena.getLibro().getTitulo() + "» por " + resena.getUsuario().getNombre(),
                (estrellas.isEmpty() ? "" : estrellas + " · ") + texto,
                portada(resena.getLibro().getPortada()), "/resena/" + resena.getIdresena(), "article");
    }

    private Tarjeta deLista(Lista lista) {
        String descripcion = lista.getDescripcion();
        if (descripcion == null || descripcion.isBlank()) {
            int total = lista.getLibros().size();
            descripcion = total + (total == 1 ? " libro: " : " libros: ") + lista.getLibros().stream()
                    .map(Libro::getTitulo).sorted().limit(4).collect(Collectors.joining(", ")) + (total > 4 ? "…" : "");
        }
        String imagen = lista.getLibros().stream().map(Libro::getPortada).filter(Objects::nonNull)
                .min(Comparator.naturalOrder()).map(VistaPreviaService::portada).orElse(null);
        return new Tarjeta(lista.getNombre() + " · lista de " + lista.getUsuario().getNombre(), descripcion,
                imagen, "/lista/" + lista.getIdlista(), "website");
    }

    private Tarjeta deUsuario(Usuario usuario) {
        String descripcion = usuario.getBiografia() != null && !usuario.getBiografia().isBlank()
                ? usuario.getBiografia() : "Mira lo que lee " + usuario.getNombre() + " en Bookmark.";
        String avatar = usuario.getAvatar() != null && usuario.getAvatar().startsWith("https://") ? usuario.getAvatar() : null;
        return new Tarjeta(usuario.getNombre() + " en Bookmark", descripcion, avatar, "/usuario/" + usuario.getIdusuario(), "profile");
    }

    private String html(Tarjeta t) {
        String url = frontendUrl + t.ruta();
        boolean imagenPropia = t.imagen() != null;
        String imagen = imagenPropia ? t.imagen() : frontendUrl + "/og.png";
        String titulo = escapar(t.titulo()), descripcion = escapar(recortar(t.descripcion(), 200));
        return "<!doctype html><html lang=\"es\"><head><meta charset=\"utf-8\">"
                + "<title>" + titulo + "</title>"
                + "<meta name=\"description\" content=\"" + descripcion + "\">"
                + "<link rel=\"canonical\" href=\"" + escapar(url) + "\">"
                + "<meta property=\"og:site_name\" content=\"Bookmark\">"
                + "<meta property=\"og:locale\" content=\"es_ES\">"
                + "<meta property=\"og:type\" content=\"" + t.tipo() + "\">"
                + "<meta property=\"og:title\" content=\"" + titulo + "\">"
                + "<meta property=\"og:description\" content=\"" + descripcion + "\">"
                + "<meta property=\"og:url\" content=\"" + escapar(url) + "\">"
                + "<meta property=\"og:image\" content=\"" + escapar(imagen) + "\">"
                + (imagenPropia ? "" : "<meta property=\"og:image:width\" content=\"1200\"><meta property=\"og:image:height\" content=\"630\">")
                + "<meta name=\"twitter:card\" content=\"" + (imagenPropia ? "summary" : "summary_large_image") + "\">"
                + "</head><body><a href=\"" + escapar(url) + "\">" + titulo + "</a></body></html>";
    }

    static String portada(String url) {
        if (url == null) return null;
        return url.replace("http://", "https://").replace("&edge=curl", "");
    }

    static String estrellas(BigDecimal puntuacion) {
        if (puntuacion == null || puntuacion.signum() <= 0) return "";
        int enteras = puntuacion.intValue();
        boolean media = puntuacion.remainder(BigDecimal.ONE).signum() != 0;
        return "★".repeat(enteras) + (media ? "½" : "");
    }

    static String recortar(String texto, int max) {
        String limpio = texto.replaceAll("\\s+", " ").trim();
        if (limpio.length() <= max) return limpio;
        int corte = limpio.lastIndexOf(' ', max);
        return limpio.substring(0, corte > max / 2 ? corte : max) + "…";
    }

    private static String escapar(String texto) {
        return HtmlUtils.htmlEscape(texto, "UTF-8");
    }
}
