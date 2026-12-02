package com.readingapp.reading_app.controller;

import com.readingapp.reading_app.config.SecurityUtils;
import com.readingapp.reading_app.dto.ClubDTO;
import com.readingapp.reading_app.dto.ComentarioDTO;
import com.readingapp.reading_app.service.ClubService;
import com.readingapp.reading_app.service.ComentarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ClubController {

    private final ClubService clubService;
    private final ComentarioService comentarioService;

    @GetMapping("/resenas/{idresena}/comentarios")
    public ResponseEntity<List<ComentarioDTO.Response>> comentarios(@PathVariable Long idresena) {
        return ResponseEntity.ok(comentarioService.listar(idresena));
    }

    @PostMapping("/resenas/{idresena}/comentarios")
    public ResponseEntity<ComentarioDTO.Response> comentar(@PathVariable Long idresena,
                                                          @Valid @RequestBody ComentarioDTO.CreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(comentarioService.crear(yo(), idresena, request.getTexto()));
    }

    @DeleteMapping("/comentarios/{id}")
    public ResponseEntity<Void> borrarComentario(@PathVariable Long id) {
        comentarioService.eliminar(yo(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/libros/{idlibro}/social")
    public ResponseEntity<ClubDTO.SocialLibro> socialDeLibro(@PathVariable Long idlibro) {
        return ResponseEntity.ok(clubService.socialDeLibro(SecurityUtils.usuarioActualId(), idlibro));
    }

    @GetMapping("/clubs")
    public ResponseEntity<List<ClubDTO.Resumen>> publicos() {
        return ResponseEntity.ok(clubService.publicos(yo()));
    }

    @GetMapping("/clubs/mios")
    public ResponseEntity<List<ClubDTO.Resumen>> mios() {
        return ResponseEntity.ok(clubService.misClubs(yo()));
    }

    @PostMapping("/clubs")
    public ResponseEntity<ClubDTO.Detalle> crear(@Valid @RequestBody ClubDTO.ClubRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(clubService.crear(yo(), request));
    }

    @GetMapping("/clubs/{id}")
    public ResponseEntity<ClubDTO.Detalle> detalle(@PathVariable Long id) {
        return ResponseEntity.ok(clubService.detalle(yo(), id));
    }

    @PutMapping("/clubs/{id}")
    public ResponseEntity<Void> editar(@PathVariable Long id, @Valid @RequestBody ClubDTO.ClubRequest request) {
        clubService.editar(yo(), id, request);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/clubs/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        clubService.eliminar(yo(), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/clubs/{id}/unirse")
    public ResponseEntity<Void> unirse(@PathVariable Long id) {
        clubService.unirse(yo(), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/clubs/invitacion/{codigo}")
    public ResponseEntity<Map<String, Long>> unirsePorCodigo(@PathVariable String codigo) {
        return ResponseEntity.ok(Map.of("idclub", clubService.unirsePorCodigo(yo(), codigo)));
    }

    @DeleteMapping("/clubs/{id}/miembros/yo")
    public ResponseEntity<Void> salir(@PathVariable Long id) {
        clubService.salir(yo(), id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/clubs/{id}/miembros/{idusuario}")
    public ResponseEntity<Void> expulsar(@PathVariable Long id, @PathVariable Long idusuario) {
        clubService.expulsar(yo(), id, idusuario);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/clubs/{id}/lecturas")
    public ResponseEntity<ClubDTO.Lectura> nuevaLectura(@PathVariable Long id, @Valid @RequestBody ClubDTO.LecturaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(clubService.nuevaLectura(yo(), id, request));
    }

    @GetMapping("/clubs/lecturas/{idlectura}/mensajes")
    public ResponseEntity<List<ClubDTO.Mensaje>> mensajes(@PathVariable Long idlectura) {
        return ResponseEntity.ok(clubService.mensajes(yo(), idlectura));
    }

    @PostMapping("/clubs/lecturas/{idlectura}/mensajes")
    public ResponseEntity<ClubDTO.Mensaje> escribir(@PathVariable Long idlectura, @Valid @RequestBody ClubDTO.MensajeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(clubService.escribir(yo(), idlectura, request));
    }

    @DeleteMapping("/clubs/mensajes/{id}")
    public ResponseEntity<Void> borrarMensaje(@PathVariable Long id) {
        clubService.borrarMensaje(yo(), id);
        return ResponseEntity.noContent().build();
    }

    private static Long yo() {
        return SecurityUtils.getUsuarioAutenticadoId();
    }
}
