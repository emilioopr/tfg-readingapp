import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'

export default function Cargando({ pantalla = false }) {
    const [visible, setVisible] = useState(false)
    const { t } = useTranslation()
    useEffect(() => {
        const id = setTimeout(() => setVisible(true), 250)
        return () => clearTimeout(id)
    }, [])
    return (
        <div className={`flex items-center justify-center ${pantalla ? 'min-h-screen bg-fondo' : 'py-24'}`} role="status" aria-live="polite">
            {visible && <p className="font-serif text-xl text-texto-sec">{t('comun.cargando')}</p>}
        </div>
    )
}
