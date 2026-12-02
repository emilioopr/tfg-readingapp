package com.readingapp.reading_app.repository;

import com.readingapp.reading_app.model.Bloqueo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BloqueoRepository extends JpaRepository<Bloqueo, Long> {
    Optional<Bloqueo> findByBloqueadorIdusuarioAndBloqueadoIdusuario(Long idbloqueador, Long idbloqueado);
    List<Bloqueo> findByBloqueadorIdusuarioOrderByFechaDesc(Long idbloqueador);

    @Query("SELECT COUNT(b) > 0 FROM Bloqueo b WHERE (b.bloqueador.idusuario = :a AND b.bloqueado.idusuario = :b) "
            + "OR (b.bloqueador.idusuario = :b AND b.bloqueado.idusuario = :a)")
    boolean existeEntre(@Param("a") Long a, @Param("b") Long b);
}
