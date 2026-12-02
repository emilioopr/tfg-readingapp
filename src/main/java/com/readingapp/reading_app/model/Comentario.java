package com.readingapp.reading_app.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "comentario", indexes = {
        @Index(name = "idx_comentario_resena", columnList = "idresena, fecha")})
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Comentario {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idcomentario;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idresena", nullable = false)
    private Resena resena;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idusuario", nullable = false)
    private Usuario usuario;

    @Column(nullable = false, length = 1000)
    private String texto;

    @Column(nullable = false)
    private Instant fecha;
}
