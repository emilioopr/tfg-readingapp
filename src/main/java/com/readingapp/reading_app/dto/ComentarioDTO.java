package com.readingapp.reading_app.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

public class ComentarioDTO {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class CreateRequest {
        @NotBlank(message = "El comentario no puede estar vacío")
        @Size(max = 1000, message = "El comentario no puede superar los 1000 caracteres")
        private String texto;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Response {
        private Long idcomentario;
        private Long idresena;
        private Long idusuario;
        private String nombreUsuario;
        private String avatarUsuario;
        private String texto;
        private String fecha;
    }
}
