package com.readingapp.reading_app.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private static final String RESEND_URL = "https://api.resend.com/emails";

    private final RestTemplate restTemplate;

    @Value("${app.resend.key}")
    private String clave;

    @Value("${app.mail.from}")
    private String remitente;

    public void enviar(String para, String asunto, String html, String texto) {
        if (clave == null || clave.isBlank()) {
            log.warn("RESEND_API_KEY no está configurada; correo para {} no enviado:\n{}", para, texto);
            return;
        }
        HttpHeaders cabeceras = new HttpHeaders();
        cabeceras.setBearerAuth(clave);
        cabeceras.setContentType(MediaType.APPLICATION_JSON);
        Map<String, Object> cuerpo = Map.of("from", remitente, "to", List.of(para),
                "subject", asunto, "html", html, "text", texto);
        restTemplate.postForEntity(RESEND_URL, new HttpEntity<>(cuerpo, cabeceras), Map.class);
    }
}
