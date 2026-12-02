package com.readingapp.reading_app.model.enums;

import java.text.Normalizer;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

public enum Categoria {
    COMIC("Cómic y novela gráfica", "comic", "comics", "graphic novel", "novela grafica", "manga"),
    JUVENIL("Infantil y juvenil", "infantil", "juvenil", "juvenile", "young adult", "children"),
    POESIA("Poesía y teatro", "poesia", "poetry", "poemas", "teatro", "theater", "drama"),
    TERROR("Terror", "terror", "horror", "ghost", "vampire", "zombie"),
    CIENCIA_FICCION("Ciencia ficción", "ciencia ficcion", "science fiction", "distopia", "dystopia", "space opera", "alien"),
    FANTASIA("Fantasía", "fantasia", "fantasy", "dragon", "magic", "imaginary"),
    BIOGRAFIA("Biografías y memorias", "biografia", "biography", "autobiography", "memoir", "memorias"),
    HISTORICA("Novela histórica", "novela historica", "historical"),
    MISTERIO("Misterio y thriller", "misterio", "mystery", "thriller", "suspense", "crime", "detective",
            "murder", "policiaca", "novela negra", "delitos"),
    ROMANTICA("Romántica", "romantica", "romance", "love stories"),
    CLASICOS("Clásicos", "clasicos", "clasica", "clasico", "classics", "literary collections", "epic"),
    NARRATIVA("Narrativa contemporánea", "narrativa", "novela", "fiction", "ficcion", "literatura", "literature",
            "short stories", "cuentos", "stories"),
    HISTORIA("Historia", "historia", "history", "holy roman empire", "courts and courtiers"),
    ENSAYO("Ensayo y pensamiento", "ensayo", "essay", "filosofia", "philosophy", "pensamiento", "religion",
            "literary criticism", "social science", "sociology", "political", "feminism", "language arts", "education"),
    AUTOAYUDA("Psicología y desarrollo personal", "psicologia", "psychology", "self-help", "autoayuda",
            "desarrollo personal", "body, mind", "conduct of life", "success"),
    NEGOCIOS("Economía y empresa", "business", "economics", "economia", "empresa", "management", "finanzas",
            "investment"),
    CIENCIA("Ciencia y divulgación", "ciencia", "science", "divulgacion", "nature", "astronomy", "medic",
            "mathematics", "technology", "computers", "engineering"),
    ESTILO("Estilo de vida", "cooking", "cocina", "travel", "viajes", "art", "arte", "music", "musica", "sports",
            "deporte", "games", "crafts", "hobbies", "house & home", "photography", "gardening", "health & fitness");

    private final String nombre;
    private final List<String> claves;

    Categoria(String nombre, String... claves) {
        this.nombre = nombre;
        this.claves = List.of(claves);
    }

    public String getNombre() {
        return nombre;
    }

    public String getSlug() {
        return name().toLowerCase().replace('_', '-');
    }

    public static Optional<Categoria> de(String genero) {
        if (genero == null || genero.isBlank()) return Optional.empty();
        String g = normalizar(genero);
        return Arrays.stream(values())
                .filter(c -> c.claves.stream().anyMatch(clave -> contienePalabra(g, clave)))
                .findFirst();
    }

    public static Optional<Categoria> porSlug(String slug) {
        return Arrays.stream(values()).filter(c -> c.getSlug().equalsIgnoreCase(slug)).findFirst();
    }

    private static boolean contienePalabra(String texto, String clave) {
        int i = texto.indexOf(clave);
        while (i >= 0) {
            if (i == 0 || !Character.isLetter(texto.charAt(i - 1))) return true;
            i = texto.indexOf(clave, i + 1);
        }
        return false;
    }

    private static String normalizar(String texto) {
        return Normalizer.normalize(texto, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase();
    }
}
