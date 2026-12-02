import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { CaretLeft, EnvelopeSimple, Check, Plus, PaperPlaneTilt, X } from '@phosphor-icons/react'
import Portada from '../components/Portada'
import FormRecomendar from '../components/FormRecomendar'
import { useAvisos } from '../context/AvisosContext'

const mismoDia = (a, b) => a.toDateString() === b.toDateString()

const etiquetaDia = (fecha) => {
    const d = new Date(fecha)
    const hoy = new Date()
    const ayer = new Date(); ayer.setDate(hoy.getDate() - 1)
    if (mismoDia(d, hoy)) return 'Hoy'
    if (mismoDia(d, ayer)) return 'Ayer'
    return d.toLocaleDateString('es-ES', {
        day: 'numeric', month: 'short', year: d.getFullYear() === hoy.getFullYear() ? undefined : 'numeric',
    })
}

const fechaCorta = (fecha) => {
    const d = new Date(fecha)
    return mismoDia(d, new Date())
        ? d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
        : etiquetaDia(fecha)
}

const ESTADO_LIBRO = { PENDIENTE: 'En tu lista de Quiero leer', LEYENDO: 'Lo estás leyendo', LEIDO: 'Ya lo has leído', ABANDONADO: 'Lo dejaste' }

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
                    <button onClick={onClose} className="text-texto-sec hover:text-texto" aria-label="Cerrar"><X size={20} /></button>
                </div>
                {children}
            </div>
        </div>
    )
}

function Tarjeta({ m, esMio, estado, onQuieroLeer }) {
    return (
        <div className={`w-80 max-w-[88%] rounded p-3.5 border ${esMio ? 'bg-acento-suave/70 border-acento-suave' : 'bg-superficie border-linea'}`}>
            <Link to={`/libro/${m.idlibro}`} className="group flex gap-3">
                <Portada src={m.portadaLibro} titulo={m.tituloLibro} autor={m.nombreAutorLibro} id={m.idlibro} className="w-16 flex-shrink-0" />
                <div className="min-w-0 py-0.5">
                    <p className="etiqueta mb-1">{esMio ? 'Recomendaste' : 'Te recomienda'}</p>
                    <p className="font-serif text-lg text-texto leading-snug line-clamp-2 group-hover:text-acento">{m.tituloLibro}</p>
                    {m.nombreAutorLibro && <p className="text-texto-sec text-xs mt-0.5 truncate">{m.nombreAutorLibro}</p>}
                </div>
            </Link>
            {m.mensaje && <p className="font-serif text-texto/90 text-[15px] mt-3 leading-relaxed whitespace-pre-line">«{m.mensaje}»</p>}
            <div className="flex items-center justify-between gap-3 mt-3">
                {!esMio ? (
                    estado ? (
                        <span className="text-xs text-texto-sec flex items-center gap-1"><Check size={12} /> {ESTADO_LIBRO[estado]}</span>
                    ) : (
                        <button onClick={onQuieroLeer} className="text-xs text-texto border border-linea hover:border-texto-ter rounded-full px-3 py-1 flex items-center gap-1">
                            <Plus size={12} /> Quiero leerlo
                        </button>
                    )
                ) : <span />}
                <span className="text-[11px] text-texto-ter">
                    {new Date(m.fecha).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                </span>
            </div>
        </div>
    )
}

export default function Recomendaciones() {
    const { avisar, avisarCarga } = useAvisos()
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
        } catch (err) { console.error('Error:', err); avisarCarga(err, 'No se han podido cargar tus recomendaciones.') }
        finally { setLoading(false) }
    }, [avisarCarga, marcarVistas, usuario.id])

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
            avisar('Añadido a Quiero leer', 'info')
        } catch (err) { avisar(err.response?.data?.mensaje || 'No se ha podido añadir') }
    }

    const alEnviar = (n, ids) => {
        setRedactando(null)
        avisar(n === 1 ? 'Recomendación enviada' : `Recomendación enviada a ${n} personas`, 'info')
        if (params.get('con')) setParams({}, { replace: true })
        cargar(ids[0])
    }

    if (loading) return <p className="text-texto-sec">Cargando…</p>

    const cabecera = (
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
                <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto">Recomendaciones</h1>
                <p className="text-texto-sec mt-2">Libros que os pasáis de persona a persona, sin algoritmos.</p>
            </div>
            <button onClick={() => setRedactando({ ids: [] })} className="btn-acento"><PaperPlaneTilt size={16} /> Recomendar un libro</button>
        </div>
    )

    const modal = redactando && (
        <Modal titulo={redactando.nombre ? `Recomendar a ${redactando.nombre}` : 'Recomendar un libro'} onClose={() => setRedactando(null)}>
            <FormRecomendar idsIniciales={redactando.ids} onEnviado={alEnviar} />
        </Modal>
    )

    if (conversaciones.length === 0) {
        return (
            <div className="max-w-5xl mx-auto">
                {cabecera}
                <div className="border-y border-linea py-12 text-center">
                    <EnvelopeSimple size={40} weight="light" className="text-texto-ter mx-auto mb-4" />
                    <p className="font-serif text-2xl text-texto">Nadie te ha pasado un libro todavía.</p>
                    <p className="text-texto-sec text-sm mt-2 max-w-md mx-auto">
                        Recomienda uno a alguien con quien os sigáis y empezará la conversación. También puedes hacerlo desde la página de cualquier libro.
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
                                                {ultimaEnviada ? 'Le recomendaste ' : 'Te recomienda '}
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
                            <EnvelopeSimple size={40} weight="light" className="text-texto-ter mb-3" />
                            <p className="font-serif text-xl text-texto-sec">Elige una conversación</p>
                        </div>
                    ) : (
                        <>
                            <div className="px-5 py-3.5 border-b border-linea flex items-center gap-3">
                                <button onClick={() => setSeleccionadoId(null)} className="md:hidden text-texto-sec hover:text-texto -ml-1 mr-1" aria-label="Volver">
                                    <CaretLeft size={20} />
                                </button>
                                <Avatar nombre={seleccionado.nombre} avatar={seleccionado.avatar} size="w-9 h-9 text-sm" />
                                <div className="min-w-0">
                                    <Link to={`/usuario/${seleccionado.id}`} className="text-texto font-semibold text-sm hover:text-acento">{seleccionado.nombre}</Link>
                                    <p className="text-texto-sec text-xs">
                                        {seleccionado.mensajes.length} {seleccionado.mensajes.length === 1 ? 'libro recomendado' : 'libros recomendados'}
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
                                            <div className={`flex mb-3 ${esMio ? 'justify-end' : 'justify-start'}`}>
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
                                    <PaperPlaneTilt size={16} /> Recomendar un libro a {seleccionado.nombre}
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
