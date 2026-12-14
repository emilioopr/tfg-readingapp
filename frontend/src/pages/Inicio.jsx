import { useState, useEffect, useRef } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import Resenas from './Resenas'
import Listas from './Listas'
import Citas from './Citas'
import Retos from './Retos'
import { useAuth } from '../context/AuthContext'
import FilaLibros from '../components/FilaLibros'
import ActividadSeguidos from '../components/ActividadSeguidos'
import { useRacha } from '../context/RachaContext'
import { useNotificaciones } from '../context/NotificacionesContext'
import api from '../api/axios'
import { useDatos } from '../api/consultas'
import { CaretLeft, CaretRight, NotePencil, Check, X, Bell, DotsThree } from '@phosphor-icons/react'
import { ES_APP } from '../utils/plataforma'
import Portada from '../components/Portada'
import ProgresoLectura from '../components/ProgresoLectura'
import Dialogo from '../components/Dialogo'
import { SemanaRacha } from '../components/Racha'
import { useAvisos } from '../context/AvisosContext'
import { formatoProgreso } from '../utils/retos'
import { paginaDesdePorcentaje, porcentajeDe } from '../utils/progreso'
import { useTranslation } from 'react-i18next'

// Preferencia de este dispositivo: apuntar el progreso en páginas o en porcentaje
const leerEnPorcentaje = () => { try { return localStorage.getItem('progresoEnPorcentaje') === '1' } catch { return false } }
const masRecientePrimero = (d) => [...(d || [])].sort((a, b) => b.idseguimiento - a.idseguimiento)
const contenido = (d) => d?.content || d || []

const guardarEnPorcentaje = (v) => { try { localStorage.setItem('progresoEnPorcentaje', v ? '1' : '0') } catch { /* sin almacenamiento */ } }

const PESTANAS = [['libros', 'busqueda.libros'], ['resenas', 'nav.resenas'], ['listas', 'nav.listas'], ['citas', 'nav.citas'], ['retos', 'nav.retos']]

export default function Inicio() {
    const { avisar, confirmar } = useAvisos()
    const { usuario } = useAuth()
    const { t } = useTranslation()
    const [params, setParams] = useSearchParams()
    const pestana = ES_APP && PESTANAS.some(([id]) => id === params.get('ver')) ? params.get('ver') : 'libros'
    const navigate = useNavigate()
    const [leyendoIndex, setLeyendoIndex] = useState(0)
    const [retoIndex, setRetoIndex] = useState(0)
    const [editandoProgreso, setEditandoProgreso] = useState(false)
    const [nuevaPagina, setNuevaPagina] = useState('')
    const [enPorcentaje, setEnPorcentaje] = useState(leerEnPorcentaje)
    const [errorProgreso, setErrorProgreso] = useState('')
    const [mostrarFinalizarModal, setMostrarFinalizarModal] = useState(false)
    const [mostrarAbandonarModal, setMostrarAbandonarModal] = useState(false)
    const [libroAAnotar, setLibroAAnotar] = useState(null)
    const [menuLectura, setMenuLectura] = useState(false)
    const pistaPortadas = useRef(null)
    const { racha, refrescarRacha } = useRacha()
    const { refrescar: refrescarNotificaciones, numNoLeidas } = useNotificaciones()

    const { data: leyendo = [], isPending: loading, refetch: cargarLeyendo } = useDatos(
        usuario && `/seguimientos/usuario/${usuario.id}/estado/LEYENDO`, { error: t('inicio.errorLeyendo'), select: masRecientePrimero })
    const { data: retosActivos = [], refetch: cargarRetos } = useDatos(
        usuario && `/retos/usuario/${usuario.id}/activos?size=10`, { error: t('inicio.errorRetos'), select: contenido })
    const { data: popularesAmigos = [] } = useDatos(usuario && `/libros/populares-amigos/${usuario.id}?size=12`, { select: contenido })
    const { data: librosPopulares = [] } = useDatos('/libros/populares?size=12')

    useEffect(() => {
        if (retoIndex >= retosActivos.length) {
            setRetoIndex(0)
        }
    }, [retoIndex, retosActivos])

    // Mantiene el carrusel de portadas de la app en el libro elegido (puntos, o vuelta al primero tras guardar)
    useEffect(() => {
        const el = pistaPortadas.current
        if (el && Math.round(el.scrollLeft / el.clientWidth) !== leyendoIndex) el.scrollTo({ left: leyendoIndex * el.clientWidth, behavior: 'smooth' })
    }, [leyendoIndex])

    const alDeslizarPortadas = (e) => {
        const i = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth)
        if (i !== leyendoIndex && leyendo[i]) { setLeyendoIndex(i); setEditandoProgreso(false) }
    }

    const actualizarProgreso = async () => {
        if (!nuevaPagina) return
        setErrorProgreso('')
        const libroActual = leyendo[leyendoIndex]
        const pagina = paginaIntroducida(libroActual)

        const salto = pagina - (libroActual.numPagina || 0)
        if (salto > 200 && !await confirmar({ titulo: t('inicio.saltoTitulo', { count: salto }), texto: t('inicio.saltoTexto'), aceptar: t('inicio.saltoAceptar') })) return

        try {
            await api.post('/seguimientos', {
                estado: 'LEYENDO',
                idlibro: libroActual.idlibro,
                numPagina: pagina,
            })
            refrescarRacha()
            setEditandoProgreso(false)
            setNuevaPagina('')

            if (libroActual.totalPaginas && pagina >= libroActual.totalPaginas) {
                await api.post('/seguimientos', {
                    estado: 'LEIDO',
                    idlibro: libroActual.idlibro,
                })
                cargarRetos()
                refrescarNotificaciones()
                navigate(`/libro/${libroActual.idlibro}/resena`)
            } else {
                await cargarLeyendo()
                setLeyendoIndex(0)
                cargarRetos()
                refrescarNotificaciones()
                setLibroAAnotar(libroActual.idlibro)
            }
        } catch (err) {
            setErrorProgreso(err.response?.data?.mensaje || t('inicio.errorProgreso'))
        }
    }

    const marcarComoLeido = async () => {
        const libroActual = leyendo[leyendoIndex]
        try {
            await api.post('/seguimientos', {
                estado: 'LEIDO',
                idlibro: libroActual.idlibro,
            })
            refrescarRacha()
            refrescarNotificaciones()
            navigate(`/libro/${libroActual.idlibro}/resena`)
        } catch (err) {
            avisar(err.response?.data?.mensaje || t('comun.errorGenerico'))
        }
    }

    const marcarComoAbandonado = async () => {
        const libroActual = leyendo[leyendoIndex]
        try {
            await api.post('/seguimientos', {
                estado: 'ABANDONADO',
                idlibro: libroActual.idlibro,
            })
            if (leyendoIndex >= leyendo.length - 1) setLeyendoIndex(Math.max(0, leyendoIndex - 1))
            cargarLeyendo()
        } catch (err) {
            avisar(err.response?.data?.mensaje || t('comun.errorGenerico'))
        }
    }

    const usaPorcentaje = (libro) => enPorcentaje && !!libro?.totalPaginas
    const paginaIntroducida = (libro) => usaPorcentaje(libro)
        ? paginaDesdePorcentaje(parseInt(nuevaPagina), libro.numPagina, libro.totalPaginas)
        : parseInt(nuevaPagina)

    const valorInicial = (libro, porcentaje) => porcentaje && libro.totalPaginas
        ? String(Math.min(100, porcentajeDe(libro.numPagina, libro.totalPaginas) + 1))
        : String((libro.numPagina || 0) + 1)

    const cambiarUnidad = (porcentaje) => {
        setEnPorcentaje(porcentaje)
        guardarEnPorcentaje(porcentaje)
        setNuevaPagina(valorInicial(leyendo[leyendoIndex], porcentaje))
        setErrorProgreso('')
    }

    const cancelarEdicion = () => { setEditandoProgreso(false); setNuevaPagina(''); setErrorProgreso('') }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') actualizarProgreso()
        if (e.key === 'Escape') cancelarEdicion()
    }

    if (!usuario) return <Navigate to="/landing" />
    if (loading) return <p className="text-texto-sec">{t('comun.cargando')}</p>

    const libroActual = leyendo[leyendoIndex]
    const retoActual = retosActivos[retoIndex]

    return (
        <div>
            <section className={`relative isolate -mx-4 sm:-mx-6 px-4 sm:px-6 sm:pt-2 pb-6 sm:pb-12 mb-2 sm:mb-4 ${ES_APP ? '-mt-6 pt-4' : 'pt-1'}`}>
                <div className="relative flex items-center justify-between mb-4 sm:mb-8">
                    {!ES_APP && <p className="text-sm text-texto-sec">{t('inicio.hola', { nombre: usuario.nombre })}</p>}
                    {/* En la app no hay barra superior: la campana vive aquí */}
                    {ES_APP && (
                        <>
                        {/* Logo y nombre a la izquierda, como cabecera de la app */}
                        <span className="flex items-center gap-2 text-texto pointer-events-none">
                            <img src="/favicon.svg" alt="" className="w-6 h-6" />
                            <span className="font-serif font-bold text-xl leading-none tracking-tight">Bookmark</span>
                        </span>
                        <div className="ml-auto flex items-center gap-5">
                        <Link to="/notificaciones" className="relative text-texto-sec active:opacity-60" aria-label={t('nav.notificaciones')}>
                            <Bell size={22} />
                            {numNoLeidas > 0 && <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-acento rounded-full border-2 border-fondo" />}
                        </Link>
                        </div>
                        </>
                    )}
                </div>

                {/* En la app, pestañas de contenido bajo la cabecera, como Series / Películas en las apps de vídeo */}
                {ES_APP && (
                    <nav className="relative flex justify-between mb-5" aria-label={t('nav.inicio')}>
                        {PESTANAS.map(([id, clave]) => (
                            <button key={id} onClick={() => setParams(id === 'libros' ? {} : { ver: id }, { replace: true })} aria-current={pestana === id}
                                    className={`text-[15px] font-semibold whitespace-nowrap transition-colors ${pestana === id ? 'text-texto' : 'text-texto-ter'}`}>
                                {/* el subrayado mide lo que la palabra, no toda la celda */}
                                <span className="relative inline-block pb-2">
                                    {t(clave)}
                                    {pestana === id && <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-texto" />}
                                </span>
                            </button>
                        ))}
                    </nav>
                )}

                {pestana === 'libros' && <div className="relative grid gap-6 sm:gap-12 lg:grid-cols-[minmax(0,1fr)_15rem]">
                    <div className="min-w-0">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="etiqueta">{t('inicio.leyendoAhora')}</h2>
                            <div className="relative flex items-center gap-4 text-texto-sec">
                                {!ES_APP && leyendo.length > 1 && (
                                    <div className="flex items-center gap-3">
                                        <button onClick={() => { setLeyendoIndex(i => i === 0 ? leyendo.length - 1 : i - 1); setEditandoProgreso(false) }}
                                                className="hover:text-texto" aria-label={t('inicio.libroAnterior')}>
                                            <CaretLeft size={16} />
                                        </button>
                                        <span className="text-xs tabular-nums">{t('comun.nDeTotal', { n: leyendoIndex + 1, total: leyendo.length })}</span>
                                        <button onClick={() => { setLeyendoIndex(i => i === leyendo.length - 1 ? 0 : i + 1); setEditandoProgreso(false) }}
                                                className="hover:text-texto" aria-label={t('inicio.libroSiguiente')}>
                                            <CaretRight size={16} />
                                        </button>
                                    </div>
                                )}
                                {/* En el móvil, Anotar / Terminado / Abandonar van en este menú en vez de bajo el botón */}
                                {libroActual && (
                                    <button onClick={() => setMenuLectura(v => !v)} aria-expanded={menuLectura} aria-label={t('comun.masOpciones')}
                                            className="sm:hidden active:opacity-60 -my-1 py-1 pl-1">
                                        <DotsThree size={22} weight="bold" />
                                    </button>
                                )}
                                {menuLectura && libroActual && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setMenuLectura(false)} />
                                        <div className="absolute right-0 top-8 z-50 bg-superficie border border-linea rounded w-56 py-1 text-left">
                                            <Link to={`/libro/${libroActual.idlibro}/anotaciones`} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-texto">
                                                <NotePencil size={16} className="text-texto-sec" /> {t('comun.anotar')}
                                            </Link>
                                            <button onClick={() => { setMenuLectura(false); setMostrarFinalizarModal(true) }} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-texto">
                                                <Check size={16} className="text-texto-sec" /> {t('inicio.terminado')}
                                            </button>
                                            <button onClick={() => { setMenuLectura(false); setMostrarAbandonarModal(true) }} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-error">
                                                <X size={16} /> {t('inicio.abandonar')}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        {leyendo.length === 0 ? (
                            <div className="sm:py-10 sm:border-y border-linea">
                                <p className="font-serif text-xl sm:text-3xl text-texto leading-tight">{t('inicio.sinLibro')}</p>
                                <p className="text-texto-sec text-sm sm:text-base mt-1 sm:mt-2">{t('inicio.sinLibroTexto')}</p>
                                <Link to="/catalogo" className="btn-acento mt-4 sm:mt-6">{t('inicio.explorar')}</Link>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left gap-4 sm:gap-10">
                                {ES_APP ? (
                                    <div className="w-full">
                                        {/* Se desliza entre los libros que estás leyendo, como el carrusel destacado de las apps de vídeo */}
                                        <div ref={pistaPortadas} onScroll={alDeslizarPortadas}
                                             className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                                            {leyendo.map(l => (
                                                <Link key={l.idlibro} to={`/libro/${l.idlibro}`} className="w-full flex-shrink-0 snap-center snap-always flex justify-center py-2">
                                                    <Portada src={l.portadaLibro} titulo={l.tituloLibro} autor={l.nombreAutor} id={l.idlibro}
                                                             className="w-44 shadow-2xl shadow-black/60" elevar={false} />
                                                </Link>
                                            ))}
                                        </div>
                                        {leyendo.length > 1 && (
                                            <div className="flex justify-center gap-2 mt-3">
                                                {leyendo.map((l, i) => (
                                                    <button key={l.idlibro} onClick={() => { setLeyendoIndex(i); setEditandoProgreso(false) }}
                                                            aria-label={t('comun.nDeTotal', { n: i + 1, total: leyendo.length })} aria-current={i === leyendoIndex}
                                                            className={`h-1.5 rounded-full transition-all ${i === leyendoIndex ? 'w-5 bg-texto' : 'w-1.5 bg-texto-ter'}`} />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <Link to={`/libro/${libroActual.idlibro}`} className="group flex-shrink-0 sm:self-start">
                                        <Portada src={libroActual.portadaLibro} titulo={libroActual.tituloLibro} autor={libroActual.nombreAutor}
                                                 id={libroActual.idlibro} className="w-36 sm:w-52" />
                                    </Link>
                                )}

                                <div className="w-full flex-1 min-w-0 flex flex-col">
                                    <Link to={`/libro/${libroActual.idlibro}`}
                                          className={`font-serif ${ES_APP ? 'text-2xl font-bold' : 'text-lg'} sm:text-5xl leading-snug sm:leading-[1.05] tracking-tight text-texto hover:text-acento`}>
                                        {libroActual.tituloLibro}
                                    </Link>
                                    {libroActual.nombreAutor && <p className="text-texto-sec text-sm sm:text-base mt-0.5 sm:mt-3">{libroActual.nombreAutor}</p>}

                                    <div className={`mt-3 sm:mt-8 ${ES_APP ? 'w-72 max-w-full mx-auto' : 'max-w-xl'}`}>
                                        <ProgresoLectura pagina={libroActual.numPagina} total={libroActual.totalPaginas}
                                                         porcentaje={libroActual.porcentaje} enPorcentaje={usaPorcentaje(libroActual)} />
                                    </div>

                                    {editandoProgreso ? (
                                        <div className="mt-4 sm:mt-6">
                                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                                <label htmlFor="nueva-pagina" className="text-texto-sec text-sm">
                                                    {usaPorcentaje(libroActual) ? t('inicio.voyPorPorcentaje') : t('inicio.voyPorPagina')}
                                                </label>
                                                <input id="nueva-pagina" type="number" value={nuevaPagina}
                                                       onChange={(e) => setNuevaPagina(e.target.value)} onKeyDown={handleKeyDown} autoFocus
                                                       min={usaPorcentaje(libroActual) ? 1 : libroActual.numPagina + 1}
                                                       max={usaPorcentaje(libroActual) ? 100 : libroActual.totalPaginas || undefined}
                                                       className="campo w-24" />
                                                <span className="text-texto-ter text-sm">
                                                    {usaPorcentaje(libroActual) ? '%' : t('inicio.deTotal', { total: libroActual.totalPaginas || '?' })}
                                                </span>
                                                {libroActual.totalPaginas > 0 && (
                                                    <div className="flex rounded border border-linea text-xs overflow-hidden" role="group" aria-label={t('inicio.unidadProgreso')}>
                                                        {[false, true].map(p => (
                                                            <button key={String(p)} type="button" onClick={() => cambiarUnidad(p)} aria-pressed={enPorcentaje === p}
                                                                    className={`px-2.5 py-1.5 ${enPorcentaje === p ? 'bg-superficie-alta text-texto' : 'text-texto-sec hover:text-texto'}`}>
                                                                {p ? '%' : t('progreso.pag')}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                                <button onClick={actualizarProgreso} className="btn-acento">{t('comun.guardar')}</button>
                                                <button onClick={cancelarEdicion} className="btn-texto">{t('comun.cancelar')}</button>
                                            </div>
                                            {errorProgreso && <p className="text-error text-xs mt-2">{errorProgreso}</p>}
                                        </div>
                                    ) : (
                                        <div className="mt-4 sm:mt-6 flex flex-wrap items-center justify-center sm:justify-start gap-x-5 sm:gap-x-6 gap-y-3">
                                            <button onClick={() => { setEditandoProgreso(true); setNuevaPagina(valorInicial(libroActual, enPorcentaje)) }}
                                                    className={ES_APP ? "btn border border-linea bg-fondo text-texto-sec active:bg-texto/10 w-72 max-w-full" : "btn-acento w-full sm:w-auto"}>
                                                {t('inicio.actualizarPagina')}
                                            </button>
                                            <Link to={`/libro/${libroActual.idlibro}/anotaciones`} className="btn-texto max-sm:hidden">
                                                <NotePencil size={16} /> {t('comun.anotar')}
                                            </Link>
                                            <button onClick={() => setMostrarFinalizarModal(true)} className="btn-texto max-sm:hidden hover:text-exito">
                                                <Check size={16} /> {t('inicio.terminado')}
                                            </button>
                                            <button onClick={() => setMostrarAbandonarModal(true)} className="btn-texto max-sm:hidden hover:text-error">
                                                <X size={16} /> {t('inicio.abandonar')}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <aside className={`${ES_APP ? '' : 'grid grid-cols-2 gap-4'} border-t border-linea pt-4 sm:border-0 sm:pt-0 sm:block sm:space-y-10 lg:border-l lg:border-linea lg:pl-8`}>
                        {/* En la app la racha está en el calendario */}
                        {racha && !ES_APP && (
                            <div>
                                <h2 className="etiqueta mb-2 sm:mb-3">{t('inicio.racha')}</h2>
                                <p className="font-serif text-texto leading-none">
                                    <span className="text-3xl sm:text-6xl">{racha.racha}</span>
                                    <span className="text-sm sm:text-xl text-texto-sec ml-2">{t('inicio.dias', { count: racha.racha })}</span>
                                </p>
                                <p className="text-texto-sec text-xs sm:text-sm mt-2">
                                    {racha.hoyCompletado ? t('inicio.hoyLeido') : t('inicio.leeHoy')}
                                </p>
                                {racha.semana?.length > 0 && <div className="mt-3 sm:mt-4"><SemanaRacha semana={racha.semana} /></div>}
                            </div>
                        )}

                        <div className={`min-w-0 ${ES_APP ? '' : 'border-l border-linea pl-4 sm:border-0 sm:pl-0'}`}>
                            <div className="flex items-baseline justify-between mb-2 sm:mb-3">
                                <h2 className="etiqueta">{t('inicio.retos')}</h2>
                                <Link to="/retos" className="text-xs text-texto-sec hover:text-acento">{t('comun.verTodos')}</Link>
                            </div>
                            {!retoActual ? (
                                <p className="text-texto-sec text-sm">
                                    {t('inicio.sinRetos')} <Link to="/retos" className="text-acento hover:text-acento-hover">{t('inicio.buscaUno')}</Link>
                                </p>
                            ) : (() => {
                                const textoProgreso = formatoProgreso(retoActual.tipoReto, retoActual.progreso || 0, retoActual.meta)
                                const pct = Math.min(100, retoActual.porcentaje || 0)
                                return (
                                    <div>
                                        <p className="font-serif text-sm sm:text-lg leading-snug text-texto line-clamp-2">{retoActual.tituloReto}</p>
                                        <div className="relative h-[2px] bg-linea mt-3">
                                            <div className="absolute inset-y-0 left-0 bg-acento" style={{ width: `${pct}%` }} />
                                        </div>
                                        <p className="text-xs text-texto-sec mt-2 tabular-nums">{textoProgreso} · {pct}%</p>
                                        {retosActivos.length > 1 && (
                                            <div className="flex items-center gap-3 mt-3 text-texto-sec">
                                                <button onClick={() => setRetoIndex(i => i === 0 ? retosActivos.length - 1 : i - 1)}
                                                        className="hover:text-texto" aria-label={t('inicio.retoAnterior')}>
                                                    <CaretLeft size={14} />
                                                </button>
                                                <span className="text-xs tabular-nums">{t('comun.nDeTotal', { n: retoIndex + 1, total: retosActivos.length })}</span>
                                                <button onClick={() => setRetoIndex(i => i === retosActivos.length - 1 ? 0 : i + 1)}
                                                        className="hover:text-texto" aria-label={t('inicio.retoSiguiente')}>
                                                    <CaretRight size={14} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )
                            })()}
                        </div>

                    </aside>
                </div>}
            </section>

            {pestana === 'resenas' ? <div className="[&_h1]:hidden"><Resenas /></div>
            : pestana === 'listas' ? <div className="[&_h1]:hidden"><Listas /></div>
            : pestana === 'citas' ? <div className="[&_h1]:hidden"><Citas /></div>
            : pestana === 'retos' ? <div className="[&_h1]:hidden"><Retos /></div>
            : (
                <>
                    {librosPopulares.length > 0 && <FilaLibros titulo={t('inicio.populares')} libros={librosPopulares} verTodo="/catalogo" />}
                    {popularesAmigos.length > 0 && <FilaLibros titulo={t('inicio.popularesAmigos')} libros={popularesAmigos} />}
                </>
            )}

            {pestana === 'libros' && <ActividadSeguidos />}

            {mostrarFinalizarModal && (
                <Dialogo titulo={t('inicio.terminadoTitulo')} onCerrar={() => setMostrarFinalizarModal(false)}
                         acciones={<>
                             <button onClick={() => setMostrarFinalizarModal(false)} className="btn-texto px-2">{t('inicio.todaviaNo')}</button>
                             <button onClick={async () => { setMostrarFinalizarModal(false); await marcarComoLeido() }} className="btn-acento">
                                 {t('inicio.siTerminado')}
                             </button>
                         </>}>
                    {leyendo[leyendoIndex]?.tituloLibro}
                </Dialogo>
            )}

            {mostrarAbandonarModal && (
                <Dialogo titulo={t('inicio.abandonarTitulo')} onCerrar={() => setMostrarAbandonarModal(false)}
                         acciones={<>
                             <button onClick={() => setMostrarAbandonarModal(false)} className="btn-texto px-2">{t('inicio.seguirLeyendo')}</button>
                             <button onClick={async () => { setMostrarAbandonarModal(false); await marcarComoAbandonado() }}
                                     className="btn bg-error text-fondo hover:bg-error/85">
                                 {t('inicio.siAbandonar')}
                             </button>
                         </>}>
                    {t('inicio.abandonarTexto', { titulo: leyendo[leyendoIndex]?.tituloLibro })}
                </Dialogo>
            )}

            {libroAAnotar && (
                <Dialogo titulo={t('inicio.anotarTitulo')} onCerrar={() => setLibroAAnotar(null)}
                         acciones={<>
                             <button onClick={() => setLibroAAnotar(null)} className="btn-texto px-2">{t('comun.ahoraNo')}</button>
                             <button onClick={() => { setLibroAAnotar(null); navigate(`/libro/${libroAAnotar}/anotaciones`) }}
                                     className="btn-acento">
                                 {t('comun.anotar')}
                             </button>
                         </>}>
                    {t('inicio.anotarTexto')}
                </Dialogo>
            )}
        </div>
    )
}
