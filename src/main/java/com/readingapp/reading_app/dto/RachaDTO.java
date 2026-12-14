package com.readingapp.reading_app.dto;

import lombok.*;
import java.util.List;

public class RachaDTO {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Response {
        private Integer racha;
        private Boolean hoyCompletado;
        private Integer mejorRacha;
        private Integer protectores;
        private Boolean nuevoProtector;
        private List<Integer> insignias;
        private List<DiaSemana> semana;
        /** Días sin leer que se pueden salvar con protectores; mientras no se decida, la racha queda en pausa. Null si no hay nada que decidir */
        private Integer diasSinLeer;
        /** Último día que cuenta para la racha (null si la racha es 0) */
        private String finRacha;
        /** Días de la racha actual salvados con un protector */
        private List<String> diasProtegidos;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class DiaSemana {
        private String fecha;
        private String letra;
        private String estado;
        private Boolean esHoy;
    }
}