import { ES_APP } from '../utils/plataforma'

// En la app, como las pestañas del inicio: subrayado blanco y la inactiva en gris
export default function Pestanas({ pestanas, activa, onCambiar, className = '', desplazable = false, centradas = false }) {
    return (
        <div role="tablist"
             className={`flex gap-1 sm:gap-3 border-b border-linea ${desplazable ? 'overflow-x-auto [scrollbar-width:none]' : ''} ${centradas ? 'sm:justify-center' : ''} ${className}`}>
            {pestanas.map((p) => {
                const esActiva = p.key === activa
                return (
                    <button key={p.key} role="tab" aria-selected={esActiva} onClick={() => onCambiar(p.key)}
                            className={`-mb-px px-3 sm:px-4 py-3 text-sm whitespace-nowrap flex-shrink-0 border-b-2 ${
                                esActiva ? `text-texto ${ES_APP ? 'font-semibold border-texto' : 'font-medium border-acento'}` : `${ES_APP ? 'text-texto-ter font-semibold' : 'text-texto-sec hover:text-texto'} border-transparent`}`}>
                        {p.label}
                    </button>
                )
            })}
        </div>
    )
}
