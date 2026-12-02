import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { useAvisos } from '../context/AvisosContext'
import { NOMBRE_MOTIVO, NOMBRE_TIPO } from '../utils/moderacion'

export default function PanelDenuncias() {
    const { confirmar } = useAvisos()
    const [pendientes, setPendientes] = useState(null)
    const [error, setError] = useState('')

    const cargar = useCallback(async () => {
        try { setPendientes((await api.get('/moderacion/denuncias')).data || []) }
        catch (err) { setError(err.response?.data?.mensaje || 'No se han podido cargar las denuncias'); setPendientes([]) }
    }, [])

    useEffect(() => { cargar() }, [cargar])

    const accion = async (ruta, pregunta) => {
        if (pregunta && !await confirmar(pregunta)) return
        setError('')
        try { await api.post(ruta); cargar() }
        catch (err) { setError(err.response?.data?.mensaje || 'No se ha podido completar la acción') }
    }

    return (
        <div className="border border-linea rounded p-6 mb-6">
            <h2 className="text-lg font-semibold text-acento mb-1">
                Denuncias{pendientes?.length > 0 && <span className="text-texto-sec font-normal"> · {pendientes.length} pendientes</span>}
            </h2>
            <p className="text-texto-sec text-sm mb-4">Contenido denunciado por los usuarios, el más denunciado primero.</p>
            {error && <p className="text-error text-sm mb-4">{error}</p>}
            {pendientes === null ? (
                <p className="text-texto-sec text-sm">Cargando…</p>
            ) : pendientes.length === 0 ? (
                <p className="text-texto-sec text-sm">No hay denuncias pendientes.</p>
            ) : (
                <ul className="divide-y divide-linea border-y border-linea">
                    {pendientes.map(p => (
                        <li key={`${p.tipo}-${p.idcontenido}`} className="py-4 text-sm">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="text-texto font-medium">{NOMBRE_TIPO[p.tipo]}</span>
                                <span className="text-texto-ter">de</span>
                                <Link to={`/usuario/${p.idautor}`} className="text-texto hover:text-acento">{p.autor}</Link>
                                {p.autorSuspendido && <span className="border border-error/50 text-error text-xs px-1.5 rounded">Suspendido</span>}
                                <span className="text-texto-ter">· {p.numDenuncias} {p.numDenuncias === 1 ? 'denuncia' : 'denuncias'}</span>
                            </div>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                                {Object.entries(p.motivos).map(([motivo, n]) => (
                                    <span key={motivo} className="text-xs text-texto-sec border border-linea px-2 py-0.5 rounded">
                                        {NOMBRE_MOTIVO[motivo] || motivo}{n > 1 && ` (${n})`}
                                    </span>
                                ))}
                            </div>
                            {p.texto && <p className="font-serif text-texto/90 mt-2 line-clamp-3 whitespace-pre-line">{p.texto}</p>}
                            {p.comentarios.length > 0 && (
                                <ul className="mt-2 space-y-1">
                                    {p.comentarios.map((c, i) => <li key={i} className="text-texto-sec text-xs italic">«{c}»</li>)}
                                </ul>
                            )}
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3">
                                <Link to={p.enlace} target="_blank" className="text-texto-sec hover:text-texto">Ver</Link>
                                <button onClick={() => accion(`/moderacion/${p.tipo}/${p.idcontenido}/descartar`)}
                                        className="text-texto-sec hover:text-texto">Descartar</button>
                                {p.tipo !== 'USUARIO' && (
                                    <button onClick={() => accion(`/moderacion/${p.tipo}/${p.idcontenido}/retirar`,
                                        { titulo: '¿Retirar este contenido?', texto: 'Se borrará para siempre.', aceptar: 'Retirar', peligro: true })}
                                            className="text-error hover:underline">Retirar</button>
                                )}
                                {p.autorSuspendido ? (
                                    <button onClick={() => accion(`/moderacion/usuarios/${p.idautor}/reactivar`)}
                                            className="text-texto-sec hover:text-texto">Reactivar a {p.autor}</button>
                                ) : (
                                    <button onClick={() => accion(`/moderacion/usuarios/${p.idautor}/suspender`,
                                        { titulo: `¿Suspender a ${p.autor}?`, texto: 'No podrá iniciar sesión y se cerrarán sus sesiones abiertas. Su contenido sigue visible hasta que lo retires.', aceptar: 'Suspender', peligro: true })}
                                            className="text-error hover:underline">Suspender a {p.autor}</button>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
