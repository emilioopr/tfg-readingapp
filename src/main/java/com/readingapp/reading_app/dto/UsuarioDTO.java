package com.readingapp.reading_app.dto;

import jakarta.validation.constraints.*;
import lombok.*;

public class UsuarioDTO {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class RegistroRequest {
        @NotBlank(message = "El nombre es obligatorio")
        @Size(max = 50, message = "El nombre no puede superar los 50 caracteres")
        private String nombre;

        @NotBlank(message = "El email es obligatorio")
        @Email(message = "El email no es válido")
        private String email;

        @NotBlank(message = "La contraseña es obligatoria")
        @Size(min = 8, message = "La contraseña debe tener al menos 8 caracteres")
        private String password;

        @NotNull(message = "Debes aceptar los términos de uso y la política de privacidad")
        @AssertTrue(message = "Debes aceptar los términos de uso y la política de privacidad")
        private Boolean aceptaTerminos;

        /** Nombre de quien compartió el enlace de invitación (opcional). */
        @Size(max = 150)
        private String invitadoPor;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class UpdateRequest {
        @Size(min = 1, max = 50, message = "El nombre debe tener entre 1 y 50 caracteres")
        private String nombre;
        @Size(max = 500, message = "La biografía no puede superar los 500 caracteres")
        private String biografia;
        @Size(max = 500, message = "La URL del avatar no puede superar los 500 caracteres")
        @Pattern(regexp = "^$|^https://\\S+$", message = "El avatar debe ser una URL que empiece por https://")
        private String avatar;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class CambiarPasswordRequest {
        @NotBlank(message = "La contraseña actual es obligatoria")
        private String actual;
        @NotBlank(message = "La nueva contraseña es obligatoria")
        @Size(min = 8, message = "La contraseña debe tener al menos 8 caracteres")
        private String nueva;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class EliminarCuentaRequest {
        @NotBlank(message = "La contraseña es obligatoria")
        private String password;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Response {
        private Long idusuario;
        private String nombre;
        private String biografia;
        private String avatar;
        private String fechaAlta;
        private Integer seguidores;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class PerfilResponse {
        private Long idusuario;
        private String nombre;
        private String biografia;
        private String avatar;
        private Long librosLeidos;
        private Long paginasLeidas;
        private Long resenasEscritas;
    }
}
