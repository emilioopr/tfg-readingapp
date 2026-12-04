import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { useTranslation, Trans } from 'react-i18next'

export default function InvitacionClub() {
    const { codigo } = useParams()
    const { usuario } = useAuth()
    const navigate = useNavigate()
    const [error, setError] = useState('')
    const { t } = useTranslation()

    useEffect(() => {
        if (!usuario) return
        api.post(`/clubs/invitacion/${codigo}`)
            .then(res => navigate(`/clubs/${res.data.idclub}`, { replace: true }))
            .catch(err => setError(err.response?.data?.mensaje || t('pequenas.errorInvitacion')))
    }, [usuario, codigo, navigate, t])

    if (!usuario) {
        return (
            <div className="max-w-md mx-auto pt-12 text-center">
                <h1 className="font-serif text-4xl text-texto">{t('pequenas.invitado')}</h1>
                <p className="text-texto-sec mt-4">
                    <Trans i18nKey="pequenas.invitadoTexto" components={{
                        login: <Link to="/login" className="text-texto underline underline-offset-4" />,
                        registro: <Link to="/registro" className="text-texto underline underline-offset-4" />,
                    }} />
                </p>
            </div>
        )
    }
    return <p className="text-texto-sec text-center pt-12">{error || t('pequenas.uniendote')}</p>
}
