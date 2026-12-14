import { useState } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import CampoPassword from '../components/CampoPassword'
import PantallaAuth from '../components/PantallaAuth'
import { useTranslation, Trans } from 'react-i18next'

export default function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const { t } = useTranslation()
    const { login } = useAuth()
    const navigate = useNavigate()
    const aviso = useLocation().state?.mensaje

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        try {
            const res = await api.post('/auth/login', { email, password })
            login(res.data)
            navigate('/')
        } catch (err) {
            setError(err.response?.data?.mensaje || t('auth.errorLogin'))
        }
    }

    return (
        <PantallaAuth titulo={t('auth.iniciarSesion')} sub={t('auth.loginSub')} onSubmit={handleSubmit}
                      pie={<Trans i18nKey="auth.sinCuenta" components={{ enlace: <Link to="/registro" className="text-texto font-semibold" /> }} />}>
            {aviso && !error && <p className="text-exito text-sm mb-5 text-center">{aviso}</p>}
            {error && <p className="text-error text-sm mb-5 text-center">{error}</p>}
            <div className="mb-6">
                <label htmlFor="email" className="block text-sm text-texto-sec">{t('auth.email')}</label>
                <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
                       className="campo-linea" required />
            </div>
            <div className="mb-10">
                <label htmlFor="password" className="block text-sm text-texto-sec">{t('auth.password')}</label>
                <CampoPassword id="password" value={password} onChange={(e) => setPassword(e.target.value)} className="campo-linea"
                               autoComplete="current-password" required />
            </div>
            <button type="submit" className="btn-primario w-full rounded-full py-3.5 text-base font-semibold">{t('auth.entrar')}</button>
            <p className="text-center mt-5">
                <Link to="/recuperar" className="text-sm text-texto-sec active:text-texto hover:text-texto">{t('auth.olvidada')}</Link>
            </p>
        </PantallaAuth>
    )
}
