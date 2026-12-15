import { Link } from 'react-router-dom'
import { useDatos } from '../api/consultas'
import { formatoMedia } from '../utils/notas'
import { useTranslation } from 'react-i18next'

const ORDEN = { LEIDO: 0, LEYENDO: 1, ABANDONADO: 2, PENDIENTE: 3 }

// Gente que sigues que tiene el libro: los que lo han puntuado primero, con su nota colgando del avatar
export default function AmigosDelLibro({ idlibro }) {
    const { t } = useTranslation()
    const { data } = useDatos(`/libros/${idlibro}/social`)
    const amigos = [...(data?.amigos || [])].sort((a, b) =>
        (b.nota != null) - (a.nota != null) || (b.nota ?? 0) - (a.nota ?? 0) || ORDEN[a.estado] - ORDEN[b.estado])
    if (!amigos.length) return null
    const notas = amigos.filter(a => a.nota != null).map(a => Number(a.nota))
    const media = notas.length && notas.reduce((s, n) => s + n, 0) / notas.length

    return (
        <section className="border-t border-linea pt-8 mb-12">
            <div className="flex items-baseline justify-between gap-4 mb-5">
                <h2 className="text-lg font-semibold text-texto">{t('comunidad.entreAmigos')}</h2>
                {notas.length > 0 && (
                    <p className="text-sm text-texto-sec">{t('comunidad.mediaAmigos', { nota: formatoMedia(media), count: notas.length })}</p>
                )}
            </div>
            <ul className="flex gap-5 overflow-x-auto -mx-4 px-4 pb-1 [scrollbar-width:none]">
                {amigos.map(a => (
                    <li key={a.idusuario} className="w-16 shrink-0">
                        <Link to={a.idresena ? `/resena/${a.idresena}` : `/usuario/${a.idusuario}`} className="block text-center active:opacity-60">
                            <span className="relative block w-16 h-16">
                                {a.avatar
                                    ? <img src={a.avatar} alt="" className="w-16 h-16 rounded-full object-cover" />
                                    : <span className="w-16 h-16 rounded-full bg-superficie flex items-center justify-center text-xl font-semibold text-texto-sec">{a.nombre.charAt(0).toUpperCase()}</span>}
                                <span className={`absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ring-2 ring-fondo
                                    ${a.nota != null ? 'bg-texto text-fondo' : 'bg-superficie-alta text-texto-sec font-semibold'}`}>
                                    {a.nota != null ? `★ ${formatoMedia(a.nota)}` : t(`comunidad.corto.${a.estado}`)}
                                </span>
                            </span>
                            <span className="block text-xs text-texto truncate mt-3.5">{a.nombre}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}
