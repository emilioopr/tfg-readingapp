package com.readingapp.reading_app.repository;

import com.readingapp.reading_app.model.MensajeClub;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MensajeClubRepository extends JpaRepository<MensajeClub, Long> {
    List<MensajeClub> findByLecturaIdlecturaOrderByFechaAsc(Long idlectura);
}
