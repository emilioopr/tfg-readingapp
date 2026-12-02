import { useState } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import CampoPassword from '../components/CampoPassword'

export default function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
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
            setError(err.response?.data?.mensaje || 'Error al iniciar sesión')
        }
    }

    return (
        <div className="flex justify-center pt-12 sm:pt-20">
            <form onSubmit={handleSubmit} className="w-full max-w-sm">
                <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto text-center">Iniciar sesión</h1>
                <p className="text-texto-sec text-sm text-center mt-3 mb-10">Vuelve a tu cuaderno de lectura.</p>
                {aviso && !error && <p className="text-exito text-sm mb-5 text-center">{aviso}</p>}
                {error && <p className="text-error text-sm mb-5 text-center">{error}</p>}
                <div className="mb-5">
                    <label htmlFor="email" className="etiqueta block mb-2">Email</label>
                    <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
                           className="campo" required />
                </div>
                <div className="mb-8">
                    <label htmlFor="password" className="etiqueta block mb-2">Contraseña</label>
                    <CampoPassword id="password" value={password} onChange={(e) => setPassword(e.target.value)}
                                   autoComplete="current-password" required />
                    <Link to="/recuperar" className="inline-block text-texto-sec hover:text-texto text-xs mt-2">¿Has olvidado tu contraseña?</Link>
                </div>
                <button type="submit" className="btn-acento w-full py-2.5">Entrar</button>
                <p className="text-texto-sec text-sm mt-6 text-center">
                    ¿No tienes cuenta? <Link to="/registro" className="text-texto underline underline-offset-4 decoration-texto-ter hover:decoration-texto">Regístrate</Link>
                </p>
            </form>
        </div>
    )
}