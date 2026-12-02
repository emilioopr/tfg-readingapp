import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import CampoPassword from '../components/CampoPassword'

export default function Registro() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [nombre, setNombre] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [repetida, setRepetida] = useState('')
    const [acepta, setAcepta] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (password !== repetida) { setError('Las contraseñas no coinciden'); return }
        try {
            const res = await api.post('/auth/registro', { nombre, email, password, aceptaTerminos: acepta })
            login(res.data)
            navigate('/bienvenida')
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al registrarse')
        }
    }

    return (
        <div className="flex justify-center pt-12 sm:pt-20">
            <form onSubmit={handleSubmit} className="w-full max-w-sm">
                <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto text-center">Crear cuenta</h1>
                <p className="text-texto-sec text-sm text-center mt-3 mb-10">Lleva la cuenta de lo que lees y lo que te dejan los libros.</p>
                {error && <p className="text-error text-sm mb-5 text-center">{error}</p>}
                <div className="mb-5">
                    <label htmlFor="nombre" className="etiqueta block mb-2">Nombre</label>
                    <input id="nombre" type="text" autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)}
                           className="campo" required />
                </div>
                <div className="mb-5">
                    <label htmlFor="email" className="etiqueta block mb-2">Email</label>
                    <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
                           className="campo" required />
                </div>
                <div className="mb-5">
                    <label htmlFor="password" className="etiqueta block mb-2">Contraseña</label>
                    <CampoPassword id="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8}
                                   autoComplete="new-password" required />
                    <p className="text-texto-ter text-xs mt-1.5">Mínimo 8 caracteres</p>
                </div>
                <div className="mb-6">
                    <label htmlFor="repetida" className="etiqueta block mb-2">Repite la contraseña</label>
                    <CampoPassword id="repetida" value={repetida} onChange={(e) => setRepetida(e.target.value)}
                                   autoComplete="new-password" required aria-invalid={repetida !== '' && repetida !== password} />
                    {repetida !== '' && repetida !== password && (
                        <p className="text-error text-xs mt-1.5">Las contraseñas no coinciden</p>
                    )}
                </div>
                <label className="flex items-start gap-2.5 mb-8 text-sm text-texto-sec">
                    <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} required
                           className="accent-texto w-4 h-4 mt-0.5 shrink-0" />
                    <span>
                        Tengo al menos 14 años y acepto los{' '}
                        <Link to="/terminos" target="_blank" className="text-texto underline underline-offset-4 decoration-texto-ter hover:decoration-texto">términos de uso</Link>
                        {' '}y la{' '}
                        <Link to="/privacidad" target="_blank" className="text-texto underline underline-offset-4 decoration-texto-ter hover:decoration-texto">política de privacidad</Link>.
                    </span>
                </label>
                <button type="submit" className="btn-acento w-full py-2.5">Registrarse</button>
                <p className="text-texto-sec text-sm mt-6 text-center">
                    ¿Ya tienes cuenta? <Link to="/login" className="text-texto underline underline-offset-4 decoration-texto-ter hover:decoration-texto">Inicia sesión</Link>
                </p>
            </form>
        </div>
    )
}