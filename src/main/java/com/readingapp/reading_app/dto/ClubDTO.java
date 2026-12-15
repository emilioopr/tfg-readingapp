package com.readingapp.reading_app.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class ClubDTO {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class ClubRequest {
        @NotBlank(message = "El nombre es obligatorio")
        @Size(max = 80, message = "El nombre no puede superar los 80 caracteres")
        private String nombre;
        @Size(max = 500, message = "La descripción no puede superar los 500 caracteres")
        private String descripcion;
        private Boolean esPublico;
        private Long idlibro;
        private LocalDate fechaFin;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class LecturaRequest {
        @NotNull(message = "Elige un libro")
        private Long idlibro;
        private LocalDate fechaFin;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class MensajeRequest {
        @NotBlank(message = "El mensaje no puede estar vacío")
        @Size(max = 2000, message = "El mensaje no puede superar los 2000 caracteres")
        private String texto;
        private Boolean tieneSpoiler;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Lectura {
        private Long idlectura;
        private Long idlibro;
        private String titulo;
        private String portada;
        private String nombreAutor;
        private String fechaInicio;
        private String fechaFin;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Resumen {
        private Long idclub;
        private String nombre;
        private String descripcion;
        private Boolean esPublico;
        private Long numMiembros;
        private Lectura lecturaActual;
        private String miRol;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Miembro {
        private Long idusuario;
        private String nombre;
        private String avatar;
        private String rol;
        private String estado;
        private Integer pagina;
        private Integer totalPaginas;
        private Double porcentaje;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Detalle {
        private Long idclub;
        private String nombre;
        private String descripcion;
        private Boolean esPublico;
        private String codigo;
        private Long numMiembros;
        private String miRol;
        private Lectura lecturaActual;
        private List<Lectura> lecturasAnteriores;
        private List<Miembro> miembros;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class AmigoLector {
        private Long idusuario;
        private String nombre;
        private String avatar;
        private String estado;
        // Su nota del libro (de su reseña pública o de su valoración), o null si no lo ha puntuado
        private BigDecimal nota;
        private Long idresena;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SocialLibro {
        private List<AmigoLector> amigos;
        private List<Resumen> clubs;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Mensaje {
        private Long idmensaje;
        private Long idusuario;
        private String nombreUsuario;
        private String avatarUsuario;
        private String texto;
        private Boolean tieneSpoiler;
        private String fecha;
    }
}
