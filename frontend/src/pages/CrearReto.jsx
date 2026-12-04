import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { X } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'

export default function CrearReto() {
    const { usuario } = useAuth()
    const { t } = useTranslation()
    const navigate = useNavigate()
    const [titulo, setTitulo] = useState('')
    const [descripcion, setDescripcion] = useState('')
    const [tipo, setTipo] = useState('LIBROS')
    const [modalidad, setModalidad] = useState('PERSONAL')
    const [meta, setMeta] = useState('')
    const [fechaFin, setFechaFin] = useState('')
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault(); setError('')
        if (!titulo.trim() || !meta || !fechaFin) { setError(t('crearReto.completa')); return }
        try {
            await api.post('/retos', { titulo, descripcion, tipo, modalidad, meta: parseInt(meta), fechaFin })
            navigate('/retos')
        } catch (err) {
            setError(err.response?.data?.mensaje || err.response?.data?.error || t('crearReto.errorCrear'))
        }
    }

    const tipos = [
        { value: 'LIBROS', label: t('retos.tipo.LIBROS'), desc: t('crearReto.terminarX') },
        { value: 'PAGINAS', label: t('retos.tipo.PAGINAS'), desc: t('crearReto.leerXPaginas') },
        { value: 'HORAS', label: t('retos.tipo.HORAS'), desc: t('crearReto.leerXHoras') },
    ]

    const modalidades = [
        { value: 'PERSONAL', label: t('retos.modalidad.PERSONAL'), desc: t('crearReto.soloTi') },
        { value: 'COMPARTIDO', label: t('retos.modalidad.COMPARTIDO'), desc: t('crearReto.amigosUnirse') },
        ...(usuario?.rol === 'ADMIN' ? [
            { value: 'PREDEFINIDO', label: t('retos.modalidad.PREDEFINIDO'), desc: t('crearReto.visibleTodos') },
            { value: 'COLABORATIVO', label: t('retos.modalidad.COLABORATIVO'), desc: t('crearReto.todosSuman') },
        ] : []),
    ]

    const metaLabel = t(`retos.unidad.${tipo}`)

    const hoy = new Date().toISOString().split('T')[0]

    return (
        <div className="max-w-lg mx-auto">
            <div className="flex items-center justify-between mb-6">
                <h1 className="font-serif text-4xl leading-none text-texto">{t('crearReto.titulo')}</h1>
                <button onClick={() => navigate(-1)} className="text-texto-sec hover:text-texto" aria-label={t('comun.cerrar')}><X size={22} /></button>
            </div>
            {error && <p className="text-error text-sm mb-4">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="etiqueta block mb-2">{t('crearReto.tituloCampo')}</label>
                    <input type="text" value={titulo} onChange={(e) => setTitulo(e.target.value)}
                           className="campo" placeholder={t('crearReto.tituloPlaceholder')} required />
                </div>
                <div>
                    <label className="etiqueta block mb-2">{t('crearReto.descripcion')}</label>
                    <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={2}
                              className="campo" placeholder={t('crearReto.descripcionPlaceholder')} />
                </div>
                <div>
                    <label className="etiqueta block mb-2">{t('crearReto.tipo')}</label>
                    <div className="grid grid-cols-3 gap-2">
                        {tipos.map((o) => (
                            <button key={o.value} type="button" onClick={() => setTipo(o.value)}
                                    className={`p-3 rounded text-left text-sm transition-colors ${tipo === o.value ? 'border border-texto text-texto bg-superficie' : 'border border-linea text-texto-sec hover:text-texto'}`}>
                                <p className="font-medium">{o.label}</p><p className="text-xs mt-1 opacity-70">{o.desc}</p>
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <label className="etiqueta block mb-2">{t('crearReto.modalidad')}</label>
                    <div className="grid grid-cols-2 gap-2">
                        {modalidades.map((m) => (
                            <button key={m.value} type="button" onClick={() => setModalidad(m.value)}
                                    className={`flex-1 p-3 rounded text-left text-sm transition-colors ${modalidad === m.value ? 'border border-texto text-texto bg-superficie' : 'border border-linea text-texto-sec hover:text-texto'}`}>
                                <p className="font-medium">{m.label}</p><p className="text-xs mt-1 opacity-70">{m.desc}</p>
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <label className="etiqueta block mb-2">{t('crearReto.meta', { unidad: metaLabel })}</label>
                    <input type="number" value={meta} onChange={(e) => setMeta(e.target.value)} min="1"
                           className="campo w-32" placeholder={t('crearReto.metaPlaceholder')} required />
                </div>
                <div>
                    <label className="etiqueta block mb-2">{t('crearReto.fechaLimite')}</label>
                    <input type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} min={hoy}
                           className="campo" required />
                </div>
                <button type="submit" className="w-full btn-acento">{t('crearReto.titulo')}</button>
            </form>
        </div>
    )
}