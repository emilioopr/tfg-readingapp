import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { useAvisos } from '../context/AvisosContext'
import { formatoMedia } from '../utils/notas'
import { ES_APP } from '../utils/plataforma'
import { useTranslation } from 'react-i18next'

export function Estrellas5({ valor, activas, onElegir, tamano = 'text-3xl' }) {
    const [hover, setHover] = useState(0)
    const mostrada = (activas && hover) || valor || 0
    const { t } = useTranslation()
    return (
        <div className={`flex items-center justify-center rounded ${activas ? '' : 'opacity-40'}`} onMouseLeave={() => setHover(0)}
             {...(activas && {
                 role: 'slider', tabIndex: 0, 'aria-label': t('puntuar.aria'),
                 'aria-valuemin': 0.5, 'aria-valuemax': 5, 'aria-valuenow': mostrada || undefined,
                 'aria-valuetext': mostrada ? t('puntuar.deCinco', { nota: formatoMedia(mostrada) }) : t('puntuar.sinNota'),
                 onBlur: () => setHover(0),
                 onKeyDown: (e) => {
                     const pasos = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }
                     if (e.key in pasos) { e.preventDefault(); setHover(Math.min(5, Math.max(0.5, mostrada + pasos[e.key]))) }
                     else if ((e.key === 'Enter' || e.key === ' ') && mostrada) { e.preventDefault(); onElegir(mostrada); setHover(0) }
                 },
             })}>
            {[1, 2, 3, 4, 5].map((estrella) => {
                const fill = mostrada >= estrella ? 'full' : mostrada >= estrella - 0.5 ? 'half' : 'empty'
                return (
                    <span key={estrella} className={`relative ${tamano} leading-none select-none ${activas ? 'cursor-pointer' : ''}`}>
                        {activas && (
                            <>
                                <span className="absolute inset-0 w-1/2 z-10" title={formatoMedia(estrella - 0.5)}
                                      onClick={() => onElegir(estrella - 0.5)} onMouseEnter={() => setHover(estrella - 0.5)} />
                                <span className="absolute inset-0 left-1/2 w-1/2 z-10" title={formatoMedia(estrella)}
                                      onClick={() => onElegir(estrella)} onMouseEnter={() => setHover(estrella)} />
                            </>
                        )}
                        <span className="text-texto-ter">★</span>
                        {fill !== 'empty' && (
                            <span className={`absolute inset-0 overflow-hidden ${ES_APP ? 'text-texto' : 'text-acento'} ${fill === 'half' ? 'w-1/2' : ''}`}>★</span>
                        )}
                    </span>
                )
            })}
        </div>
    )
}

export default function PuntuarLibro({ idlibro, estado, lecturaAntigua, miResena, onCambio }) {
    const { avisar } = useAvisos()
    const { t } = useTranslation()
    const [valoracion, setValoracion] = useState(null)
    const [guardando, setGuardando] = useState(false)

    const cargar = useCallback(async () => {
        try {
            const res = await api.get(`/valoraciones/libro/${idlibro}/mia`)
            setValoracion(res.status === 200 && res.data?.puntuacion ? Number(res.data.puntuacion) : null)
        } catch (err) { console.error('Error:', err) }
    }, [idlibro])

    useEffect(() => { cargar() }, [cargar, miResena, estado])

    const guardar = async (accion) => {
        if (guardando) return
        setGuardando(true)
        try { await accion(); onCambio?.() }
        catch (err) { avisar(err.response?.data?.mensaje || t('puntuar.errorGuardar')) }
        finally { setGuardando(false) }
    }

    const elegir = (valor) => guardar(async () => {
        if (miResena) {
            await api.put(`/resenas/${miResena.idresena}`, { puntuacion: valor })
        } else {
            await api.put(`/valoraciones/libro/${idlibro}`, { puntuacion: valor })
            setValoracion(valor)
        }
    })

    const quitar = () => guardar(async () => {
        await api.delete(`/valoraciones/libro/${idlibro}`)
        setValoracion(null)
    })

    const nota = miResena ? Number(miResena.puntuacion) : valoracion
    const leyendo = estado === 'LEYENDO'
    const leido = estado === 'LEIDO'

    let titulo, detalle
    if (leyendo) {
        titulo = nota ? t('puntuar.notaAnterior') : t('puntuar.tuNota')
        detalle = <span>{t('puntuar.cuandoTermines')}</span>
    } else if (miResena) {
        titulo = t('puntuar.tuNota')
        detalle = <Link to={`/resena/${miResena.idresena}`} className="hover:text-acento transition-colors">{t('puntuar.verResena')}</Link>
    } else if (leido) {
        titulo = nota ? (lecturaAntigua ? t('puntuar.haceTiempo') : t('puntuar.tuNota')) : t('puntuar.queTalSi')
        detalle = (
            <span className="flex items-center justify-center gap-2">
                <Link to={`/libro/${idlibro}/resena`} className="text-acento hover:text-acento-hover transition-colors">{t('puntuar.escribirResena')}</Link>
                {nota != null && (
                    <>
                        <span aria-hidden>·</span>
                        <button onClick={quitar} className="hover:text-error transition-colors">{t('puntuar.quitarNota')}</button>
                    </>
                )}
            </span>
        )
    } else {
        titulo = t('puntuar.yaLeiste')
        detalle = <span>{t('puntuar.pasaraLeidos')}</span>
    }

    return (
        <div className="w-52 mt-4 text-center">
            <p className={`text-xs text-texto-sec mb-1.5 ${ES_APP ? 'font-semibold' : 'uppercase tracking-wide'}`}>{titulo}</p>
            <Estrellas5 valor={nota} activas={!leyendo && !guardando} onElegir={elegir} />
            {nota != null && <p className="font-serif text-texto text-lg mt-1">{formatoMedia(nota)}</p>}
            <div className="text-xs text-texto-sec mt-1.5">{detalle}</div>
        </div>
    )
}
