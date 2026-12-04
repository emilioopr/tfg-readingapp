import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { useAvisos } from '../context/AvisosContext'
import { useTranslation } from 'react-i18next'

export default function PanelDenuncias() {
    const { confirmar } = useAvisos()
    const { t } = useTranslation()
    const [pendientes, setPendientes] = useState(null)
    const [error, setError] = useState('')

    const cargar = useCallback(async () => {
        try { setPendientes((await api.get('/moderacion/denuncias')).data || []) }
        catch (err) { setError(err.response?.data?.mensaje || t('admin.errorDenuncias')); setPendientes([]) }
    }, [t])

    useEffect(() => { cargar() }, [cargar])

    const accion = async (ruta, pregunta) => {
        if (pregunta && !await confirmar(pregunta)) return
        setError('')
        try { await api.post(ruta); cargar() }
        catch (err) { setError(err.response?.data?.mensaje || t('admin.errorAccion')) }
    }

    return (
        <div className="border border-linea rounded p-6 mb-6">
            <h2 className="text-lg font-semibold text-acento mb-1">
                {t('admin.denuncias')}{pendientes?.length > 0 && <span className="text-texto-sec font-normal">{t('admin.pendientes', { n: pendientes.length })}</span>}
            </h2>
            <p className="text-texto-sec text-sm mb-4">{t('admin.denunciasTexto')}</p>
            {error && <p className="text-error text-sm mb-4">{error}</p>}
            {pendientes === null ? (
                <p className="text-texto-sec text-sm">{t('comun.cargando')}</p>
            ) : pendientes.length === 0 ? (
                <p className="text-texto-sec text-sm">{t('admin.sinDenuncias')}</p>
            ) : (
                <ul className="divide-y divide-linea border-y border-linea">
                    {pendientes.map(p => (
                        <li key={`${p.tipo}-${p.idcontenido}`} className="py-4 text-sm">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="text-texto font-medium">{t(`moderacion.tipo.${p.tipo}`)}</span>
                                <span className="text-texto-ter">{t('admin.de')}</span>
                                <Link to={`/usuario/${p.idautor}`} className="text-texto hover:text-acento">{p.autor}</Link>
                                {p.autorSuspendido && <span className="border border-error/50 text-error text-xs px-1.5 rounded">{t('admin.suspendido')}</span>}
                                <span className="text-texto-ter">{t('admin.nDenuncias', { count: p.numDenuncias })}</span>
                            </div>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                                {Object.entries(p.motivos).map(([motivo, n]) => (
                                    <span key={motivo} className="text-xs text-texto-sec border border-linea px-2 py-0.5 rounded">
                                        {t(`moderacion.motivo.${motivo}`, { defaultValue: motivo })}{n > 1 && ` (${n})`}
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
                                <Link to={p.enlace} target="_blank" className="text-texto-sec hover:text-texto">{t('admin.ver')}</Link>
                                <button onClick={() => accion(`/moderacion/${p.tipo}/${p.idcontenido}/descartar`)}
                                        className="text-texto-sec hover:text-texto">{t('admin.descartar')}</button>
                                {p.tipo !== 'USUARIO' && (
                                    <button onClick={() => accion(`/moderacion/${p.tipo}/${p.idcontenido}/retirar`,
                                        { titulo: t('admin.retirarTitulo'), texto: t('admin.retirarTexto'), aceptar: t('admin.retirar'), peligro: true })}
                                            className="text-error hover:underline">{t('admin.retirar')}</button>
                                )}
                                {p.autorSuspendido ? (
                                    <button onClick={() => accion(`/moderacion/usuarios/${p.idautor}/reactivar`)}
                                            className="text-texto-sec hover:text-texto">{t('admin.reactivar', { nombre: p.autor })}</button>
                                ) : (
                                    <button onClick={() => accion(`/moderacion/usuarios/${p.idautor}/suspender`,
                                        { titulo: t('admin.suspenderTitulo', { nombre: p.autor }), texto: t('admin.suspenderTexto'), aceptar: t('admin.suspender'), peligro: true })}
                                            className="text-error hover:underline">{t('admin.suspenderA', { nombre: p.autor })}</button>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
