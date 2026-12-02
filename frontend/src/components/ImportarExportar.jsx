import { useState, useEffect, useRef, useCallback } from 'react'
import api from '../api/axios'

function descargar(blob, nombre) {
    const url = URL.createObjectURL(blob)
    const enlace = document.createElement('a')
    enlace.href = url
    enlace.download = nombre
    enlace.click()
    URL.revokeObjectURL(url)
}

export default function ImportarExportar({ soloImportar = false }) {
    const [estado, setEstado] = useState(null)
    const [error, setError] = useState('')
    const [exportando, setExportando] = useState(false)
    const input = useRef(null)

    const consultar = useCallback(async () => {
        try {
            const res = await api.get('/importacion/estado')
            setEstado(res.data)
            return res.data
        } catch { return null }
    }, [])

    useEffect(() => { consultar() }, [consultar])

    useEffect(() => {
        if (!estado?.enCurso) return
        const id = setInterval(consultar, 2000)
        return () => clearInterval(id)
    }, [estado?.enCurso, consultar])

    const subir = async (e) => {
        const archivo = e.target.files?.[0]
        e.target.value = ''
        if (!archivo) return
        setError('')
        const datos = new FormData()
        datos.append('archivo', archivo)
        try {
            const res = await api.post('/importacion', datos)
            setEstado(res.data)
        } catch (err) { setError(err.response?.data?.mensaje || 'No se ha podido leer el archivo') }
    }

    const exportar = async () => {
        setExportando(true); setError('')
        try {
            const res = await api.get('/importacion/exportar', { responseType: 'blob' })
            descargar(res.data, 'bookmark-biblioteca.csv')
        } catch { setError('No se ha podido exportar tu biblioteca. Inténtalo de nuevo.') }
        finally { setExportando(false) }
    }

    const enCurso = estado?.enCurso
    const terminado = estado && !estado.enCurso && estado.importados !== undefined

    return (
        <div className="space-y-4 max-w-md">
            <div>
                <p className="text-texto text-sm mb-2">Trae tus lecturas desde Goodreads o StoryGraph</p>
                <ul className="text-texto-sec text-xs space-y-1 mb-3 list-disc pl-4">
                    <li><strong className="text-texto font-medium">Goodreads:</strong> Mis libros → Importar y exportar → Exportar biblioteca.</li>
                    <li><strong className="text-texto font-medium">StoryGraph:</strong> Gestionar cuenta → Gestiona tus datos → Exportar StoryGraph Library.</li>
                </ul>
                <p className="text-texto-ter text-xs mb-3">
                    Se importan tus estanterías, notas y reseñas (como privadas). No cuentan para tu racha ni tus retos.
                    Si un libro ya está en tus estanterías, se salta.
                </p>
                <input ref={input} type="file" accept=".csv,text/csv" onChange={subir} className="hidden" />
                <button onClick={() => input.current?.click()} disabled={enCurso} className="btn-secundario">
                    {enCurso ? 'Importando…' : 'Subir archivo CSV'}
                </button>
            </div>

            {enCurso && (
                <div role="status">
                    <div className="h-1.5 bg-linea rounded overflow-hidden">
                        <div className="h-full bg-acento transition-all" style={{ width: `${Math.round(100 * estado.procesados / estado.total)}%` }} />
                    </div>
                    <p className="text-texto-sec text-xs mt-1.5">
                        {estado.procesados} de {estado.total} libros. Puedes salir de esta página: la importación sigue.
                    </p>
                </div>
            )}

            {terminado && (
                <div className="text-sm" role="status">
                    <p className="text-exito">
                        {estado.importados} {estado.importados === 1 ? 'libro importado' : 'libros importados'}
                        {estado.yaEstaban > 0 && `, ${estado.yaEstaban} ya estaban`}
                        {estado.noEncontrados.length > 0 && ` y ${estado.noEncontrados.length} no encontrados`}.
                    </p>
                    {estado.aviso && <p className="text-acento mt-1">{estado.aviso}</p>}
                    {estado.noEncontrados.length > 0 && (
                        <details className="mt-2 text-texto-sec">
                            <summary className="cursor-pointer text-xs">Ver los no encontrados (puedes añadirlos desde el buscador)</summary>
                            <ul className="mt-2 list-disc pl-5 text-xs space-y-0.5">
                                {estado.noEncontrados.map(l => <li key={l}>{l}</li>)}
                            </ul>
                        </details>
                    )}
                </div>
            )}

            {error && <p className="text-error text-sm">{error}</p>}

            {!soloImportar && <div className="border-t border-linea pt-4">
                <p className="text-texto text-sm mb-1">Exporta tu biblioteca</p>
                <p className="text-texto-ter text-xs mb-3">Un CSV con el formato de Goodreads, que puedes abrir con una hoja de cálculo o importar en otras apps.</p>
                <button onClick={exportar} disabled={exportando} className="btn-secundario">
                    {exportando ? 'Preparando…' : 'Exportar CSV'}
                </button>
            </div>}
        </div>
    )
}
