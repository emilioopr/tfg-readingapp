import { useState } from 'react'
import { Link } from 'react-router-dom'
import SpoilerOculto from './SpoilerOculto'
import api from '../api/axios'
import { Heart, BookmarkSimple, Flag } from '@phosphor-icons/react'
import Portada from './Portada'
import BotonDenunciar from './BotonDenunciar'
import BotonTarjeta from './BotonTarjeta'
import { useAvisos } from '../context/AvisosContext'
import { useTranslation, Trans } from 'react-i18next'
import { ES_APP } from '../utils/plataforma'

export default function TarjetaCita({ cita, esMia, onGuardar }) {
    const { avisar } = useAvisos()
    const { t } = useTranslation()
    const [likeada, setLikeada] = useState(!!cita.likeada)
    const [likes, setLikes] = useState(cita.likes || 0)

    const toggleLike = async () => {
        try {
            if (likeada) await api.delete(`/citas/${cita.idanotacion}/like`)
            else await api.post(`/citas/${cita.idanotacion}/like`)
            setLikes(n => likeada ? Math.max(n - 1, 0) : n + 1)
            setLikeada(!likeada)
        } catch (err) { avisar(err.response?.data?.mensaje || t('comun.errorGenerico')) }
    }

    return (
        <article className="break-inside-avoid mb-10 pb-8 border-b border-linea">
            <SpoilerOculto activo={cita.tieneSpoiler && !esMia}>
                <blockquote className={`font-serif italic text-texto whitespace-pre-line ${ES_APP ? 'text-[1.0625rem] leading-relaxed' : 'text-[1.4rem] leading-[1.6]'}`}>
                    {cita.texto}
                </blockquote>
            </SpoilerOculto>

            <div className="flex items-center gap-3 mt-6">
                <Link to={`/libro/${cita.idlibro}`} className="group flex-shrink-0">
                    <Portada src={cita.portadaLibro} titulo={cita.tituloLibro} id={cita.idlibro} className="w-8" />
                </Link>
                <div className="min-w-0 flex-1">
                    <Link to={`/libro/${cita.idlibro}`} className="font-serif text-texto hover:text-acento block truncate">
                        {cita.tituloLibro}
                    </Link>
                    <p className="text-texto-sec text-xs truncate">
                        {cita.nombreAutor}{cita.parte && <> · {cita.parte}</>}
                    </p>
                </div>
            </div>

            <div className="flex items-center justify-between gap-4 mt-4 text-xs">
                <Link to={`/usuario/${cita.idusuario}`} className="text-texto-ter hover:text-acento truncate" title={t('cita.compartidaPor', { nombre: cita.nombreUsuario })}>
                    <Trans i18nKey="cita.subrayadaPor" values={{ nombre: cita.nombreUsuario }} components={{ nombre: <span className="text-texto-sec" /> }} />
                </Link>
                <div className="flex items-center gap-4 flex-shrink-0">
                    <button onClick={toggleLike} title={likeada ? t('comun.quitarMeGusta') : t('comun.meGusta')} aria-label={likeada ? t('comun.quitarMeGusta') : t('comun.meGusta')}
                            className={`flex items-center gap-1 ${likeada ? 'text-acento' : 'text-texto-sec hover:text-acento'}`}>
                        <Heart size={16} weight={likeada ? 'fill' : 'regular'} />
                        <span className="tabular-nums">{likes}</span>
                    </button>
                    <button onClick={() => onGuardar(cita)} title={cita.guardada ? t('cita.quitarMural') : t('cita.anadirMural')}
                            aria-label={cita.guardada ? t('cita.quitarMural') : t('cita.anadirMural')}
                            className={`flex items-center gap-1 ${cita.guardada ? 'text-acento' : 'text-texto-sec hover:text-acento'}`}>
                        <BookmarkSimple size={16} weight={cita.guardada ? 'fill' : 'regular'} />
                        <span className="tabular-nums">{cita.vecesGuardada || 0}</span>
                    </button>
                    <BotonTarjeta tamIcono={16} className="text-texto-sec hover:text-acento" archivo="bookmark-cita.png"
                                  datos={{ tipo: 'cita', idlibro: cita.idlibro, titulo: cita.tituloLibro, autor: cita.nombreAutor, texto: cita.texto, usuario: cita.nombreUsuario }} />
                    {!esMia && (
                        <BotonDenunciar tipo="ANOTACION" idcontenido={cita.idanotacion} idautor={cita.idusuario}
                                        className="flex items-center text-texto-ter hover:text-error">
                            <Flag size={15} aria-label={t('comun.denunciar')} />
                        </BotonDenunciar>
                    )}
                </div>
            </div>
        </article>
    )
}
