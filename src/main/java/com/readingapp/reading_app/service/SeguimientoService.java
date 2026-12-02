package com.readingapp.reading_app.service;

import com.readingapp.reading_app.config.SecurityUtils;
import com.readingapp.reading_app.dto.SeguimientoDTO;
import com.readingapp.reading_app.model.Edicion;
import com.readingapp.reading_app.model.Libro;
import com.readingapp.reading_app.model.Seguimiento;
import com.readingapp.reading_app.model.Usuario;
import com.readingapp.reading_app.model.enums.EstadoLectura;
import com.readingapp.reading_app.repository.LibroRepository;
import com.readingapp.reading_app.repository.SeguimientoRepository;
import com.readingapp.reading_app.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SeguimientoService {

    private final SeguimientoRepository seguimientoRepository;
    private final UsuarioRepository usuarioRepository;
    private final LibroRepository libroRepository;
    private final RetoService retoService;
    private final GoogleBooksService googleBooksService;

    @Transactional
    public SeguimientoDTO.Response registrar(Long idusuario, SeguimientoDTO.CreateRequest request) {
        Usuario usuario = usuarioRepository.findById(idusuario)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
        Libro libro = libroRepository.findById(request.getIdlibro())
                .orElseThrow(() -> new EntityNotFoundException("Libro no encontrado"));

        Optional<Seguimiento> ultimo = seguimientoRepository
                .findTopByUsuarioIdusuarioAndLibroIdlibroOrderByIdseguimientoDesc(
                        usuario.getIdusuario(), libro.getIdlibro());
        Edicion edicion = ultimo.map(Seguimiento::getEdicion).orElse(null);
        Integer paginasTotales = paginasTotales(libro, edicion);

        if (request.getEstado() == EstadoLectura.PENDIENTE) {
            if (ultimo.isPresent() && (ultimo.get().getEstado() == EstadoLectura.LEYENDO
                    || ultimo.get().getEstado() == EstadoLectura.PENDIENTE)) {
                throw new IllegalArgumentException("Este libro ya está en tu lista de lectura");
            }
            request.setNumPagina(0);
        }

        if (request.getEstado() == EstadoLectura.LEYENDO) {
            if (ultimo.isPresent() && ultimo.get().getEstado() == EstadoLectura.LEYENDO
                    && (request.getNumPagina() == null || request.getNumPagina() == 0)) {
                throw new IllegalArgumentException("Ya estás leyendo este libro");
            }
            boolean yaLoEstaLeyendo = ultimo.isPresent() && ultimo.get().getEstado() == EstadoLectura.LEYENDO;
            if (!yaLoEstaLeyendo) {
                long leyendoActualmente = seguimientoRepository.countLibrosLeyendoActualmente(
                        usuario.getIdusuario());
                if (leyendoActualmente >= 10) {
                    throw new IllegalArgumentException("No puedes estar leyendo más de 10 libros a la vez");
                }
            }
            if (request.getNumPagina() == null) {
                request.setNumPagina(0);
            }
            if (request.getNumPagina() != null && request.getNumPagina() > 0 && ultimo.isPresent()
                    && request.getNumPagina() <= ultimo.get().getNumPagina()) {
                throw new IllegalArgumentException("La página debe ser mayor que " + ultimo.get().getNumPagina());
            }
        }

        if (request.getEstado() == EstadoLectura.LEIDO || request.getEstado() == EstadoLectura.ABANDONADO) {
            if (ultimo.isEmpty() || ultimo.get().getEstado() != EstadoLectura.LEYENDO) {
                throw new IllegalArgumentException(
                        "Debes estar leyendo el libro antes de marcarlo como " + request.getEstado());
            }
        }

        if (request.getEstado() == EstadoLectura.LEIDO && paginasTotales != null) {
            request.setNumPagina(paginasTotales);
        }

        if (request.getEstado() == EstadoLectura.ABANDONADO && request.getNumPagina() == null) {
            request.setNumPagina(ultimo.map(Seguimiento::getNumPagina).orElse(0));
        }

        if (request.getNumPagina() != null && paginasTotales != null
                && request.getNumPagina() > paginasTotales) {
            throw new IllegalArgumentException("La página no puede superar el total de páginas del libro");
        }

        if (request.getEstado() != EstadoLectura.LEIDO && request.getEstado() != EstadoLectura.PENDIENTE
                && request.getNumPagina() == null) {
            throw new IllegalArgumentException("La página es obligatoria si el estado no es LEIDO");
        }

        Seguimiento seguimiento = Seguimiento.builder()
                .numPagina(request.getNumPagina())
                .estado(request.getEstado())
                .usuario(usuario)
                .libro(libro)
                .edicion(edicion)
                .fecha(LocalDate.now())
                .build();

        seguimiento = seguimientoRepository.save(seguimiento);

        retoService.recalcularRetosActivosDeUsuario(usuario.getIdusuario());
        return toResponse(seguimiento);
    }

    public SeguimientoDTO.Response obtenerPorId(Long id) {
        Seguimiento seguimiento = seguimientoRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Seguimiento no encontrado"));
        return toResponse(seguimiento);
    }

    public List<SeguimientoDTO.Response> obtenerPorUsuario(Long idusuario) {
        return seguimientoRepository.findByUsuarioIdusuario(idusuario).stream()
                .map(this::toResponse)
                .toList();
    }

    public List<SeguimientoDTO.Response> obtenerHistorialLibro(Long idusuario, Long idlibro) {
        return seguimientoRepository.findByUsuarioIdusuarioAndLibroIdlibroOrderByIdseguimientoAsc(idusuario, idlibro).stream()
                .map(this::toResponse)
                .toList();
    }

    public List<SeguimientoDTO.Response> obtenerPorEstado(Long idusuario, EstadoLectura estado) {
        List<Seguimiento> seguimientos = estado == EstadoLectura.LEIDO
                ? seguimientoRepository.findByUsuarioIdusuarioAndEstado(idusuario, estado)
                : seguimientoRepository.findLibrosEnEstadoActual(idusuario, estado);
        return seguimientos.stream()
                .map(this::toResponse)
                .toList();
    }

    public SeguimientoDTO.Response obtenerUltimoProgreso(Long idusuario, Long idlibro) {
        Seguimiento seguimiento = seguimientoRepository
                .findTopByUsuarioIdusuarioAndLibroIdlibroOrderByIdseguimientoDesc(idusuario, idlibro)
                .orElseThrow(() -> new EntityNotFoundException("No hay seguimiento para este libro"));
        return toResponse(seguimiento);
    }

    @Transactional
    public SeguimientoDTO.Response elegirEdicion(Long idusuario, Long idlibro, String idExterno) {
        Seguimiento ultimo = seguimientoRepository
                .findTopByUsuarioIdusuarioAndLibroIdlibroOrderByIdseguimientoDesc(idusuario, idlibro)
                .orElseThrow(() -> new IllegalArgumentException("Añade el libro a tus estanterías para elegir su edición"));
        Integer antes = paginasTotales(ultimo.getLibro(), ultimo.getEdicion());
        ultimo.setEdicion(idExterno == null ? null : googleBooksService.obtenerEdicion(ultimo.getLibro(), idExterno));
        Integer despues = paginasTotales(ultimo.getLibro(), ultimo.getEdicion());

        if (ultimo.getEstado() == EstadoLectura.LEIDO && despues != null) {
            ultimo.setNumPagina(despues);
        } else if (antes != null && antes > 0 && despues != null && ultimo.getNumPagina() > 0) {
            ultimo.setNumPagina(Math.min(despues, (int) Math.round(ultimo.getNumPagina() * (double) despues / antes)));
        }
        seguimientoRepository.save(ultimo);
        retoService.recalcularRetosActivosDeUsuario(idusuario);
        return toResponse(ultimo);
    }

    private static Integer paginasTotales(Libro libro, Edicion edicion) {
        return edicion != null && edicion.getNumPaginas() != null ? edicion.getNumPaginas() : libro.getNumPaginas();
    }

    @Transactional
    public void eliminar(Long id) {
        Seguimiento seguimiento = seguimientoRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Seguimiento no encontrado"));
        SecurityUtils.validarUsuarioOAdmin(seguimiento.getUsuario().getIdusuario());
        seguimientoRepository.delete(seguimiento);
    }

    private SeguimientoDTO.Response toResponse(Seguimiento seguimiento) {
        Edicion edicion = seguimiento.getEdicion();
        Integer totalPaginas = paginasTotales(seguimiento.getLibro(), edicion);
        Double porcentaje = null;
        if (totalPaginas != null && totalPaginas > 0) {
            porcentaje = Math.round((seguimiento.getNumPagina() * 100.0 / totalPaginas) * 10.0) / 10.0;
        }

        return SeguimientoDTO.Response.builder()
                .idseguimiento(seguimiento.getIdseguimiento())
                .fecha(seguimiento.getFecha() != null ? seguimiento.getFecha().toString() : null)
                .numPagina(seguimiento.getNumPagina())
                .estado(seguimiento.getEstado())
                .idusuario(seguimiento.getUsuario().getIdusuario())
                .nombreUsuario(seguimiento.getUsuario().getNombre())
                .idlibro(seguimiento.getLibro().getIdlibro())
                .tituloLibro(seguimiento.getLibro().getTitulo())
                .totalPaginas(totalPaginas)
                .porcentaje(porcentaje)
                .portadaLibro(edicion != null && edicion.getPortada() != null ? edicion.getPortada() : seguimiento.getLibro().getPortada())
                .nombreAutor(seguimiento.getLibro().getAutor().getNombre())
                .lecturaAntigua(Boolean.TRUE.equals(seguimiento.getLecturaAntigua()))
                .idExternoEdicion(edicion != null ? edicion.getIdapiexterna() : null)
                .editorialEdicion(edicion != null ? edicion.getEditorial() : null)
                .anioEdicion(edicion != null ? edicion.getAnioPublicacion() : null)
                .build();
    }
}

