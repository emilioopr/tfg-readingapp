import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { CaretLeft, ChatsCircle, Check, Plus, PaperPlaneTilt, X } from '@phosphor-icons/react'
import Portada from '../components/Portada'
import FormRecomendar from '../components/FormRecomendar'
import { useAvisos } from '../context/AvisosContext'
import i18n from '../i18n'
import { useTranslation } from 'react-i18next'

const mismoDia = (a, b) => a.toDateString() === b.toDateString()

const etiquetaDia = (fecha) => {
    const d = new Date(fecha)
    const hoy = new Date()
    const ayer = new Date(); ayer.setDate(hoy.getDate() - 1)
    if (mismoDia(d, hoy)) return i18n.t('fechas.hoy')
    if (mismoDia(d, ayer)) return i18n.t('fechas.ayer')
    return d.toLocaleDateString(i18n.language, {
        day: 'numeric', month: 'short', year: d.getFullYear() === hoy.getFullYear() ? undefined : 'numeric',
    })
}

const fechaCorta = (fecha) => {
    const d = new Date(fecha)
    return mismoDia(d, new Date())
        ? d.toLocaleTimeString(i18n.language, { hour: '2-digit', minute: '2-digit' })
        : etiquetaDia(fecha)
}


function Avatar({ nombre, avatar, size = 'w-10 h-10 text-base' }) {
    return avatar ? (
        <img src={avatar} alt="" className={`${size} rounded-full object-cover flex-shrink-0`} />
    ) : (
        <div className={`${size} border border-linea rounded-full flex items-center justify-center text-texto-sec font-serif flex-shrink-0`}>
            {nombre?.charAt(0).toUpperCase()}
        </div>
    )
}

function agrupar(todas, idUsuario) {
    const mapa = {}
    todas.forEach((r) => {
        const enviada = r.idusuarioEmisor === idUsuario
        const id = enviada ? r.idusuarioReceptor : r.idusuarioEmisor
        if (!mapa[id]) {
            mapa[id] = { id, nombre: enviada ? r.nombreReceptor : r.nombreEmisor, avatar: enviada ? r.avatarReceptor : r.avatarEmisor, mensajes: [] }
        }
        mapa[id].mensajes.push(r)
    })
    return Object.values(mapa).map((c) => {
        c.mensajes.sort((a, b) => a.fecha.localeCompare(b.fecha))
        c.ultima = c.mensajes[c.mensajes.length - 1]
        c.noVistas = c.mensajes.filter(m => m.idusuarioReceptor === idUsuario && !m.visto).length
        return c
    }).sort((a, b) => b.ultima.fecha.localeCompare(a.ultima.fecha))
}

function Modal({ titulo, onClose, children }) {
    const { t } = useTranslation()
    useEffect(() => {
        const alPulsar = (e) => { if (e.key === 'Escape') onClose() }
        window.addEventListener('keydown', alPulsar)
        return () => window.removeEventListener('keydown', alPulsar)
    }, [onClose])
    return (
        <div className="fixed inset-0 bg-fondo/80 flex items-start sm:items-center justify-center z-50 px-4 py-8 overflow-y-auto" onClick={onClose}>
            <div role="dialog" aria-modal="true" aria-label={titulo} className="bg-superficie border border-linea rounded w-full max-w-lg p-6"
                 onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="font-serif text-3xl text-texto leading-none">{titulo}</h2>
                    <button onClick={onClose} className="text-texto-sec hover:text-texto" aria-label={t('comun.cerrar')}><X size={20} /></button>
                </div>
                {children}
            </div>
        </div>
    )
}

// Bocadillo de chat: el mensaje arriba y el libro recomendado dentro, como la vista previa de un enlace.
// Los tuyos en blanco a la derecha y los suyos en gris a la izquierda, con el piquito en la esquina de abajo
function Tarjeta({ m, esMio, estado, onQuieroLeer }) {
    const { t } = useTranslation()
    const hora = new Date(m.fecha).toLocaleTimeString(i18n.language, { hour: '2-digit', minute: '2-digit' })
    return (
        <div className={`relative w-72 max-w-[85%] rounded-[22px] p-2 pb-1.5
            after:absolute after:bottom-0 after:w-4 after:h-4
            ${esMio
                ? 'bg-texto text-fondo rounded-br-md after:-right-1.5 after:bg-texto after:[clip-path:polygon(0_0,0_100%,100%_100%)]'
                : 'bg-superficie-alta text-texto rounded-bl-md after:-left-1.5 after:bg-superficie-alta after:[clip-path:polygon(100%_0,0_100%,100%_100%)]'}`}>
            {m.mensaje && <p className="px-2.5 pt-1 pb-2 text-[15px] leading-snug whitespace-pre-line">{m.mensaje}</p>}
            <Link to={`/libro/${m.idlibro}`} className={`flex gap-3 rounded-2xl p-2 active:opacity-70 ${esMio ? 'bg-black/[0.07]' : 'bg-black/25'}`}>
                <Portada src={m.portadaLibro} titulo={m.tituloLibro} autor={m.nombreAutorLibro} id={m.idlibro} elevar={false} className="w-12 shrink-0" />
                <div className="min-w-0 self-center">
                    <p className={`text-[11px] font-semibold ${esMio ? 'text-fondo/60' : 'text-texto-sec'}`}>{esMio ? t('recos.recomendaste') : t('recos.teRecomienda')}</p>
                    <p className="font-semibold leading-snug line-clamp-2">{m.tituloLibro}</p>
                    {m.nombreAutorLibro && <p className={`text-xs truncate ${esMio ? 'text-fondo/60' : 'text-texto-sec'}`}>{m.nombreAutorLibro}</p>}
                </div>
            </Link>
            <div className="flex items-center justify-between gap-3 px-1.5 pt-1.5">
                {!esMio ? (
                    estado ? (
                        <span className="text-xs text-texto-sec flex items-center gap-1"><Check size={12} /> {t(`recos.estado.${estado}`)}</span>
                    ) : (
                        <button onClick={onQuieroLeer} className="text-xs font-semibold text-fondo bg-texto rounded-full px-3 py-1 flex items-center gap-1 active:opacity-70">
                            <Plus size={12} weight="bold" /> {t('recos.quieroLeerlo')}
                        </button>
                    )
                ) : <span />}
                <span className={`text-[11px] ${esMio ? 'text-fondo/50' : 'text-texto-ter'}`}>{hora}</span>
            </div>
        </div>
    )
}

export default function Recomendaciones() {
    const { avisar, avisarCarga } = useAvisos()
    const { t } = useTranslation()
    const { usuario } = useAuth()
    const [params, setParams] = useSearchParams()
    const [todas, setTodas] = useState([])
    const [estados, setEstados] = useState({})
    const [seleccionadoId, setSeleccionadoId] = useState(null)
    const [loading, setLoading] = useState(true)
    const [redactando, setRedactando] = useState(null)
    const finChatRef = useRef(null)

    const conversaciones = agrupar(todas, usuario.id)
    const seleccionado = conversaciones.find(c => c.id === seleccionadoId)

    const marcarVistas = useCallback(async (conversacion) => {
        const pendientes = conversacion.mensajes.filter(m => m.idusuarioReceptor === usuario.id && !m.visto)
        if (pendientes.length === 0) return
        try {
            await Promise.all(pendientes.map(m => api.put(`/recomendaciones/${m.idrecomendacion}/vista`)))
            const ids = new Set(pendientes.map(m => m.idrecomendacion))
            setTodas(prev => prev.map(m => ids.has(m.idrecomendacion) ? { ...m, visto: true } : m))
        } catch (err) { console.error('Error:', err) }
    }, [usuario.id])

    const abrir = (conversacion) => {
        setSeleccionadoId(conversacion.id)
        marcarVistas(conversacion)
    }

    const cargar = useCallback(async (abrirId) => {
        try {
            const [recRes, envRes, segRes] = await Promise.all([
                api.get('/recomendaciones/recibidas'),
                api.get('/recomendaciones/enviadas'),
                api.get(`/seguimientos/usuario/${usuario.id}`),
            ])
            const datos = [...(recRes.data.content || recRes.data || []), ...(envRes.data.content || envRes.data || [])]
            setTodas(datos)
            const ultimos = {}
            ;(segRes.data || []).forEach(s => {
                if (!ultimos[s.idlibro] || ultimos[s.idlibro].idseguimiento < s.idseguimiento) ultimos[s.idlibro] = s
            })
            setEstados(Object.fromEntries(Object.entries(ultimos).map(([id, s]) => [id, s.estado])))
            const lista = agrupar(datos, usuario.id)
            const aAbrir = lista.find(c => c.id === abrirId) ?? (window.matchMedia('(min-width: 768px)').matches ? lista[0] : null)
            if (aAbrir) { setSeleccionadoId(aAbrir.id); marcarVistas(aAbrir) }
        } catch (err) { console.error('Error:', err); avisarCarga(err, t('errores.recomendaciones')) }
        finally { setLoading(false) }
    }, [avisarCarga, marcarVistas, usuario.id, t])

    useEffect(() => {
        cargar(params.get('con') ? Number(params.get('con')) : null)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cargar])

    useEffect(() => {
        finChatRef.current?.scrollIntoView({ block: 'end' })
    }, [seleccionadoId, seleccionado?.mensajes.length])

    const quieroLeer = async (m) => {
        try {
            await api.post('/seguimientos', { estado: 'PENDIENTE', idlibro: m.idlibro })
            setEstados(prev => ({ ...prev, [m.idlibro]: 'PENDIENTE' }))
            avisar(t('recos.anadido'), 'info')
        } catch (err) { avisar(err.response?.data?.mensaje || t('recos.errorAnadir')) }
    }

    const alEnviar = (n, ids) => {
        setRedactando(null)
        avisar(n === 1 ? t('recos.enviada') : t('recos.enviadaVarias', { n }), 'info')
        if (params.get('con')) setParams({}, { replace: true })
        cargar(ids[0])
    }

    if (loading) return <p className="text-texto-sec">{t('comun.cargando')}</p>

    const cabecera = (
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
                <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto">{t('recos.titulo')}</h1>
                <p className="text-texto-sec mt-2">{t('recos.sub')}</p>
            </div>
            <button onClick={() => setRedactando({ ids: [] })} className="btn-acento"><PaperPlaneTilt size={16} /> {t('recos.recomendarLibro')}</button>
        </div>
    )

    const modal = redactando && (
        <Modal titulo={redactando.nombre ? t('recos.recomendarA', { nombre: redactando.nombre }) : t('recos.recomendarLibro')} onClose={() => setRedactando(null)}>
            <FormRecomendar idsIniciales={redactando.ids} onEnviado={alEnviar} />
        </Modal>
    )

    if (conversaciones.length === 0) {
        return (
            <div className="max-w-5xl mx-auto">
                {cabecera}
                <div className="border-y border-linea py-12 text-center">
                    <ChatsCircle size={40} weight="light" className="text-texto-ter mx-auto mb-4" />
                    <p className="font-serif text-2xl text-texto">{t('recos.nadie')}</p>
                    <p className="text-texto-sec text-sm mt-2 max-w-md mx-auto">
                        {t('recos.nadieTexto')}
                    </p>
                </div>
                {modal}
            </div>
        )
    }

    return (
        <div className="max-w-5xl mx-auto">
            {cabecera}

            <div className="flex gap-4 md:h-[calc(100vh-240px)] md:min-h-[460px]">
                <div className={`w-full md:w-80 flex-shrink-0 md:border md:border-linea rounded md:overflow-y-auto md:p-1.5 ${seleccionado ? 'hidden md:block' : ''}`}>
                    <ul className="divide-y divide-linea md:divide-y-0 border-y border-linea md:border-0">
                        {conversaciones.map((c) => {
                            const activa = seleccionado?.id === c.id
                            const ultimaEnviada = c.ultima.idusuarioEmisor === usuario.id
                            return (
                                <li key={c.id}>
                                    <button onClick={() => abrir(c)}
                                            className={`w-full text-left px-3 py-3 rounded flex items-center gap-3 ${activa ? 'md:bg-superficie' : 'hover:bg-superficie/60'}`}>
                                        <span className="relative">
                                            <Avatar nombre={c.nombre} avatar={c.avatar} size="w-11 h-11 text-base" />
                                            {c.noVistas > 0 && <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-acento border-2 border-fondo" />}
                                        </span>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-baseline justify-between gap-2">
                                                <p className={`text-sm truncate ${c.noVistas ? 'text-texto font-semibold' : 'text-texto font-medium'}`}>{c.nombre}</p>
                                                <span className={`text-[11px] flex-shrink-0 ${c.noVistas ? 'text-acento' : 'text-texto-sec'}`}>{fechaCorta(c.ultima.fecha)}</span>
                                            </div>
                                            <p className={`text-xs truncate mt-0.5 ${c.noVistas ? 'text-texto' : 'text-texto-sec'}`}>
                                                {ultimaEnviada ? t('recos.leRecomendaste') : t('recos.teRecomiendaPrevia')}
                                                <span className="italic">{c.ultima.tituloLibro}</span>
                                            </p>
                                        </div>
                                    </button>
                                </li>
                            )
                        })}
                    </ul>
                </div>

                <div className={`flex-1 border border-linea rounded flex-col overflow-hidden h-[calc(100dvh-180px)] md:h-auto ${seleccionado ? 'flex' : 'hidden md:flex'}`}>
                    {!seleccionado ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
                            <ChatsCircle size={40} weight="light" className="text-texto-ter mb-3" />
                            <p className="font-serif text-xl text-texto-sec">{t('recos.elige')}</p>
                        </div>
                    ) : (
                        <>
                            <div className="px-5 py-3.5 border-b border-linea flex items-center gap-3">
                                <button onClick={() => setSeleccionadoId(null)} className="md:hidden text-texto-sec hover:text-texto -ml-1 mr-1" aria-label={t('recos.volver')}>
                                    <CaretLeft size={20} />
                                </button>
                                <Avatar nombre={seleccionado.nombre} avatar={seleccionado.avatar} size="w-9 h-9 text-sm" />
                                <div className="min-w-0">
                                    <Link to={`/usuario/${seleccionado.id}`} className="text-texto font-semibold text-sm hover:text-acento">{seleccionado.nombre}</Link>
                                    <p className="text-texto-sec text-xs">
                                        {t('recos.librosRecomendados', { count: seleccionado.mensajes.length })}
                                    </p>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto px-5 py-4">
                                {seleccionado.mensajes.map((m, i) => {
                                    const esMio = m.idusuarioEmisor === usuario.id
                                    const anterior = seleccionado.mensajes[i - 1]
                                    const nuevoDia = !anterior || !mismoDia(new Date(anterior.fecha), new Date(m.fecha))
                                    return (
                                        <div key={m.idrecomendacion}>
                                            {nuevoDia && (
                                                <div className="flex justify-center my-4">
                                                    <span className="etiqueta text-texto-ter">{etiquetaDia(m.fecha)}</span>
                                                </div>
                                            )}
                                            <div className={`flex items-end gap-2 mb-4 ${esMio ? 'justify-end' : 'justify-start'}`}>
                                                {!esMio && <Avatar nombre={seleccionado.nombre} avatar={seleccionado.avatar} size="w-7 h-7 text-xs" />}
                                                <Tarjeta m={m} esMio={esMio} estado={estados[m.idlibro]} onQuieroLeer={() => quieroLeer(m)} />
                                            </div>
                                        </div>
                                    )
                                })}
                                <div ref={finChatRef} />
                            </div>

                            <div className="px-4 py-3 border-t border-linea">
                                <button onClick={() => setRedactando({ ids: [seleccionado.id], nombre: seleccionado.nombre })}
                                        className="w-full flex items-center justify-center gap-2 py-2.5 rounded border border-linea text-sm text-texto hover:border-texto-ter">
                                    <PaperPlaneTilt size={16} /> {t('recos.recomendarLibroA', { nombre: seleccionado.nombre })}
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
            {modal}
        </div>
    )
}
