package com.readingapp.reading_app.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "edicion", indexes = {
        @Index(name = "idx_edicion_libro", columnList = "idlibro")})
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Edicion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idedicion;

    @Column(nullable = false, unique = true, length = 100)
    private String idapiexterna;

    @Column(nullable = false, length = 300)
    private String titulo;

    @Column(length = 200)
    private String editorial;

    @Column(name = "anio_publicacion")
    private Integer anioPublicacion;

    @Column(name = "num_paginas")
    private Integer numPaginas;

    @Column(length = 20)
    private String isbn;

    @Column(length = 500)
    private String portada;

    @Column(length = 10)
    private String idioma;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idlibro", nullable = false)
    private Libro libro;
}
