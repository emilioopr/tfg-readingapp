package com.readingapp.reading_app.model;

import com.readingapp.reading_app.model.enums.RolUsuario;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "usuario")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idusuario;

    @Column(nullable = false, length = 150,unique = true)
    private String nombre;

    @Column(nullable = false, unique = true, length = 255)
    private String email;

    @Column(columnDefinition = "TEXT")
    private String biografia;

    @Column(length = 500)
    private String avatar;

    @Column(nullable = false, length = 255)
    private String password;

    @Column(name = "fecha_alta", nullable = false)
    private LocalDate fechaAlta = LocalDate.now();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private RolUsuario rol = RolUsuario.USER;

    @Column(name = "protectores_racha")
    private Integer protectoresRacha;

    @Column(name = "mejor_racha")
    private Integer mejorRacha;

    @Column(name = "fecha_ultimo_protector")
    private LocalDate fechaUltimoProtector;

    @Column(name = "racha_renuncia")
    private LocalDate rachaRenuncia;

    @Column(name = "inicio_sesion_lectura")
    private LocalDateTime inicioSesionLectura;

    @Column(name = "credenciales_cambiadas")
    private Instant credencialesCambiadas;

    @Column(name = "terminos_aceptados")
    private Instant terminosAceptados;

    @Column(nullable = false, columnDefinition = "boolean default false")
    @Builder.Default
    private Boolean suspendido = false;

    @Column(name = "email_verificado", nullable = false)
    @Builder.Default
    private Boolean emailVerificado = false;

    @Column(name = "token_verificacion", unique = true, length = 64)
    private String tokenVerificacion;

    @ElementCollection
    @CollectionTable(name = "usuario_dia_protegido", joinColumns = @JoinColumn(name = "idusuario"))
    @Column(name = "fecha")
    @Builder.Default
    private Set<LocalDate> diasProtegidos = new HashSet<>();

    @ManyToMany
    @JoinTable(
            name = "sigue",
            joinColumns = @JoinColumn(name = "idusuario_seguidor"),
            inverseJoinColumns = @JoinColumn(name = "idusuario_seguido"),
            indexes = @Index(name = "idx_sigue_seguido", columnList = "idusuario_seguido")
    )
    @Builder.Default
    private Set<Usuario> seguidos = new HashSet<>();

    @ManyToMany(mappedBy = "seguidos")
    @Builder.Default
    private Set<Usuario> seguidoresList = new HashSet<>();

    @ManyToMany
    @JoinTable(
            name = "sigue_autor",
            joinColumns = @JoinColumn(name = "idusuario"),
            inverseJoinColumns = @JoinColumn(name = "idautor"),
            indexes = @Index(name = "idx_sigue_autor_autor", columnList = "idautor")
    )
    private Set<Autor> autoresSeguidos = new HashSet<>();

    @ManyToMany
    @JoinTable(
            name = "favorito",
            joinColumns = @JoinColumn(name = "idusuario"),
            inverseJoinColumns = @JoinColumn(name = "idlibro"),
            indexes = @Index(name = "idx_favorito_libro", columnList = "idlibro")
    )
    private Set<Libro> librosFavoritos = new HashSet<>();

    @ManyToMany
    @JoinTable(
            name = "likea",
            joinColumns = @JoinColumn(name = "idusuario"),
            inverseJoinColumns = @JoinColumn(name = "idresena"),
            indexes = @Index(name = "idx_likea_resena", columnList = "idresena")
    )
    private Set<Resena> resenasLikeadas = new HashSet<>();

    @ManyToMany
    @JoinTable(
            name = "cita_guardada",
            joinColumns = @JoinColumn(name = "idusuario"),
            inverseJoinColumns = @JoinColumn(name = "idanotacion"),
            indexes = @Index(name = "idx_cita_guardada_anotacion", columnList = "idanotacion")
    )
    private Set<Anotacion> citasGuardadas = new HashSet<>();

    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL)
    private List<Resena> resenas = new ArrayList<>();

    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL)
    private List<Anotacion> anotaciones = new ArrayList<>();

    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL)
    private List<Lista> listas = new ArrayList<>();

    @OneToMany(mappedBy = "creador", cascade = CascadeType.ALL)
    private List<Reto> retos = new ArrayList<>();

    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL)
    private List<Seguimiento> seguimientos = new ArrayList<>();

    @OneToMany(mappedBy = "emisor", cascade = CascadeType.ALL)
    private List<Recomendacion> recomendacionesEnviadas = new ArrayList<>();

    @OneToMany(mappedBy = "receptor", cascade = CascadeType.ALL)
    private List<Recomendacion> recomendacionesRecibidas = new ArrayList<>();

    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL)
    private List<Notificacion> notificaciones = new ArrayList<>();
}
