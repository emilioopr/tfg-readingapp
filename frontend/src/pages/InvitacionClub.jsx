import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function InvitacionClub() {
    const { codigo } = useParams()
    const { usuario } = useAuth()
    const navigate = useNavigate()
    const [error, setError] = useState('')

    useEffect(() => {
        if (!usuario) return
        api.post(`/clubs/invitacion/${codigo}`)
            .then(res => navigate(`/clubs/${res.data.idclub}`, { replace: true }))
            .catch(err => setError(err.response?.data?.mensaje || 'No se ha podido aceptar la invitación'))
    }, [usuario, codigo, navigate])

    if (!usuario) {
        return (
            <div className="max-w-md mx-auto pt-12 text-center">
                <h1 className="font-serif text-4xl text-texto">Te han invitado a un club de lectura</h1>
                <p className="text-texto-sec mt-4">
                    <Link to="/login" className="text-texto underline underline-offset-4">Inicia sesión</Link> o{' '}
                    <Link to="/registro" className="text-texto underline underline-offset-4">crea una cuenta</Link> y vuelve a abrir el enlace.
                </p>
            </div>
        )
    }
    return <p className="text-texto-sec text-center pt-12">{error || 'Uniéndote al club…'}</p>
}
