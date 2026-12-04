import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useAvisos } from '../context/AvisosContext'
import SpoilerOculto from './SpoilerOculto'
import BotonDenunciar from './BotonDenunciar'
import { fechaHoraCorta } from '../utils/fechas'
import { useTranslation } from 'react-i18next'

function Avatar({ nombre, avatar }) {
    return avatar ? (
        <img src={avatar} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
    ) : (
        <span className="w-8 h-8 rounded-full border border-linea flex items-center justify-center font-serif text-sm text-texto-sec shrink-0">
            {nombre?.charAt(0).toUpperCase()}
        </span>
    )
}

export default function Hilo({ mensajes, idDe, tipoDenuncia, puedeBorrar, onBorrar, onEnviar, conSpoiler = false,
                               placeholder, vacio, sinPermiso, maximo }) {
    const { usuario } = useAuth()
    const { confirmar, avisar } = useAvisos()
    const { t } = useTranslation()
    const [texto, setTexto] = useState('')
    const [spoiler, setSpoiler] = useState(false)
    const [enviando, setEnviando] = useState(false)

    const enviar = async (e) => {
        e.preventDefault()
        if (!texto.trim()) return
        setEnviando(true)
        try {
            await onEnviar(texto, spoiler)
            setTexto(''); setSpoiler(false)
        } catch (err) { avisar(err.response?.data?.mensaje || t('comun.errorEnviar')) }
        finally { setEnviando(false) }
    }

    const borrar = async (m) => {
        if (!await confirmar({ titulo: t('hilo.borrarTitulo'), texto: t('comun.noDeshacer'), aceptar: t('comun.borrar'), peligro: true })) return
        try { await onBorrar(m) }
        catch (err) { avisar(err.response?.data?.mensaje || t('comun.errorBorrar')) }
    }

    return (
        <div>
            {mensajes === null ? (
                <p className="text-texto-sec text-sm py-4">{t('comun.cargando')}</p>
            ) : mensajes.length === 0 ? (
                <p className="text-texto-sec text-sm py-4">{vacio}</p>
            ) : (
                <ul className="divide-y divide-linea">
                    {mensajes.map(m => (
                        <li key={idDe(m)} className="flex gap-3 py-4">
                            <Avatar nombre={m.nombreUsuario} avatar={m.avatarUsuario} />
                            <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-x-2 text-xs text-texto-ter">
                                    <Link to={`/usuario/${m.idusuario}`} className="text-texto text-sm hover:text-acento">{m.nombreUsuario}</Link>
                                    <span>{fechaHoraCorta(m.fecha)}</span>
                                    {m.tieneSpoiler && <span className="border border-linea px-1.5 rounded">{t('comun.spoiler')}</span>}
                                </div>
                                <SpoilerOculto activo={!!m.tieneSpoiler && usuario?.id !== m.idusuario}>
                                    <p className="text-texto/90 mt-1 whitespace-pre-line break-words">{m.texto}</p>
                                </SpoilerOculto>
                                <div className="flex items-center gap-4 mt-1.5 text-xs">
                                    {puedeBorrar(m) && (
                                        <button onClick={() => borrar(m)} className="text-texto-ter hover:text-error">{t('comun.borrar')}</button>
                                    )}
                                    <BotonDenunciar tipo={tipoDenuncia} idcontenido={idDe(m)} idautor={m.idusuario} />
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {onEnviar ? (
                <form onSubmit={enviar} className="border-t border-linea pt-4 mt-2">
                    <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={3} maxLength={maximo}
                              placeholder={placeholder} aria-label={placeholder} className="campo" />
                    <div className="flex items-center justify-between gap-4 mt-2">
                        {conSpoiler ? (
                            <label className="flex items-center gap-2 text-sm text-texto-sec">
                                <input type="checkbox" checked={spoiler} onChange={(e) => setSpoiler(e.target.checked)} className="accent-texto" />
                                {t('comun.contieneSpoilers')}
                            </label>
                        ) : <span />}
                        <button type="submit" disabled={enviando || !texto.trim()} className="btn-acento">
                            {enviando ? t('comun.enviando') : t('comun.enviar')}
                        </button>
                    </div>
                </form>
            ) : sinPermiso && (
                <p className="text-texto-sec text-sm border-t border-linea pt-4 mt-2">{sinPermiso}</p>
            )}
        </div>
    )
}
