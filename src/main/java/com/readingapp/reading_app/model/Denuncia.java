package com.readingapp.reading_app.model;

import com.readingapp.reading_app.model.enums.EstadoDenuncia;
import com.readingapp.reading_app.model.enums.MotivoDenuncia;
import com.readingapp.reading_app.model.enums.TipoDenuncia;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "denuncia", indexes = {
        @Index(name = "idx_denuncia_estado", columnList = "estado, tipo, idcontenido")})
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Denuncia {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long iddenuncia;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idusuario_denunciante", nullable = false)
    private Usuario denunciante;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoDenuncia tipo;

    @Column(nullable = false)
    private Long idcontenido;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private MotivoDenuncia motivo;

    @Column(length = 500)
    private String comentario;

    @Column(nullable = false)
    private Instant fecha;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoDenuncia estado;
}
