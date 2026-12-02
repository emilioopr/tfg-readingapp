import { ShareNetwork } from '@phosphor-icons/react'
import { useAvisos } from '../context/AvisosContext'

export default function BotonCompartir({ titulo, ruta, className = 'hover:text-texto', conTexto = false }) {
    const { avisar } = useAvisos()

    const compartir = async (e) => {
        e.stopPropagation()
        const url = window.location.origin + (ruta ?? window.location.pathname)
        if (navigator.share) {
            try { await navigator.share({ title: titulo, url }) } catch { /* cancelado por el usuario */ }
            return
        }
        try {
            await navigator.clipboard.writeText(url)
            avisar('Enlace copiado', 'info')
        } catch { avisar('No se ha podido copiar el enlace') }
    }

    return (
        <button type="button" onClick={compartir} title="Compartir" aria-label="Compartir"
                className={`flex items-center gap-1.5 ${className}`}>
            <ShareNetwork size={conTexto ? 16 : 22} />
            {conTexto && <span>Compartir</span>}
        </button>
    )
}
