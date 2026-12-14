import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Check, Plus } from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import Pestanas from '../components/Pestanas'
import { Sello } from '../components/Racha'
import { useAvisos } from '../context/AvisosContext'
import { formatoProgreso } from '../utils/retos'
import { useTranslation } from 'react-i18next'
import { ES_APP } from '../utils/plataforma'


function BarraProgreso({ porcentaje = 0 }) {
    return (
        <div className="relative h-[2px] bg-linea">
            <div className="absolute inset-y-0 left-0 bg-acento transition-[width] duration-500" style={{ width: `${Math.min(100, porcentaje)}%` }} />
        </div>
    )
}

function Etiquetas({ tipo, modalidad }) {
    const { t } = useTranslation()
    return (
        <p className="text-xs text-texto-sec mt-1">
            {t(`retos.tipo.${tipo}`, { defaultValue: tipo })} <span className="text-texto-ter">·</span> {t(`retos.modalidad.${modalidad}`, { defaultValue: modalidad })}
        </p>
    )
}

function ParticipantesReto({ idreto }) {
    const [participantes, setParticipantes] = useState(null)
    const { t } = useTranslation()

    useEffect(() => {
        api.get(`/retos/${idreto}`)
            .then(res => setParticipantes([...(res.data.participantes || [])].sort((a, b) => (b.porcentaje || 0) - (a.porcentaje || 0))))
            .catch(() => setParticipantes([]))
    }, [idreto])

    if (participantes === null) return <p className="text-texto-sec text-xs mt-4">{t('retos.cargandoParticipantes')}</p>
    if (participantes.length === 0) return <p className="text-texto-sec text-xs mt-4">{t('retos.nadieMas')}</p>

    return (
        <div className="mt-5 space-y-3 border-t border-linea pt-4">
            {participantes.map((p, i) => (
                <div key={p.idparticipante} className="flex items-center gap-3">
                    <span className="text-texto-ter text-xs w-4 tabular-nums">{i + 1}</span>
                    <Link to={`/usuario/${p.idusuario}`} className="text-texto text-sm hover:text-acento w-28 truncate">
                        {p.nombreUsuario}
                    </Link>
                    <div className="flex-1"><BarraProgreso porcentaje={p.porcentaje} /></div>
                    <span className="text-texto-sec text-xs w-20 text-right flex items-center justify-end gap-1">
                        {p.retoCumplido ? <><Check size={12} className="text-exito" /> {t('retos.cumplido')}</> : `${p.porcentaje || 0}%`}
                    </span>
                </div>
            ))}
        </div>
    )
}

function TarjetaActivo({ p, onAbandonar }) {
    const [verParticipantes, setVerParticipantes] = useState(false)
    const { t } = useTranslation()
    const esGrupal = p.modalidadReto !== 'PERSONAL'

    return (
        <article className="py-6 border-b border-linea">
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <h3 className="font-serif text-xl leading-snug text-texto">{p.tituloReto}</h3>
                    <Etiquetas tipo={p.tipoReto} modalidad={p.modalidadReto} />
                </div>
                {esGrupal && (
                    <button onClick={() => onAbandonar(p.idreto)} className="text-texto-ter hover:text-error text-xs flex-shrink-0">
                        {t('retos.abandonar')}
                    </button>
                )}
            </div>
            <p className="font-serif text-3xl leading-none text-texto mt-5 tabular-nums">
                {formatoProgreso(p.tipoReto, p.progreso, p.meta)}
                <span className="font-sans text-xs text-texto-ter ml-3">{p.porcentaje || 0}%</span>
            </p>
            <div className="mt-4"><BarraProgreso porcentaje={p.porcentaje} /></div>
            {esGrupal && (
                <button onClick={() => setVerParticipantes(v => !v)} className="text-xs text-texto-sec hover:text-texto mt-3">
                    {verParticipantes ? t('retos.ocultarParticipantes') : t('retos.verParticipantes')}
                </button>
            )}
            {verParticipantes && <ParticipantesReto idreto={p.idreto} />}
        </article>
    )
}

function TarjetaExplorar({ reto, onUnirse }) {
    const { t, i18n } = useTranslation()
    return (
        <article className="py-6 border-b border-linea">
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <h3 className="font-serif text-xl leading-snug text-texto">{reto.titulo}</h3>
                    {reto.descripcion && <p className="text-texto-sec text-sm mt-1 max-w-prose">{reto.descripcion}</p>}
                    <Etiquetas tipo={reto.tipo} modalidad={reto.modalidad} />
                    <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-texto-ter mt-2">
                        <span>{t('retos.meta', { meta: reto.meta })}{reto.tipo === 'HORAS' ? ' h' : ''}</span>
                        {reto.fechaFin && <span>{t('retos.hasta', { fecha: new Date(reto.fechaFin).toLocaleDateString(i18n.language) })}</span>}
                        <span>{t('retos.participantes', { count: reto.numParticipantes || 0 })}</span>
                        {reto.modalidad === 'COMPARTIDO' && reto.nombreCreador && <span>Lo propone {reto.nombreCreador}</span>}
                    </p>
                </div>
                <button onClick={() => onUnirse(reto.idreto)} className="btn-acento flex-shrink-0">{t('retos.unirme')}</button>
            </div>
            {reto.modalidad === 'COLABORATIVO' && (
                <div className="mt-5">
                    <p className="etiqueta mb-2">{t('retos.progresoComunidad')}</p>
                    <BarraProgreso porcentaje={reto.porcentajeColaborativo} />
                    <p className="text-xs text-texto-sec mt-2 tabular-nums">
                        {formatoProgreso(reto.tipo, reto.progresoColaborativo, reto.meta)} · {reto.porcentajeColaborativo || 0}%
                    </p>
                </div>
            )}
        </article>
    )
}

// enInicio: va como pestaña del inicio, sin su cabecera (el título ya está en la barra de pestañas)
export default function Retos({ enInicio = false }) {
    const { avisar, confirmar, avisarCarga } = useAvisos()
    const { t, i18n } = useTranslation()
    const { usuario } = useAuth()
    const [tab, setTab] = useState('activos')
    const [activos, setActivos] = useState([])
    const [disponibles, setDisponibles] = useState([])
    const [logros, setLogros] = useState([])
    const [seguidos, setSeguidos] = useState([])
    const [loading, setLoading] = useState(true)

    const cargarActivos = useCallback(async () => {
        try { const res = await api.get(`/retos/usuario/${usuario.id}/activos?size=50`); setActivos(res.data.content || res.data || []) }
        catch (err) { console.error('Error:', err); avisarCarga(err, t('errores.misRetos')) }
    }, [avisarCarga, usuario, t])
    const cargarDisponibles = useCallback(async () => {
        try { const res = await api.get('/retos/disponibles?size=50'); setDisponibles(res.data.content || res.data || []) }
        catch (err) { console.error('Error:', err); avisarCarga(err, t('errores.retosDisponibles')) }
    }, [avisarCarga, t])
    const cargarLogros = useCallback(async () => {
        try { const res = await api.get(`/retos/usuario/${usuario.id}/logros?size=50`); setLogros(res.data.content || res.data || []) }
        catch (err) { console.error('Error:', err); avisarCarga(err, t('errores.retosCompletados')) }
    }, [avisarCarga, usuario, t])
    const cargarSeguidos = useCallback(async () => {
        try { const res = await api.get(`/usuarios/${usuario.id}/seguidos`); setSeguidos((res.data || []).map(u => u.idusuario)) }
        catch (err) { console.error('Error:', err) }
    }, [usuario])

    useEffect(() => {
        if (!usuario) return
        Promise.all([cargarActivos(), cargarDisponibles(), cargarLogros(), cargarSeguidos()])
            .finally(() => setLoading(false))
    }, [cargarActivos, cargarDisponibles, cargarLogros, cargarSeguidos, usuario])

    const unirse = async (idreto) => {
        try {
            await api.post(`/retos/${idreto}/unirse`)
            await Promise.all([cargarActivos(), cargarDisponibles()])
            setTab('activos')
        } catch (err) { avisar(err.response?.data?.mensaje || t('comun.errorGenerico')) }
    }

    const abandonar = async (idreto) => {
        if (!await confirmar({ titulo: t('retos.abandonarTitulo'), texto: t('retos.abandonarTexto'), aceptar: t('retos.abandonar'), peligro: true })) return
        try {
            await api.delete(`/retos/${idreto}/abandonar`)
            await Promise.all([cargarActivos(), cargarDisponibles()])
        } catch (err) { avisar(err.response?.data?.mensaje || t('comun.errorGenerico')) }
    }

    const idsMios = new Set([...activos.map(a => a.idreto), ...logros.map(l => l.idreto)])
    const explorables = disponibles.filter(r => !idsMios.has(r.idreto))
    const comunidad = explorables.filter(r => r.modalidad === 'PREDEFINIDO' || r.modalidad === 'COLABORATIVO')
    const deAmigos = explorables.filter(r => r.modalidad === 'COMPARTIDO'
        && (seguidos.includes(r.idCreador) || r.idCreador === usuario.id))

    const tabs = [
        { key: 'activos', label: activos.length ? t('retos.activosN', { n: activos.length }) : t('retos.activos') },
        { key: 'explorar', label: t('retos.explorar') },
        { key: 'completados', label: t('retos.completados') },
    ]

    if (loading) return <p className="text-texto-sec">{t('comun.cargando')}</p>

    const vacio = (texto, accion) => (
        <div className="py-6">
            <p className="font-serif text-xl text-texto-sec">{texto}</p>
            {accion}
        </div>
    )

    return (
        <div className="max-w-3xl mx-auto">
            {!enInicio && <div className="flex items-end justify-between gap-4 mb-6">
                <h1 className="font-serif text-4xl leading-none text-texto">{t('retos.titulo')}</h1>
                {!ES_APP && <Link to="/crear-reto" className="btn-acento">{t('retos.nuevo')}</Link>}
            </div>}

            {/* En la app, nuevo reto es un botón flotante abajo a la derecha, sobre la barra inferior */}
            {ES_APP && (
                <Link to="/crear-reto"
                      className="fixed right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 inline-flex items-center gap-2 rounded-full bg-texto text-fondo font-semibold px-5 py-3 shadow-xl shadow-black/60 active:scale-95 transition-transform">
                    <Plus size={18} weight="bold" /> {t('retos.nuevo')}
                </Link>
            )}

            <Pestanas pestanas={tabs} activa={tab} onCambiar={setTab} className="mb-4" />

            {tab === 'activos' && (
                activos.length === 0 ? (
                    vacio(t('retos.ningunoActivo'),
                        <button onClick={() => setTab('explorar')} className="btn-secundario mt-4">{t('retos.explorarRetos')}</button>)
                ) : (
                    <div>
                        {activos.map((p) => <TarjetaActivo key={p.idparticipante} p={p} onAbandonar={abandonar} />)}
                    </div>
                )
            )}

            {tab === 'explorar' && (
                <>
                    <h2 className="etiqueta mt-8 mb-2">{t('retos.comunidad')}</h2>
                    {comunidad.length === 0 ? (
                        vacio(t('retos.sinComunidad'))
                    ) : (
                        <div className="border-t border-linea mb-10">
                            {comunidad.map(r => <TarjetaExplorar key={r.idreto} reto={r} onUnirse={unirse} />)}
                        </div>
                    )}

                    <h2 className="etiqueta mt-8 mb-2">{t('retos.deAmigos')}</h2>
                    {deAmigos.length === 0 ? (
                        vacio(t('retos.sinAmigos'))
                    ) : (
                        <div className="border-t border-linea">
                            {deAmigos.map(r => <TarjetaExplorar key={r.idreto} reto={r} onUnirse={unirse} />)}
                        </div>
                    )}
                </>
            )}

            {tab === 'completados' && (
                logros.length === 0 ? (
                    vacio(t('retos.sinCumplidos'))
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                        {logros.map((l) => (
                            <article key={l.idreto} className="flex items-center gap-5 py-6 border-b border-linea">
                                <Sello numero={l.meta} etiqueta={t(`retos.unidad.${l.tipo}`, { defaultValue: '' })} className="w-20 h-20 flex-shrink-0" />
                                <div className="min-w-0">
                                    <h3 className="font-serif text-lg leading-snug text-texto">{l.tituloReto}</h3>
                                    <p className="text-xs text-texto-sec mt-1">{t(`retos.modalidad.${l.modalidad}`, { defaultValue: l.modalidad })}</p>
                                    {l.fechaCumplimiento && (
                                        <p className="text-xs text-texto-ter mt-1">{t('retos.cumplidoEl', { fecha: new Date(l.fechaCumplimiento).toLocaleDateString(i18n.language) })}</p>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )
            )}
        </div>
    )
}
