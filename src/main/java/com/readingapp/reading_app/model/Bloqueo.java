package com.readingapp.reading_app.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "bloqueo", indexes = {
        @Index(name = "idx_bloqueo_bloqueado", columnList = "idusuario_bloqueado")})
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Bloqueo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idbloqueo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idusuario_bloqueador", nullable = false)
    private Usuario bloqueador;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idusuario_bloqueado", nullable = false)
    private Usuario bloqueado;

    @Column(nullable = false)
    private Instant fecha;
}
