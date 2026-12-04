package com.readingapp.reading_app.service;

import com.readingapp.reading_app.model.AvatarUsuario;
import com.readingapp.reading_app.model.Usuario;
import com.readingapp.reading_app.repository.AvatarUsuarioRepository;
import com.readingapp.reading_app.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;

@Service
@RequiredArgsConstructor
public class AvatarService {

    // El navegador ya la manda a 256×256 en WebP (~20 KB); el margen cubre JPEG de navegadores sin WebP
    private static final int MAX_BYTES = 300 * 1024;

    private final AvatarUsuarioRepository avatarRepository;
    private final UsuarioRepository usuarioRepository;

    /** Guarda la foto y deja en el usuario la URL pública desde la que se sirve. */
    @Transactional
    public String guardar(Long idusuario, byte[] datos, String urlPublica) {
        if (datos == null || datos.length == 0) throw new IllegalArgumentException("Falta la imagen");
        if (datos.length > MAX_BYTES) throw new IllegalArgumentException("La imagen es demasiado grande");
        String tipo = tipoDe(datos);
        if (tipo == null) throw new IllegalArgumentException("La imagen debe ser JPEG, PNG o WebP");

        Usuario usuario = usuarioRepository.findById(idusuario)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
        avatarRepository.save(AvatarUsuario.builder().idusuario(idusuario).datos(datos).tipo(tipo).build());
        usuario.setAvatar(urlPublica);
        usuarioRepository.save(usuario);
        return urlPublica;
    }

    @Transactional
    public void quitar(Long idusuario) {
        Usuario usuario = usuarioRepository.findById(idusuario)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
        avatarRepository.deleteById(idusuario);
        usuario.setAvatar(null);
        usuarioRepository.save(usuario);
    }

    @Transactional(readOnly = true)
    public AvatarUsuario obtener(Long idusuario) {
        return avatarRepository.findById(idusuario)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
    }

    // Se mira la firma del archivo, no lo que diga el cliente
    static String tipoDe(byte[] d) {
        if (d.length >= 3 && (d[0] & 0xFF) == 0xFF && (d[1] & 0xFF) == 0xD8 && (d[2] & 0xFF) == 0xFF) return "image/jpeg";
        if (d.length >= 8 && Arrays.equals(Arrays.copyOf(d, 8), new byte[]{(byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n'})) return "image/png";
        if (d.length >= 12 && d[0] == 'R' && d[1] == 'I' && d[2] == 'F' && d[3] == 'F'
                && d[8] == 'W' && d[9] == 'E' && d[10] == 'B' && d[11] == 'P') return "image/webp";
        return null;
    }
}
