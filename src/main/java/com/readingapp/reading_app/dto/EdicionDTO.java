package com.readingapp.reading_app.dto;

import jakarta.validation.constraints.Pattern;
import lombok.*;

public class EdicionDTO {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Response {
        private String idExterno;
        private String titulo;
        private String editorial;
        private Integer anioPublicacion;
        private Integer numPaginas;
        private String portada;
        private String idioma;
        private String isbn;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class ElegirRequest {
        @Pattern(regexp = "^[A-Za-z0-9_-]{1,100}$", message = "Edición no válida")
        private String idExterno;
    }
}
