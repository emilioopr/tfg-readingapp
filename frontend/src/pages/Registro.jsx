import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import CampoPassword from '../components/CampoPassword'
import PantallaAuth from '../components/PantallaAuth'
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
        <PantallaAuth titulo={t('auth.crearCuenta')} sub={invitadoPor ? t('auth.teInvita', { nombre: invitadoPor }) : t('auth.registroSub')} onSubmit={handleSubmit}
                      pie={<Trans i18nKey="auth.conCuenta" components={{ enlace: <Link to="/login" className="text-texto font-semibold" /> }} />}>
            {error && <p className="text-error text-sm mb-5 text-center">{error}</p>}
            <div className="mb-6">
                <label htmlFor="nombre" className="block text-sm text-texto-sec">{t('auth.nombre')}</label>
                <input id="nombre" type="text" autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)}
                       className="campo-linea" required />
            </div>
            <div className="mb-6">
                <label htmlFor="email" className="block text-sm text-texto-sec">{t('auth.email')}</label>
                <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
                       className="campo-linea" required />
            </div>
            <div className="mb-6">
                <label htmlFor="password" className="block text-sm text-texto-sec">{t('auth.password')}</label>
                <CampoPassword id="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} className="campo-linea"
                               autoComplete="new-password" required />
                <p className="text-texto-ter text-xs mt-1.5">{t('auth.minimo')}</p>
            </div>
            <div className="mb-8">
                <label htmlFor="repetida" className="block text-sm text-texto-sec">{t('auth.repite')}</label>
                <CampoPassword id="repetida" value={repetida} onChange={(e) => setRepetida(e.target.value)} className="campo-linea"
                               autoComplete="new-password" required aria-invalid={repetida !== '' && repetida !== password} />
                {repetida !== '' && repetida !== password && (
                    <p className="text-error text-xs mt-1.5">{t('auth.noCoinciden')}</p>
                )}
            </div>
            <label className="flex items-start gap-3 mb-8 text-sm text-texto-sec">
                <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} required
                       className="accent-texto w-5 h-5 mt-0.5 shrink-0" />
                <span>
                    <Trans i18nKey="auth.acepto" components={{
                        terminos: <a href={`${URL_PUBLICA}/terminos`} {...FUERA} className="text-texto underline underline-offset-4 decoration-texto-ter" />,
                        privacidad: <a href={`${URL_PUBLICA}/privacidad`} {...FUERA} className="text-texto underline underline-offset-4 decoration-texto-ter" />,
                    }} />
                </span>
            </label>
            <button type="submit" className="btn-primario w-full rounded-full py-3.5 text-base font-semibold">{t('auth.registrarse')}</button>
        </PantallaAuth>
    )
}
