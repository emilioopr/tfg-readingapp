package com.readingapp.reading_app.service;

import com.readingapp.reading_app.dto.ModeracionDTO;
import com.readingapp.reading_app.model.Bloqueo;
import com.readingapp.reading_app.model.Usuario;
import com.readingapp.reading_app.repository.BloqueoRepository;
import com.readingapp.reading_app.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BloqueoService {

    private final BloqueoRepository bloqueoRepository;
    private final UsuarioRepository usuarioRepository;

    @Transactional
    public void bloquear(Long idyo, Long idotro) {
        if (idyo.equals(idotro)) throw new IllegalArgumentException("No puedes bloquearte a ti mismo");
        Usuario yo = buscar(idyo), otro = buscar(idotro);
        if (bloqueoRepository.findByBloqueadorIdusuarioAndBloqueadoIdusuario(idyo, idotro).isPresent()) return;

        bloqueoRepository.save(Bloqueo.builder().bloqueador(yo).bloqueado(otro).fecha(Instant.now()).build());
        yo.getSeguidos().remove(otro);
        otro.getSeguidos().remove(yo);
        usuarioRepository.save(yo);
        usuarioRepository.save(otro);
    }

    @Transactional
    public void desbloquear(Long idyo, Long idotro) {
        bloqueoRepository.findByBloqueadorIdusuarioAndBloqueadoIdusuario(idyo, idotro).ifPresent(bloqueoRepository::delete);
    }

    @Transactional(readOnly = true)
    public List<ModeracionDTO.Bloqueado> listar(Long idyo) {
        return bloqueoRepository.findByBloqueadorIdusuarioOrderByFechaDesc(idyo).stream()
                .map(b -> ModeracionDTO.Bloqueado.builder()
                        .idusuario(b.getBloqueado().getIdusuario())
                        .nombre(b.getBloqueado().getNombre())
                        .avatar(b.getBloqueado().getAvatar())
                        .fecha(b.getFecha().toString())
                        .build())
                .toList();
    }

    public void comprobarQuePuedenInteractuar(Long a, Long b) {
        if (bloqueoRepository.existeEntre(a, b)) {
            throw new IllegalArgumentException("No puedes seguir a este usuario");
        }
    }

    private Usuario buscar(Long id) {
        return usuarioRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
    }
}
