import { useState, useEffect, useCallback } from 'react'
import ResenaCard from '../components/ResenaCard'
import api from '../api/axios'
import { useAvisos } from '../context/AvisosContext'
import { useTranslation } from 'react-i18next'

export default function MisResenas() {
    const { avisarCarga } = useAvisos()
    const { t } = useTranslation()
    const [resenas, setResenas] = useState([])
    const [loading, setLoading] = useState(true)

    const cargarResenas = useCallback(async () => {
        try {
            const res = await api.get(`/resenas/mias?size=50`)
            setResenas(res.data.content || res.data || [])
        } catch (err) {
            console.error('Error:', err); avisarCarga(err, t('errores.misResenas'))
        } finally {
            setLoading(false)
        }
    }, [avisarCarga, t])

    useEffect(() => { cargarResenas() }, [cargarResenas])

    if (loading) return <p className="text-texto-sec">{t('comun.cargando')}</p>

    return (
        <div className="max-w-3xl mx-auto">
            <h1 className="font-serif text-4xl leading-none text-texto mb-6">{t('nav.misResenas')}</h1>
            {resenas.length === 0 ? (
                <div className="py-6">
                    <p className="font-serif text-xl text-texto-sec mb-3">{t('perfil.sinResenasMio')}</p>
                </div>
            ) : (
                <div className="border-t border-linea">
                    {resenas.map((r) => (
                        <ResenaCard key={r.idresena} resena={r} mostrarUsuario={false} />
                    ))}
                </div>
            )}
        </div>
    )
}