package com.readingapp.reading_app.dto;

import jakarta.validation.constraints.*;
import lombok.*;

public class AuthDTO {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class LoginRequest {
        @NotBlank(message = "El email es obligatorio")
        @Email(message = "El email no es válido")
        private String email;

        @NotBlank(message = "La contraseña es obligatoria")
        private String password;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class RecuperarRequest {
        @NotBlank(message = "El email es obligatorio")
        @Email(message = "El email no es válido")
        private String email;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class RestablecerRequest {
        @NotBlank(message = "El enlace no es válido")
        @Size(max = 100, message = "El enlace no es válido")
        private String token;

        @NotBlank(message = "La contraseña es obligatoria")
        @Size(min = 8, message = "La contraseña debe tener al menos 8 caracteres")
        private String password;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class AuthResponse {
        private String token;
        private Long idusuario;
        private String nombre;
        private String email;
        private String rol;
        private Boolean emailVerificado;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class VerificarRequest {
        @NotBlank(message = "El enlace no es válido")
        @Size(max = 100, message = "El enlace no es válido")
        private String token;
    }
}
