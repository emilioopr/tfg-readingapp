import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import CampoPassword from '../components/CampoPassword'
import { FUERA, URL_PUBLICA } from '../utils/plataforma'
import { useTranslation, Trans } from 'react-i18next'

export default function Registro() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [nombre, setNombre] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [repetida, setRepetida] = useState('')
    const [acepta, setAcepta] = useState(false)
    const [error, setError] = useState('')
    const { t } = useTranslation()
    const invitadoPor = useSearchParams()[0].get('invita')?.trim() || null

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (password !== repetida) { setError(t('auth.noCoinciden')); return }
        try {
            const res = await api.post('/auth/registro', { nombre, email, password, aceptaTerminos: acepta, invitadoPor })
            login(res.data)
            navigate('/bienvenida')
        } catch (err) {
            setError(err.response?.data?.mensaje || t('auth.errorRegistro'))
        }
    }

    return (
        <div className="flex justify-center pt-12 sm:pt-20">
            <form onSubmit={handleSubmit} className="w-full max-w-sm">
                <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto text-center">{t('auth.crearCuenta')}</h1>
                <p className="text-texto-sec text-sm text-center mt-3 mb-10">
                    {invitadoPor ? t('auth.teInvita', { nombre: invitadoPor }) : t('auth.registroSub')}
                </p>
                {error && <p className="text-error text-sm mb-5 text-center">{error}</p>}
                <div className="mb-5">
                    <label htmlFor="nombre" className="etiqueta block mb-2">{t('auth.nombre')}</label>
                    <input id="nombre" type="text" autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)}
                           className="campo" required />
                </div>
                <div className="mb-5">
                    <label htmlFor="email" className="etiqueta block mb-2">{t('auth.email')}</label>
                    <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
                           className="campo" required />
                </div>
                <div className="mb-5">
                    <label htmlFor="password" className="etiqueta block mb-2">{t('auth.password')}</label>
                    <CampoPassword id="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8}
                                   autoComplete="new-password" required />
                    <p className="text-texto-ter text-xs mt-1.5">{t('auth.minimo')}</p>
                </div>
                <div className="mb-6">
                    <label htmlFor="repetida" className="etiqueta block mb-2">{t('auth.repite')}</label>
                    <CampoPassword id="repetida" value={repetida} onChange={(e) => setRepetida(e.target.value)}
                                   autoComplete="new-password" required aria-invalid={repetida !== '' && repetida !== password} />
                    {repetida !== '' && repetida !== password && (
                        <p className="text-error text-xs mt-1.5">{t('auth.noCoinciden')}</p>
                    )}
                </div>
                <label className="flex items-start gap-2.5 mb-8 text-sm text-texto-sec">
                    <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} required
                           className="accent-texto w-4 h-4 mt-0.5 shrink-0" />
                    <span>
                        <Trans i18nKey="auth.acepto" components={{
                            terminos: <a href={`${URL_PUBLICA}/terminos`} {...FUERA} className="text-texto underline underline-offset-4 decoration-texto-ter hover:decoration-texto" />,
                            privacidad: <a href={`${URL_PUBLICA}/privacidad`} {...FUERA} className="text-texto underline underline-offset-4 decoration-texto-ter hover:decoration-texto" />,
                        }} />
                    </span>
                </label>
                <button type="submit" className="btn-acento w-full py-2.5">{t('auth.registrarse')}</button>
                <p className="text-texto-sec text-sm mt-6 text-center">
                    <Trans i18nKey="auth.conCuenta" components={{ enlace: <Link to="/login" className="text-texto underline underline-offset-4 decoration-texto-ter hover:decoration-texto" /> }} />
                </p>
            </form>
        </div>
    )
}