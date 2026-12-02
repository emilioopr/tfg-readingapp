package com.readingapp.reading_app.repository;

import com.readingapp.reading_app.model.Edicion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EdicionRepository extends JpaRepository<Edicion, Long> {
    Optional<Edicion> findByIdapiexterna(String idapiexterna);
}
