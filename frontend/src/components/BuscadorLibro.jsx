import { useState, useEffect } from 'react'
import api from '../api/axios'
import Portada from './Portada'
import { useTranslation } from 'react-i18next'

export default function BuscadorLibro({ onElegir, elegido, claseCampo = 'campo' }) {
    const [texto, setTexto] = useState('')
    const { t } = useTranslation()
    const [resultados, setResultados] = useState([])

    useEffect(() => {
        const consulta = texto.trim()
        if (consulta.length < 2) return
        const id = setTimeout(() => {
            api.get('/libros/buscar', { params: { titulo: consulta, size: 6 } })
                .then(res => setResultados(res.data.content || res.data || []))
                .catch(() => setResultados([]))
        }, 300)
        return () => clearTimeout(id)
    }, [texto])

    if (elegido) {
        return (
            <div className="flex items-center gap-3 border border-linea rounded p-2">
                <Portada src={elegido.portada} titulo={elegido.titulo} className="w-10" elevar={false} />
                <div className="flex-1 min-w-0">
                    <p className="text-texto text-sm truncate">{elegido.titulo}</p>
                    <p className="text-texto-sec text-xs truncate">{elegido.nombreAutor}</p>
                </div>
                <button type="button" onClick={() => onElegir(null)} className="text-xs text-texto-sec hover:text-texto px-2">{t('comun.cambiar')}</button>
            </div>
        )
    }

    return (
        <div>
            <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={t('buscadorLibro.placeholder')}
                   aria-label={t('buscadorLibro.aria')} className={claseCampo} />
            {texto.trim().length >= 2 && (
                <ul className="border border-linea rounded mt-1 max-h-72 overflow-y-auto">
                    {resultados.length === 0 ? (
                        <li className="text-texto-sec text-sm p-3">{t('buscadorLibro.sinResultados')}</li>
                    ) : resultados.map(l => (
                        <li key={l.idlibro}>
                            <button type="button" onClick={() => { onElegir(l); setTexto('') }}
                                    className="w-full flex items-center gap-3 p-2 hover:bg-superficie-alta text-left">
                                <Portada src={l.portada} titulo={l.titulo} className="w-8" elevar={false} />
                                <span className="min-w-0">
                                    <span className="block text-texto text-sm truncate">{l.titulo}</span>
                                    <span className="block text-texto-sec text-xs truncate">{l.nombreAutor}</span>
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
