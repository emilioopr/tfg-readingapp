package com.readingapp.reading_app.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "lectura_club", indexes = {
        @Index(name = "idx_lectura_club_club", columnList = "idclub, creada")})
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class LecturaClub {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idlectura;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idclub", nullable = false)
    private Club club;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idlibro", nullable = false)
    private Libro libro;

    @Column(name = "fecha_inicio", nullable = false)
    private LocalDate fechaInicio;

    @Column(name = "fecha_fin")
    private LocalDate fechaFin;

    @Column(nullable = false)
    private Instant creada;
}
