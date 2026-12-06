package com.readingapp.reading_app.service;

import com.readingapp.reading_app.config.TraductorMensajes;
import com.readingapp.reading_app.model.TokenRecuperacion;
import com.readingapp.reading_app.model.Usuario;
import com.readingapp.reading_app.repository.TokenRecuperacionRepository;
import com.readingapp.reading_app.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.HtmlUtils;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class RecuperacionService {

    private static final Duration VALIDEZ = Duration.ofHours(1);

    private final UsuarioRepository usuarioRepository;
    private final TokenRecuperacionRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final IntentosLoginService intentosLoginService;
    private final SecureRandom aleatorio = new SecureRandom();

    @Value("${app.cors.origins}")
    private List<String> origenesPermitidos;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    @Transactional
    public void solicitar(String email, String origen) {
        Usuario usuario = usuarioRepository.findByEmailIgnoreCase(UsuarioService.normalizarEmail(email)).orElse(null);
        if (usuario == null) return;

        byte[] bytes = new byte[32];
        aleatorio.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        tokenRepository.deleteByUsuarioIdusuario(usuario.getIdusuario());
        tokenRepository.save(TokenRecuperacion.builder()
                .hash(resumen(token))
                .caduca(Instant.now().plus(VALIDEZ))
                .usuario(usuario)
                .build());

        // Desde la app móvil el origen es https://localhost o capacitor://localhost: el correo debe llevar a la web pública
        boolean origenWeb = origen != null && origenesPermitidos.contains(origen) && !origen.endsWith("://localhost");
        String base = origenWeb ? origen : frontendUrl;
        String enlace = base + "/restablecer?token=" + token;
        String para = usuario.getEmail(), nombre = usuario.getNombre();
        boolean ingles = TraductorMensajes.enIngles();
        Thread.ofVirtual().start(() -> {
            try {
                if (ingles) emailService.enviar(para, "Reset your Bookmark password", htmlIngles(nombre, enlace), textoIngles(nombre, enlace));
                else emailService.enviar(para, "Restablece tu contraseña de Bookmark", html(nombre, enlace), texto(nombre, enlace));
            } catch (Exception e) {
                log.error("No se pudo enviar el correo de recuperación a {}: {}", para, e.getMessage());
            }
        });
    }

    @Transactional
    public void restablecer(String token, String nueva) {
        TokenRecuperacion guardado = tokenRepository.findByHash(resumen(token))
                .filter(t -> t.getCaduca().isAfter(Instant.now()))
                .orElseThrow(() -> new IllegalArgumentException("El enlace no es válido o ha caducado. Pide uno nuevo."));
        Usuario usuario = guardado.getUsuario();
        usuario.setPassword(passwordEncoder.encode(nueva));
        usuario.setCredencialesCambiadas(Instant.now().truncatedTo(ChronoUnit.SECONDS));
        usuarioRepository.save(usuario);
        tokenRepository.deleteByUsuarioIdusuario(usuario.getIdusuario());
        intentosLoginService.registrarExito(usuario.getEmail());
    }

    static String resumen(String token) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private static String texto(String nombre, String enlace) {
        return "Hola, " + nombre + ":\n\n"
                + "Has pedido restablecer tu contraseña de Bookmark. Abre este enlace para elegir una nueva:\n\n"
                + enlace + "\n\n"
                + "El enlace caduca en una hora. Si no lo has pedido tú, ignora este correo: tu contraseña no cambiará.";
    }

    private static String textoIngles(String nombre, String enlace) {
        return "Hi " + nombre + ",\n\n"
                + "You asked to reset your Bookmark password. Open this link to choose a new one:\n\n"
                + enlace + "\n\n"
                + "The link expires in one hour. If you didn't ask for this, ignore this email: your password won't change.";
    }

    private static String htmlIngles(String nombre, String enlace) {
        return html(nombre, enlace)
                .replace("<p>Hola, ", "<p>Hi ")
                .replace("Has pedido restablecer tu contraseña. Pulsa el botón para elegir una nueva:", "You asked to reset your password. Press the button to choose a new one:")
                .replace(">Restablecer contraseña</a>", ">Reset password</a>")
                .replace("El enlace caduca en una hora. Si no lo has pedido tú, ignora este correo: tu contraseña no cambiará.",
                        "The link expires in one hour. If you didn't ask for this, ignore this email: your password won't change.");
    }

    private static String html(String nombre, String enlace) {
        String enlaceSeguro = HtmlUtils.htmlEscape(enlace);
        return "<div style=\"font-family:Georgia,serif;max-width:480px;margin:0 auto;color:#1c1917\">"
                + "<h1 style=\"font-weight:normal;font-size:28px\">Bookmark</h1>"
                + "<p>Hola, " + HtmlUtils.htmlEscape(nombre) + ":</p>"
                + "<p>Has pedido restablecer tu contraseña. Pulsa el botón para elegir una nueva:</p>"
                + "<p style=\"margin:28px 0\"><a href=\"" + enlaceSeguro + "\" style=\"background:#1c1917;color:#fff;"
                + "padding:12px 20px;border-radius:4px;text-decoration:none;font-family:sans-serif\">Restablecer contraseña</a></p>"
                + "<p style=\"font-size:13px;color:#57534e\">El enlace caduca en una hora. Si no lo has pedido tú, ignora este correo: "
                + "tu contraseña no cambiará.</p></div>";
    }
}
