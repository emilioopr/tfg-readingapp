package com.readingapp.reading_app.model;

import com.readingapp.reading_app.model.enums.RolClub;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "miembro_club", indexes = {
        @Index(name = "idx_miembro_club_usuario", columnList = "idusuario")})
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class MiembroClub {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idmiembro;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idclub", nullable = false)
    private Club club;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idusuario", nullable = false)
    private Usuario usuario;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RolClub rol;

    @Column(name = "fecha_union", nullable = false)
    private Instant fechaUnion;
}
