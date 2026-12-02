package com.readingapp.reading_app.service;

import com.readingapp.reading_app.dto.ModeracionDTO;
import com.readingapp.reading_app.model.Denuncia;
import com.readingapp.reading_app.model.Usuario;
import com.readingapp.reading_app.model.enums.EstadoDenuncia;
import com.readingapp.reading_app.model.enums.MotivoDenuncia;
import com.readingapp.reading_app.model.enums.RolUsuario;
import com.readingapp.reading_app.model.enums.TipoDenuncia;
import com.readingapp.reading_app.repository.AnotacionRepository;
import com.readingapp.reading_app.repository.ClubRepository;
import com.readingapp.reading_app.repository.ComentarioRepository;
import com.readingapp.reading_app.repository.MensajeClubRepository;
import com.readingapp.reading_app.repository.MiembroClubRepository;
import com.readingapp.reading_app.model.enums.RolClub;
import com.readingapp.reading_app.repository.DenunciaRepository;
import com.readingapp.reading_app.repository.ListaRepository;
import com.readingapp.reading_app.repository.ResenaRepository;
import com.readingapp.reading_app.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ModeracionService {

    private final DenunciaRepository denunciaRepository;
    private final UsuarioRepository usuarioRepository;
    private final ResenaRepository resenaRepository;
    private final AnotacionRepository anotacionRepository;
    private final ListaRepository listaRepository;
    private final ResenaService resenaService;
    private final AnotacionService anotacionService;
    private final ListaService listaService;
    private final ComentarioRepository comentarioRepository;
    private final ClubRepository clubRepository;
    private final MiembroClubRepository miembroClubRepository;
    private final MensajeClubRepository mensajeClubRepository;

    private record Contenido(Usuario autor, String texto, String enlace) {}

    @Transactional
    public void denunciar(Long iddenunciante, ModeracionDTO.DenunciaRequest request) {
        Contenido contenido = resolver(request.getTipo(), request.getIdcontenido())
                .orElseThrow(() -> new EntityNotFoundException("Ese contenido ya no existe"));
        if (contenido.autor().getIdusuario().equals(iddenunciante)) {
            throw new IllegalArgumentException("No puedes denunciar tu propio contenido");
        }
        if (denunciaRepository.existsByDenuncianteIdusuarioAndTipoAndIdcontenido(
                iddenunciante, request.getTipo(), request.getIdcontenido())) {
            throw new IllegalArgumentException("Ya lo habías denunciado. Lo revisaremos lo antes posible.");
        }
        String comentario = request.getComentario() == null || request.getComentario().isBlank()
                ? null : request.getComentario().trim();
        denunciaRepository.save(Denuncia.builder()
                .denunciante(usuarioRepository.getReferenceById(iddenunciante))
                .tipo(request.getTipo())
                .idcontenido(request.getIdcontenido())
                .motivo(request.getMotivo())
                .comentario(comentario)
                .fecha(Instant.now())
                .estado(EstadoDenuncia.PENDIENTE)
                .build());
    }

    @Transactional
    public List<ModeracionDTO.Pendiente> pendientes() {
        Map<String, List<Denuncia>> grupos = denunciaRepository.findByEstadoOrderByFechaAsc(EstadoDenuncia.PENDIENTE).stream()
                .collect(Collectors.groupingBy(d -> d.getTipo() + ":" + d.getIdcontenido(), LinkedHashMap::new, Collectors.toList()));

        List<ModeracionDTO.Pendiente> resultado = new ArrayList<>();
        for (List<Denuncia> grupo : grupos.values()) {
            Denuncia primera = grupo.getFirst();
            Optional<Contenido> contenido = resolver(primera.getTipo(), primera.getIdcontenido());
            if (contenido.isEmpty()) {
                grupo.forEach(d -> d.setEstado(EstadoDenuncia.RESUELTA));
                continue;
            }
            Usuario autor = contenido.get().autor();
            resultado.add(ModeracionDTO.Pendiente.builder()
                    .tipo(primera.getTipo())
                    .idcontenido(primera.getIdcontenido())
                    .idautor(autor.getIdusuario())
                    .autor(autor.getNombre())
                    .autorSuspendido(Boolean.TRUE.equals(autor.getSuspendido()))
                    .texto(contenido.get().texto())
                    .enlace(contenido.get().enlace())
                    .numDenuncias(grupo.size())
                    .motivos(grupo.stream().collect(Collectors.groupingBy(Denuncia::getMotivo,
                            () -> new EnumMap<>(MotivoDenuncia.class), Collectors.counting())))
                    .comentarios(grupo.stream().map(Denuncia::getComentario).filter(Objects::nonNull).toList())
                    .primera(primera.getFecha().toString())
                    .build());
        }
        resultado.sort(Comparator.comparing(ModeracionDTO.Pendiente::getNumDenuncias).reversed());
        return resultado;
    }

    @Transactional
    public void descartar(TipoDenuncia tipo, Long idcontenido) {
        cerrar(tipo, idcontenido, EstadoDenuncia.DESCARTADA);
    }

    @Transactional
    public void retirar(TipoDenuncia tipo, Long idcontenido) {
        if (resolver(tipo, idcontenido).isPresent()) {
            switch (tipo) {
                case RESENA -> resenaService.eliminar(idcontenido);
                case ANOTACION -> anotacionService.eliminar(idcontenido);
                case LISTA -> listaService.eliminar(idcontenido);
                case COMENTARIO -> comentarioRepository.deleteById(idcontenido);
                case CLUB -> clubRepository.deleteById(idcontenido);
                case MENSAJE_CLUB -> mensajeClubRepository.deleteById(idcontenido);
                case USUARIO -> throw new IllegalArgumentException("A un usuario no se le retira: suspende su cuenta");
            }
        }
        cerrar(tipo, idcontenido, EstadoDenuncia.RESUELTA);
    }

    @Transactional
    public void suspender(Long idusuario) {
        Usuario usuario = usuarioRepository.findById(idusuario)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
        if (usuario.getRol() == RolUsuario.ADMIN) throw new IllegalArgumentException("No se puede suspender a un administrador");
        usuario.setSuspendido(true);
        usuario.setCredencialesCambiadas(Instant.now().truncatedTo(ChronoUnit.SECONDS));
        usuarioRepository.save(usuario);
        cerrar(TipoDenuncia.USUARIO, idusuario, EstadoDenuncia.RESUELTA);
    }

    @Transactional
    public void reactivar(Long idusuario) {
        Usuario usuario = usuarioRepository.findById(idusuario)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
        usuario.setSuspendido(false);
        usuarioRepository.save(usuario);
    }

    private void cerrar(TipoDenuncia tipo, Long idcontenido, EstadoDenuncia estado) {
        denunciaRepository.findByTipoAndIdcontenidoAndEstado(tipo, idcontenido, EstadoDenuncia.PENDIENTE)
                .forEach(d -> d.setEstado(estado));
    }

    private Optional<Contenido> resolver(TipoDenuncia tipo, Long id) {
        return switch (tipo) {
            case RESENA -> resenaRepository.findById(id)
                    .map(r -> new Contenido(r.getUsuario(), r.getTexto(), "/resena/" + id));
            case ANOTACION -> anotacionRepository.findById(id)
                    .map(a -> new Contenido(a.getUsuario(), a.getTexto(), "/libro/" + a.getLibro().getIdlibro()));
            case LISTA -> listaRepository.findById(id)
                    .map(l -> new Contenido(l.getUsuario(),
                            l.getDescripcion() == null ? l.getNombre() : l.getNombre() + " — " + l.getDescripcion(), "/lista/" + id));
            case USUARIO -> usuarioRepository.findById(id)
                    .map(u -> new Contenido(u, u.getBiografia(), "/usuario/" + id));
            case COMENTARIO -> comentarioRepository.findById(id)
                    .map(c -> new Contenido(c.getUsuario(), c.getTexto(), "/resena/" + c.getResena().getIdresena()));
            case MENSAJE_CLUB -> mensajeClubRepository.findById(id)
                    .map(m -> new Contenido(m.getUsuario(), m.getTexto(), "/clubs/" + m.getLectura().getClub().getIdclub()));
            case CLUB -> clubRepository.findById(id).flatMap(club -> miembroClubRepository
                    .findByClubIdclubOrderByFechaUnionAsc(id).stream()
                    .min((a, b) -> Boolean.compare(a.getRol() != RolClub.ADMIN, b.getRol() != RolClub.ADMIN))
                    .map(admin -> new Contenido(admin.getUsuario(),
                            club.getDescripcion() == null ? club.getNombre() : club.getNombre() + " — " + club.getDescripcion(),
                            "/clubs/" + id)));
        };
    }
}
