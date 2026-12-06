package com.readingapp.reading_app.service;

import com.readingapp.reading_app.config.TraductorMensajes;
import com.readingapp.reading_app.model.Usuario;
import com.readingapp.reading_app.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.HtmlUtils;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class VerificacionService {

    private final UsuarioRepository usuarioRepository;
    private final EmailService emailService;
    private final SecureRandom aleatorio = new SecureRandom();

    @Value("${app.cors.origins}")
    private List<String> origenesPermitidos;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    /** Genera un enlace nuevo (invalida el anterior) y lo manda por correo. Devuelve false si ya estaba verificado. */
    @Transactional
    public boolean enviar(Long idusuario, String origen) {
        Usuario usuario = usuarioRepository.findById(idusuario)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
        if (Boolean.TRUE.equals(usuario.getEmailVerificado())) return false;

        byte[] bytes = new byte[32];
        aleatorio.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        usuario.setTokenVerificacion(RecuperacionService.resumen(token));
        usuarioRepository.save(usuario);

        // Desde la app móvil el origen es https://localhost o capacitor://localhost: el correo debe llevar a la web pública
        boolean origenWeb = origen != null && origenesPermitidos.contains(origen) && !origen.endsWith("://localhost");
        String base = origenWeb ? origen : frontendUrl;
        String enlace = base + "/verificar?token=" + token;
        String para = usuario.getEmail(), nombre = usuario.getNombre();
        boolean ingles = TraductorMensajes.enIngles();
        Thread.ofVirtual().start(() -> {
            try {
                if (ingles) emailService.enviar(para, "Confirm your Bookmark email", html(nombre, enlace, true), texto(nombre, enlace, true));
                else emailService.enviar(para, "Confirma tu correo de Bookmark", html(nombre, enlace, false), texto(nombre, enlace, false));
            } catch (Exception e) {
                log.error("No se pudo enviar el correo de verificación a {}: {}", para, e.getMessage());
            }
        });
        return true;
    }

    @Transactional
    public void verificar(String token) {
        Usuario usuario = usuarioRepository.findByTokenVerificacion(RecuperacionService.resumen(token))
                .orElseThrow(() -> new IllegalArgumentException("El enlace no es válido o ha caducado. Pide uno nuevo."));
        usuario.setEmailVerificado(true);
        usuario.setTokenVerificacion(null);
        usuarioRepository.save(usuario);
    }

    private static String texto(String nombre, String enlace, boolean ingles) {
        return ingles
                ? "Hi " + nombre + ",\n\nWelcome to Bookmark! Open this link to confirm your email:\n\n" + enlace
                  + "\n\nIf you didn't create an account, ignore this email."
                : "Hola, " + nombre + ":\n\n¡Bienvenido a Bookmark! Abre este enlace para confirmar tu correo:\n\n" + enlace
                  + "\n\nSi no te has creado una cuenta, ignora este correo.";
    }

    private static String html(String nombre, String enlace, boolean ingles) {
        return "<div style=\"font-family:Georgia,serif;max-width:480px;margin:0 auto;color:#1c1917\">"
                + "<h1 style=\"font-weight:normal;font-size:28px\">Bookmark</h1>"
                + "<p>" + (ingles ? "Hi " : "Hola, ") + HtmlUtils.htmlEscape(nombre) + (ingles ? "," : ":") + "</p>"
                + "<p>" + (ingles ? "Welcome to Bookmark! Press the button to confirm your email:"
                        : "¡Bienvenido a Bookmark! Pulsa el botón para confirmar tu correo:") + "</p>"
                + "<p style=\"margin:28px 0\"><a href=\"" + HtmlUtils.htmlEscape(enlace) + "\" style=\"background:#1c1917;color:#fff;"
                + "padding:12px 20px;border-radius:4px;text-decoration:none;font-family:sans-serif\">"
                + (ingles ? "Confirm email" : "Confirmar correo") + "</a></p>"
                + "<p style=\"font-size:13px;color:#57534e\">" + (ingles ? "If you didn't create an account, ignore this email."
                        : "Si no te has creado una cuenta, ignora este correo.") + "</p></div>";
    }
}
