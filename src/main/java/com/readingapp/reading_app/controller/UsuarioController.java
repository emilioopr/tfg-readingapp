package com.readingapp.reading_app.controller;

import com.readingapp.reading_app.config.JwtUtil;
import com.readingapp.reading_app.config.SecurityUtils;
import com.readingapp.reading_app.dto.UsuarioDTO;
import com.readingapp.reading_app.model.Usuario;
import com.readingapp.reading_app.model.AvatarUsuario;
import com.readingapp.reading_app.service.AvatarService;
import com.readingapp.reading_app.service.BloqueoService;
import com.readingapp.reading_app.service.LogroService;
import com.readingapp.reading_app.service.UsuarioService;
import com.readingapp.reading_app.service.VerificacionService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.CacheControl;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.time.Duration;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService usuarioService;
    private final JwtUtil jwtUtil;
    private final BloqueoService bloqueoService;
    private final AvatarService avatarService;
    private final VerificacionService verificacionService;
    private final LogroService logroService;

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioDTO.Response> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.obtenerPorId(id));
    }

    @GetMapping("/{id}/perfil")
    public ResponseEntity<UsuarioDTO.PerfilResponse> obtenerPerfil(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.obtenerPerfil(id));
    }

    @GetMapping("/{id}/logros")
    public ResponseEntity<List<LogroService.Logro>> logros(@PathVariable Long id) {
        return ResponseEntity.ok(logroService.obtener(id));
    }

    @PutMapping("/yo")
    public ResponseEntity<UsuarioDTO.Response> actualizar(@Valid @RequestBody UsuarioDTO.UpdateRequest request) {
        return ResponseEntity.ok(usuarioService.actualizar(SecurityUtils.getUsuarioAutenticadoId(), request));
    }

    @PostMapping("/yo/avatar")
    public ResponseEntity<Map<String, String>> subirAvatar(@RequestParam("imagen") MultipartFile imagen) throws IOException {
        Long id = SecurityUtils.getUsuarioAutenticadoId();
        // ?v= cambia con cada subida para que navegadores y CDN no sirvan la foto anterior
        String url = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/usuarios/{id}/avatar").queryParam("v", System.currentTimeMillis())
                .buildAndExpand(id).toUriString();
        return ResponseEntity.ok(Map.of("avatar", avatarService.guardar(id, imagen.getBytes(), url)));
    }

    @PostMapping("/yo/verificacion")
    public ResponseEntity<Map<String, Boolean>> reenviarVerificacion(HttpServletRequest http) {
        // Si ya verificó (p. ej. desde otro dispositivo), el frontend quita el aviso
        boolean enviado = verificacionService.enviar(SecurityUtils.getUsuarioAutenticadoId(), http.getHeader("Origin"));
        return ResponseEntity.ok(Map.of("emailVerificado", !enviado));
    }

    @DeleteMapping("/yo/avatar")
    public ResponseEntity<Void> quitarAvatar() {
        avatarService.quitar(SecurityUtils.getUsuarioAutenticadoId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/avatar")
    public ResponseEntity<byte[]> verAvatar(@PathVariable Long id) {
        AvatarUsuario avatar = avatarService.obtener(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(avatar.getTipo()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                .header("X-Content-Type-Options", "nosniff")
                .body(avatar.getDatos());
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
