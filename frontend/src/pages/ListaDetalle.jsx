import { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LibroCard from '../components/LibroCard'
import AnadirLibrosModal from '../components/AnadirLibrosModal'
import BotonCompartir from '../components/BotonCompartir'
import BotonDenunciar from '../components/BotonDenunciar'
import api from '../api/axios'
import { X, Heart, Plus, PencilSimple, Trash } from '@phosphor-icons/react'
import { useAvisos } from '../context/AvisosContext'
import { useTranslation, Trans } from 'react-i18next'

function Corazon({ lleno }) {
    return <Heart size={20} weight={lleno ? 'fill' : 'regular'} />
}

export default function ListaDetalle() {
    const { avisar, confirmar, avisarCarga } = useAvisos()
    const { t } = useTranslation()
    const { id } = useParams()
    const { usuario } = useAuth()
    const navigate = useNavigate()
    const [lista, setLista] = useState(null)
    const [loading, setLoading] = useState(true)
    const [anadiendo, setAnadiendo] = useState(false)

    const cargarLista = useCallback(async () => {
        try { const res = await api.get(`/listas/${id}`); setLista(res.data) }
        catch (err) { console.error('Error:', err); avisarCarga(err, t('errores.lista')) }
        finally { setLoading(false) }
    }, [avisarCarga, id, t])

    useEffect(() => { cargarLista() }, [cargarLista, id])

    const quitarLibro = async (idlibro) => {
        try { await api.delete(`/listas/${id}/libros/${idlibro}`); cargarLista() }
        catch (err) { avisar(err.response?.data?.mensaje || t('comun.errorGenerico')) }
    }

    const toggleLike = async () => {
        const estaba = lista.likeada
        setLista(l => ({ ...l, likeada: !estaba, numLikes: Math.max((l.numLikes || 0) + (estaba ? -1 : 1), 0) }))
        try {
            if (estaba) await api.delete(`/listas/${id}/like`)
            else await api.post(`/listas/${id}/like`)
        } catch (err) {
            setLista(l => ({ ...l, likeada: estaba, numLikes: Math.max((l.numLikes || 0) + (estaba ? 1 : -1), 0) }))
            avisar(err.response?.data?.mensaje || t('comun.errorGenerico'))
        }
    }

    const eliminarLista = async () => {
        if (!await confirmar({ titulo: t('listas.eliminarTitulo'), texto: t('listas.eliminarTexto'), aceptar: t('comun.eliminar'), peligro: true })) return
        try { await api.delete(`/listas/${id}`); navigate('/perfil') }
        catch (err) { avisar(err.response?.data?.mensaje || t('comun.errorGenerico')) }
    }

    if (loading) return <p className="text-texto-sec">{t('comun.cargando')}</p>
    if (!lista) return <p className="font-serif text-xl text-texto-sec">{t('listas.noExiste')}</p>

    const esMia = usuario && lista.idusuario === usuario.id
    const libros = lista.libros || []

    return (
        <div>
            <div className="mb-8">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="min-w-0">
                        <h1 className="font-serif text-4xl leading-none text-texto">{lista.nombre}</h1>
                        <p className="text-texto-sec text-sm mt-0.5">
                            <Trans i18nKey="listas.deUsuario" values={{ nombre: lista.nombreUsuario }}
                                   components={{ enlace: <Link to={esMia ? '/perfil?tab=listas' : `/usuario/${lista.idusuario}`} className="text-texto hover:text-acento" /> }} />
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 whitespace-nowrap flex-shrink-0">
                        {esMia && (
                            <button onClick={() => setAnadiendo(true)} className="btn-acento">
                                <Plus size={14} /> {t('listas.anadirLibros')}
                            </button>
                        )}
                        {esMia && (
                            <Link to={`/crear-lista?editar=${id}&volver=/lista/${id}`} className="btn-secundario">
                                <PencilSimple size={14} /> {t('comun.editar')}
                            </Link>
                        )}
                        {(esMia || (usuario && usuario.rol === 'ADMIN')) && (
                            <button onClick={eliminarLista} className="btn text-error hover:bg-error/10">
                                <Trash size={14} /> {t('comun.eliminar')}
                            </button>
                        )}
                        {!esMia && (
                            <BotonDenunciar tipo="LISTA" idcontenido={lista.idlista} idautor={lista.idusuario}
                                            className="btn text-texto-ter hover:text-error" />
                        )}
                    </div>
                </div>
                {lista.descripcion && <p className="text-texto-sec mt-2">{lista.descripcion}</p>}
                <div className="flex items-center gap-3 mt-3 text-xs">
                    {lista.esPublica ? (
                        <span className="border border-linea text-texto-sec px-1.5 py-0.5 rounded">{t('comun.publica')}</span>
                    ) : (
                        <span className="border border-linea text-texto-ter px-1.5 py-0.5 rounded">{t('comun.privada')}</span>
                    )}
                    <span className="text-texto-sec">{libros.length} {libros.length === 1 ? 'libro' : 'libros'}</span>
                    {lista.esPublica && <BotonCompartir titulo={lista.nombre} conTexto className="text-texto-sec hover:text-texto" />}
                    {usuario ? (
                        <button onClick={toggleLike} title={lista.likeada ? t('comun.quitarMeGusta') : t('comun.meGusta')}
                                aria-label={lista.likeada ? t('comun.quitarMeGusta') : t('comun.meGusta')} aria-pressed={!!lista.likeada}
                                className={`flex items-center gap-1 ${lista.likeada ? 'text-acento' : 'text-texto-sec hover:text-acento'}`}>
                            <Corazon lleno={lista.likeada} />
                            <span className="text-sm tabular-nums">{lista.numLikes || 0}</span>
                        </button>
                    ) : lista.numLikes > 0 && (
                        <span className="flex items-center gap-1 text-texto-sec" title={t('comun.meGusta')}>
                            <Corazon lleno={false} />
                            <span className="text-sm tabular-nums">{lista.numLikes}</span>
                        </span>
                    )}
                </div>
            </div>

            {anadiendo && (
                <AnadirLibrosModal idlista={lista.idlista} idsEnLista={libros.map(l => l.idlibro)}
                                   onCambio={cargarLista} onClose={() => setAnadiendo(false)} />
            )}

            {libros.length === 0 ? (
                <div className="py-6">
                    <p className="font-serif text-xl text-texto-sec mb-3">{t('listas.esperaPrimero')}</p>
                    {esMia && (
                        <button onClick={() => setAnadiendo(true)} className="mt-2 text-acento hover:text-acento-hover text-sm transition-colors">
                            {t('listas.anadePrimero')}
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-6">
                    {libros.map((libro) => (
                        <div key={libro.idlibro} className="group relative">
                            <LibroCard libro={libro} className="w-full" />
                            {esMia && (
                                <button onClick={() => quitarLibro(libro.idlibro)} title={t('listas.quitar')}
                                        aria-label={t('listas.quitar')}
                                        className="absolute top-1 right-1 bg-fondo/80 text-texto-sec hover:text-error rounded-full w-6 h-6 flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 transition-opacity">
                                    <X size={12} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}