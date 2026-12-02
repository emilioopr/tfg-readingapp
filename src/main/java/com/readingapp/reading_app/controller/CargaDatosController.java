package com.readingapp.reading_app.controller;

import com.readingapp.reading_app.config.SecurityUtils;
import com.readingapp.reading_app.service.GoogleBooksService;
import com.readingapp.reading_app.service.OpenLibraryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Supplier;

@RestController
@RequestMapping("/api/carga")
@RequiredArgsConstructor
public class CargaDatosController {

    private final GoogleBooksService googleBooksService;
    private final OpenLibraryService openLibraryService;

    @PostMapping("/categoria")
    public ResponseEntity<Map<String, Object>> importarCategoria(
            @RequestParam String query,
            @RequestParam(defaultValue = "40") int cantidad,
            @RequestParam(defaultValue = "es") String idioma) {

        SecurityUtils.validarAdmin();
        int importados = googleBooksService.importarPorCategoria(query, cantidad, idioma);
        return ResponseEntity.ok(Map.of("query", query, "importados", importados));
    }

    private volatile Map<String, Object> estadoCarga = Map.of("enCurso", false);

    @PostMapping("/masiva")
    public synchronized ResponseEntity<Map<String, Object>> importarMasiva(
            @RequestBody List<String> categorias,
            @RequestParam(defaultValue = "50") int cantidad,
            @RequestParam(defaultValue = "es") String idioma) {

        SecurityUtils.validarAdmin();
        return lanzarEnSegundoPlano(() -> {
            Map<String, Integer> resultado = googleBooksService.importarMultiplesCategorias(categorias, cantidad, idioma);
            return Map.of("resultado", resultado,
                    "importados", resultado.values().stream().mapToInt(Integer::intValue).sum());
        });
    }

    @PostMapping("/inicial")
    public synchronized ResponseEntity<Map<String, Object>> importarCatalogoInicial() {
        SecurityUtils.validarAdmin();
        List<GoogleBooksService.EntradaCatalogo> libros = googleBooksService.leerCatalogoInicial();
        return lanzarEnSegundoPlano(() -> googleBooksService.importarCatalogo(libros));
    }

    private ResponseEntity<Map<String, Object>> lanzarEnSegundoPlano(Supplier<Map<String, Object>> carga) {
        if (Boolean.TRUE.equals(estadoCarga.get("enCurso"))) {
            throw new IllegalArgumentException("Ya hay una carga en marcha");
        }
        estadoCarga = Map.of("enCurso", true);
        Thread.ofVirtual().start(() -> {
            Map<String, Object> fin = new LinkedHashMap<>();
            fin.put("enCurso", false);
            try {
                fin.putAll(carga.get());
            } catch (Exception e) {
                fin.put("error", "La carga se ha interrumpido: " + e.getMessage());
            }
            estadoCarga = fin;
        });
        return ResponseEntity.accepted().body(estadoCarga);
    }

    @GetMapping("/masiva/estado")
    public ResponseEntity<Map<String, Object>> estadoCargaMasiva() {
        SecurityUtils.validarAdmin();
        return ResponseEntity.ok(estadoCarga);
    }

    @PostMapping("/isbn")
    public ResponseEntity<Map<String, Object>> importarPorIsbn(@RequestParam String isbn) {
        SecurityUtils.validarAdmin();
        boolean importado = googleBooksService.importarPorIsbn(isbn);
        return ResponseEntity.ok(Map.of("isbn", isbn, "importado", importado));
    }

    @PostMapping("/autor/{id}/enriquecer")
    public ResponseEntity<Map<String, Object>> enriquecerAutor(@PathVariable Long id) {
        SecurityUtils.validarAdmin();
        boolean enriquecido = openLibraryService.enriquecerAutor(id);
        return ResponseEntity.ok(Map.of("idautor", id, "enriquecido", enriquecido));
    }

    @PostMapping("/autores/enriquecer")
    public ResponseEntity<Map<String, Object>> enriquecerTodos() {
        SecurityUtils.validarAdmin();
        int enriquecidos = openLibraryService.enriquecerAutoresIncompletos();
        return ResponseEntity.ok(Map.of("autoresEnriquecidos", enriquecidos));
    }
}
