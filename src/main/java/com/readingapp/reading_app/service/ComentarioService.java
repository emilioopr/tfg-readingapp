package com.readingapp.reading_app.service;

import com.readingapp.reading_app.config.SecurityUtils;
import com.readingapp.reading_app.dto.ComentarioDTO;
import com.readingapp.reading_app.model.Comentario;
import com.readingapp.reading_app.model.Resena;
import com.readingapp.reading_app.model.Usuario;
import com.readingapp.reading_app.repository.BloqueoRepository;
import com.readingapp.reading_app.repository.ComentarioRepository;
import com.readingapp.reading_app.repository.ResenaRepository;
import com.readingapp.reading_app.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ComentarioService {

    private final ComentarioRepository comentarioRepository;
    private final ResenaRepository resenaRepository;
    private final UsuarioRepository usuarioRepository;
    private final BloqueoRepository bloqueoRepository;
    private final NotificacionService notificacionService;

    @Transactional(readOnly = true)
    public List<ComentarioDTO.Response> listar(Long idresena) {
        Resena resena = buscarResena(idresena);
        if (!Boolean.TRUE.equals(resena.getEsPublica())) return List.of();
        return comentarioRepository.findByResenaIdresenaOrderByFechaAsc(idresena).stream().map(this::toResponse).toList();
    }

    @Transactional
    public ComentarioDTO.Response crear(Long idusuario, Long idresena, String texto) {
        Resena resena = buscarResena(idresena);
        if (!Boolean.TRUE.equals(resena.getEsPublica())) {
            throw new IllegalArgumentException("No se puede comentar una reseña privada");
        }
        Long idautor = resena.getUsuario().getIdusuario();
        if (bloqueoRepository.existeEntre(idautor, idusuario)) {
            throw new IllegalArgumentException("No puedes comentar en esta reseña");
        }
        Usuario usuario = usuarioRepository.findById(idusuario)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
        Comentario comentario = comentarioRepository.save(Comentario.builder()
                .resena(resena).usuario(usuario).texto(texto.trim()).fecha(Instant.now()).build());
        if (!idautor.equals(idusuario)) notificacionService.crearNotificacionComentario(comentario, usuario);
        return toResponse(comentario);
    }

    @Transactional
    public void eliminar(Long idusuario, Long idcomentario) {
        Comentario comentario = comentarioRepository.findById(idcomentario)
                .orElseThrow(() -> new EntityNotFoundException("Comentario no encontrado"));
        if (!idusuario.equals(comentario.getUsuario().getIdusuario())
                && !idusuario.equals(comentario.getResena().getUsuario().getIdusuario())) {
            SecurityUtils.validarAdmin();
        }
        comentarioRepository.delete(comentario);
    }

    private Resena buscarResena(Long idresena) {
        return resenaRepository.findById(idresena).orElseThrow(() -> new EntityNotFoundException("Reseña no encontrada"));
    }

    private ComentarioDTO.Response toResponse(Comentario c) {
        return ComentarioDTO.Response.builder()
                .idcomentario(c.getIdcomentario())
                .idresena(c.getResena().getIdresena())
                .idusuario(c.getUsuario().getIdusuario())
                .nombreUsuario(c.getUsuario().getNombre())
                .avatarUsuario(c.getUsuario().getAvatar())
                .texto(c.getTexto())
                .fecha(c.getFecha().toString())
                .build();
    }
}
