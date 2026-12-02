import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { X } from '@phosphor-icons/react'
import api from '../api/axios'
import { useAvisos } from '../context/AvisosContext'
import FormRecomendar from '../components/FormRecomendar'

export default function EnviarRecomendacion() {
    const { avisar, avisarCarga } = useAvisos()
    const { idlibro } = useParams()
    const navigate = useNavigate()
    const [libro, setLibro] = useState(null)

    useEffect(() => {
        api.get(`/libros/${idlibro}`)
            .then(res => setLibro(res.data))
            .catch(err => avisarCarga(err, 'No se ha podido cargar el libro.'))
    }, [avisarCarga, idlibro])

    if (!libro) return <p className="text-texto-sec">Cargando…</p>

    return (
        <div className="max-w-lg mx-auto">
            <div className="flex items-center justify-between mb-8">
                <h1 className="font-serif text-4xl leading-none text-texto">Recomendar</h1>
                <button onClick={() => navigate(-1)} className="text-texto-sec hover:text-texto" aria-label="Cerrar"><X size={22} /></button>
            </div>
            <FormRecomendar libro={libro} onEnviado={(n, ids) => {
                avisar(n === 1 ? 'Recomendación enviada' : `Recomendación enviada a ${n} personas`, 'info')
                navigate(ids.length === 1 ? `/recomendaciones?con=${ids[0]}` : '/recomendaciones')
            }} />
        </div>
    )
}
