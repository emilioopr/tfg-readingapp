// Piezas comunes de las pantallas de crear (club, lista): contador de caracteres y tarjeta con interruptor

export function Contador({ n, max }) {
    return <p className="text-right text-xs text-texto-ter mt-1 tabular-nums"><span className="text-texto-sec">{n}</span>/{max}</p>
}

export function TarjetaInterruptor({ titulo, texto, activo, onCambiar }) {
    return (
        <label className="flex items-center justify-between gap-4 rounded-2xl bg-superficie p-5 cursor-pointer">
            <span>
                <span className="block text-texto">{titulo}</span>
                {texto && <span className="block text-sm text-texto-sec mt-1">{texto}</span>}
            </span>
            <input type="checkbox" role="switch" checked={activo} onChange={(e) => onCambiar(e.target.checked)} className="sr-only peer" />
            <span aria-hidden className="relative shrink-0 w-12 h-7 rounded-full bg-superficie-alta peer-checked:bg-texto transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-acento
                         after:absolute after:top-1 after:left-1 after:w-5 after:h-5 after:rounded-full after:bg-texto-sec after:transition-transform peer-checked:after:translate-x-5 peer-checked:after:bg-fondo" />
        </label>
    )
}
