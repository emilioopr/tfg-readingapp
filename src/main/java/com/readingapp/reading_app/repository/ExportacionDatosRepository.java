package com.readingapp.reading_app.repository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@Repository
public class ExportacionDatosRepository {

    @PersistenceContext
    private EntityManager entityManager;

    private static final String PERFIL = """
            SELECT nombre, email, biografia, avatar, fecha_alta, rol, mejor_racha, protectores_racha, terminos_aceptados
            FROM usuario WHERE idusuario = :id""";

    private static final Map<String, String> SECCIONES = new LinkedHashMap<>();

    static {
        SECCIONES.put("lecturas", """
                SELECT l.titulo AS libro, s.estado, s.num_pagina AS pagina, s.fecha, s.lectura_antigua,
                       e.titulo AS edicion, e.editorial, e.num_paginas AS paginas_edicion
                FROM seguimiento s JOIN libro l ON l.idlibro = s.idlibro
                LEFT JOIN edicion e ON e.idedicion = s.idedicion
                WHERE s.idusuario = :id ORDER BY s.idseguimiento""");
        SECCIONES.put("sesiones_lectura", """
                SELECT inicio, fin, duracion_minutos FROM sesion_lectura WHERE id_usuario = :id ORDER BY inicio""");
        SECCIONES.put("dias_protegidos", """
                SELECT fecha FROM usuario_dia_protegido WHERE idusuario = :id ORDER BY fecha""");
        SECCIONES.put("resenas", """
                SELECT l.titulo AS libro, r.puntuacion, r.texto, r.ritmo, r.tiene_spoiler, r.es_publica,
                       r.leidopreviamente, r.fecha_creacion,
                       (SELECT array_agg(re.etiqueta) FROM resena_etiqueta re WHERE re.idresena = r.idresena) AS etiquetas
                FROM resena r JOIN libro l ON l.idlibro = r.idlibro
                WHERE r.idusuario = :id ORDER BY r.fecha_creacion""");
        SECCIONES.put("valoraciones", """
                SELECT l.titulo AS libro, v.puntuacion, v.fecha
                FROM valoracion v JOIN libro l ON l.idlibro = v.idlibro
                WHERE v.idusuario = :id ORDER BY v.fecha""");
        SECCIONES.put("anotaciones", """
                SELECT l.titulo AS libro, a.tipo, a.texto, a.parte, a.es_publica, a.tiene_spoiler, a.fecha
                FROM anotacion a JOIN libro l ON l.idlibro = a.idlibro
                WHERE a.idusuario = :id ORDER BY a.fecha""");
        SECCIONES.put("listas", """
                SELECT li.nombre, li.descripcion, li.es_publica, li.fecha_creacion,
                       (SELECT array_agg(l.titulo) FROM lista_libro ll JOIN libro l ON l.idlibro = ll.idlibro
                        WHERE ll.idlista = li.idlista) AS libros
                FROM lista li WHERE li.idusuario = :id ORDER BY li.fecha_creacion""");
        SECCIONES.put("favoritos", """
                SELECT l.titulo AS libro FROM favorito f JOIN libro l ON l.idlibro = f.idlibro WHERE f.idusuario = :id""");
        SECCIONES.put("retos_creados", """
                SELECT titulo, descripcion, tipo, modalidad, meta, fechainicio, fechafin
                FROM reto WHERE id_creador = :id ORDER BY fechainicio""");
        SECCIONES.put("retos_en_los_que_participas", """
                SELECT r.titulo AS reto, p.progreso, p.reto_cumplido, p.fecha_union, p.fecha_cumplimiento
                FROM participante_reto p JOIN reto r ON r.idreto = p.id_reto
                WHERE p.id_usuario = :id ORDER BY p.fecha_union""");
        SECCIONES.put("usuarios_que_sigues", """
                SELECT u.nombre FROM sigue s JOIN usuario u ON u.idusuario = s.idusuario_seguido
                WHERE s.idusuario_seguidor = :id""");
        SECCIONES.put("tus_seguidores", """
                SELECT u.nombre FROM sigue s JOIN usuario u ON u.idusuario = s.idusuario_seguidor
                WHERE s.idusuario_seguido = :id""");
        SECCIONES.put("autores_que_sigues", """
                SELECT a.nombre FROM sigue_autor s JOIN autor a ON a.idautor = s.idautor WHERE s.idusuario = :id""");
        SECCIONES.put("recomendaciones_enviadas", """
                SELECT l.titulo AS libro, u.nombre AS para, r.mensaje, r.fecha
                FROM recomendacion r JOIN libro l ON l.idlibro = r.idlibro JOIN usuario u ON u.idusuario = r.idusuario_receptor
                WHERE r.idusuario_emisor = :id ORDER BY r.fecha""");
        SECCIONES.put("recomendaciones_recibidas", """
                SELECT l.titulo AS libro, u.nombre AS de, r.mensaje, r.fecha, r.visto
                FROM recomendacion r JOIN libro l ON l.idlibro = r.idlibro JOIN usuario u ON u.idusuario = r.idusuario_emisor
                WHERE r.idusuario_receptor = :id ORDER BY r.fecha""");
        SECCIONES.put("resenas_que_te_gustan", """
                SELECT l.titulo AS libro, u.nombre AS autor_resena
                FROM likea k JOIN resena r ON r.idresena = k.idresena
                JOIN libro l ON l.idlibro = r.idlibro JOIN usuario u ON u.idusuario = r.idusuario
                WHERE k.idusuario = :id""");
        SECCIONES.put("listas_que_te_gustan", """
                SELECT li.nombre AS lista, k.fecha FROM like_lista k JOIN lista li ON li.idlista = k.idlista
                WHERE k.idusuario = :id""");
        SECCIONES.put("citas_que_te_gustan", """
                SELECT a.texto, k.fecha FROM like_cita k JOIN anotacion a ON a.idanotacion = k.idanotacion
                WHERE k.idusuario = :id""");
        SECCIONES.put("citas_guardadas", """
                SELECT a.texto FROM cita_guardada c JOIN anotacion a ON a.idanotacion = c.idanotacion
                WHERE c.idusuario = :id""");
        SECCIONES.put("comentarios", """
                SELECT l.titulo AS libro, u.nombre AS autor_resena, c.texto, c.fecha
                FROM comentario c JOIN resena r ON r.idresena = c.idresena
                JOIN libro l ON l.idlibro = r.idlibro JOIN usuario u ON u.idusuario = r.idusuario
                WHERE c.idusuario = :id ORDER BY c.fecha""");
        SECCIONES.put("clubs", """
                SELECT cl.nombre, m.rol, m.fecha_union FROM miembro_club m JOIN club cl ON cl.idclub = m.idclub
                WHERE m.idusuario = :id ORDER BY m.fecha_union""");
        SECCIONES.put("mensajes_en_clubs", """
                SELECT cl.nombre AS club, l.titulo AS libro, m.texto, m.tiene_spoiler, m.fecha
                FROM mensaje_club m JOIN lectura_club lc ON lc.idlectura = m.idlectura
                JOIN club cl ON cl.idclub = lc.idclub JOIN libro l ON l.idlibro = lc.idlibro
                WHERE m.idusuario = :id ORDER BY m.fecha""");
        SECCIONES.put("usuarios_bloqueados", """
                SELECT u.nombre, b.fecha FROM bloqueo b JOIN usuario u ON u.idusuario = b.idusuario_bloqueado
                WHERE b.idusuario_bloqueador = :id ORDER BY b.fecha""");
        SECCIONES.put("denuncias_enviadas", """
                SELECT tipo, idcontenido, motivo, comentario, fecha, estado FROM denuncia
                WHERE idusuario_denunciante = :id ORDER BY fecha""");
        SECCIONES.put("notificaciones", """
                SELECT tipo, mensaje, fecha, leida FROM notificacion WHERE idusuario = :id ORDER BY fecha""");
    }

    public String exportar(Long idusuario) {
        StringBuilder json = new StringBuilder("{\"exportado\":\"").append(Instant.now()).append("\"");
        json.append(",\"perfil\":").append(consultar("SELECT row_to_json(t)::text FROM (" + PERFIL + ") t", idusuario));
        SECCIONES.forEach((nombre, sql) -> json.append(",\"").append(nombre).append("\":")
                .append(consultar("SELECT COALESCE(json_agg(t), '[]'::json)::text FROM (" + sql + ") t", idusuario)));
        return json.append("}").toString();
    }

    private String consultar(String sql, Long idusuario) {
        Object resultado = entityManager.createNativeQuery(sql).setParameter("id", idusuario).getSingleResult();
        return resultado == null ? "null" : resultado.toString();
    }
}
