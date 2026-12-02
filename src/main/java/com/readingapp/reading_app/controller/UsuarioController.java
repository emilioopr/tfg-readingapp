package com.readingapp.reading_app.controller;

import com.readingapp.reading_app.config.JwtUtil;
import com.readingapp.reading_app.config.SecurityUtils;
import com.readingapp.reading_app.dto.UsuarioDTO;
import com.readingapp.reading_app.model.Usuario;
import com.readingapp.reading_app.service.BloqueoService;
import com.readingapp.reading_app.service.UsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService usuarioService;
    private final JwtUtil jwtUtil;
    private final BloqueoService bloqueoService;

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioDTO.Response> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.obtenerPorId(id));
    }

    @GetMapping("/{id}/perfil")
    public ResponseEntity<UsuarioDTO.PerfilResponse> obtenerPerfil(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.obtenerPerfil(id));
    }

    @PutMapping("/yo")
    public ResponseEntity<UsuarioDTO.Response> actualizar(@Valid @RequestBody UsuarioDTO.UpdateRequest request) {
        return ResponseEntity.ok(usuarioService.actualizar(SecurityUtils.getUsuarioAutenticadoId(), request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        SecurityUtils.validarAdmin();
        usuarioService.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/yo/password")
    public ResponseEntity<Map<String, String>> cambiarPassword(@Valid @RequestBody UsuarioDTO.CambiarPasswordRequest request) {
        Long id = SecurityUtils.getUsuarioAutenticadoId();
        usuarioService.cambiarPassword(id, request.getActual(), request.getNueva());
        Usuario usuario = usuarioService.buscarPorId(id);
        return ResponseEntity.ok(Map.of("token",
                jwtUtil.generateToken(id, usuario.getEmail(), usuario.getRol().name())));
    }

    @GetMapping("/yo/datos")
    public ResponseEntity<String> exportarDatos() {
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"bookmark-mis-datos.json\"")
                .body(usuarioService.exportarDatos(SecurityUtils.getUsuarioAutenticadoId()));
    }

    @PostMapping("/yo/eliminar-cuenta")
    public ResponseEntity<Void> eliminarCuentaPropia(@Valid @RequestBody UsuarioDTO.EliminarCuentaRequest request) {
        usuarioService.eliminarCuentaPropia(SecurityUtils.getUsuarioAutenticadoId(), request.getPassword());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/sugeridos")
    public ResponseEntity<List<UsuarioDTO.Response>> sugeridos() {
        return ResponseEntity.ok(usuarioService.sugeridos(SecurityUtils.getUsuarioAutenticadoId()));
    }

    @GetMapping("/buscar")
    public ResponseEntity<List<UsuarioDTO.Response>> buscarPorNombre(@RequestParam String nombre) {
        return ResponseEntity.ok(usuarioService.buscarPorNombre(nombre));
    }

    @PostMapping("/{seguidoId}/seguir")
    public ResponseEntity<Void> seguirUsuario(@PathVariable Long seguidoId) {
        bloqueoService.comprobarQuePuedenInteractuar(SecurityUtils.getUsuarioAutenticadoId(), seguidoId);
        usuarioService.seguirUsuario(SecurityUtils.getUsuarioAutenticadoId(), seguidoId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{seguidoId}/seguir")
    public ResponseEntity<Void> dejarDeSeguir(@PathVariable Long seguidoId) {
        usuarioService.dejarDeSeguirUsuario(SecurityUtils.getUsuarioAutenticadoId(), seguidoId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/seguidos")
    public ResponseEntity<List<UsuarioDTO.Response>> obtenerSeguidos(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.obtenerSeguidos(id));
    }

    @GetMapping("/{id}/seguidores")
    public ResponseEntity<List<UsuarioDTO.Response>> obtenerSeguidores(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.obtenerSeguidores(id));
    }
}
