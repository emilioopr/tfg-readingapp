package com.readingapp.reading_app.service;

import com.readingapp.reading_app.repository.LibroRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.net.URI;
import java.util.Set;

/**
 * Sirve la portada de un libro desde nuestro dominio. Google Books no manda cabeceras CORS,
 * así que el navegador no puede dibujarla en un canvas (tarjetas para compartir) si la pide directamente.
 */
@Service
@RequiredArgsConstructor
public class PortadaImagenService {

    // La portada la puede editar un usuario: solo se descargan imágenes de estos servidores (evita usarnos de proxy)
    private static final Set<String> HOSTS = Set.of("books.google.com", "books.googleusercontent.com", "covers.openlibrary.org");
    private static final int MAX_BYTES = 3 * 1024 * 1024;

    private final LibroRepository libroRepository;
    private final RestTemplate restTemplate;

    public record Imagen(byte[] datos, MediaType tipo) {}

    public Imagen obtener(Long idlibro) {
        String url = libroRepository.findById(idlibro)
                .map(l -> l.getPortada())
                .map(PortadaImagenService::mejorar)
                .orElseThrow(() -> new EntityNotFoundException("Portada no encontrada"));
        URI uri = URI.create(url);
        if (!"https".equals(uri.getScheme()) || !HOSTS.contains(uri.getHost())) {
            throw new EntityNotFoundException("Portada no encontrada");
        }
        ResponseEntity<byte[]> respuesta;
        try {
            respuesta = restTemplate.getForEntity(uri, byte[].class);
        } catch (RestClientException e) {
            throw new EntityNotFoundException("Portada no encontrada");
        }
        MediaType tipo = respuesta.getHeaders().getContentType();
        byte[] datos = respuesta.getBody();
        if (datos == null || datos.length > MAX_BYTES || tipo == null || !"image".equals(tipo.getType())) {
            throw new EntityNotFoundException("Portada no encontrada");
        }
        return new Imagen(datos, tipo);
    }

    /** Misma mejora que utils/portadas.js en el frontend: https, sin el doblez y a 600 px salvo escaneos de biblioteca. */
    static String mejorar(String url) {
        String u = url.replaceFirst("^http://", "https://").replace("&edge=curl", "");
        if (u.startsWith("https://books.google.") && u.contains("zoom=1") && !u.contains("fife=") && !u.matches(".*id=[\\w-]*MAAJ\\b.*")) {
            u += "&fife=w600";
        }
        return u;
    }
}
