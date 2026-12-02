package com.readingapp.reading_app.repository;

import com.readingapp.reading_app.model.Comentario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComentarioRepository extends JpaRepository<Comentario, Long> {
    List<Comentario> findByResenaIdresenaOrderByFechaAsc(Long idresena);
}
