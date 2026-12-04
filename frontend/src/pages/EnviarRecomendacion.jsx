import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { X } from '@phosphor-icons/react'
import api from '../api/axios'
import { useAvisos } from '../context/AvisosContext'
import FormRecomendar from '../components/FormRecomendar'
import { useTranslation } from 'react-i18next'

export default function EnviarRecomendacion() {
    const { avisar, avisarCarga } = useAvisos()
    const { t } = useTranslation()
    const { idlibro } = useParams()
    const navigate = useNavigate()
    const [libro, setLibro] = useState(null)

    useEffect(() => {
        api.get(`/libros/${idlibro}`)
            .then(res => setLibro(res.data))
            .catch(err => avisarCarga(err, t('errores.libro')))
    }, [avisarCarga, idlibro, t])

    if (!libro) return <p className="text-texto-sec">{t('comun.cargando')}</p>

    return (
        <div className="max-w-lg mx-auto">
            <div className="flex items-center justify-between mb-8">
                <h1 className="font-serif text-4xl leading-none text-texto">{t('libro.recomendar')}</h1>
                <button onClick={() => navigate(-1)} className="text-texto-sec hover:text-texto" aria-label={t('comun.cerrar')}><X size={22} /></button>
            </div>
            <FormRecomendar libro={libro} onEnviado={(n, ids) => {
                avisar(n === 1 ? t('recos.enviada') : t('recos.enviadaVarias', { n }), 'info')
                navigate(ids.length === 1 ? `/recomendaciones?con=${ids[0]}` : '/recomendaciones')
            }} />
        </div>
    )
}
