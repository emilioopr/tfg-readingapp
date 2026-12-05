package com.readingapp.reading_app.service;

import com.readingapp.reading_app.config.JwtUtil;
import com.readingapp.reading_app.dto.AuthDTO;
import com.readingapp.reading_app.dto.UsuarioDTO;
import com.readingapp.reading_app.model.Usuario;
import com.readingapp.reading_app.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final UsuarioService usuarioService;
    private final IntentosLoginService intentosLoginService;
    private final VerificacionService verificacionService;

    public AuthDTO.AuthResponse login(AuthDTO.LoginRequest request, String ip) {
        String email = UsuarioService.normalizarEmail(request.getEmail());
        intentosLoginService.comprobarIp(ip);
        intentosLoginService.comprobar(email);

        Usuario usuario = usuarioRepository.findByEmailIgnoreCase(email).orElse(null);
        if (usuario == null || !passwordEncoder.matches(request.getPassword(), usuario.getPassword())) {
            intentosLoginService.registrarFallo(email);
            intentosLoginService.registrarFalloIp(ip);
            throw new BadCredentialsException("Email o contraseña incorrectos");
        }
        intentosLoginService.registrarExito(email);
        if (Boolean.TRUE.equals(usuario.getSuspendido())) {
            throw new AccessDeniedException("Tu cuenta está suspendida por incumplir los términos de uso. "
                    + "Si crees que es un error, escríbenos al correo que aparece en el aviso legal.");
        }

        String token = jwtUtil.generateToken(usuario.getIdusuario(), usuario.getEmail(), usuario.getRol().name());

        return AuthDTO.AuthResponse.builder()
                .token(token)
                .idusuario(usuario.getIdusuario())
                .nombre(usuario.getNombre())
                .email(usuario.getEmail())
                .rol(usuario.getRol().name())
                .emailVerificado(usuario.getEmailVerificado())
                .build();
    }

    /** Quien se registra con un enlace de invitación y quien lo compartió pasan a seguirse mutuamente. */
    private void seguirseConQuienInvita(Long idNuevo, String invitadoPor) {
        // shortcut: el enlace lleva el nombre; si quien invita se lo cambia, los enlaces viejos dejan de enlazaros
        if (invitadoPor == null || invitadoPor.isBlank()) return;
        usuarioRepository.findByNombre(invitadoPor.trim())
                .filter(anfitrion -> !Boolean.TRUE.equals(anfitrion.getSuspendido()))
                .ifPresent(anfitrion -> {
                    try {
                        usuarioService.seguirUsuario(idNuevo, anfitrion.getIdusuario());
                        usuarioService.seguirUsuario(anfitrion.getIdusuario(), idNuevo);
                    } catch (RuntimeException e) {
                        // La cuenta ya está creada: no seguirse no debe hacer fallar el registro
                        log.warn("No se pudo enlazar la invitación de {}: {}", invitadoPor, e.getMessage());
                    }
                });
    }

    public AuthDTO.AuthResponse registro(UsuarioDTO.RegistroRequest request, String origen) {
        UsuarioDTO.Response usuario = usuarioService.registrar(request);
        verificacionService.enviar(usuario.getIdusuario(), origen);
        seguirseConQuienInvita(usuario.getIdusuario(), request.getInvitadoPor());

        String token = jwtUtil.generateToken(usuario.getIdusuario(), request.getEmail(), "USER");

        return AuthDTO.AuthResponse.builder()
                .token(token)
                .idusuario(usuario.getIdusuario())
                .nombre(usuario.getNombre())
                .email(request.getEmail())
                .rol("USER")
                .emailVerificado(false)
                .build();
    }
}
