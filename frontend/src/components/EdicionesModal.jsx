import { useState, useEffect } from 'react'
import api from '../api/axios'
import { X, Check } from '@phosphor-icons/react'
import { mejorarPortada } from '../utils/portadas'

const IDIOMAS = { es: 'Español', en: 'Inglés', fr: 'Francés', de: 'Alemán', it: 'Italiano', pt: 'Portugués', ca: 'Catalán', gl: 'Gallego', eu: 'Euskera' }

function Opcion({ portada, titulo, detalles, elegida, onElegir, disabled }) {
    return (
        <button type="button" onClick={onElegir} disabled={disabled} aria-pressed={elegida}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded hover:bg-superficie-alta text-left disabled:opacity-60">
            <span className="w-10 h-14 shrink-0 rounded-sm overflow-hidden bg-superficie-alta">
                {portada && <img src={mejorarPortada(portada)} alt="" className="w-full h-full object-cover" />}
            </span>
            <span className="flex-1 min-w-0">
                <span className="block text-texto text-sm truncate">{titulo}</span>
                <span className="block text-texto-sec text-xs">{detalles}</span>
            </span>
            {elegida && <Check size={16} className="text-acento shrink-0" />}
        </button>
    )
}

export default function EdicionesModal({ libro, actual, onElegida, onClose }) {
    const [ediciones, setEdiciones] = useState(null)
    const [guardando, setGuardando] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        api.get(`/libros/${libro.idlibro}/ediciones`)
            .then(res => setEdiciones(res.data || []))
            .catch(err => { setError(err.response?.data?.mensaje || 'No se han podido cargar las ediciones'); setEdiciones([]) })
    }, [libro.idlibro])

    useEffect(() => {
        const alPulsar = (e) => { if (e.key === 'Escape') onClose() }
        window.addEventListener('keydown', alPulsar)
        return () => window.removeEventListener('keydown', alPulsar)
    }, [onClose])

    const elegir = async (idExterno) => {
        if (idExterno === actual) { onClose(); return }
        setGuardando(true); setError('')
        try {
            await api.put(`/seguimientos/libro/${libro.idlibro}/edicion`, { idExterno })
            onElegida()
        } catch (err) { setError(err.response?.data?.mensaje || 'No se ha podido cambiar la edición') }
        finally { setGuardando(false) }
    }

    const detalles = (e) => [e.editorial, e.anioPublicacion, e.numPaginas && `${e.numPaginas} págs.`, IDIOMAS[e.idioma] || e.idioma]
        .filter(Boolean).join(' · ')

    return (
        <div className="fixed inset-0 bg-fondo/70 flex items-center justify-center z-50 px-4" onClick={onClose}>
            <div role="dialog" aria-modal="true" aria-label="Elegir edición"
                 className="bg-superficie border border-linea rounded w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between px-5 pt-5 pb-1">
                    <h2 className="font-serif text-2xl text-texto">Tu edición</h2>
                    <button onClick={onClose} className="text-texto-sec hover:text-texto" aria-label="Cerrar"><X size={18} /></button>
                </div>
                <p className="text-texto-sec text-xs px-5 pb-3">Elige la que tienes para que las páginas y la portada cuadren con tu ejemplar.</p>

                <div className="max-h-96 overflow-y-auto px-2 pb-3">
                    <Opcion portada={libro.portada} titulo="Edición del catálogo"
                            detalles={[libro.anioPublicacion, libro.numPaginas && `${libro.numPaginas} págs.`].filter(Boolean).join(' · ')}
                            elegida={!actual} onElegir={() => elegir(null)} disabled={guardando} />
                    {ediciones === null ? (
                        <p className="text-texto-sec text-sm px-3 py-4">Buscando ediciones…</p>
                    ) : ediciones.length === 0 && !error ? (
                        <p className="text-texto-sec text-sm px-3 py-4">No hemos encontrado otras ediciones.</p>
                    ) : (
                        ediciones.map(e => (
                            <Opcion key={e.idExterno} portada={e.portada} titulo={e.titulo} detalles={detalles(e)}
                                    elegida={actual === e.idExterno} onElegir={() => elegir(e.idExterno)} disabled={guardando} />
                        ))
                    )}
                </div>
                {error && <p className="text-error text-xs px-5 pb-4">{error}</p>}
            </div>
        </div>
    )
}
