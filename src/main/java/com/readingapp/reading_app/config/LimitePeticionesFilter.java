package com.readingapp.reading_app.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class LimitePeticionesFilter extends OncePerRequestFilter {

    private record Limite(String nombre, int maximo, long ventanaMs) {}

    private static final Limite REGISTRO = new Limite("registro", 5, 60 * 60_000L);
    private static final Limite VERIFICACION = new Limite("verificacion", 5, 60 * 60_000L);
    private static final Limite RECUPERAR = new Limite("recuperar", 5, 60 * 60_000L);
    private static final Limite GOOGLE = new Limite("google", 30, 60_000L);
    private static final Limite GENERAL = new Limite("general", 300, 60_000L);
    private static final int MAX_CLAVES = 50_000;

    private final Map<String, long[]> contadores = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        Limite limite = limitePara(request);
        if (limite != null && superado(limite, request.getRemoteAddr(), System.currentTimeMillis())) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setCharacterEncoding("UTF-8");
            String mensaje = TraductorMensajes.enIngles(request)
                    ? "Too many requests. Wait a moment and try again"
                    : "Demasiadas peticiones. Espera un poco e inténtalo de nuevo";
            response.getWriter().write("{\"status\":429,\"mensaje\":\"" + mensaje + "\"}");
            return;
        }
        filterChain.doFilter(request, response);
    }

    private Limite limitePara(HttpServletRequest request) {
        String ruta = request.getRequestURI();
        if (!ruta.startsWith("/api/") || "OPTIONS".equals(request.getMethod())) return null;
        if ("POST".equals(request.getMethod()) && ruta.equals("/api/auth/registro")) return REGISTRO;
        if ("POST".equals(request.getMethod()) && ruta.equals("/api/auth/recuperar")) return RECUPERAR;
        if ("POST".equals(request.getMethod()) && ruta.equals("/api/usuarios/yo/verificacion")) return VERIFICACION;
        if (ruta.startsWith("/api/libros/buscar/google") || ruta.startsWith("/api/libros/importar/google")
                || ruta.endsWith("/ediciones")) return GOOGLE;
        return GENERAL;
    }

    private boolean superado(Limite limite, String ip, long ahora) {
        if (contadores.size() > MAX_CLAVES) contadores.clear();
        long[] estado = contadores.compute(limite.nombre() + ":" + ip, (k, v) ->
                v == null || ahora - v[0] >= limite.ventanaMs() ? new long[]{ahora, 1} : new long[]{v[0], v[1] + 1});
        return estado[1] > limite.maximo();
    }
}
