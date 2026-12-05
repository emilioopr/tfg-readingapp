package com.readingapp.reading_app.controller;

import com.readingapp.reading_app.dto.AuthDTO;
import com.readingapp.reading_app.dto.UsuarioDTO;
import com.readingapp.reading_app.service.AuthService;
import com.readingapp.reading_app.service.RecuperacionService;
import com.readingapp.reading_app.service.VerificacionService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final RecuperacionService recuperacionService;
    private final VerificacionService verificacionService;

    @PostMapping("/login")
    public ResponseEntity<AuthDTO.AuthResponse> login(@Valid @RequestBody AuthDTO.LoginRequest request,
                                                      HttpServletRequest http) {
        return ResponseEntity.ok(authService.login(request, http.getRemoteAddr()));
    }

    @PostMapping("/registro")
    public ResponseEntity<AuthDTO.AuthResponse> registro(@Valid @RequestBody UsuarioDTO.RegistroRequest request,
                                                         HttpServletRequest http) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.registro(request, http.getHeader("Origin")));
    }

    @PostMapping("/verificar")
    public ResponseEntity<Void> verificar(@Valid @RequestBody AuthDTO.VerificarRequest request) {
        verificacionService.verificar(request.getToken());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/recuperar")
    public ResponseEntity<Map<String, String>> recuperar(@Valid @RequestBody AuthDTO.RecuperarRequest request,
                                                         HttpServletRequest http) {
        recuperacionService.solicitar(request.getEmail(), http.getHeader("Origin"));
        return ResponseEntity.ok(Map.of("mensaje",
                "Si hay una cuenta con ese correo, te hemos enviado un enlace para restablecer la contraseña."));
    }

    @PostMapping("/restablecer")
    public ResponseEntity<Void> restablecer(@Valid @RequestBody AuthDTO.RestablecerRequest request) {
        recuperacionService.restablecer(request.getToken(), request.getPassword());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("OK");
    }
}
