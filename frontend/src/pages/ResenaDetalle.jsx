import { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Estrellas from '../components/Estrellas'
import api from '../api/axios'
import SpoilerOculto from '../components/SpoilerOculto'
import { Heart, Lightning } from '@phosphor-icons/react'
import Portada from '../components/Portada'
import BotonCompartir from '../components/BotonCompartir'
import BotonTarjeta from '../components/BotonTarjeta'
import BotonDenunciar from '../components/BotonDenunciar'
import Comentarios from '../components/Comentarios'
import { useAvisos } from '../context/AvisosContext'
import { fraseRitmo } from '../utils/ritmo'
import { nombreEtiqueta } from '../utils/etiquetas'
import { useTranslation } from 'react-i18next'

export default function ResenaDetalle() {
    const { avisar, confirmar, avisarCarga } = useAvisos()
    const { t, i18n } = useTranslation()
    const { id } = useParams()
    const { usuario } = useAuth()
    const [resena, setResena] = useState(null)
    const [liked, setLiked] = useState(false)
    const [loading, setLoading] = useState(true)
    const [eliminada, setEliminada] = useState(false)
    const navigate = useNavigate()
    // Recién publicada desde Escribir reseña: se abre directamente la imagen para compartir
    const recienPublicada = !!useLocation().state?.compartir

    const cargarResena = useCallback(async () => {
        try {
            const res = await api.get(`/resenas/${id}`)
            setResena(res.data)
        } catch (err) { console.error('Error:', err); avisarCarga(err, t('errores.resena')) }
        finally { setLoading(false) }
    }, [avisarCarga, id, t])

    const comprobarLike = useCallback(async () => {
        if (eliminada) return
        try {
            const res = await api.get(`/resenas/likes`)
            const likes = res.data.content || res.data || []
            setLiked(likes.some(r => r.idresena === parseInt(id)))
        } catch (err) { console.error('Error:', err) }
    }, [eliminada, id])

    useEffect(() => { cargarResena() }, [cargarResena, id])
    const autorResena = resena?.idusuario
    useEffect(() => {
        if (usuario && autorResena != null && autorResena !== usuario.id && !eliminada) {
            comprobarLike()
        }
    }, [comprobarLike, eliminada, autorResena, usuario])

    const toggleLike = async () => {
        try {
            if (liked) {
                await api.delete(`/resenas/${id}/like`)
                setLiked(false)
                setResena(prev => ({ ...prev, numLikes: (prev.numLikes || 1) - 1 }))
            } else {
                await api.post(`/resenas/${id}/like`)
                setLiked(true)
                setResena(prev => ({ ...prev, numLikes: (prev.numLikes || 0) + 1 }))
            }
        } catch (err) { avisar(err.response?.data?.mensaje || t('comun.errorGenerico')) }
    }

    if (loading) return <p className="text-texto-sec">{t('comun.cargando')}</p>
    if (!resena) return <p className="font-serif text-2xl text-texto-sec">{t('resenaDetalle.yaNoEsta')}</p>
    if (eliminada) return <p className="text-texto-sec">{t('resenaDetalle.eliminada')}</p>

    return (
        <div>
            <section className="relative isolate -mx-4 sm:-mx-6 px-4 sm:px-6 pt-4 pb-10">
                <div className="relative max-w-3xl mx-auto flex gap-6 sm:gap-8">
                    <Link to={`/libro/${resena.idlibro}`} className="group flex-shrink-0">
                        <Portada src={resena.portadaLibro} titulo={resena.tituloLibro} id={resena.idlibro} className="w-24 sm:w-32" />
                    </Link>
                    <div className="flex-1 min-w-0">
                        <p className="etiqueta mb-2">{t('resenaDetalle.resenaDe')}</p>
                        <Link to={`/libro/${resena.idlibro}`}
                              className="font-serif text-3xl sm:text-4xl leading-[1.08] text-texto hover:text-acento block">
                            {resena.tituloLibro}
                        </Link>
                        <div className="mt-4"><Estrellas puntuacion={resena.puntuacion} /></div>
                        <div className="flex flex-wrap items-center gap-2 mt-4 text-sm">
                            {resena.avatarUsuario ? (
                                <img src={resena.avatarUsuario} alt="" className="w-6 h-6 rounded-full object-cover" />
                            ) : (
                                <span className="w-6 h-6 border border-linea rounded-full flex items-center justify-center text-texto-sec text-xs font-serif">
                                    {resena.nombreUsuario?.charAt(0).toUpperCase()}
                                </span>
                            )}
                            <Link to={`/usuario/${resena.idusuario}`} className="text-texto-sec hover:text-acento">
                                {resena.nombreUsuario}
                            </Link>
                            <span className="text-texto-ter text-xs">· {new Date(resena.fechaCreacion).toLocaleDateString(i18n.language)}</span>
                            {resena.leidopreviamente && (
                                <span className="text-xs text-texto-sec border border-linea px-1.5 rounded">{t('crearResena.relectura')}</span>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <article className="max-w-3xl mx-auto">
                <div className="border-t border-linea pt-8">
                    {resena.texto ? (
                        <SpoilerOculto activo={resena.tieneSpoiler && usuario?.id !== resena.idusuario}>
                            <p className="font-serif text-[18px] leading-[1.7] text-texto/90 max-w-[65ch] whitespace-pre-line">{resena.texto}</p>
                        </SpoilerOculto>
                    ) : (
                        <p className="font-serif italic text-texto-sec">{t('resenaDetalle.sinPalabras')}</p>
                    )}
                </div>

                {(resena.ritmo || resena.etiquetas?.length > 0) && (
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-3 mt-8">
                        {resena.ritmo ? (
                            <div className="flex items-center gap-2">
                                <span className="etiqueta">{t('libro.ritmo')}</span>
                                <span className="flex gap-0.5 text-acento">
                                    {[1, 2, 3].map((r) => (
                                        <Lightning key={r} size={16} weight={resena.ritmo >= r ? 'fill' : 'light'}
                                                   className={resena.ritmo >= r ? '' : 'opacity-40'} />
                                    ))}
                                </span>
                                <span className="text-texto-sec text-sm">{fraseRitmo(resena.ritmo)}</span>
                            </div>
                        ) : null}
                        {resena.etiquetas?.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="etiqueta mr-1">{t('libro.ambiente')}</span>
                                {resena.etiquetas.map((et) => (
                                    <span key={et} className="text-xs text-texto-sec border border-linea px-2 py-0.5 rounded">{nombreEtiqueta(et)}</span>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {(resena.esPublica || usuario?.id === resena.idusuario) && (
                    <BotonTarjeta conTexto className="btn-secundario w-full justify-center mt-10" tamIcono={18} archivo="bookmark-resena.png"
                                  abrirAlInicio={recienPublicada} titulo={recienPublicada ? t('tarjeta.recienPublicada') : undefined}
                                  datos={{ tipo: 'resena', etiqueta: t('tarjeta.resena'), idlibro: resena.idlibro, titulo: resena.tituloLibro,
                                           nota: Number(resena.puntuacion) || 0, usuario: resena.nombreUsuario }} />
                )}

                <div className="flex items-center justify-between mt-6 pt-5 border-t border-linea text-sm">
                    <div className="flex items-center gap-4">
                        {usuario && resena.idusuario !== usuario.id ? (
                            <button onClick={toggleLike} aria-label={liked ? t('comun.quitarMeGusta') : t('comun.meGusta')}
                                    className={`flex items-center gap-1.5 ${liked ? 'text-acento' : 'text-texto-sec hover:text-acento'}`}>
                                <Heart size={18} weight={liked ? 'fill' : 'regular'} />
                                <span className="tabular-nums">{resena.numLikes || 0}</span>
                            </button>
                        ) : (
                            <span className="flex items-center gap-1.5 text-texto-sec">
                                <Heart size={18} />
                                <span className="tabular-nums">{resena.numLikes || 0}</span>
                            </span>
                        )}
                        {resena.esPublica && (
                            <BotonCompartir titulo={`Reseña de ${resena.tituloLibro}`} conTexto className="text-texto-sec hover:text-texto" />
                        )}
                        <span className="text-xs text-texto-ter">{resena.esPublica ? t('comun.publica') : t('comun.privada')}</span>
                    </div>
                    <div className="flex items-center gap-4">
                        {usuario && usuario.id === resena.idusuario && (
                            <button onClick={() => navigate(`/libro/${resena.idlibro}/resena?editar=${id}`)}
                                    className="text-texto-sec hover:text-texto">
                                {t('comun.editar')}
                            </button>
                        )}
                        {usuario && (usuario.id === resena.idusuario || usuario.rol === 'ADMIN') && (
                            <button onClick={async () => {
                                if (!await confirmar({ titulo: t('resena.eliminarTitulo'), texto: t('resena.eliminarTexto'), aceptar: t('comun.eliminar'), peligro: true })) return
                                try {
                                    await api.delete(`/resenas/${id}`)
                                } catch (err) {
                                    avisar(err.response?.data?.mensaje || t('resenaDetalle.errorEliminar'))
                                    return
                                }
                                setEliminada(true)
                                navigate(`/libro/${resena.idlibro}`, { replace: true })
                            }}
                                    className="text-texto-ter hover:text-error">
                                {t('comun.eliminar')}
                            </button>
                        )}
                        <BotonDenunciar tipo="RESENA" idcontenido={resena.idresena} idautor={resena.idusuario} />
                    </div>
                </div>
            </article>
            <Comentarios resena={resena} />
        </div>
    )
}
