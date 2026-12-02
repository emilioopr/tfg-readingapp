package com.readingapp.reading_app.repository;

import com.readingapp.reading_app.model.MiembroClub;
import com.readingapp.reading_app.model.enums.RolClub;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MiembroClubRepository extends JpaRepository<MiembroClub, Long> {
    Optional<MiembroClub> findByClubIdclubAndUsuarioIdusuario(Long idclub, Long idusuario);
    List<MiembroClub> findByClubIdclubOrderByFechaUnionAsc(Long idclub);
    List<MiembroClub> findByUsuarioIdusuarioOrderByFechaUnionDesc(Long idusuario);
    long countByClubIdclub(Long idclub);
    long countByClubIdclubAndRol(Long idclub, RolClub rol);
}
