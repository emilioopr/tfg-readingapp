import { useState, useEffect } from 'react'
import { X } from '@phosphor-icons/react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { useAvisos } from '../context/AvisosContext'
import { MOTIVOS } from '../utils/moderacion'
import { useTranslation } from 'react-i18next'

function DenunciarModal({ tipo, idcontenido, onClose }) {
    const { avisar } = useAvisos()
    const { t } = useTranslation()
    const [motivo, setMotivo] = useState('')
    const [comentario, setComentario] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        const alPulsar = (e) => { if (e.key === 'Escape') onClose() }
        window.addEventListener('keydown', alPulsar)
        return () => window.removeEventListener('keydown', alPulsar)
    }, [onClose])

    const enviar = async (e) => {
        e.preventDefault()
        setEnviando(true); setError('')
        try {
            await api.post('/denuncias', { tipo, idcontenido, motivo, comentario })
            avisar(t('moderacion.gracias'), 'info')
            onClose()
        } catch (err) { setError(err.response?.data?.mensaje || t('moderacion.errorEnviar')) }
        finally { setEnviando(false) }
    }

    return (
        <div className="fixed inset-0 bg-fondo/70 flex items-center justify-center z-50 px-4 cursor-default" onClick={onClose}>
            <form role="dialog" aria-modal="true" aria-label={t('comun.denunciar')} onSubmit={enviar}
                  className="bg-superficie border border-linea rounded w-full max-w-sm p-5 text-left" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-1">
                    <h2 className="font-serif text-2xl text-texto">{t(`moderacion.denunciarTipo.${tipo}`)}</h2>
                    <button type="button" onClick={onClose} className="text-texto-sec hover:text-texto" aria-label={t('comun.cerrar')}><X size={18} /></button>
                </div>
                <p className="text-texto-sec text-xs mb-4">{t('moderacion.anonimo')}</p>
                <fieldset className="space-y-1 mb-4">
                    <legend className="sr-only">{t('moderacion.motivoLegend')}</legend>
                    {MOTIVOS.map(m => (
                        <label key={m} className="flex items-center gap-2.5 px-2 py-1.5 rounded hover:bg-superficie-alta cursor-pointer text-sm text-texto">
                            <input type="radio" name="motivo" value={m} checked={motivo === m}
                                   onChange={() => setMotivo(m)} className="accent-texto" required />
                            {t(`moderacion.motivo.${m}`)}
                        </label>
                    ))}
                </fieldset>
                <textarea value={comentario} onChange={(e) => setComentario(e.target.value)} maxLength={500} rows={3}
                          placeholder={t('moderacion.detalles')} aria-label={t('moderacion.detallesAria')} className="campo mb-3" />
                {error && <p className="text-error text-xs mb-3">{error}</p>}
                <div className="flex justify-end gap-3">
                    <button type="button" onClick={onClose} className="btn-texto px-2">{t('comun.cancelar')}</button>
                    <button type="submit" disabled={!motivo || enviando} className="btn-acento">
                        {enviando ? t('comun.enviando') : t('moderacion.enviar')}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default function BotonDenunciar({ tipo, idcontenido, idautor, className = 'text-texto-ter hover:text-error', children }) {
    const { usuario } = useAuth()
    const { t } = useTranslation()
    const [abierto, setAbierto] = useState(false)
    if (!usuario || usuario.id === idautor) return null

    return (
        <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setAbierto(true)} className={className}>{children ?? t('comun.denunciar')}</button>
            {abierto && <DenunciarModal tipo={tipo} idcontenido={idcontenido} onClose={() => setAbierto(false)} />}
        </span>
    )
}
