package com.readingapp.reading_app.repository;

import com.readingapp.reading_app.model.Denuncia;
import com.readingapp.reading_app.model.enums.EstadoDenuncia;
import com.readingapp.reading_app.model.enums.TipoDenuncia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DenunciaRepository extends JpaRepository<Denuncia, Long> {
    boolean existsByDenuncianteIdusuarioAndTipoAndIdcontenido(Long iddenunciante, TipoDenuncia tipo, Long idcontenido);
    List<Denuncia> findByEstadoOrderByFechaAsc(EstadoDenuncia estado);
    List<Denuncia> findByTipoAndIdcontenidoAndEstado(TipoDenuncia tipo, Long idcontenido, EstadoDenuncia estado);
}
