import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Books, Stack, Flame, Feather, Compass, Hourglass, PenNib, Quotes, UsersThree, Heart, Medal, Star } from '@phosphor-icons/react'
import api from '../api/axios'
import { useAvisos } from '../context/AvisosContext'

const ICONOS = {
    lector: Books, paginas: Stack, racha: Flame, autores: Feather, generos: Compass,
    clasicos: Hourglass, critico: PenNib, citas: Quotes, club: UsersThree, seguidores: Heart,
}

export default function Logros({ perfilId }) {
    const { t, i18n } = useTranslation()
    const { avisarCarga } = useAvisos()
    const [logros, setLogros] = useState(null)

    useEffect(() => {
        api.get(`/usuarios/${perfilId}/logros`)
            .then(res => setLogros(res.data))
            .catch(err => { setLogros([]); avisarCarga(err, t('logros.error')) })
    }, [perfilId, avisarCarga, t])

    if (!logros) return <p className="text-texto-sec text-sm">{t('comun.cargando')}</p>
    const estrellas = logros.reduce((s, l) => s + l.nivel, 0)
    const total = logros.reduce((s, l) => s + l.niveles.length, 0)
    const numero = (n) => n.toLocaleString(i18n.language)

    return (
        <section className="max-w-2xl mx-auto">
            <p className="text-texto-sec text-sm mb-4 tabular-nums">{t('logros.resumen', { n: estrellas, total })}</p>
            <ul className="divide-y divide-linea border-y border-linea">
                {logros.map(l => {
                    const Icono = ICONOS[l.clave] || Medal
                    const completo = l.nivel === l.niveles.length
                    return (
                        <li key={l.clave} className="flex items-center gap-4 py-3.5">
                            <span className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${l.nivel > 0 ? 'bg-acento-suave text-acento' : 'bg-superficie text-texto-ter'}`}>
                                <Icono size={20} weight={l.nivel > 0 ? 'fill' : 'regular'} />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className={`font-serif text-[15px] leading-tight ${l.nivel > 0 ? 'text-texto' : 'text-texto-sec'}`}>{t(`logros.${l.clave}.nombre`)}</p>
                                <p className="text-xs text-texto-ter mt-0.5">{t(`logros.${l.clave}.descripcion`, { count: l.meta, n: numero(l.meta) })}</p>
                            </div>
                            <div className="w-24 sm:w-36 flex-shrink-0 flex flex-col items-end gap-1.5">
                                <span className="flex gap-0.5" role="img" aria-label={t('logros.nivel', { n: l.nivel, total: l.niveles.length })}>
                                    {l.niveles.map((_, i) => (
                                        <Star key={i} size={14} weight={i < l.nivel ? 'fill' : 'regular'} className={i < l.nivel ? 'text-acento' : 'text-texto-ter'} />
                                    ))}
                                </span>
                                {completo ? (
                                    <span className="text-xs text-acento">{t('logros.completado')}</span>
                                ) : (
                                    <div className="w-full">
                                        <div className="relative h-[3px] bg-linea rounded-full overflow-hidden">
                                            <div className="absolute inset-y-0 left-0 bg-acento" style={{ width: `${Math.min(100, Math.round(100 * l.valor / l.meta))}%` }} />
                                        </div>
                                        <p className="text-[11px] text-texto-sec tabular-nums mt-1 text-right">{numero(l.valor)} / {numero(l.meta)}</p>
                                    </div>
                                )}
                            </div>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}
