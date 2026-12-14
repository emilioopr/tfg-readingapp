import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { CaretLeft, Books, BookOpenText, Clock, Minus, Plus } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'

const SUGERENCIAS = { LIBROS: [5, 12, 24, 52], PAGINAS: [1000, 3000, 5000, 10000], HORAS: [10, 25, 50, 100] }
const PASO = { LIBROS: 1, PAGINAS: 100, HORAS: 5 }

// Fecha local en formato yyyy-mm-dd (toISOString usaría UTC y podría dar el día anterior)
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const claseOpcion = (activa) => `w-full flex items-center gap-4 rounded-2xl p-4 text-left transition-colors ${
    activa ? 'bg-superficie ring-2 ring-texto text-texto' : 'bg-superficie/50 text-texto-sec active:bg-superficie'}`
const claseChip = (activa) => `rounded-full border px-3.5 py-1.5 text-sm tabular-nums ${
    activa ? 'border-texto bg-texto text-fondo font-semibold' : 'border-linea text-texto-sec active:text-texto'}`

export default function CrearReto() {
    const { usuario } = useAuth()
    const { t, i18n } = useTranslation()
    const navigate = useNavigate()
    const [titulo, setTitulo] = useState('')
    const [descripcion, setDescripcion] = useState('')
    const [tipo, setTipo] = useState('LIBROS')
    const [modalidad, setModalidad] = useState('PERSONAL')
    const [meta, setMeta] = useState(12)
    const [fechaFin, setFechaFin] = useState('')
    const [error, setError] = useState('')
    const [creando, setCreando] = useState(false)

    const hoy = new Date()
    const atajosFecha = [
        [t('crearReto.finMes'), new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0)],
        [t('crearReto.tresMeses'), new Date(hoy.getFullYear(), hoy.getMonth() + 3, hoy.getDate())],
        [t('crearReto.finAnio'), new Date(hoy.getFullYear(), 11, 31)],
    ].map(([texto, d]) => [texto, iso(d)])

    const unidad = t(`retos.unidad.${tipo}`)
    const fechaLegible = fechaFin && new Date(fechaFin + 'T00:00:00').toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric' })
    const resumen = meta > 0 && fechaFin ? t('crearReto.resumen', { meta: Number(meta).toLocaleString(i18n.language), unidad, fecha: fechaLegible }) : ''

    const cambiarTipo = (nuevo) => { setTipo(nuevo); setMeta(SUGERENCIAS[nuevo][1]) }

    const handleSubmit = async (e) => {
        e.preventDefault(); setError('')
        const nombre = titulo.trim() || resumen
        if (!nombre || !(meta > 0) || !fechaFin) { setError(t('crearReto.completa')); return }
        setCreando(true)
        try {
            await api.post('/retos', { titulo: nombre, descripcion, tipo, modalidad, meta: parseInt(meta), fechaFin })
            navigate('/retos', { replace: true })
        } catch (err) {
            setError(err.response?.data?.mensaje || err.response?.data?.error || t('crearReto.errorCrear'))
        } finally { setCreando(false) }
    }

    const tipos = [
        { value: 'LIBROS', icono: Books, label: t('retos.tipo.LIBROS'), desc: t('crearReto.terminarX') },
        { value: 'PAGINAS', icono: BookOpenText, label: t('retos.tipo.PAGINAS'), desc: t('crearReto.leerXPaginas') },
        { value: 'HORAS', icono: Clock, label: t('retos.tipo.HORAS'), desc: t('crearReto.leerXHoras') },
    ]

    const modalidades = [
        { value: 'PERSONAL', label: t('retos.modalidad.PERSONAL'), desc: t('crearReto.soloTi') },
        { value: 'COMPARTIDO', label: t('retos.modalidad.COMPARTIDO'), desc: t('crearReto.amigosUnirse') },
        ...(usuario?.rol === 'ADMIN' ? [
            { value: 'PREDEFINIDO', label: t('retos.modalidad.PREDEFINIDO'), desc: t('crearReto.visibleTodos') },
            { value: 'COLABORATIVO', label: t('retos.modalidad.COLABORATIVO'), desc: t('crearReto.todosSuman') },
        ] : []),
    ]

    return (
        <form onSubmit={handleSubmit} className="max-w-md mx-auto min-h-[calc(100dvh-8rem)] flex flex-col">
            <div className="h-10 mb-6 flex items-center">
                <button type="button" onClick={() => navigate(-1)} aria-label={t('comun.cerrar')}
                        className="-ml-2 p-2 text-texto active:opacity-60"><CaretLeft size={24} /></button>
            </div>
            <h1 className="font-serif font-bold text-4xl leading-tight tracking-tight text-texto mb-8">{t('crearReto.nuevo')}</h1>

            <h2 className="text-lg font-semibold text-texto mb-3">{t('crearReto.queQuieres')}</h2>
            <div className="space-y-2.5" role="radiogroup" aria-label={t('crearReto.tipo')}>
                {tipos.map(({ value, icono: Icono, label, desc }) => (
                    <button key={value} type="button" role="radio" aria-checked={tipo === value} onClick={() => cambiarTipo(value)} className={claseOpcion(tipo === value)}>
                        <Icono size={26} weight={tipo === value ? 'fill' : 'regular'} className="shrink-0" />
                        <span><span className="block font-semibold">{label}</span><span className="block text-sm opacity-70">{desc}</span></span>
                    </button>
                ))}
            </div>

            <h2 className="text-lg font-semibold text-texto mt-8 mb-4">{t('crearReto.cuantos', { unidad })}</h2>
            <div className="flex items-center justify-center gap-6">
                <button type="button" onClick={() => setMeta(m => Math.max(1, (Number(m) || 0) - PASO[tipo]))} aria-label={t('crearReto.menos')}
                        className="w-11 h-11 rounded-full border border-linea flex items-center justify-center text-texto active:bg-texto/10"><Minus size={18} /></button>
                <label className="text-center">
                    <input type="number" inputMode="numeric" min="1" value={meta} onChange={(e) => setMeta(e.target.value)} aria-label={t('crearReto.meta', { unidad })}
                           className="w-36 bg-transparent text-center text-5xl font-bold tabular-nums text-texto focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
                    <span className="block text-sm text-texto-sec">{unidad}</span>
                </label>
                <button type="button" onClick={() => setMeta(m => (Number(m) || 0) + PASO[tipo])} aria-label={t('crearReto.mas')}
                        className="w-11 h-11 rounded-full border border-linea flex items-center justify-center text-texto active:bg-texto/10"><Plus size={18} /></button>
            </div>
            <div className="flex flex-wrap justify-center gap-2 mt-4">
                {SUGERENCIAS[tipo].map(n => (
                    <button key={n} type="button" onClick={() => setMeta(n)} className={claseChip(Number(meta) === n)}>{n.toLocaleString(i18n.language)}</button>
                ))}
            </div>

            <h2 className="text-lg font-semibold text-texto mt-8 mb-3">{t('crearReto.fechaLimite')}</h2>
            <div className="flex flex-wrap gap-2 mb-3">
                {atajosFecha.map(([texto, f]) => (
                    <button key={texto} type="button" onClick={() => setFechaFin(f)} className={claseChip(fechaFin === f)}>{texto}</button>
                ))}
            </div>
            <input type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} min={iso(hoy)}
                   aria-label={t('crearReto.fechaLimite')} className="campo-linea" required />

            <h2 className="text-lg font-semibold text-texto mt-8 mb-3">{t('crearReto.modalidad')}</h2>
            <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label={t('crearReto.modalidad')}>
                {modalidades.map((m) => (
                    <button key={m.value} type="button" role="radio" aria-checked={modalidad === m.value} onClick={() => setModalidad(m.value)} className={claseOpcion(modalidad === m.value)}>
                        <span><span className="block font-semibold">{m.label}</span><span className="block text-sm opacity-70">{m.desc}</span></span>
                    </button>
                ))}
            </div>

            <h2 className="text-lg font-semibold text-texto mt-8 mb-1">{t('crearReto.detalles')}</h2>
            <label htmlFor="titulo-reto" className="block text-sm text-texto-sec mt-3">{t('crearReto.tituloCampo')} <span className="text-texto-ter">{t('comun.opcional')}</span></label>
            <input id="titulo-reto" type="text" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={100}
                   className="campo-linea" placeholder={resumen || t('crearReto.tituloPlaceholder')} />
            <label htmlFor="descripcion-reto" className="block text-sm text-texto-sec mt-5">{t('crearReto.descripcion')}</label>
            <textarea id="descripcion-reto" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={2}
                      className="campo-linea resize-none" placeholder={t('crearReto.descripcionPlaceholder')} />

            {error && <p className="text-error text-sm mt-4">{error}</p>}
            <div className="mt-auto pt-10">
                {resumen && <p className="text-center text-sm text-texto-sec mb-3">{resumen}</p>}
                <button type="submit" disabled={creando || !resumen}
                        className="btn-primario w-full rounded-full py-3.5 text-base font-semibold disabled:opacity-40">
                    {t('crearReto.titulo')}
                </button>
            </div>
        </form>
    )
}
