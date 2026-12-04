import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import api from '../api/axios'
import CampoPassword from '../components/CampoPassword'
import { useTranslation } from 'react-i18next'

export default function RestablecerPassword() {
    const [params] = useSearchParams()
    const token = params.get('token')
    const navigate = useNavigate()
    const [password, setPassword] = useState('')
    const [repetida, setRepetida] = useState('')
    const [guardando, setGuardando] = useState(false)
    const [error, setError] = useState('')
    const { t } = useTranslation()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (password !== repetida) { setError(t('auth.noCoinciden')); return }
        setGuardando(true)
        try {
            await api.post('/auth/restablecer', { token, password })
            navigate('/login', { state: { mensaje: t('auth.passwordCambiada') } })
        } catch (err) {
            setError(err.response?.data?.mensaje || t('ajustes.errorPassword'))
        } finally { setGuardando(false) }
    }

    if (!token) {
        return (
            <div className="flex flex-col items-center pt-12 sm:pt-20 text-center">
                <p className="font-serif text-xl text-texto-sec">{t('auth.enlaceInvalido')}</p>
                <Link to="/recuperar" className="text-texto underline underline-offset-4 decoration-texto-ter hover:decoration-texto text-sm mt-4">{t('auth.pideNuevo')}</Link>
            </div>
        )
    }

    return (
        <div className="flex justify-center pt-12 sm:pt-20">
            <form onSubmit={handleSubmit} className="w-full max-w-sm">
                <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto text-center">{t('auth.nuevaPassword')}</h1>
                <p className="text-texto-sec text-sm text-center mt-3 mb-10">{t('auth.nuevaSub')}</p>
                {error && (
                    <p className="text-error text-sm mb-5 text-center">
                        {error}{error.includes('caducado') && <> <Link to="/recuperar" className="underline">{t('auth.pedirOtro')}</Link></>}
                    </p>
                )}
                <div className="mb-5">
                    <label htmlFor="password" className="etiqueta block mb-2">{t('auth.passwordNueva')}</label>
                    <CampoPassword id="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8}
                                   autoComplete="new-password" required autoFocus />
                    <p className="text-texto-ter text-xs mt-1.5">{t('auth.minimo')}</p>
                </div>
                <div className="mb-8">
                    <label htmlFor="repetida" className="etiqueta block mb-2">{t('auth.repite')}</label>
                    <CampoPassword id="repetida" value={repetida} onChange={(e) => setRepetida(e.target.value)}
                                   autoComplete="new-password" required aria-invalid={repetida !== '' && repetida !== password} />
                    {repetida !== '' && repetida !== password && (
                        <p className="text-error text-xs mt-1.5">{t('auth.noCoinciden')}</p>
                    )}
                </div>
                <button type="submit" disabled={guardando} className="btn-acento w-full py-2.5">
                    {guardando ? t('comun.guardando') : t('ajustes.cambiarPassword')}
                </button>
            </form>
        </div>
    )
}
