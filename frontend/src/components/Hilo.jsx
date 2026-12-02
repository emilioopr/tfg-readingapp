import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useAvisos } from '../context/AvisosContext'
import SpoilerOculto from './SpoilerOculto'
import BotonDenunciar from './BotonDenunciar'
import { fechaHoraCorta } from '../utils/fechas'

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
        } catch (err) { avisar(err.response?.data?.mensaje || 'No se ha podido enviar') }
        finally { setEnviando(false) }
    }

    const borrar = async (m) => {
        if (!await confirmar({ titulo: '¿Borrar este mensaje?', texto: 'No se puede deshacer.', aceptar: 'Borrar', peligro: true })) return
        try { await onBorrar(m) }
        catch (err) { avisar(err.response?.data?.mensaje || 'No se ha podido borrar') }
    }

    return (
        <div>
            {mensajes === null ? (
                <p className="text-texto-sec text-sm py-4">Cargando…</p>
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
                                    {m.tieneSpoiler && <span className="border border-linea px-1.5 rounded">Spoiler</span>}
                                </div>
                                <SpoilerOculto activo={!!m.tieneSpoiler && usuario?.id !== m.idusuario}>
                                    <p className="text-texto/90 mt-1 whitespace-pre-line break-words">{m.texto}</p>
                                </SpoilerOculto>
                                <div className="flex items-center gap-4 mt-1.5 text-xs">
                                    {puedeBorrar(m) && (
                                        <button onClick={() => borrar(m)} className="text-texto-ter hover:text-error">Borrar</button>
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
                                Contiene spoilers
                            </label>
                        ) : <span />}
                        <button type="submit" disabled={enviando || !texto.trim()} className="btn-acento">
                            {enviando ? 'Enviando…' : 'Enviar'}
                        </button>
                    </div>
                </form>
            ) : sinPermiso && (
                <p className="text-texto-sec text-sm border-t border-linea pt-4 mt-2">{sinPermiso}</p>
            )}
        </div>
    )
}
