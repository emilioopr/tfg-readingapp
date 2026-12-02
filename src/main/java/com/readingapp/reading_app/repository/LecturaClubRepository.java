package com.readingapp.reading_app.repository;

import com.readingapp.reading_app.model.LecturaClub;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LecturaClubRepository extends JpaRepository<LecturaClub, Long> {
    List<LecturaClub> findByClubIdclubOrderByCreadaDesc(Long idclub);
    Optional<LecturaClub> findFirstByClubIdclubOrderByCreadaDesc(Long idclub);

    @Query("SELECT lc FROM LecturaClub lc WHERE lc.libro.idlibro = :idlibro " +
            "AND lc.creada = (SELECT MAX(l2.creada) FROM LecturaClub l2 WHERE l2.club = lc.club)")
    List<LecturaClub> findActualesDeLibro(@Param("idlibro") Long idlibro);
}
