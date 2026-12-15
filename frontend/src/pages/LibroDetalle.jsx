import { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Estrellas from '../components/Estrellas'
import ResenaCard from '../components/ResenaCard'
import api from '../api/axios'
import { useDatos } from '../api/consultas'
import SpoilerOculto from '../components/SpoilerOculto'
import PuntuarLibro from '../components/PuntuarLibro'
import Portada from '../components/Portada'
import Dialogo from '../components/Dialogo'
import { Star, PaperPlaneTilt, ListPlus, Lightning, Check } from '@phosphor-icons/react'
import GuardarEnListaModal from '../components/GuardarEnListaModal'
import EdicionesModal from '../components/EdicionesModal'
import BotonCompartir from '../components/BotonCompartir'
import LibroEnComunidad from '../components/LibroEnComunidad'
import AmigosDelLibro from '../components/AmigosDelLibro'
import BotonDenunciar from '../components/BotonDenunciar'
import Pestanas from '../components/Pestanas'
import TextoDesplegable from '../components/TextoDesplegable'
import { formatoMedia } from '../utils/notas'
import { fraseRitmo, nivelRitmo } from '../utils/ritmo'
import { useAvisos } from '../context/AvisosContext'
import { nombreEtiqueta } from '../utils/etiquetas'
import { ES_APP } from '../utils/plataforma'
import { useTranslation } from 'react-i18next'

function Filtros({ opciones, activo, onCambiar }) {
    const { t } = useTranslation()
    return (
        <div className="flex gap-5 mb-6 text-sm" role="group" aria-label={t('comun.filtrar')}>
            {opciones.map((o) => (
                <button key={o.key} onClick={() => onCambiar(o.key)} aria-pressed={activo === o.key}
                        className={activo === o.key ? 'text-texto font-medium' : 'text-texto-sec hover:text-texto'}>
                    {o.label}
                </button>
            ))}
        </div>
    )
}

const contenido = (d) => d?.content || d || []

// App: sinopsis recortada y, al desplegar, el resto con la ficha del libro debajo
function SinopsisYFicha({ sinopsis, ficha }) {
    const { t } = useTranslation()
    const [abierto, setAbierto] = useState(false)
    return (
        <div className="text-left mt-8">
            {sinopsis && (
                <p className="font-serif text-[15px] leading-[1.7] text-texto/90 whitespace-pre-line"
                   style={abierto ? undefined : { display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 5, overflow: 'hidden' }}>{sinopsis}</p>
            )}
            {(abierto || !sinopsis) && ficha.length > 0 && (
                <dl className={`grid grid-cols-2 gap-x-6 gap-y-3 text-sm ${sinopsis ? 'mt-6 pt-6 border-t border-linea' : ''}`}>
                    {ficha.map(([nombre, valor]) => (
                        <div key={nombre} className="min-w-0">
                            <dt className="text-texto-ter text-xs">{nombre}</dt>
                            <dd className="text-texto mt-0.5 break-words">{valor}</dd>
                        </div>
                    ))}
                </dl>
            )}
            {sinopsis && (
                <button onClick={() => setAbierto(!abierto)} aria-expanded={abierto}
                        className="text-sm font-semibold text-texto-sec active:text-texto mt-3">
                    {abierto ? t('comun.verMenos') : t('comun.verMas')}
                </button>
            )}
        </div>
    )
}

export default function LibroDetalle() {
    const { avisar, confirmar } = useAvisos()
    const { t, i18n } = useTranslation()
    const { id } = useParams()
    const { usuario } = useAuth()
    const navigate = useNavigate()
    const [estadoLibro, setEstadoLibro] = useState(null)
    const [lecturaAntigua, setLecturaAntigua] = useState(false)
    const [miLectura, setMiLectura] = useState(null)
    const [mostrarEdiciones, setMostrarEdiciones] = useState(false)
    const [esFavorito, setEsFavorito] = useState(false)
    const [numFavoritos, setNumFavoritos] = useState(0)
    const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false)
    const [mostrarListas, setMostrarListas] = useState(false)
    const [tabPrincipal, setTabPrincipal] = useState('resenas')
    const [subTabResenas, setSubTabResenas] = useState('todas')
    const [subTabAnotaciones, setSubTabAnotaciones] = useState('todas')

    const conSesion = (ruta) => usuario ? ruta : null
    const { data: libro, isPending: loading, refetch: cargarLibro } = useDatos(`/libros/${id}`, { error: t('libro.errorCargar') })
    const { data: pagResenas, refetch: cargarResenas } = useDatos(`/resenas/libro/${id}?size=5`, { error: t('libro.errorResenas') })
    const resenas = contenido(pagResenas)
    const totalResenas = pagResenas?.totalElements || pagResenas?.length || 0
    const { data: anotacionesPublicas = [], refetch: cargarAnotaciones } = useDatos(`/anotaciones/libro/${id}/publicas`, { error: t('libro.errorAnotaciones'), select: contenido })
    const { data: resenasLibro = [] } = useDatos(conSesion(`/resenas/libro/${id}?size=50`), { select: contenido })
    const { data: todasMisResenas, refetch: cargarMisResenas } = useDatos(conSesion('/resenas/mias?size=200'), { select: contenido })
    const misResenas = (todasMisResenas || []).filter(r => r.idlibro === parseInt(id))
    const { data: misAnotaciones = [], refetch: cargarMisAnotaciones } = useDatos(conSesion(`/anotaciones/usuario/${usuario?.id}/libro/${id}`))
    const { data: seguidosLista } = useDatos(conSesion(`/usuarios/${usuario?.id}/seguidos`))
    const { data: seguidoresLista } = useDatos(conSesion(`/usuarios/${usuario?.id}/seguidores`))
    const idsSeguidos = (seguidosLista || []).map(u => u.idusuario)
    const seguidos = new Set(idsSeguidos)
    const meSiguen = new Set((seguidoresLista || []).map(u => u.idusuario))
    const puedeRecomendar = idsSeguidos.some(i => meSiguen.has(i))

    const cargarEstado = useCallback(async () => {
        if (!usuario) return
        try {
            const res = await api.get(`/seguimientos/usuario/${usuario.id}/libro/${id}`)
            const datos = res.data || []
            const ultimo = datos.length > 0 ? datos[datos.length - 1] : null
            setEstadoLibro(ultimo ? ultimo.estado : null)
            setLecturaAntigua(!!ultimo?.lecturaAntigua)
            setMiLectura(ultimo)
        } catch (err) { console.error('Error:', err) }
    }, [id, usuario])

    const cargarFavoritos = useCallback(async () => {
        if (!usuario) return
        try {
            const res = await api.get(`/libros/favoritos/${usuario.id}`)
            const favs = res.data || []
            setNumFavoritos(favs.length)
            setEsFavorito(favs.some(f => f.idlibro === parseInt(id)))
        } catch (err) { console.error('Error:', err) }
    }, [id, usuario])

    useEffect(() => {
        cargarEstado()
        cargarFavoritos()
    }, [cargarEstado, cargarFavoritos])

    const toggleFavorito = async () => {
        try {
            if (esFavorito) {
                await api.delete(`/libros/${id}/favorito`)
                setEsFavorito(false)
                setNumFavoritos(prev => prev - 1)
            } else {
                if (numFavoritos >= 5) {
                    avisar(t('libro.maxFavoritos'), 'info')
                    return
                }
                await api.post(`/libros/${id}/favorito`)
                setEsFavorito(true)
                setNumFavoritos(prev => prev + 1)
            }
        } catch (err) { avisar(err.response?.data?.mensaje || t('comun.errorGenerico')) }
    }

    const marcarLeyendo = async () => {
        try {
            await api.post('/seguimientos', { estado: 'LEYENDO', idlibro: parseInt(id) })
            setEstadoLibro('LEYENDO')
        } catch (err) { avisar(err.response?.data?.mensaje || t('comun.errorGenerico')) }
        navigate('/')
    }

    const agregarAWishlist = async () => {
        try {
            await api.post('/seguimientos', { estado: 'PENDIENTE', idlibro: parseInt(id) })
            setEstadoLibro('PENDIENTE')
        } catch (err) { avisar(err.response?.data?.mensaje || t('comun.errorGenerico')) }
    }

    if (loading) return <p className="text-texto-sec">{t('comun.cargando')}</p>
    if (!libro) return <p className="font-serif text-xl text-texto-sec">{t('libro.noExiste')}</p>

    const dist = libro.distribucionNotas || {}
    const distKeys = ['0.5', '1.0', '1.5', '2.0', '2.5', '3.0', '3.5', '4.0', '4.5', '5.0']
    const maxDist = Math.max(...distKeys.map(k => dist[k] || 0), 1)
    const notaMedia = libro.notaMedia
    const resenasAmigos = resenasLibro.filter(r => seguidos.has(r.idusuario))
    const anotacionesAmigos = anotacionesPublicas.filter(a => seguidos.has(a.idusuario))
    const miResena = [...misResenas].sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion))[0]

    const opcionesFiltro = [
        { key: 'todas', label: t('comun.todas') },
        ...(usuario ? [{ key: 'amigos', label: t('comun.deAmigos') }, { key: 'mias', label: t('comun.mias') }] : []),
    ]
    const ficha = [
        [t('libro.autor'), libro.nombreAutor && <Link to={`/autor/${libro.idautor}`} className="hover:text-acento">{libro.nombreAutor}</Link>],
        [t('libro.paginas'), libro.numPaginas],
        [t('libro.publicado'), libro.anioPublicacion],
        [t('libro.genero'), libro.genero],
        [t('libro.isbn'), libro.isbn],
    ].filter(([, valor]) => valor)

    return (
        <div>
            <section className="relative isolate -mx-4 sm:-mx-6 px-4 sm:px-6 pt-4 pb-14 mb-4">

                <div className="relative max-w-6xl mx-auto grid gap-10 md:grid-cols-[13rem_minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)_13rem] lg:gap-12">
                    <div className="flex flex-col items-center md:items-start">
                        <Portada src={miLectura?.portadaLibro || libro.portada} titulo={libro.titulo} autor={libro.nombreAutor} id={libro.idlibro}
                                 elevar={false} className="w-44 md:w-full" />
                        {usuario && !ES_APP && (
                            <PuntuarLibro idlibro={id} estado={estadoLibro} lecturaAntigua={lecturaAntigua} miResena={miResena}
                                          onCambio={() => { cargarLibro(); cargarEstado(); cargarMisResenas(); cargarResenas() }} />
                        )}
                    </div>

                    {/* En la app, centrado como el libro que lees en el inicio */}
                    <div className={`min-w-0 ${ES_APP ? 'text-center' : ''}`}>
                        <h1 className={`font-serif leading-[1.05] tracking-tight text-texto ${ES_APP ? 'text-3xl' : 'text-4xl sm:text-5xl lg:text-[3.5rem]'}`}>{libro.titulo}</h1>
                        <Link to={`/autor/${libro.idautor}`} className="inline-block text-lg text-texto-sec hover:text-acento mt-3">
                            {libro.nombreAutor}
                        </Link>
                        {usuario && usuario.rol === 'ADMIN' && (
                            <Link to={`/libro/${id}/editar`} className="block text-texto-ter hover:text-acento text-sm mt-1">{t('libro.editar')}</Link>
                        )}

                        <div className={`flex items-end gap-4 ${ES_APP ? 'justify-center mt-6' : 'mt-8'}`}>
                            {notaMedia != null ? (
                                <>
                                    <span className={`font-serif leading-none text-texto ${ES_APP ? 'text-5xl' : 'text-6xl'}`}>{formatoMedia(notaMedia)}</span>
                                    <div className="pb-1">
                                        <Estrellas puntuacion={notaMedia} tamano={ES_APP ? 'text-2xl' : undefined} />
                                        <p className="text-texto-sec text-xs mt-1">
                                            {t('libro.valoraciones', { count: libro.numValoraciones })}
                                        </p>
                                    </div>
                                </>
                            ) : (
                                <p className="text-texto-sec text-sm">{t('libro.sinValorar')}</p>
                            )}
                        </div>

                        {usuario && (
                            <div className={`flex flex-wrap items-center gap-3 ${ES_APP ? 'justify-center mt-6' : 'mt-8'}`}>
                                {estadoLibro === 'LEYENDO' ? (
                                    <button onClick={() => navigate('/')} className="btn-acento">{t('libro.actualizarProgreso')}</button>
                                ) : (
                                    <button onClick={() => setMostrarConfirmacion(true)} className="btn-acento">
                                        {estadoLibro === 'LEIDO' ? t('libro.releer') : t('libro.empezar')}
                                    </button>
                                )}
                                {!estadoLibro && (
                                    <button onClick={agregarAWishlist} className="btn-secundario">{t('libro.quieroLeer')}</button>
                                )}
                                {ES_APP && estadoLibro === 'LEIDO' && !miResena && (
                                    <Link to={`/libro/${id}/resena`} className="btn-secundario">{t('puntuar.escribirResena')}</Link>
                                )}
                                {estadoLibro === 'PENDIENTE' && (
                                    <span className="text-texto-sec text-sm flex items-center gap-1.5"><Check size={14} /> {t('libro.enPila')}</span>
                                )}
                                <span className="flex items-center gap-4 ml-1 text-texto-sec">
                                    <button onClick={toggleFavorito} title={esFavorito ? t('libro.quitarFavorito') : t('libro.anadirFavorito')}
                                            aria-label={esFavorito ? t('libro.quitarFavorito') : t('libro.anadirFavorito')}
                                            className={esFavorito ? 'text-acento' : 'hover:text-acento'}>
                                        <Star size={22} weight={esFavorito ? 'fill' : 'regular'} />
                                    </button>
                                    {puedeRecomendar && (
                                        <button onClick={() => navigate(`/libro/${id}/recomendar`)} title={t('libro.recomendar')} aria-label={t('libro.recomendar')}
                                                className="hover:text-texto">
                                            <PaperPlaneTilt size={22} />
                                        </button>
                                    )}
                                    <button onClick={() => setMostrarListas(true)} title={t('libro.guardarLista')} aria-label={t('libro.guardarLista')}
                                            className="hover:text-texto">
                                        <ListPlus size={22} />
                                    </button>
                                    <BotonCompartir titulo={t('libro.compartirTitulo', { titulo: libro.titulo, autor: libro.nombreAutor })} />
                                </span>
                            </div>
                        )}

                        {miLectura && (
                            <p className="text-texto-sec text-sm mt-4">
                                {t('libro.tuEdicion')}{miLectura.idExternoEdicion
                                    ? [miLectura.editorialEdicion, miLectura.anioEdicion].filter(Boolean).join(', ') || t('libro.elegidaPorTi')
                                    : t('libro.delCatalogo')}
                                {miLectura.totalPaginas ? ` · ${t('comun.pags', { n: miLectura.totalPaginas })}` : ''}
                                <button onClick={() => setMostrarEdiciones(true)} className="ml-2 text-texto hover:text-acento underline underline-offset-2">
                                    {t('comun.cambiar')}
                                </button>
                            </p>
                        )}

                        {ES_APP && (libro.sinopsis || ficha.length > 0) && <SinopsisYFicha sinopsis={libro.sinopsis} ficha={ficha} />}
                        {!ES_APP && libro.sinopsis && (
                            <TextoDesplegable texto={libro.sinopsis} lineas={7}
                                              className={`font-serif leading-[1.7] text-texto/90 max-w-[65ch] ${ES_APP ? 'text-[15px] text-left mt-8' : 'text-[17px] mt-10'}`} />
                        )}
                    </div>

                    {!ES_APP && ficha.length > 0 && (
                        <aside className="md:col-start-2 lg:col-start-3 lg:border-l lg:border-linea lg:pl-8">
                            <h2 className="etiqueta mb-4">{t('libro.ficha')}</h2>
                            <dl className="space-y-3 text-sm">
                                {ficha.map(([nombre, valor]) => (
                                    <div key={nombre}>
                                        <dt className="text-texto-ter text-xs">{nombre}</dt>
                                        <dd className="text-texto mt-0.5 break-words">{valor}</dd>
                                    </div>
                                ))}
                            </dl>
                        </aside>
                    )}
                </div>
            </section>

            <div className="max-w-6xl mx-auto">
                {libro.numValoraciones > 0 && (
                    <section className="border-t border-linea pt-8 mb-12">
                        <div className="flex flex-col items-center">
                            <h3 className="etiqueta mb-6">{t('libro.distribucion')}</h3>
                            <div className="flex items-end gap-1.5 sm:gap-2 h-32">
                                {distKeys.map((k) => {
                                    const count = dist[k] || 0
                                    const alto = count > 0 ? Math.max(6, (count / maxDist) * 100) : 3
                                    return (
                                        <div key={k} className="relative h-full flex items-end group">
                                            <div className={`w-5 sm:w-7 rounded-[1px] ${count > 0 ? 'bg-texto/70 group-hover:bg-texto' : 'bg-linea'}`}
                                                 style={{ height: `${alto}%` }} />
                                            <div className="absolute left-1/2 -translate-x-1/2 mb-1.5 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-10"
                                                 style={{ bottom: `${alto}%` }}>
                                                <div className="bg-superficie border border-linea text-texto text-[11px] rounded px-2 py-1 whitespace-nowrap">
                                                    {t('libro.valoraciones', { count })}
                                                    <span className="text-texto-sec"> · {formatoMedia(k)}★</span>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                            <div className="flex gap-1.5 sm:gap-2 mt-2 text-[11px] text-texto-ter">
                                {distKeys.map((k) => (
                                    <span key={k} className="w-5 sm:w-7 text-center">{k.endsWith('.0') ? `${parseInt(k)}★` : ''}</span>
                                ))}
                            </div>
                            <p className="text-texto-sec text-xs mt-4">
                                {t('libro.valoraciones', { count: libro.numValoraciones })}
                            </p>
                        </div>

                        <div className="flex flex-col items-center border-t border-linea mt-10 pt-8">
                            <h3 className="etiqueta mb-4">{t('libro.ritmo')}</h3>
                            {libro.ritmoMedio ? (
                                <>
                                    <div className="flex gap-1 text-texto">
                                        {[1, 2, 3].map((r) => (
                                            <Lightning key={r} size={24} weight={nivelRitmo(libro.ritmoMedio) >= r ? 'fill' : 'light'}
                                                       className={nivelRitmo(libro.ritmoMedio) >= r ? '' : 'opacity-40'} />
                                        ))}
                                    </div>
                                    <p className="text-texto-sec text-sm mt-2">
                                        {fraseRitmo(nivelRitmo(libro.ritmoMedio))}
                                    </p>
                                </>
                            ) : (
                                <p className="text-texto-sec text-sm">{t('libro.sinRitmo')}</p>
                            )}
                        </div>

                        {libro.etiquetasPopulares && libro.etiquetasPopulares.length > 0 && (
                            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                                <span className="etiqueta mr-2">{t('libro.ambiente')}</span>
                                {libro.etiquetasPopulares.map((et) => (
                                    <span key={et} className="text-xs text-texto-sec border border-linea px-2 py-0.5 rounded">{nombreEtiqueta(et)}</span>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {usuario && <AmigosDelLibro idlibro={libro.idlibro} />}
                <LibroEnComunidad libro={libro} />
                <Pestanas activa={tabPrincipal} onCambiar={setTabPrincipal} className="mb-6"
                          pestanas={[{ key: 'resenas', label: t('comun.resenas') }, { key: 'anotaciones', label: t('comun.anotaciones') }]} />

                {tabPrincipal === 'resenas' && (
                    <div className="mb-12">
                        <Filtros opciones={opcionesFiltro} activo={subTabResenas} onCambiar={setSubTabResenas} />
                        {(() => {
                            const lista = subTabResenas === 'amigos' ? resenasAmigos
                                : subTabResenas === 'mias' ? misResenas
                                    : resenas
                            return lista.length === 0 ? (
                                <p className="font-serif text-xl text-texto-sec py-6">
                                    {subTabResenas === 'amigos' ? t('libro.amigosSinResena')
                                        : subTabResenas === 'mias' ? t('libro.sinMiResena')
                                            : t('libro.sinResenas')}
                                </p>
                            ) : (
                                <>
                                    <div className="border-t border-linea">
                                        {lista.map((r) => (
                                            <ResenaCard key={r.idresena} resena={r} mostrarLibro={false} />
                                        ))}
                                    </div>
                                    {subTabResenas === 'todas' && totalResenas > 5 && (
                                        <div className="mt-6">
                                            <Link to={`/libro/${id}/resenas`} className="text-sm text-texto-sec hover:text-acento">
                                                {t('libro.verResenas', { n: totalResenas })}
                                            </Link>
                                        </div>
                                    )}
                                </>
                            )
                        })()}
                    </div>
                )}

                {tabPrincipal === 'anotaciones' && (
                    <div className="mb-12">
                        <Filtros opciones={opcionesFiltro} activo={subTabAnotaciones} onCambiar={setSubTabAnotaciones} />
                        {(() => {
                            const lista = subTabAnotaciones === 'amigos' ? anotacionesAmigos
                                : subTabAnotaciones === 'mias' ? misAnotaciones
                                    : anotacionesPublicas
                            return lista.length === 0 ? (
                                <p className="font-serif text-xl text-texto-sec py-6">
                                    {subTabAnotaciones === 'amigos' ? t('libro.amigosSinNotas')
                                        : subTabAnotaciones === 'mias' ? t('libro.sinMisNotas')
                                            : t('libro.sinNotas')}
                                </p>
                            ) : (
                                <div className="divide-y divide-linea border-y border-linea">
                                    {lista.map((a) => (
                                        <article key={a.idanotacion} className="py-5">
                                            <div className="flex items-center justify-between gap-4 mb-2">
                                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-texto-ter">
                                                    <button onClick={() => navigate(`/usuario/${a.idusuario}`)}
                                                            className="text-texto text-sm hover:text-acento">
                                                        {a.nombreUsuario}
                                                    </button>
                                                    <span>{new Date(a.fecha).toLocaleDateString(i18n.language)}</span>
                                                    <span className="border border-linea px-1.5 rounded">{a.tipo === 'CITA' ? t('comun.cita') : t('comun.nota')}</span>
                                                    {a.parte && <span>· {a.parte}</span>}
                                                    {!a.esPublica && <span className="border border-linea px-1.5 rounded">{t('comun.privada')}</span>}
                                                </div>
                                                {usuario && (usuario.id === a.idusuario || usuario.rol === 'ADMIN') && (
                                                    <button onClick={async (e) => {
                                                        e.stopPropagation()
                                                        if (!await confirmar({ titulo: t('libro.eliminarAnotacion'), texto: t('comun.noDeshacer'), aceptar: t('comun.eliminar'), peligro: true })) return
                                                        try {
                                                            await api.delete(`/anotaciones/${a.idanotacion}`)
                                                            cargarAnotaciones()
                                                            cargarMisAnotaciones()
                                                        } catch { avisar(t('comun.errorEliminarReintentar')) }
                                                    }}
                                                            className="text-texto-ter hover:text-error text-xs">
                                                        {t('comun.eliminar')}
                                                    </button>
                                                )}
                                                <span className="text-xs">
                                                    <BotonDenunciar tipo="ANOTACION" idcontenido={a.idanotacion} idautor={a.idusuario} />
                                                </span>
                                            </div>
                                            <SpoilerOculto activo={a.tieneSpoiler && usuario?.id !== a.idusuario}>
                                                <div className="max-w-[65ch]">
                                                    <p className={`font-serif text-[17px] leading-[1.65] text-texto/90 whitespace-pre-line ${a.tipo === 'CITA' ? 'italic' : ''}`}>{a.texto}</p>
                                                </div>
                                            </SpoilerOculto>
                                        </article>
                                    ))}
                                </div>
                            )
                        })()}
                    </div>
                )}
            </div>

            {mostrarListas && <GuardarEnListaModal idlibro={parseInt(id)} onClose={() => setMostrarListas(false)} />}
            {mostrarEdiciones && (
                <EdicionesModal libro={libro} actual={miLectura?.idExternoEdicion || null}
                                onElegida={() => { setMostrarEdiciones(false); cargarEstado() }}
                                onClose={() => setMostrarEdiciones(false)} />
            )}

            {mostrarConfirmacion && (
                <Dialogo titulo={estadoLibro === 'LEIDO' ? t('libro.relees') : t('libro.empiezas')} onCerrar={() => setMostrarConfirmacion(false)}
                         acciones={<>
                             <button onClick={() => setMostrarConfirmacion(false)} className="btn-texto px-2">{t('comun.ahoraNo')}</button>
                             <button onClick={async () => { await marcarLeyendo(); setMostrarConfirmacion(false) }} className="btn-acento">
                                 {t('libro.siEmpezar')}
                             </button>
                         </>}>
                    {libro.titulo}
                </Dialogo>
            )}
        </div>
    )
}
