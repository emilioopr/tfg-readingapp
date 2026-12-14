import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CaretLeft, CaretRight, ShieldCheck } from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext'
import { useRacha } from '../context/RachaContext'
import { useDatos } from '../api/consultas'
import Portada from '../components/Portada'
import { TarjetaRacha } from '../components/Racha'
import { useTranslation } from 'react-i18next'
import { ES_APP } from '../utils/plataforma'

const claveDia = (a, m, d) => `${a}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`

// Un libro por día: lo que avanzaste (páginas > 0) o terminaste ese día
// Días que cuentan para la racha actual: los `racha` días que acaban en finRacha
function diasDeRacha(racha) {
    const dias = new Set()
    if (!racha?.racha) return dias
    // Sin finRacha (servidor anterior a la pausa de racha), acaba hoy si ya has leído y si no ayer
    const hoy = new Date()
    const fin = racha.finRacha ? new Date(racha.finRacha + 'T00:00:00') : new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - (racha.hoyCompletado ? 0 : 1))
    for (let i = 0; i < racha.racha; i++) {
        const d = new Date(fin.getFullYear(), fin.getMonth(), fin.getDate() - i)
        dias.add(claveDia(d.getFullYear(), d.getMonth(), d.getDate()))
    }
    return dias
}

function librosPorDia(seguimientos) {
    const dias = {}
    for (const s of seguimientos) {
        if (!((s.estado === 'LEYENDO' && s.numPagina > 0) || (s.estado === 'LEIDO' && !s.lecturaAntigua))) continue
        const lista = (dias[s.fecha] ??= [])
        if (!lista.some(l => l.idlibro === s.idlibro)) lista.push(s)
    }
    return dias
}

export default function Calendario() {
    const { t, i18n } = useTranslation()
    const { usuario } = useAuth()
    const hoy = new Date()
    const [{ anio, mes }, setVista] = useState({ anio: hoy.getFullYear(), mes: hoy.getMonth() })
    const [elegido, setElegido] = useState(hoy.getDate())
    const { racha } = useRacha() || {}
    const enRacha = diasDeRacha(racha)
    const protegidos = new Set(racha?.diasProtegidos)

    const { data: dias = {}, isPending } = useDatos(usuario && `/seguimientos/usuario/${usuario.id}`,
        { error: t('errores.calendario'), select: librosPorDia })

    const esMesActual = anio === hoy.getFullYear() && mes === hoy.getMonth()
    const cambiarMes = (paso) => {
        const d = new Date(anio, mes + paso, 1)
        setVista({ anio: d.getFullYear(), mes: d.getMonth() })
        setElegido(null)
    }

    const mayuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1)
    const nombreMes = mayuscula(new Date(anio, mes, 1).toLocaleDateString(i18n.language, { month: 'long' }))
    // 3 de enero de 2000 fue lunes
    const diasSemana = Array.from({ length: 7 }, (_, i) => new Date(2000, 0, 3 + i).toLocaleDateString(i18n.language, { weekday: 'narrow' }))
    const diasEnMes = new Date(anio, mes + 1, 0).getDate()
    const hueco = (new Date(anio, mes, 1).getDay() + 6) % 7

    const delMes = Array.from({ length: diasEnMes }, (_, i) => dias[claveDia(anio, mes, i + 1)] || [])
    const diasConLectura = delMes.filter(l => l.length).length
    const librosDistintos = new Set(delMes.flat().map(l => l.idlibro)).size
    const terminados = new Set(delMes.flat().filter(l => l.estado === 'LEIDO').map(l => l.idlibro)).size
    const librosElegido = elegido ? delMes[elegido - 1] : []

    if (isPending) return <p className="text-texto-sec">{t('comun.cargando')}</p>

    return (
        <div className="max-w-3xl mx-auto">
            {!ES_APP && <p className="etiqueta mb-2">{t('calendario.etiqueta')}</p>}
            {/* En la app la racha vive aquí (en la web está en la barra de arriba) */}
            {ES_APP && <TarjetaRacha />}
            <div className={`flex items-center justify-between gap-4 ${ES_APP ? 'mb-5' : 'mb-6'}`}>
                <h1 className={`font-serif leading-none text-texto ${ES_APP ? 'text-2xl' : 'text-4xl'}`}>{nombreMes} <span className="text-texto-sec font-semibold">{anio}</span></h1>
                <div className="flex gap-2">
                    <button onClick={() => cambiarMes(-1)} aria-label={t('calendario.mesAnterior')}
                            className="w-8 h-8 rounded-full border border-linea flex items-center justify-center text-texto-sec active:bg-texto/10">
                        <CaretLeft size={16} />
                    </button>
                    <button onClick={() => cambiarMes(1)} disabled={esMesActual} aria-label={t('calendario.mesSiguiente')}
                            className="w-8 h-8 rounded-full border border-linea flex items-center justify-center text-texto-sec active:bg-texto/10 disabled:opacity-30">
                        <CaretRight size={16} />
                    </button>
                </div>
            </div>

            {/* Resumen del mes */}
            <dl className="grid grid-cols-3 border-y border-linea mb-6">
                {[[diasConLectura, t('calendario.diasLeyendo')], [librosDistintos, t('calendario.libros')], [terminados, t('calendario.terminados')]].map(([n, texto], i) => (
                    <div key={texto} className={`py-3 text-center ${i ? 'border-l border-linea' : ''}`}>
                        <dd className="font-serif text-2xl font-semibold leading-none text-texto tabular-nums">{n}</dd>
                        <dt className="text-xs text-texto-sec mt-1.5">{texto}</dt>
                    </div>
                ))}
            </dl>

            <div className="grid grid-cols-7 gap-1.5 mb-1.5">
                {diasSemana.map((d, i) => <div key={i} className="text-center text-[11px] text-texto-ter font-medium">{d}</div>)}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: hueco }, (_, i) => <div key={`h${i}`} />)}
                {delMes.map((libros, i) => {
                    const dia = i + 1
                    const esHoy = esMesActual && dia === hoy.getDate()
                    const futuro = esMesActual && dia > hoy.getDate()
                    const portada = libros[0]
                    const clave = claveDia(anio, mes, dia)
                    const protegido = protegidos.has(clave)
                    return (
                        <button key={dia} onClick={() => setElegido(dia)} disabled={futuro} aria-pressed={elegido === dia}
                                aria-label={`${dia} ${nombreMes}${enRacha.has(clave) ? ` (${t('calendario.enRacha')})` : ''}${libros.length ? `: ${libros.map(l => l.tituloLibro).join(', ')}` : ''}`}
                                className={`relative aspect-[2/3] rounded-md overflow-hidden transition-transform active:scale-95
                                    ${portada ? '' : 'bg-superficie/60'} ${futuro ? 'opacity-30' : ''}
                                    ${enRacha.has(clave) ? 'ring-2 ring-acento' : ''}
                                    ${elegido === dia ? 'outline-2 outline-texto outline-offset-2' : ''}`}>
                            {protegido && !portada && <ShieldCheck size={20} weight="fill" className="absolute inset-0 m-auto text-acento" />}
                            {portada && <Portada src={portada.portadaLibro} titulo={portada.tituloLibro} id={portada.idlibro} className="w-full" elevar={false} />}
                            {portada && <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />}
                            <span className={`absolute left-1 bottom-0.5 text-[11px] font-semibold tabular-nums ${portada ? 'text-white' : esHoy ? 'text-texto' : 'text-texto-ter'}`}>{dia}</span>
                            {libros.length > 1 && (
                                <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-black/70 text-white text-[10px] leading-4 tabular-nums">{libros.length}</span>
                            )}
                        </button>
                    )
                })}
            </div>

            {/* Lo leído el día elegido */}
            {elegido && (
                <section className="mt-8">
                    <h2 className="etiqueta mb-3">{t('calendario.elDia', { dia: elegido, mes: nombreMes })}</h2>
                    {librosElegido.length === 0 ? (
                        <p className="text-sm text-texto-sec">{t('calendario.nadaEseDia')}</p>
                    ) : (
                        <ul className="divide-y divide-linea">
                            {librosElegido.map(l => (
                                <li key={l.idlibro}>
                                    <Link to={`/libro/${l.idlibro}`} className="flex items-center gap-4 py-3 active:opacity-60">
                                        <Portada src={l.portadaLibro} titulo={l.tituloLibro} autor={l.nombreAutor} id={l.idlibro} className="w-12" elevar={false} />
                                        <div className="min-w-0">
                                            <p className="font-semibold text-texto truncate">{l.tituloLibro}</p>
                                            {l.nombreAutor && <p className="text-sm text-texto-sec truncate">{l.nombreAutor}</p>}
                                            <p className={`text-xs mt-1 ${l.estado === 'LEIDO' ? 'text-acento' : 'text-texto-ter'}`}>
                                                {l.estado === 'LEIDO' ? t('calendario.loTerminaste') : `${t('progreso.pag')} ${l.numPagina}${l.totalPaginas ? ` / ${l.totalPaginas}` : ''}`}
                                            </p>
                                        </div>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            )}
        </div>
    )
}
