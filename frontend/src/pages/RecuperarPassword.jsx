import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

export default function RecuperarPassword() {
    const [email, setEmail] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [mensaje, setMensaje] = useState('')
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(''); setEnviando(true)
        try {
            const res = await api.post('/auth/recuperar', { email })
            setMensaje(res.data.mensaje)
        } catch (err) {
            setError(err.response?.data?.mensaje || 'No se ha podido enviar el correo. Inténtalo de nuevo.')
        } finally { setEnviando(false) }
    }

    return (
        <div className="flex justify-center pt-12 sm:pt-20">
            <div className="w-full max-w-sm">
                <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto text-center">Recuperar contraseña</h1>
                {mensaje ? (
                    <>
                        <p className="text-texto text-center mt-8">{mensaje}</p>
                        <p className="text-texto-sec text-sm text-center mt-3">
                            El enlace caduca en una hora. Si no lo ves, mira en la carpeta de spam.
                        </p>
                        <p className="text-center mt-8">
                            <Link to="/login" className="text-texto underline underline-offset-4 decoration-texto-ter hover:decoration-texto text-sm">Volver a iniciar sesión</Link>
                        </p>
                    </>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <p className="text-texto-sec text-sm text-center mt-3 mb-10">Te enviaremos un enlace para elegir una contraseña nueva.</p>
                        {error && <p className="text-error text-sm mb-5 text-center">{error}</p>}
                        <div className="mb-8">
                            <label htmlFor="email" className="etiqueta block mb-2">Email</label>
                            <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
                                   className="campo" required autoFocus />
                        </div>
                        <button type="submit" disabled={enviando} className="btn-acento w-full py-2.5">
                            {enviando ? 'Enviando…' : 'Enviar enlace'}
                        </button>
                        <p className="text-texto-sec text-sm mt-6 text-center">
                            <Link to="/login" className="text-texto underline underline-offset-4 decoration-texto-ter hover:decoration-texto">Volver a iniciar sesión</Link>
                        </p>
                    </form>
                )}
            </div>
        </div>
    )
}
