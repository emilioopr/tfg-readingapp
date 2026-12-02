package com.readingapp.reading_app.controller;

import com.readingapp.reading_app.config.SecurityUtils;
import com.readingapp.reading_app.dto.ModeracionDTO;
import com.readingapp.reading_app.model.enums.TipoDenuncia;
import com.readingapp.reading_app.service.BloqueoService;
import com.readingapp.reading_app.service.ModeracionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ModeracionController {

    private final ModeracionService moderacionService;
    private final BloqueoService bloqueoService;

    @PostMapping("/denuncias")
    public ResponseEntity<Void> denunciar(@Valid @RequestBody ModeracionDTO.DenunciaRequest request) {
        moderacionService.denunciar(SecurityUtils.getUsuarioAutenticadoId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PostMapping("/usuarios/{id}/bloquear")
    public ResponseEntity<Void> bloquear(@PathVariable Long id) {
        bloqueoService.bloquear(SecurityUtils.getUsuarioAutenticadoId(), id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/usuarios/{id}/bloquear")
    public ResponseEntity<Void> desbloquear(@PathVariable Long id) {
        bloqueoService.desbloquear(SecurityUtils.getUsuarioAutenticadoId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/usuarios/yo/bloqueados")
    public ResponseEntity<List<ModeracionDTO.Bloqueado>> bloqueados() {
        return ResponseEntity.ok(bloqueoService.listar(SecurityUtils.getUsuarioAutenticadoId()));
    }

    @GetMapping("/moderacion/denuncias")
    public ResponseEntity<List<ModeracionDTO.Pendiente>> pendientes() {
        SecurityUtils.validarAdmin();
        return ResponseEntity.ok(moderacionService.pendientes());
    }

    @PostMapping("/moderacion/{tipo}/{id}/descartar")
    public ResponseEntity<Void> descartar(@PathVariable TipoDenuncia tipo, @PathVariable Long id) {
        SecurityUtils.validarAdmin();
        moderacionService.descartar(tipo, id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/moderacion/{tipo}/{id}/retirar")
    public ResponseEntity<Void> retirar(@PathVariable TipoDenuncia tipo, @PathVariable Long id) {
        SecurityUtils.validarAdmin();
        moderacionService.retirar(tipo, id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/moderacion/usuarios/{id}/suspender")
    public ResponseEntity<Void> suspender(@PathVariable Long id) {
        SecurityUtils.validarAdmin();
        moderacionService.suspender(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/moderacion/usuarios/{id}/reactivar")
    public ResponseEntity<Void> reactivar(@PathVariable Long id) {
        SecurityUtils.validarAdmin();
        moderacionService.reactivar(id);
        return ResponseEntity.noContent().build();
    }
}
