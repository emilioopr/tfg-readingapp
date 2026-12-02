package com.readingapp.reading_app.controller;

import com.readingapp.reading_app.service.VistaPreviaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;

@RestController
@RequestMapping("/api/og")
@RequiredArgsConstructor
public class VistaPreviaController {

    private final VistaPreviaService vistaPreviaService;

    @GetMapping("/{tipo:libro|resena|lista|usuario}/{id}")
    public ResponseEntity<String> pagina(@PathVariable String tipo, @PathVariable Long id) {
        return ResponseEntity.ok()
                .contentType(new MediaType(MediaType.TEXT_HTML, java.nio.charset.StandardCharsets.UTF_8))
                .cacheControl(CacheControl.maxAge(Duration.ofHours(1)).cachePublic())
                .body(vistaPreviaService.pagina(tipo, id));
    }
}
