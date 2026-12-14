package com.readingapp.reading_app.service;

import com.readingapp.reading_app.dto.RachaDTO;
import com.readingapp.reading_app.model.Usuario;
import com.readingapp.reading_app.repository.ActividadLecturaRepository;
import com.readingapp.reading_app.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@RequiredArgsConstructor
public class RachaService {

    public static final int MAX_PROTECTORES = 2;
    public static final int DIAS_POR_PROTECTOR = 7;
    public static final List<Integer> HITOS = List.of(7, 30, 100, 365);
    private static final String[] LETRAS = {"L", "M", "X", "J", "V", "S", "D"};

    private final UsuarioRepository usuarioRepository;
    private final ActividadLecturaRepository actividadLecturaRepository;
    private final Clock clock;

    /** Qué hacer con los días sin leer que se pueden salvar: el usuario decide si gasta protectores */
    private enum Decision { PREGUNTAR, PROTEGER, RENUNCIAR }

    @Transactional
    public RachaDTO.Response actualizar(Long idusuario) {
        return calcular(idusuario, true, Decision.PREGUNTAR);
    }

    @Transactional
    public RachaDTO.Response proteger(Long idusuario) {
        return calcular(idusuario, true, Decision.PROTEGER);
    }

    @Transactional
    public RachaDTO.Response renunciar(Long idusuario) {
        return calcular(idusuario, true, Decision.RENUNCIAR);
    }

    @Transactional(readOnly = true)
    public RachaDTO.Response consultar(Long idusuario) {
        return calcular(idusuario, false, Decision.PREGUNTAR);
    }

    private RachaDTO.Response calcular(Long idusuario, boolean guardar, Decision decision) {
        Usuario usuario = usuarioRepository.findById(idusuario)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));

        LocalDate hoy = LocalDate.now(clock);
        LocalDate ayer = hoy.minusDays(1);

        Set<LocalDate> actividad = actividadLecturaRepository.diasConActividad(idusuario, hoy.minusDays(400));
        Set<LocalDate> protegidos = new HashSet<>(usuario.getDiasProtegidos());
        int protectores = valor(usuario.getProtectoresRacha());

        Set<LocalDate> cubiertos = new HashSet<>(actividad);
        cubiertos.addAll(protegidos);
        LocalDate ultimo = cubiertos.stream().filter(d -> d.isBefore(hoy)).max(LocalDate::compareTo).orElse(null);

        LocalDate renuncia = usuario.getRachaRenuncia();
        Integer diasSinLeer = null;
        if (ultimo != null && ultimo.isBefore(ayer)) {
            long huecos = ChronoUnit.DAYS.between(ultimo, ayer);
            boolean yaRenuncio = renuncia != null && !renuncia.isBefore(ultimo.plusDays(1));
            if (huecos <= protectores && !yaRenuncio) {
                switch (decision) {
                    case PROTEGER -> {
                        for (LocalDate d = ultimo.plusDays(1); !d.isAfter(ayer); d = d.plusDays(1)) {
                            protegidos.add(d);
                            cubiertos.add(d);
                        }
                        protectores -= (int) huecos;
                    }
                    case RENUNCIAR -> renuncia = ayer;
                    case PREGUNTAR -> diasSinLeer = (int) huecos;
                }
            }
        }

        boolean hoyCompletado = actividad.contains(hoy);
        // En pausa (pendiente de decidir) la racha sigue siendo la de antes del hueco; leer hoy no empieza otra
        LocalDate finRacha = diasSinLeer != null ? ultimo : hoyCompletado ? hoy : ayer;
        LocalDate cursor = finRacha;
        int racha = 0;
        while (cubiertos.contains(cursor)) {
            racha++;
            cursor = cursor.minusDays(1);
        }

        boolean nuevoProtector = false;
        LocalDate ultimoPremio = usuario.getFechaUltimoProtector();
        int hitosPendientes = 0;
        LocalDate ultimoHito = null;
        for (int dias = DIAS_POR_PROTECTOR; dias <= racha; dias += DIAS_POR_PROTECTOR) {
            LocalDate diaHito = finRacha.minusDays(racha - dias);
            if (ultimoPremio == null || diaHito.isAfter(ultimoPremio)) {
                hitosPendientes++;
                ultimoHito = diaHito;
            }
        }
        if (hitosPendientes > 0) {
            int antes = protectores;
            protectores = Math.min(MAX_PROTECTORES, protectores + hitosPendientes);
            if (guardar) usuario.setFechaUltimoProtector(ultimoHito);
            nuevoProtector = guardar && protectores > antes;
        }

        int mejor = Math.max(valor(usuario.getMejorRacha()), racha);
        if (guardar) {
            usuario.setDiasProtegidos(protegidos);
            usuario.setMejorRacha(mejor);
            usuario.setProtectoresRacha(protectores);
            usuario.setRachaRenuncia(renuncia);
            usuarioRepository.save(usuario);
        }

        LocalDate lunes = hoy.with(DayOfWeek.MONDAY);
        List<RachaDTO.DiaSemana> semana = new ArrayList<>();
        for (int i = 0; i < 7; i++) {
            LocalDate d = lunes.plusDays(i);
            String estado;
            if (d.isAfter(hoy)) estado = "FUTURO";
            else if (actividad.contains(d)) estado = "LEIDO";
            else if (protegidos.contains(d)) estado = "PROTEGIDO";
            else if (d.equals(hoy)) estado = "PENDIENTE";
            else estado = "VACIO";

            semana.add(RachaDTO.DiaSemana.builder()
                    .fecha(d.toString()).letra(LETRAS[i]).estado(estado).esHoy(d.equals(hoy)).build());
        }

        List<String> protegidosRacha = new ArrayList<>();
        for (int i = 0; i < racha; i++) {
            LocalDate d = finRacha.minusDays(i);
            if (!actividad.contains(d)) protegidosRacha.add(d.toString());
        }

        return RachaDTO.Response.builder()
                .racha(racha)
                .hoyCompletado(hoyCompletado)
                .mejorRacha(mejor)
                .protectores(protectores)
                .nuevoProtector(nuevoProtector)
                .insignias(HITOS.stream().filter(h -> mejor >= h).toList())
                .semana(semana)
                .diasSinLeer(diasSinLeer)
                .finRacha(racha > 0 ? finRacha.toString() : null)
                .diasProtegidos(protegidosRacha)
                .build();
    }

    private int valor(Integer n) {
        return n == null ? 0 : n;
    }
}