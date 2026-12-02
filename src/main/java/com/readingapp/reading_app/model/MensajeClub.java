package com.readingapp.reading_app.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "mensaje_club", indexes = {
        @Index(name = "idx_mensaje_club_lectura", columnList = "idlectura, fecha")})
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class MensajeClub {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idmensaje;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idlectura", nullable = false)
    private LecturaClub lectura;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idusuario", nullable = false)
    private Usuario usuario;

    @Column(nullable = false, length = 2000)
    private String texto;

    @Column(name = "tiene_spoiler", nullable = false)
    @Builder.Default
    private Boolean tieneSpoiler = false;

    @Column(nullable = false)
    private Instant fecha;
}
