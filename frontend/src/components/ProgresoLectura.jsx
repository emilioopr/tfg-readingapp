import { useTranslation } from 'react-i18next'

export default function ProgresoLectura({ pagina = 0, total, porcentaje, grande = true, enPorcentaje = false }) {
    const { t } = useTranslation()
    const pct = Math.min(100, Math.max(0, porcentaje ?? (total ? Math.round((pagina / total) * 100) : 0)))
    return (
        <div>
            {enPorcentaje ? (
                <p className="font-serif leading-none text-texto">
                    <span className={grande ? 'text-3xl sm:text-6xl' : 'text-3xl'}>{pct}%</span>
                    <span className="font-sans text-xs text-texto-ter ml-3 align-middle">{t('progreso.pag')} {pagina} / {total}</span>
                </p>
            ) : (
            <p className="font-serif leading-none text-texto">
                <span className={grande ? 'text-3xl sm:text-6xl' : 'text-3xl'}>
                    <span className="text-texto-sec text-[0.45em] mr-1 italic">{t('progreso.pag')}</span>{pagina}
                </span>
                {total ? <span className={`text-texto-ter ${grande ? 'text-lg sm:text-3xl' : 'text-xl'}`}> / {total}</span> : null}
                <span className="font-sans text-xs text-texto-ter ml-3 align-middle">{pct}%</span>
            </p>
            )}
            <div className="relative mt-3 sm:mt-5 h-[2px] bg-linea" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}
                 aria-label={total ? t('progreso.ariaTotal', { pagina, total }) : t('progreso.aria', { pagina })}>
                <div className="absolute inset-y-0 left-0 bg-acento transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ width: `${pct}%` }} />
            </div>
        </div>
    )
}
