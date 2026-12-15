package com.readingapp.reading_app.service;

import com.readingapp.reading_app.config.SecurityUtils;
import com.readingapp.reading_app.dto.ClubDTO;
import com.readingapp.reading_app.model.*;
import com.readingapp.reading_app.model.enums.EstadoLectura;
import com.readingapp.reading_app.model.enums.RolClub;
import com.readingapp.reading_app.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Base64;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ClubService {

    private static final int MAX_MIEMBROS = 200;

    private final ClubRepository clubRepository;
    private final MiembroClubRepository miembroRepository;
    private final LecturaClubRepository lecturaRepository;
    private final MensajeClubRepository mensajeRepository;
    private final UsuarioRepository usuarioRepository;
    private final LibroRepository libroRepository;
    private final SeguimientoRepository seguimientoRepository;
    private final ResenaRepository resenaRepository;
    private final ValoracionRepository valoracionRepository;
    private final NotificacionService notificacionService;
    private final SecureRandom aleatorio = new SecureRandom();

    @Transactional
    public ClubDTO.Detalle crear(Long idusuario, ClubDTO.ClubRequest request) {
        Club club = clubRepository.save(Club.builder()
                .nombre(request.getNombre().trim())
                .descripcion(textoONulo(request.getDescripcion()))
                .esPublico(!Boolean.FALSE.equals(request.getEsPublico()))
                .codigo(nuevoCodigo())
                .fechaCreacion(Instant.now())
                .build());
        miembroRepository.save(MiembroClub.builder().club(club).usuario(buscarUsuario(idusuario))
                .rol(RolClub.ADMIN).fechaUnion(Instant.now()).build());
        if (request.getIdlibro() != null) iniciarLectura(club, request.getIdlibro(), request.getFechaFin(), idusuario);
        return detalle(idusuario, club.getIdclub());
    }

    @Transactional(readOnly = true)
    public List<ClubDTO.Resumen> misClubs(Long idusuario) {
        return miembroRepository.findByUsuarioIdusuarioOrderByFechaUnionDesc(idusuario).stream()
                .map(m -> resumen(m.getClub(), m.getRol())).toList();
    }

    @Transactional(readOnly = true)
    public List<ClubDTO.Resumen> publicos(Long idusuario) {
        return clubRepository.findTop50ByEsPublicoTrueOrderByFechaCreacionDesc().stream()
                .map(c -> resumen(c, miembro(c.getIdclub(), idusuario).map(MiembroClub::getRol).orElse(null))).toList();
    }

    @Transactional(readOnly = true)
    public ClubDTO.Detalle detalle(Long idusuario, Long idclub) {
        Club club = buscarClub(idclub);
        Optional<MiembroClub> yo = miembro(idclub, idusuario);
        if (!club.getEsPublico() && yo.isEmpty() && !SecurityUtils.esAdmin()) {
            throw new AccessDeniedException("Este club es privado: necesitas el enlace de invitación para entrar");
        }
        List<LecturaClub> lecturas = lecturaRepository.findByClubIdclubOrderByCreadaDesc(idclub);
        LecturaClub actual = lecturas.isEmpty() ? null : lecturas.getFirst();
        List<MiembroClub> miembros = miembroRepository.findByClubIdclubOrderByFechaUnionAsc(idclub);
        return ClubDTO.Detalle.builder()
                .idclub(club.getIdclub())
                .nombre(club.getNombre())
                .descripcion(club.getDescripcion())
                .esPublico(club.getEsPublico())
                .codigo(yo.isPresent() ? club.getCodigo() : null)
                .numMiembros((long) miembros.size())
                .miRol(yo.map(m -> m.getRol().name()).orElse(null))
                .lecturaActual(actual == null ? null : toLectura(actual))
                .lecturasAnteriores(lecturas.stream().skip(1).map(this::toLectura).toList())
                .miembros(miembros.stream().map(m -> toMiembro(m, actual)).toList())
                .build();
    }

    @Transactional(readOnly = true)
    public ClubDTO.SocialLibro socialDeLibro(Long idusuario, Long idlibro) {
        List<ClubDTO.AmigoLector> amigos = idusuario == null ? List.of()
                : seguimientoRepository.findUltimosDeSeguidosParaLibro(idusuario, idlibro).stream()
                .map(s -> {
                    Long id = s.getUsuario().getIdusuario();
                    Resena resena = resenaRepository.findFirstByUsuarioIdusuarioAndLibroIdlibroAndEsPublicaTrueOrderByFechaCreacionDesc(id, idlibro).orElse(null);
                    BigDecimal nota = resena != null ? resena.getPuntuacion()
                            : valoracionRepository.findByUsuarioIdusuarioAndLibroIdlibro(id, idlibro).map(Valoracion::getPuntuacion).orElse(null);
                    return ClubDTO.AmigoLector.builder()
                            .idusuario(id)
                            .nombre(s.getUsuario().getNombre())
                            .avatar(s.getUsuario().getAvatar())
                            .estado(s.getEstado().name())
                            .nota(nota)
                            .idresena(resena != null ? resena.getIdresena() : null)
                            .build();
                })
                .toList();
        List<ClubDTO.Resumen> clubs = lecturaRepository.findActualesDeLibro(idlibro).stream()
                .map(LecturaClub::getClub)
                .map(c -> resumen(c, miembro(c.getIdclub(), idusuario).map(MiembroClub::getRol).orElse(null)))
                .filter(r -> r.getEsPublico() || r.getMiRol() != null)
                .toList();
        return ClubDTO.SocialLibro.builder().amigos(amigos).clubs(clubs).build();
    }

    @Transactional
    public void editar(Long idusuario, Long idclub, ClubDTO.ClubRequest request) {
        exigirAdmin(idclub, idusuario);
        Club club = buscarClub(idclub);
        club.setNombre(request.getNombre().trim());
        club.setDescripcion(textoONulo(request.getDescripcion()));
        if (request.getEsPublico() != null) club.setEsPublico(request.getEsPublico());
    }

    @Transactional
    public void eliminar(Long idusuario, Long idclub) {
        exigirAdmin(idclub, idusuario);
        clubRepository.delete(buscarClub(idclub));
    }

    @Transactional
    public void unirse(Long idusuario, Long idclub) {
        Club club = buscarClub(idclub);
        if (!club.getEsPublico()) throw new AccessDeniedException("Este club es privado: necesitas el enlace de invitación");
        agregar(club, idusuario);
    }

    @Transactional
    public Long unirsePorCodigo(Long idusuario, String codigo) {
        Club club = clubRepository.findByCodigo(codigo)
                .orElseThrow(() -> new EntityNotFoundException("La invitación no es válida o el club ya no existe"));
        agregar(club, idusuario);
        return club.getIdclub();
    }

    @Transactional
    public void salir(Long idusuario, Long idclub) {
        MiembroClub yo = miembro(idclub, idusuario)
                .orElseThrow(() -> new IllegalArgumentException("No eres miembro de este club"));
        miembroRepository.delete(yo);
        miembroRepository.flush();
        List<MiembroClub> resto = miembroRepository.findByClubIdclubOrderByFechaUnionAsc(idclub);
        if (resto.isEmpty()) {
            clubRepository.deleteById(idclub);
        } else if (resto.stream().noneMatch(m -> m.getRol() == RolClub.ADMIN)) {
            resto.getFirst().setRol(RolClub.ADMIN);
        }
    }

    @Transactional
    public void expulsar(Long idusuario, Long idclub, Long idexpulsado) {
        exigirAdmin(idclub, idusuario);
        if (idusuario.equals(idexpulsado)) throw new IllegalArgumentException("Para irte del club, usa «Salir del club»");
        MiembroClub miembro = miembro(idclub, idexpulsado)
                .orElseThrow(() -> new EntityNotFoundException("No es miembro de este club"));
        if (miembro.getRol() == RolClub.ADMIN) throw new IllegalArgumentException("No puedes expulsar a otro administrador");
        miembroRepository.delete(miembro);
    }

    @Transactional
    public ClubDTO.Lectura nuevaLectura(Long idusuario, Long idclub, ClubDTO.LecturaRequest request) {
        exigirAdmin(idclub, idusuario);
        return toLectura(iniciarLectura(buscarClub(idclub), request.getIdlibro(), request.getFechaFin(), idusuario));
    }

    @Transactional(readOnly = true)
    public List<ClubDTO.Mensaje> mensajes(Long idusuario, Long idlectura) {
        LecturaClub lectura = buscarLectura(idlectura);
        Club club = lectura.getClub();
        if (!club.getEsPublico() && miembro(club.getIdclub(), idusuario).isEmpty() && !SecurityUtils.esAdmin()) {
            throw new AccessDeniedException("Este club es privado");
        }
        return mensajeRepository.findByLecturaIdlecturaOrderByFechaAsc(idlectura).stream().map(this::toMensaje).toList();
    }

    @Transactional
    public ClubDTO.Mensaje escribir(Long idusuario, Long idlectura, ClubDTO.MensajeRequest request) {
        LecturaClub lectura = buscarLectura(idlectura);
        if (miembro(lectura.getClub().getIdclub(), idusuario).isEmpty()) {
            throw new AccessDeniedException("Únete al club para participar en el debate");
        }
        return toMensaje(mensajeRepository.save(MensajeClub.builder()
                .lectura(lectura).usuario(buscarUsuario(idusuario)).texto(request.getTexto().trim())
                .tieneSpoiler(Boolean.TRUE.equals(request.getTieneSpoiler())).fecha(Instant.now()).build()));
    }

    @Transactional
    public void borrarMensaje(Long idusuario, Long idmensaje) {
        MensajeClub mensaje = mensajeRepository.findById(idmensaje)
                .orElseThrow(() -> new EntityNotFoundException("Mensaje no encontrado"));
        if (!idusuario.equals(mensaje.getUsuario().getIdusuario())) {
            exigirAdmin(mensaje.getLectura().getClub().getIdclub(), idusuario);
        }
        mensajeRepository.delete(mensaje);
    }

    private void agregar(Club club, Long idusuario) {
        if (miembro(club.getIdclub(), idusuario).isPresent()) return;
        if (miembroRepository.countByClubIdclub(club.getIdclub()) >= MAX_MIEMBROS) {
            throw new IllegalArgumentException("El club está completo");
        }
        miembroRepository.save(MiembroClub.builder().club(club).usuario(buscarUsuario(idusuario))
                .rol(RolClub.MIEMBRO).fechaUnion(Instant.now()).build());
    }

    private LecturaClub iniciarLectura(Club club, Long idlibro, LocalDate fechaFin, Long idusuario) {
        Libro libro = libroRepository.findById(idlibro).orElseThrow(() -> new EntityNotFoundException("Libro no encontrado"));
        if (fechaFin != null && fechaFin.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("La fecha límite no puede ser anterior a hoy");
        }
        LecturaClub lectura = lecturaRepository.save(LecturaClub.builder().club(club).libro(libro)
                .fechaInicio(LocalDate.now()).fechaFin(fechaFin).creada(Instant.now()).build());
        Usuario quien = buscarUsuario(idusuario);
        for (MiembroClub m : miembroRepository.findByClubIdclubOrderByFechaUnionAsc(club.getIdclub())) {
            if (!m.getUsuario().getIdusuario().equals(idusuario)) {
                notificacionService.crearNotificacionLecturaClub(club, libro, m.getUsuario(), quien);
            }
        }
        return lectura;
    }

    private void exigirAdmin(Long idclub, Long idusuario) {
        boolean admin = miembro(idclub, idusuario).map(m -> m.getRol() == RolClub.ADMIN).orElse(false);
        if (!admin && !SecurityUtils.esAdmin()) {
            throw new AccessDeniedException("Solo los administradores del club pueden hacer esto");
        }
    }

    private Optional<MiembroClub> miembro(Long idclub, Long idusuario) {
        return idusuario == null ? Optional.empty() : miembroRepository.findByClubIdclubAndUsuarioIdusuario(idclub, idusuario);
    }

    private ClubDTO.Resumen resumen(Club club, RolClub rol) {
        return ClubDTO.Resumen.builder()
                .idclub(club.getIdclub())
                .nombre(club.getNombre())
                .descripcion(club.getDescripcion())
                .esPublico(club.getEsPublico())
                .numMiembros(miembroRepository.countByClubIdclub(club.getIdclub()))
                .lecturaActual(lecturaRepository.findFirstByClubIdclubOrderByCreadaDesc(club.getIdclub()).map(this::toLectura).orElse(null))
                .miRol(rol == null ? null : rol.name())
                .build();
    }

    private ClubDTO.Lectura toLectura(LecturaClub l) {
        return ClubDTO.Lectura.builder()
                .idlectura(l.getIdlectura())
                .idlibro(l.getLibro().getIdlibro())
                .titulo(l.getLibro().getTitulo())
                .portada(l.getLibro().getPortada())
                .nombreAutor(l.getLibro().getAutor().getNombre())
                .fechaInicio(l.getFechaInicio().toString())
                .fechaFin(l.getFechaFin() == null ? null : l.getFechaFin().toString())
                .build();
    }

    private ClubDTO.Miembro toMiembro(MiembroClub m, LecturaClub actual) {
        Usuario u = m.getUsuario();
        ClubDTO.Miembro.MiembroBuilder miembro = ClubDTO.Miembro.builder()
                .idusuario(u.getIdusuario()).nombre(u.getNombre()).avatar(u.getAvatar()).rol(m.getRol().name());
        if (actual != null) {
            seguimientoRepository.findTopByUsuarioIdusuarioAndLibroIdlibroOrderByIdseguimientoDesc(u.getIdusuario(), actual.getLibro().getIdlibro())
                    .ifPresent(s -> {
                        Integer total = s.getEdicion() != null && s.getEdicion().getNumPaginas() != null
                                ? s.getEdicion().getNumPaginas() : actual.getLibro().getNumPaginas();
                        Double porcentaje = s.getEstado() == EstadoLectura.LEIDO ? Double.valueOf(100)
                                : total != null && total > 0 ? Math.round(s.getNumPagina() * 1000.0 / total) / 10.0 : null;
                        miembro.estado(s.getEstado().name()).pagina(s.getNumPagina()).totalPaginas(total).porcentaje(porcentaje);
                    });
        }
        return miembro.build();
    }

    private ClubDTO.Mensaje toMensaje(MensajeClub m) {
        return ClubDTO.Mensaje.builder()
                .idmensaje(m.getIdmensaje())
                .idusuario(m.getUsuario().getIdusuario())
                .nombreUsuario(m.getUsuario().getNombre())
                .avatarUsuario(m.getUsuario().getAvatar())
                .texto(m.getTexto())
                .tieneSpoiler(m.getTieneSpoiler())
                .fecha(m.getFecha().toString())
                .build();
    }

    private Club buscarClub(Long id) {
        return clubRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Club no encontrado"));
    }

    private LecturaClub buscarLectura(Long id) {
        return lecturaRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Lectura no encontrada"));
    }

    private Usuario buscarUsuario(Long id) {
        return usuarioRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
    }

    private String nuevoCodigo() {
        byte[] bytes = new byte[9];
        aleatorio.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static String textoONulo(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
