import { useState, useEffect, useRef, useCallback } from 'react'
import api from '../api/axios'
import { useTranslation } from 'react-i18next'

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
    const { t } = useTranslation()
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
        } catch (err) { setError(err.response?.data?.mensaje || t('importar.errorLeer')) }
    }

    const exportar = async () => {
        setExportando(true); setError('')
        try {
            const res = await api.get('/importacion/exportar', { responseType: 'blob' })
            descargar(res.data, 'bookmark-biblioteca.csv')
        } catch { setError(t('importar.errorExportar')) }
        finally { setExportando(false) }
    }

    const enCurso = estado?.enCurso
    const terminado = estado && !estado.enCurso && estado.importados !== undefined

    return (
        <div className="space-y-4 max-w-md">
            <div>
                <p className="text-texto text-sm mb-2">{t('importar.trae')}</p>
                <ul className="text-texto-sec text-xs space-y-1 mb-3 list-disc pl-4">
                    <li><strong className="text-texto font-medium">Goodreads:</strong> {t('importar.goodreads')}</li>
                    <li><strong className="text-texto font-medium">StoryGraph:</strong> {t('importar.storygraph')}</li>
                </ul>
                <p className="text-texto-ter text-xs mb-3">
                    {t('importar.explicacion')}
                </p>
                <input ref={input} type="file" accept=".csv,text/csv" onChange={subir} className="hidden" />
                <button onClick={() => input.current?.click()} disabled={enCurso} className="btn-secundario">
                    {enCurso ? t('importar.importando') : t('importar.subir')}
                </button>
            </div>

            {enCurso && (
                <div role="status">
                    <div className="h-1.5 bg-linea rounded overflow-hidden">
                        <div className="h-full bg-acento transition-all" style={{ width: `${Math.round(100 * estado.procesados / estado.total)}%` }} />
                    </div>
                    <p className="text-texto-sec text-xs mt-1.5">
                        {t('importar.progreso', { n: estado.procesados, total: estado.total })}
                    </p>
                </div>
            )}

            {terminado && (
                <div className="text-sm" role="status">
                    <p className="text-exito">
                        {t('importar.importados', { count: estado.importados })}
                        {estado.yaEstaban > 0 && t('importar.yaEstaban', { n: estado.yaEstaban })}
                        {estado.noEncontrados.length > 0 && t('importar.noEncontrados', { n: estado.noEncontrados.length })}.
                    </p>
                    {estado.aviso && <p className="text-acento mt-1">{t('importar.cuotaAgotada')}</p>}
                    {estado.noEncontrados.length > 0 && (
                        <details className="mt-2 text-texto-sec">
                            <summary className="cursor-pointer text-xs">{t('importar.verNoEncontrados')}</summary>
                            <ul className="mt-2 list-disc pl-5 text-xs space-y-0.5">
                                {estado.noEncontrados.map(l => <li key={l}>{l}</li>)}
                            </ul>
                        </details>
                    )}
                </div>
            )}

            {error && <p className="text-error text-sm">{error}</p>}

            {!soloImportar && <div className="border-t border-linea pt-4">
                <p className="text-texto text-sm mb-1">{t('importar.exporta')}</p>
                <p className="text-texto-ter text-xs mb-3">{t('importar.exportaTexto')}</p>
                <button onClick={exportar} disabled={exportando} className="btn-secundario">
                    {exportando ? t('comun.preparando') : t('importar.exportar')}
                </button>
            </div>}
        </div>
    )
}
