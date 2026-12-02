package com.readingapp.reading_app.controller;

import com.readingapp.reading_app.config.SecurityUtils;
import com.readingapp.reading_app.service.ImportacionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/api/importacion")
@RequiredArgsConstructor
public class ImportacionController {

    private final ImportacionService importacionService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> importar(@RequestParam("archivo") MultipartFile archivo) throws IOException {
        String csv = new String(archivo.getBytes(), StandardCharsets.UTF_8);
        return ResponseEntity.accepted().body(importacionService.iniciar(SecurityUtils.getUsuarioAutenticadoId(), csv));
    }

    @GetMapping("/estado")
    public ResponseEntity<Map<String, Object>> estado() {
        return ResponseEntity.ok(importacionService.estado(SecurityUtils.getUsuarioAutenticadoId()));
    }

    @GetMapping("/exportar")
    public ResponseEntity<String> exportar() {
        return ResponseEntity.ok()
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"bookmark-biblioteca.csv\"")
                .body(importacionService.exportar(SecurityUtils.getUsuarioAutenticadoId()));
    }
}
