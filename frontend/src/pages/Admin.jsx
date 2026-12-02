import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import PanelDenuncias from '../components/PanelDenuncias'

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

    if (!usuario || usuario.rol !== 'ADMIN') return <p className="text-error">No tienes permisos de administrador</p>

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
        if (generosSeleccionados.length === 0) { setError('Selecciona al menos un género'); return }
        setCargando(true)
        try {
            await api.post(`/carga/masiva?cantidad=${cantidad}&idioma=${idioma}`, generosSeleccionados)
            const estado = await esperarCarga()
            if (estado.error) setError(estado.error)
            else setResultado(estado.importados === 1 ? 'Carga completada: 1 libro importado.' : `Carga completada: ${estado.importados} libros importados.`)
        } catch (err) { setError(err.response?.data?.mensaje || 'Error en la carga') }
        finally { setCargando(false) }
    }

    const handleCatalogoInicial = async () => {
        setErrorInicial(''); setResultadoInicial(null)
        setCargandoInicial(true)
        try {
            await api.post('/carga/inicial')
            const estado = await esperarCarga()
            if (estado.error) setErrorInicial(estado.error)
            else setResultadoInicial(estado)
        } catch (err) { setErrorInicial(err.response?.data?.mensaje || 'Error en la carga') }
        finally { setCargandoInicial(false) }
    }

    const handleEnriquecerAutores = async () => {
        setErrorAutores(''); setResultadoAutores('')
        setEnriqueciendo(true)
        try {
            const res = await api.post('/carga/autores/enriquecer')
            const n = res.data?.autoresEnriquecidos ?? 0
            setResultadoAutores(n === 1 ? 'Se ha completado 1 autor.' : `Se han completado ${n} autores.`)
        } catch (err) { setErrorAutores(err.response?.data?.mensaje || 'Error al completar los autores') }
        finally { setEnriqueciendo(false) }
    }

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="font-serif text-4xl leading-none text-texto mb-6">Panel de administración</h1>
            <PanelDenuncias />
            <div className="border border-linea rounded p-6 mb-6">
                <h2 className="text-lg font-semibold text-acento mb-4">Catálogo inicial</h2>
                <p className="text-texto-sec text-sm mb-4">
                    Importa la lista curada de libros conocidos, cada uno en su mejor edición en español con portada y sinopsis.
                    Los que ya están en el catálogo se saltan. Tarda unos minutos.
                </p>
                {errorInicial && <p className="text-error text-sm mb-4">{errorInicial}</p>}
                {resultadoInicial && (
                    <div className="text-sm mb-4">
                        <p className="text-exito">
                            {resultadoInicial.importados} importados, {resultadoInicial.existentes} ya estaban
                            {resultadoInicial.reclasificados > 0 && ` (${resultadoInicial.reclasificados} cambiados de categoría)`}
                            {' '}y {resultadoInicial.noEncontrados.length} sin edición válida en español.
                        </p>
                        {resultadoInicial.noEncontrados.length > 0 && (
                            <details className="mt-2 text-texto-sec">
                                <summary className="cursor-pointer">Ver los no encontrados</summary>
                                <ul className="mt-2 list-disc pl-5">
                                    {resultadoInicial.noEncontrados.map(l => <li key={l}>{l}</li>)}
                                </ul>
                            </details>
                        )}
                    </div>
                )}
                <button type="button" onClick={handleCatalogoInicial} disabled={cargandoInicial || cargando} className="btn-acento">
                    {cargandoInicial ? 'Importando…' : 'Importar catálogo inicial'}</button>
            </div>
            <div className="border border-linea rounded p-6">
                <h2 className="text-lg font-semibold text-acento mb-4">Carga masiva de libros</h2>
                <p className="text-texto-sec text-sm mb-4">Importa libros desde Google Books por género e idioma.</p>
                {error && <p className="text-error text-sm mb-4">{error}</p>}
                {resultado && <p className="text-exito text-sm mb-4">{resultado}</p>}
                <form onSubmit={handleCargaMasiva} className="space-y-4">
                    <div>
                        <label className="etiqueta block mb-2">Géneros ({generosSeleccionados.length} seleccionados)</label>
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
                                   placeholder="Otro género (p. ej. Science Fiction)" aria-label="Otro género"
                                   className="campo flex-1 min-w-0" />
                            <button type="button" onClick={anadirGenero} disabled={!otroGenero.trim()} className="btn-secundario">Añadir</button>
                        </div>
                        <p className="text-texto-ter text-xs mt-1">
                            Cualquier categoría de Google Books, en inglés: Juvenile Fiction, Literary Criticism, True Crime…
                        </p>
                    </div>
                    <div className="flex gap-4">
                        <div>
                            <label className="etiqueta block mb-2">Cantidad por género</label>
                            <input type="number" value={cantidad} onChange={(e) => setCantidad(e.target.value)} min="1" max="40"
                                   className="campo w-32" />
                        </div>
                        <div>
                            <label className="etiqueta block mb-2">Idioma</label>
                            <select value={idioma} onChange={(e) => setIdioma(e.target.value)}
                                    className="campo w-auto">
                                <option value="es">Español</option><option value="en">Inglés</option><option value="fr">Francés</option>
                                <option value="de">Alemán</option><option value="it">Italiano</option><option value="pt">Portugués</option>
                            </select>
                        </div>
                    </div>
                    <button type="submit" disabled={cargando}
                            className="btn-acento">
                        {cargando ? 'Cargando…' : 'Iniciar carga masiva'}</button>
                </form>
            </div>
            <div className="border border-linea rounded p-6 mt-6">
                <h2 className="text-lg font-semibold text-acento mb-4">Completar autores</h2>
                <p className="text-texto-sec text-sm mb-4">
                    Busca en Open Library la foto y la biografía de los autores que no tienen foto. Puede tardar un poco si son muchos.
                </p>
                {errorAutores && <p className="text-error text-sm mb-4">{errorAutores}</p>}
                {resultadoAutores && <p className="text-exito text-sm mb-4">{resultadoAutores}</p>}
                <button type="button" onClick={handleEnriquecerAutores} disabled={enriqueciendo} className="btn-acento">
                    {enriqueciendo ? 'Completando…' : 'Completar autores sin foto'}</button>
            </div>
        </div>
    )
}