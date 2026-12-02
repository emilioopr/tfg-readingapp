package com.readingapp.reading_app.repository;

import com.readingapp.reading_app.model.LecturaClub;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LecturaClubRepository extends JpaRepository<LecturaClub, Long> {
    List<LecturaClub> findByClubIdclubOrderByCreadaDesc(Long idclub);
    Optional<LecturaClub> findFirstByClubIdclubOrderByCreadaDesc(Long idclub);
}
