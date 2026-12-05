package com.readingapp.reading_app.repository;

import com.readingapp.reading_app.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmailIgnoreCase(String email);
    Optional<Usuario> findByTokenVerificacion(String tokenVerificacion);
    boolean existsByEmailIgnoreCase(String email);
    List<Usuario> findByNombreContainingIgnoreCase(String nombre);
    boolean existsByNombre(String nombre);
    Optional<Usuario> findByNombre(String nombre);

    @Query(value = """
            SELECT u.* FROM usuario u
            WHERE u.idusuario <> :id AND NOT u.suspendido
              AND EXISTS (SELECT 1 FROM seguimiento s WHERE s.idusuario = u.idusuario)
              AND u.idusuario NOT IN (SELECT idusuario_seguido FROM sigue WHERE idusuario_seguidor = :id)
              AND u.idusuario NOT IN (SELECT idusuario_bloqueado FROM bloqueo WHERE idusuario_bloqueador = :id
                                      UNION SELECT idusuario_bloqueador FROM bloqueo WHERE idusuario_bloqueado = :id)
            ORDER BY (SELECT COUNT(*) FROM sigue s WHERE s.idusuario_seguido = u.idusuario) DESC,
                     (SELECT COUNT(*) FROM resena r WHERE r.idusuario = u.idusuario AND r.es_publica) DESC,
                     u.idusuario
            LIMIT 12""", nativeQuery = true)
    List<Usuario> sugeridos(@Param("id") Long id);
}

