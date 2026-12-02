package com.readingapp.reading_app.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "token_recuperacion", indexes = {
        @Index(name = "idx_token_recuperacion_usuario", columnList = "idusuario")})
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class TokenRecuperacion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idtoken;

    @Column(nullable = false, unique = true, length = 64)
    private String hash;

    @Column(nullable = false)
    private Instant caduca;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idusuario", nullable = false)
    private Usuario usuario;
}
