import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useRacha } from '../context/RachaContext'
import { useNotificaciones } from '../context/NotificacionesContext'
import api from '../api/axios'
import { Play, Pause, ArrowCounterClockwise, Check } from '@phosphor-icons/react'
import { useAvisos } from '../context/AvisosContext'
import { ES_APP } from '../utils/plataforma'
import { useTranslation } from 'react-i18next'

export default function Timer() {
    const { avisar } = useAvisos()
    const { t } = useTranslation()

    const [modo, setModo] = useState('libre')
    const [objetivoMinutos, setObjetivoMinutos] = useState(30)
    const [unidadTiempo, setUnidadTiempo] = useState('minutos')

    const [segundos, setSegundos] = useState(0)
    const [activo, setActivo] = useState(false)
    const [pausado, setPausado] = useState(false)
    const [pausadoPorTab, setPausadoPorTab] = useState(false)
    const [sesionTerminada, setSesionTerminada] = useState(false)
    const [guardando, setGuardando] = useState(false)
    const [guardado, setGuardado] = useState(false)
    const { refrescarRacha } = useRacha()
    const { refrescar: refrescarNotificaciones } = useNotificaciones()

    const intervalRef = useRef(null)
    const segundosRef = useRef(0)

    useEffect(() => {
        const handleVisibility = () => {
            if (document.hidden && activo && !pausado) {
                setPausado(true)
                setPausadoPorTab(true)
                if (intervalRef.current) clearInterval(intervalRef.current)
            }
        }

        const handleBlur = () => {
            if (activo && !pausado) {
                setPausado(true)
                setPausadoPorTab(true)
                if (intervalRef.current) clearInterval(intervalRef.current)
            }
        }

        document.addEventListener('visibilitychange', handleVisibility)
        window.addEventListener('blur', handleBlur)

        return () => {
            document.removeEventListener('visibilitychange', handleVisibility)
            window.removeEventListener('blur', handleBlur)
        }
    }, [activo, pausado])

    useEffect(() => {
        return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
    }, [])

    const getTotalMinutosObjetivo = () => {
        return unidadTiempo === 'horas' ? objetivoMinutos * 60 : objetivoMinutos
    }

    const getMinutosLeidos = () => {
        return modo === 'objetivo'
            ? getTotalMinutosObjetivo() - Math.ceil(segundos / 60)
            : Math.floor(segundos / 60)
    }

    const iniciar = async () => {
        try {
            await api.post('/sesiones-lectura/iniciar')
        } catch (err) {
            avisar(err.response?.data?.mensaje || t('timer.errorIniciar'))
            return
        }
        setActivo(true)
        setPausado(false)
        setPausadoPorTab(false)
        setSesionTerminada(false)
        setGuardado(false)

        if (modo === 'objetivo') {
            const totalSeg = getTotalMinutosObjetivo() * 60
            segundosRef.current = totalSeg
            setSegundos(totalSeg)
        } else {
            segundosRef.current = 0
            setSegundos(0)
        }

        startInterval()
    }

    const startInterval = () => {
        if (intervalRef.current) clearInterval(intervalRef.current)
        intervalRef.current = setInterval(() => {
            if (modo === 'objetivo') {
                segundosRef.current -= 1
                setSegundos(segundosRef.current)
                if (segundosRef.current <= 0) {
                    clearInterval(intervalRef.current)
                    terminar()
                }
            } else {
                segundosRef.current += 1
                setSegundos(segundosRef.current)
            }
        }, 1000)
    }

    const pausar = () => {
        setPausado(true)
        if (intervalRef.current) clearInterval(intervalRef.current)
    }

    const reanudar = () => {
        setPausado(false)
        setPausadoPorTab(false)
        startInterval()
    }

    const resetear = () => {
        if (intervalRef.current) clearInterval(intervalRef.current)
        setActivo(false)
        setPausado(false)
        setPausadoPorTab(false)
        setSesionTerminada(false)
        setGuardado(false)
        setSegundos(0)
        segundosRef.current = 0
    }

    const terminar = async () => {
        if (intervalRef.current) clearInterval(intervalRef.current)
        setActivo(false)
        setPausado(false)

        const minutosLeidos = modo === 'objetivo'
            ? getTotalMinutosObjetivo() - Math.ceil(segundosRef.current / 60)
            : Math.floor(segundosRef.current / 60)

        if (minutosLeidos < 1) {
            setSesionTerminada(true)
            setGuardado(false)
            return
        }

        setGuardando(true)
        try {
            await api.post('/sesiones-lectura', {
                duracionMinutos: minutosLeidos,
            })
            refrescarRacha()
            refrescarNotificaciones()
            setSesionTerminada(true)
            setGuardado(true)
        } catch (err) {
            avisar(err.response?.data?.mensaje || t('timer.errorGuardar'))
            setSesionTerminada(true)
            setGuardado(false)
        } finally {
            setGuardando(false)
        }
    }

    const formatTiempo = (totalSegs) => {
        const h = Math.floor(Math.abs(totalSegs) / 3600)
        const m = Math.floor((Math.abs(totalSegs) % 3600) / 60)
        const s = Math.abs(totalSegs) % 60
        if (h > 0) return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    }

    const getProgreso = () => {
        if (modo === 'objetivo') {
            const total = getTotalMinutosObjetivo() * 60
            return ((total - segundos) / total) * 100
        }
        return 0
    }

    const opcion = (activa) => `btn flex-1 ${ES_APP ? 'rounded-full' : ''} ${activa ? 'bg-texto text-fondo' : 'border border-linea text-texto-sec hover:text-texto'}`

    return (
        <div className="max-w-xl mx-auto">
            <h1 className="font-serif text-4xl sm:text-5xl leading-none text-texto text-center">{t('timer.titulo')}</h1>
            <p className="text-texto-sec text-sm text-center mt-4 mb-10 max-w-md mx-auto">
                {t('timer.texto')}
            </p>

            {!activo && !sesionTerminada && (
                <div className="space-y-8">
                    <div className="border-y border-linea py-6 space-y-6">
                        <div>
                            <h3 className="etiqueta mb-3">{t('timer.modo')}</h3>
                            <div className="flex gap-3" role="group" aria-label={t('timer.modo')}>
                                <button onClick={() => setModo('libre')} aria-pressed={modo === 'libre'} className={opcion(modo === 'libre')}>
                                    {t('timer.libre')}
                                </button>
                                <button onClick={() => setModo('objetivo')} aria-pressed={modo === 'objetivo'} className={opcion(modo === 'objetivo')}>
                                    {t('timer.temporizador')}
                                </button>
                            </div>
                        </div>

                        {modo === 'objetivo' && (
                            <div>
                                <h3 className="etiqueta mb-3">{t('timer.duracion')}</h3>
                                <div className="flex items-center gap-3">
                                    <input type="number" value={objetivoMinutos} aria-label="Duración"
                                           onChange={(e) => setObjetivoMinutos(parseInt(e.target.value) || 1)}
                                           min="1" max={unidadTiempo === 'horas' ? 8 : 480}
                                           className="campo w-24 text-center font-serif text-2xl" />
                                    <div className="flex gap-2" role="group" aria-label={t('timer.unidad')}>
                                        <button onClick={() => setUnidadTiempo('minutos')} aria-pressed={unidadTiempo === 'minutos'}
                                                className={opcion(unidadTiempo === 'minutos')}>{t('timer.minutos')}</button>
                                        <button onClick={() => setUnidadTiempo('horas')} aria-pressed={unidadTiempo === 'horas'}
                                                className={opcion(unidadTiempo === 'horas')}>{t('timer.horas')}</button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <button onClick={iniciar} className="btn-acento w-full py-3 text-base">{t('timer.empezar')}</button>
                </div>
            )}

            {(activo || sesionTerminada) && (
                <div className="text-center">
                    <div className="relative w-64 h-64 mx-auto mb-8">
                        <svg className="w-64 h-64 -rotate-90" viewBox="0 0 200 200" aria-hidden>
                            <circle cx="100" cy="100" r="90" fill="none" stroke="var(--color-linea)" strokeWidth="1.5" />
                            {modo === 'objetivo' && (
                                <circle cx="100" cy="100" r="90" fill="none" stroke="var(--color-acento)" strokeWidth="2"
                                        strokeDasharray={`${getProgreso() * 5.65} 565`}
                                        className="transition-all duration-1000" />
                            )}
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="font-serif text-6xl text-texto tabular-nums" role="timer" aria-live="off">
                                {formatTiempo(segundos)}
                            </span>
                            {modo === 'objetivo' && activo && !sesionTerminada && (
                                <span className="text-texto-ter text-xs mt-2">{t('timer.porDelante')}</span>
                            )}
                            {guardando && (
                                <span className="text-texto-sec text-sm mt-2">{t('comun.guardando')}</span>
                            )}
                        </div>
                    </div>

                    {pausadoPorTab && (
                        <div className="border-t-2 border-acento bg-superficie px-4 py-3 mb-6 text-left rounded">
                            <p className="text-texto text-sm">{t('timer.enPausa')}</p>
                            <p className="text-texto-sec text-xs mt-1">{t('timer.vuelve')}</p>
                        </div>
                    )}

                    {activo && !sesionTerminada && (
                        <div className="flex items-center justify-center gap-3">
                            {pausado ? (
                                <button onClick={reanudar} className="btn-primario px-6 py-3">
                                    <Play size={16} weight="fill" /> {t('timer.reanudar')}
                                </button>
                            ) : (
                                <button onClick={pausar} className="btn-secundario px-6 py-3">
                                    <Pause size={16} weight="fill" /> {t('timer.pausar')}
                                </button>
                            )}
                            <button onClick={terminar} className="btn-acento px-6 py-3">{t('timer.terminar')}</button>
                            <button onClick={resetear} className="text-texto-sec hover:text-texto p-3" aria-label={t('timer.deCero')} title={t('timer.deCero')}>
                                <ArrowCounterClockwise size={20} />
                            </button>
                        </div>
                    )}

                    {sesionTerminada && (
                        <div className="space-y-6">
                            {guardado ? (
                                <div className="border-y border-linea py-6">
                                    <p className="font-serif text-2xl text-texto">
                                        {t('timer.guardados', { count: getMinutosLeidos() })}
                                    </p>
                                    <p className="text-texto-sec text-sm mt-1 flex items-center justify-center gap-1.5">
                                        <Check size={14} className="text-exito" /> {t('timer.cuentan')}
                                    </p>
                                </div>
                            ) : (
                                <div className="border-y border-linea py-6">
                                    <p className="font-serif text-xl text-texto-sec">{t('timer.corta')}</p>
                                </div>
                            )}
                            <div className="flex gap-3 justify-center">
                                <button onClick={resetear} className="btn-acento px-6 py-3">{t('timer.otra')}</button>
                                <Link to="/" className="btn-secundario px-6 py-3">{t('timer.volverInicio')}</Link>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
