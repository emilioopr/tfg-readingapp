import { ShareNetwork } from '@phosphor-icons/react'
import { useAvisos } from '../context/AvisosContext'
import { useTranslation } from 'react-i18next'
import { Share } from '@capacitor/share'
import { ES_APP, URL_PUBLICA } from '../utils/plataforma'

export default function BotonCompartir({ titulo, ruta, className = 'hover:text-texto', conTexto = false, texto }) {
    const { avisar } = useAvisos()
    const { t } = useTranslation()

    const compartir = async (e) => {
        e.stopPropagation()
        const url = URL_PUBLICA + (ruta ?? window.location.pathname)
        if (ES_APP) {
            try { await Share.share({ title: titulo, url }) } catch { /* cancelado por el usuario */ }
            return
        }
        if (navigator.share) {
            try { await navigator.share({ title: titulo, url }) } catch { /* cancelado por el usuario */ }
            return
        }
        try {
            await navigator.clipboard.writeText(url)
            avisar(t('comun.enlaceCopiado'), 'info')
        } catch { avisar(t('comun.errorCopiar')) }
    }

    return (
        <button type="button" onClick={compartir} title={t('comun.compartir')} aria-label={t('comun.compartir')}
                className={`flex items-center gap-1.5 ${className}`}>
            <ShareNetwork size={conTexto ? 16 : 22} />
            {conTexto && <span>{texto || t('comun.compartir')}</span>}
        </button>
    )
}
