package com.readingapp.reading_app.config;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Los mensajes se redactan en español; si la petición pide inglés (Accept-Language: en…),
 * se devuelven traducidos con i18n/mensajes_en.json. Sin cabecera o en otro idioma, quedan en español.
 */
public final class TraductorMensajes {

    private static final Map<String, String> INGLES = cargar();

    private static final Map<String, String> ENTIDADES = Map.of(
            "Anotación", "Note", "Autor", "Author", "Libro", "Book", "Lista", "List",
            "Reseña", "Review", "Reto", "Challenge", "Usuario", "User");

    // Mensajes con datos variables: patrón en español → plantilla en inglés ($1, $2… son los grupos)
    private static final Map<Pattern, String> PATRONES = new LinkedHashMap<>();
    static {
        PATRONES.put(Pattern.compile("^(Anotación|Autor|Libro|Lista|Reseña|Reto|Usuario) no encontrad[oa] con id: (.*)$"), "%ENTIDAD% not found with id: $2");
        PATRONES.put(Pattern.compile("^Demasiados intentos fallidos\\. Inténtalo de nuevo en (\\d+) minutos?$"), "Too many failed attempts. Try again in $1 min");
        PATRONES.put(Pattern.compile("^El archivo tiene más de (\\d+) libros$"), "The file has more than $1 books");
        PATRONES.put(Pattern.compile("^Debes estar leyendo el libro antes de marcarlo como (\\w+)$"), "You need to be reading the book before marking it as $1");
        PATRONES.put(Pattern.compile("^La página debe ser mayor que (\\d+)$"), "The page must be greater than $1");
        PATRONES.put(Pattern.compile("^Ya tienes (\\d+) libros favoritos\\. Quita uno para añadir otro\\.$"), "You already have $1 favourite books. Remove one to add another.");
    }

    private TraductorMensajes() {}

    public static boolean enIngles() {
        return RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes atributos
                && enIngles(atributos.getRequest());
    }

    public static boolean enIngles(HttpServletRequest request) {
        String idioma = request.getHeader("Accept-Language");
        return idioma != null && idioma.toLowerCase().startsWith("en");
    }

    public static String traducir(String mensaje) {
        if (mensaje == null || !enIngles()) return mensaje;
        String exacto = INGLES.get(mensaje);
        if (exacto != null) return exacto;
        for (Map.Entry<Pattern, String> p : PATRONES.entrySet()) {
            Matcher m = p.getKey().matcher(mensaje);
            if (m.matches()) {
                String plantilla = p.getValue().replace("%ENTIDAD%", ENTIDADES.getOrDefault(m.group(1), m.group(1)));
                return m.replaceFirst(plantilla);
            }
        }
        return mensaje;
    }

    private static Map<String, String> cargar() {
        try (InputStream in = TraductorMensajes.class.getResourceAsStream("/i18n/mensajes_en.json")) {
            return new ObjectMapper().readValue(in, new TypeReference<>() {});
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
