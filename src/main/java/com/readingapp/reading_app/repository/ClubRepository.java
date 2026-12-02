package com.readingapp.reading_app.repository;

import com.readingapp.reading_app.model.Club;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClubRepository extends JpaRepository<Club, Long> {
    Optional<Club> findByCodigo(String codigo);
    List<Club> findTop50ByEsPublicoTrueOrderByFechaCreacionDesc();
}
