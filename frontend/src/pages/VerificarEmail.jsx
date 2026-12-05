import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function VerificarEmail() {
    const [params] = useSearchParams()
    const token = params.get('token')
    const { marcarVerificado } = useAuth()
    const { t } = useTranslation()
    const [error, setError] = useState(token ? '' : t('auth.enlaceInvalido'))
    const [hecho, setHecho] = useState(false)
    const enviado = useRef(false)

    useEffect(() => {
        // El enlace solo vale una vez: evita la segunda llamada del modo estricto de React
        if (!token || enviado.current) return
        enviado.current = true
        api.post('/auth/verificar', { token })
            .then(() => { setHecho(true); marcarVerificado() })
            .catch(err => setError(err.response?.data?.mensaje || t('auth.enlaceInvalido')))
    }, [token, marcarVerificado, t])

    return (
        <div className="flex flex-col items-center pt-12 sm:pt-20 text-center" role="status" aria-live="polite">
            <p className={`font-serif text-xl ${error ? 'text-error' : 'text-texto-sec'}`}>
                {error || (hecho ? t('auth.verificado') : t('auth.verificando'))}
            </p>
            {(hecho || error) && (
                <Link to="/" className="text-texto underline underline-offset-4 decoration-texto-ter hover:decoration-texto text-sm mt-4">{t('auth.irInicio')}</Link>
            )}
        </div>
    )
}
