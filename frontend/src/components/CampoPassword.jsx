import { useState } from 'react'
import { Eye, EyeSlash } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'

export default function CampoPassword({ className = 'campo', ...props }) {
    const [visible, setVisible] = useState(false)
    const { t } = useTranslation()
    return (
        <div className="relative">
            <input {...props} type={visible ? 'text' : 'password'} className={`${className} pr-10`} />
            <button type="button" onClick={() => setVisible(v => !v)} aria-pressed={visible}
                    aria-label={visible ? t('comun.ocultarPassword') : t('comun.mostrarPassword')}
                    title={visible ? t('comun.ocultarPassword') : t('comun.mostrarPassword')}
                    className="absolute inset-y-0 right-0 px-3 flex items-center text-texto-ter hover:text-texto">
                {visible ? <EyeSlash size={18} /> : <Eye size={18} />}
            </button>
        </div>
    )
}
