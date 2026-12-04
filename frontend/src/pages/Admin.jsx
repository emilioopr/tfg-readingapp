import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import PanelDenuncias from '../components/PanelDenuncias'
import { useTranslation } from 'react-i18next'

const GENEROS = [
    'fiction', 'fantasy', 'romance', 'science', 'history',
    'mystery', 'thriller', 'horror', 'biography', 'poetry',
    'philosophy', 'psychology', 'adventure', 'drama', 'comedy',
    'children', 'young-adult', 'self-help', 'cooking', 'travel',
    'art', 'music', 'sports', 'politics', 'economics',
    'technology', 'nature', 'religion', 'education', 'comics'
]

async function esperarCarga() {
    let estado
    do {
        await new Promise(r => setTimeout(r, 3000))
        estado = (await api.get('/carga/masiva/estado')).data
    } while (estado.enCurso)
    return estado
}

export default function Admin() {
    const { usuario } = useAuth()
    const { t } = useTranslation()
    const [cantidad, setCantidad] = useState(20)
    const [idioma, setIdioma] = useState('es')
    const [generosSeleccionados, setGenerosSeleccionados] = useState([])
    const [otroGenero, setOtroGenero] = useState('')
    const [cargando, setCargando] = useState(false)
    const [resultado, setResultado] = useState('')
    const [error, setError] = useState('')
    const [enriqueciendo, setEnriqueciendo] = useState(false)
    const [resultadoAutores, setResultadoAutores] = useState('')
    const [errorAutores, setErrorAutores] = useState('')
    const [cargandoInicial, setCargandoInicial] = useState(false)
    const [resultadoInicial, setResultadoInicial] = useState(null)
    const [errorInicial, setErrorInicial] = useState('')

    if (!usuario || usuario.rol !== 'ADMIN') return <p className="text-error">{t('admin.sinPermisos')}</p>

    const toggleGenero = (g) => { setGenerosSeleccionados(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]) }

    const anadirGenero = () => {
        const texto = otroGenero.trim()
        const g = [...GENEROS, ...generosSeleccionados].find(x => x.toLowerCase() === texto.toLowerCase()) ?? texto
        if (texto) setGenerosSeleccionados(prev => prev.includes(g) ? prev : [...prev, g])
        setOtroGenero('')
    }
    const generosPropios = generosSeleccionados.filter(g => !GENEROS.includes(g))

    const handleCargaMasiva = async (e) => {
        e.preventDefault(); setError(''); setResultado('')
        if (generosSeleccionados.length === 0) { setError(t('admin.seleccionaGenero')); return }
        setCargando(true)
        try {
            await api.post(`/carga/masiva?cantidad=${cantidad}&idioma=${idioma}`, generosSeleccionados)
            const estado = await esperarCarga()
            if (estado.error) setError(t('admin.interrumpida', { detalle: estado.error.replace(/^La carga se ha interrumpido: /, '') }))
            else setResultado(t('admin.completada', { count: estado.importados }))
        } catch (err) { setError(err.response?.data?.mensaje || t('admin.errorCarga')) }
        finally { setCargando(false) }
    }

    const handleCatalogoInicial = async () => {
        setErrorInicial(''); setResultadoInicial(null)
        setCargandoInicial(true)
        try {
            await api.post('/carga/inicial')
            const estado = await esperarCarga()
            if (estado.error) setErrorInicial(t('admin.interrumpida', { detalle: estado.error.replace(/^La carga se ha interrumpido: /, '') }))
            else setResultadoInicial(estado)
        } catch (err) { setErrorInicial(err.response?.data?.mensaje || t('admin.errorCarga')) }
        finally { setCargandoInicial(false) }
    }

    const handleEnriquecerAutores = async () => {
        setErrorAutores(''); setResultadoAutores('')
        setEnriqueciendo(true)
        try {
            const res = await api.post('/carga/autores/enriquecer')
            const n = res.data?.autoresEnriquecidos ?? 0
            setResultadoAutores(t('admin.autoresCompletados', { count: n }))
        } catch (err) { setErrorAutores(err.response?.data?.mensaje || t('admin.errorAutores')) }
        finally { setEnriqueciendo(false) }
    }

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="font-serif text-4xl leading-none text-texto mb-6">{t('admin.titulo')}</h1>
            <PanelDenuncias />
            <div className="border border-linea rounded p-6 mb-6">
                <h2 className="text-lg font-semibold text-acento mb-4">{t('admin.inicial')}</h2>
                <p className="text-texto-sec text-sm mb-4">
                    {t('admin.inicialTexto')}
                </p>
                {errorInicial && <p className="text-error text-sm mb-4">{errorInicial}</p>}
                {resultadoInicial && (
                    <div className="text-sm mb-4">
                        <p className="text-exito">
                            {t('admin.resultadoInicial', { importados: resultadoInicial.importados, existentes: resultadoInicial.existentes })}
                            {resultadoInicial.reclasificados > 0 && t('admin.reclasificados', { n: resultadoInicial.reclasificados })}
                            {t('admin.sinEdicion', { n: resultadoInicial.noEncontrados.length })}
                        </p>
                        {resultadoInicial.noEncontrados.length > 0 && (
                            <details className="mt-2 text-texto-sec">
                                <summary className="cursor-pointer">{t('admin.verNoEncontrados')}</summary>
                                <ul className="mt-2 list-disc pl-5">
                                    {resultadoInicial.noEncontrados.map(l => <li key={l}>{l}</li>)}
                                </ul>
                            </details>
                        )}
                    </div>
                )}
                <button type="button" onClick={handleCatalogoInicial} disabled={cargandoInicial || cargando} className="btn-acento">
                    {cargandoInicial ? t('admin.importando') : t('admin.importarInicial')}</button>
            </div>
            <div className="border border-linea rounded p-6">
                <h2 className="text-lg font-semibold text-acento mb-4">{t('admin.masiva')}</h2>
                <p className="text-texto-sec text-sm mb-4">{t('admin.masivaTexto')}</p>
                {error && <p className="text-error text-sm mb-4">{error}</p>}
                {resultado && <p className="text-exito text-sm mb-4">{resultado}</p>}
                <form onSubmit={handleCargaMasiva} className="space-y-4">
                    <div>
                        <label className="etiqueta block mb-2">{t('admin.generos', { n: generosSeleccionados.length })}</label>
                        <div className="flex flex-wrap gap-2">
                            {[...GENEROS, ...generosPropios].map((g) => (
                                <button key={g} type="button" onClick={() => toggleGenero(g)}
                                        aria-pressed={generosSeleccionados.includes(g)}
                                        className={`text-xs px-2.5 py-1 rounded ${generosSeleccionados.includes(g) ? 'bg-texto text-fondo' : 'border border-linea text-texto-sec hover:text-texto'}`}>{g}</button>
                            ))}
                        </div>
                        <div className="flex gap-2 mt-3">
                            <input id="otro-genero" value={otroGenero} onChange={(e) => setOtroGenero(e.target.value)}
                                   onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); anadirGenero() } }}
                                   placeholder={t('admin.otroGenero')} aria-label={t('admin.otroGeneroAria')}
                                   className="campo flex-1 min-w-0" />
                            <button type="button" onClick={anadirGenero} disabled={!otroGenero.trim()} className="btn-secundario">{t('comun.anadir')}</button>
                        </div>
                        <p className="text-texto-ter text-xs mt-1">
                            {t('admin.otroGeneroAyuda')}
                        </p>
                    </div>
                    <div className="flex gap-4">
                        <div>
                            <label className="etiqueta block mb-2">{t('admin.cantidad')}</label>
                            <input type="number" value={cantidad} onChange={(e) => setCantidad(e.target.value)} min="1" max="40"
                                   className="campo w-32" />
                        </div>
                        <div>
                            <label className="etiqueta block mb-2">{t('admin.idioma')}</label>
                            <select value={idioma} onChange={(e) => setIdioma(e.target.value)}
                                    className="campo w-auto">
                                {['es', 'en', 'fr', 'de', 'it', 'pt'].map(c => <option key={c} value={c}>{t(`idiomaLibro.${c}`)}</option>)}
                            </select>
                        </div>
                    </div>
                    <button type="submit" disabled={cargando}
                            className="btn-acento">
                        {cargando ? t('admin.cargando') : t('admin.iniciarMasiva')}</button>
                </form>
            </div>
            <div className="border border-linea rounded p-6 mt-6">
                <h2 className="text-lg font-semibold text-acento mb-4">{t('admin.autores')}</h2>
                <p className="text-texto-sec text-sm mb-4">
                    {t('admin.autoresTexto')}
                </p>
                {errorAutores && <p className="text-error text-sm mb-4">{errorAutores}</p>}
                {resultadoAutores && <p className="text-exito text-sm mb-4">{resultadoAutores}</p>}
                <button type="button" onClick={handleEnriquecerAutores} disabled={enriqueciendo} className="btn-acento">
                    {enriqueciendo ? t('admin.completando') : t('admin.completarAutores')}</button>
            </div>
        </div>
    )
}