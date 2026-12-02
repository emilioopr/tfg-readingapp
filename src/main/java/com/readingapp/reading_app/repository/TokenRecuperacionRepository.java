package com.readingapp.reading_app.repository;

import com.readingapp.reading_app.model.TokenRecuperacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TokenRecuperacionRepository extends JpaRepository<TokenRecuperacion, Long> {
    Optional<TokenRecuperacion> findByHash(String hash);
    void deleteByUsuarioIdusuario(Long idusuario);
}
