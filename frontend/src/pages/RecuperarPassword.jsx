import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { useTranslation } from 'react-i18next'

export default function RecuperarPassword() {
    const [email, setEmail] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [mensaje, setMensaje] = useState('')
    const [error, setError] = useState('')
    const { t } = useTranslation()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(''); setEnviando(true)
        try {
            await api.post('/auth/recuperar', { email })
            setMensaje(t('auth.correoEnviado'))
        } catch (err) {
            setError(err.response?.data?.mensaje || t('auth.errorCorreo'))
        } finally { setEnviando(false) }
    }

    return (
        <div className="flex justify-center pt-12 sm:pt-20">
            <div className="w-full max-w-sm">
                <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto text-center">{t('auth.recuperar')}</h1>
                {mensaje ? (
                    <>
                        <p className="text-texto text-center mt-8">{mensaje}</p>
                        <p className="text-texto-sec text-sm text-center mt-3">
                            {t('auth.caduca')}
                        </p>
                        <p className="text-center mt-8">
                            <Link to="/login" className="text-texto underline underline-offset-4 decoration-texto-ter hover:decoration-texto text-sm">{t('auth.volverLogin')}</Link>
                        </p>
                    </>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <p className="text-texto-sec text-sm text-center mt-3 mb-10">{t('auth.enviaremos')}</p>
                        {error && <p className="text-error text-sm mb-5 text-center">{error}</p>}
                        <div className="mb-8">
                            <label htmlFor="email" className="etiqueta block mb-2">{t('auth.email')}</label>
                            <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
                                   className="campo" required autoFocus />
                        </div>
                        <button type="submit" disabled={enviando} className="btn-acento w-full py-2.5">
                            {enviando ? t('comun.enviando') : t('auth.enviarEnlace')}
                        </button>
                        <p className="text-texto-sec text-sm mt-6 text-center">
                            <Link to="/login" className="text-texto underline underline-offset-4 decoration-texto-ter hover:decoration-texto">{t('auth.volverLogin')}</Link>
                        </p>
                    </form>
                )}
            </div>
        </div>
    )
}
