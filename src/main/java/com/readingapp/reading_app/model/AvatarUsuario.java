package com.readingapp.reading_app.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "avatar_usuario")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class AvatarUsuario {
    @Id
    private Long idusuario;

    @Column(nullable = false)
    private byte[] datos;

    @Column(nullable = false, length = 20)
    private String tipo;
}
