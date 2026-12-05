package com.readingapp.reading_app.service;

import com.readingapp.reading_app.config.SecurityUtils;
import com.readingapp.reading_app.model.Usuario;
import com.readingapp.reading_app.model.enums.EstadoLectura;
import com.readingapp.reading_app.repository.ResenaRepository;
import com.readingapp.reading_app.repository.SeguimientoRepository;
import com.readingapp.reading_app.repository.UsuarioRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.function.ToLongFunction;

/**
 * Logros calculados al vuelo con los datos que ya hay (no se guardan): así cuentan también
 * los libros leídos antes de que existieran. Los textos están en el frontend (logros.<clave>).
 */
@Service
@RequiredArgsConstructor
public class LogroService {

    /** nivel: estrellas conseguidas (0-3); meta: lo que pide el siguiente nivel (o el último si ya están todas). */
    public record Logro(String clave, long valor, int nivel, long meta, long[] niveles) {}

    private record Datos(long leidos, long paginas, long mejorRacha, long autores, long generos,
                         long clasicos, long resenas, long citas, long clubs, long seguidores) {}

    private record Definicion(String clave, long[] niveles, ToLongFunction<Datos> valor) {}

    // Tres niveles por logro, como estrellas; el orden es el que se muestra
    private static final List<Definicion> DEFINICIONES = List.of(
            new Definicion("lector", new long[]{5, 25, 100}, Datos::leidos),
            new Definicion("paginas", new long[]{1_000, 10_000, 50_000}, Datos::paginas),
            new Definicion("racha", new long[]{7, 30, 100}, Datos::mejorRacha),
            new Definicion("autores", new long[]{5, 15, 50}, Datos::autores),
            new Definicion("generos", new long[]{3, 6, 10}, Datos::generos),
            new Definicion("clasicos", new long[]{1, 5, 15}, Datos::clasicos),
            new Definicion("critico", new long[]{1, 10, 50}, Datos::resenas),
            new Definicion("citas", new long[]{5, 25, 100}, Datos::citas),
            new Definicion("club", new long[]{1, 3, 5}, Datos::clubs),
            new Definicion("seguidores", new long[]{5, 25, 100}, Datos::seguidores));

    private final UsuarioRepository usuarioRepository;
    private final SeguimientoRepository seguimientoRepository;
    private final ResenaRepository resenaRepository;
    private final EntityManager entityManager;

    @Transactional(readOnly = true)
    public List<Logro> obtener(Long idusuario) {
        Usuario usuario = usuarioRepository.findById(idusuario)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado con id: " + idusuario));
        boolean propio = SecurityUtils.esUsuarioActual(idusuario);
        Object[] fila = (Object[]) entityManager.createNativeQuery("""
                SELECT
                  (SELECT COUNT(DISTINCT l.idautor) FROM seguimiento s JOIN libro l ON l.idlibro = s.idlibro
                     WHERE s.idusuario = :u AND s.estado = 'LEIDO'),
                  (SELECT COUNT(DISTINCT l.genero) FROM seguimiento s JOIN libro l ON l.idlibro = s.idlibro
                     WHERE s.idusuario = :u AND s.estado = 'LEIDO'),
                  (SELECT COUNT(*) FROM seguimiento s JOIN libro l ON l.idlibro = s.idlibro
                     WHERE s.idusuario = :u AND s.estado = 'LEIDO' AND l.anio_publicacion < 1900),
                  (SELECT COUNT(*) FROM anotacion WHERE idusuario = :u AND tipo = 'CITA' AND (es_publica OR :propio)),
                  (SELECT COUNT(*) FROM miembro_club WHERE idusuario = :u),
                  (SELECT COUNT(*) FROM sigue WHERE idusuario_seguido = :u)
                """).setParameter("u", idusuario).setParameter("propio", propio).getSingleResult();

        // En perfiles ajenos solo cuentan reseñas y citas públicas, como en las estadísticas del perfil
        long resenas = propio
                ? resenaRepository.countByUsuarioIdusuario(idusuario)
                : resenaRepository.countByUsuarioIdusuarioAndEsPublicaTrue(idusuario);
        Long paginas = seguimientoRepository.sumPaginasByUsuario(idusuario);
        Datos datos = new Datos(
                seguimientoRepository.countByUsuarioIdusuarioAndEstado(idusuario, EstadoLectura.LEIDO),
                paginas == null ? 0 : paginas,
                usuario.getMejorRacha() == null ? 0 : usuario.getMejorRacha(),
                numero(fila[0]), numero(fila[1]), numero(fila[2]), resenas,
                numero(fila[3]), numero(fila[4]), numero(fila[5]));

        return DEFINICIONES.stream().map(d -> {
            long valor = d.valor().applyAsLong(datos);
            int nivel = (int) java.util.Arrays.stream(d.niveles()).filter(n -> valor >= n).count();
            long meta = d.niveles()[Math.min(nivel, d.niveles().length - 1)];
            return new Logro(d.clave(), valor, nivel, meta, d.niveles());
        }).toList();
    }

    private static long numero(Object o) {
        return o == null ? 0 : ((Number) o).longValue();
    }
}
