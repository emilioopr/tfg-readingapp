package com.readingapp.reading_app.dto;

import com.readingapp.reading_app.model.enums.MotivoDenuncia;
import com.readingapp.reading_app.model.enums.TipoDenuncia;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.util.List;
import java.util.Map;

public class ModeracionDTO {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class DenunciaRequest {
        @NotNull(message = "Falta el tipo de contenido")
        private TipoDenuncia tipo;
        @NotNull(message = "Falta el contenido")
        private Long idcontenido;
        @NotNull(message = "Elige un motivo")
        private MotivoDenuncia motivo;
        @Size(max = 500, message = "El comentario no puede superar los 500 caracteres")
        private String comentario;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Pendiente {
        private TipoDenuncia tipo;
        private Long idcontenido;
        private Long idautor;
        private String autor;
        private Boolean autorSuspendido;
        private String texto;
        private String enlace;
        private Integer numDenuncias;
        private Map<MotivoDenuncia, Long> motivos;
        private List<String> comentarios;
        private String primera;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Bloqueado {
        private Long idusuario;
        private String nombre;
        private String avatar;
        private String fecha;
    }
}
