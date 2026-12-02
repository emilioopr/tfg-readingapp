package com.readingapp.reading_app.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "club")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Club {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idclub;

    @Column(nullable = false, length = 80)
    private String nombre;

    @Column(length = 500)
    private String descripcion;

    @Column(name = "es_publico", nullable = false)
    @Builder.Default
    private Boolean esPublico = true;

    @Column(nullable = false, unique = true, length = 32)
    private String codigo;

    @Column(name = "fecha_creacion", nullable = false)
    private Instant fechaCreacion;
}
