import { useState, useEffect, useRef } from 'react'
import { ShieldCheck, Fire } from '@phosphor-icons/react'
import { useRacha } from '../context/RachaContext.jsx'
import Dialogo from './Dialogo'
import { useTranslation } from 'react-i18next'

const HITOS = [7, 30, 100, 365]

const diasSeguidos = (n, t, lang) => n === 1 ? t('racha.primerDia') : t('racha.seguidos', { n: n.toLocaleString(lang) })

export function IconoRacha({ activa = true, size = 18 }) {
    return <Fire aria-hidden size={size} weight={activa ? 'fill' : 'regular'} className={activa ? 'text-acento' : 'text-texto-ter'} />
}

export function Sello({ numero, etiqueta = 'días', className = 'w-20 h-20' }) {
    return (
        <div className={`rounded-full border border-acento/70 flex flex-col items-center justify-center text-acento ${className}`}
             role="img" aria-label={`${numero} ${etiqueta}`}>
            <span className="font-serif text-2xl leading-none">{numero}</span>
            <span className="text-[9px] uppercase tracking-[0.18em] mt-1">{etiqueta}</span>
        </div>
    )
}

export function SemanaRacha({ semana = [] }) {
    const estilo = {
        LEIDO: 'bg-acento',
        PROTEGIDO: 'border border-acento',
        PENDIENTE: 'border border-acento',
        VACIO: 'bg-linea',
        FUTURO: 'border border-linea',
    }
    const { t, i18n } = useTranslation()
    // La inicial del día sale del idioma activo (L M X… / M T W…), no del backend
    const inicial = (fecha) => new Date(fecha + 'T00:00:00').toLocaleDateString(i18n.language, { weekday: 'narrow' })
    return (
        <div className="flex justify-between gap-2">
            {semana.map((d) => (
                <div key={d.fecha} className="flex flex-col items-center gap-1.5" title={t(`racha.${d.estado}`)}>
                    <span className={`text-[11px] ${d.esHoy ? 'text-texto' : 'text-texto-ter'}`}>{inicial(d.fecha)}</span>
                    <span className={`w-2.5 h-2.5 rounded-full ${estilo[d.estado]}`} />
                </div>
            ))}
        </div>
    )
}

export function RachaNavbar() {
    const { racha } = useRacha() || {}
    const { t, i18n } = useTranslation()
    if (!racha) return null
    const n = racha.racha

    return (
        <div className="relative group flex items-center gap-1.5 cursor-default" tabIndex={0}
             aria-label={t('racha.aria', { count: n })}>
            <IconoRacha activa={n > 0} />
            <span className={`font-serif text-lg leading-none ${n > 0 ? 'text-acento' : 'text-texto-ter'}`}>{n}</span>

            <div className="absolute right-0 top-full pt-3 hidden group-hover:block group-focus-within:block z-50">
                <div className="bg-superficie border border-linea rounded p-4 w-64">
                    <p className="font-serif text-xl text-texto leading-tight">
                        {n === 0 ? t('racha.empieza') : diasSeguidos(n, t, i18n.language)}
                    </p>
                    <p className="text-texto-sec text-xs mt-1 mb-4">
                        {racha.hoyCompletado ? t('inicio.hoyLeido') : t('inicio.leeHoy')}
                    </p>
                    <SemanaRacha semana={racha.semana} />
                    <div className="flex justify-between text-xs text-texto-sec mt-4 pt-3 border-t border-linea">
                        <span>{t('racha.mejor')} <span className="text-texto">{racha.mejorRacha}</span></span>
                        <span className="flex items-center gap-1" title={t('racha.protectores')}>
                            <ShieldCheck size={14} className="text-acento" /> {t('racha.deDos', { n: racha.protectores })}
                        </span>
                    </div>
                    <p className="text-texto-ter text-xs leading-snug mt-2">
                        {t('racha.explicacion')}
                    </p>
                </div>
            </div>
        </div>
    )
}

// Racha en la app, encima del calendario: número grande, días de esta semana, mejor racha y protectores
export function TarjetaRacha() {
    const { racha } = useRacha() || {}
    const { t, i18n } = useTranslation()
    if (!racha) return null
    const n = racha.racha
    return (
        <section className="rounded-2xl bg-superficie p-4 mb-6" aria-label={t('racha.aria', { count: n })}>
            <div className="flex items-center gap-3">
                <IconoRacha activa={n > 0} size={34} />
                <span className={`text-4xl font-semibold leading-none tabular-nums ${n > 0 ? 'text-acento' : 'text-texto-ter'}`}>{n}</span>
                <div className="min-w-0">
                    <p className="font-semibold text-texto leading-tight">{n === 0 ? t('racha.empieza') : diasSeguidos(n, t, i18n.language)}</p>
                    <p className="text-xs text-texto-sec mt-0.5">{racha.diasSinLeer ? t('racha.enPausa') : racha.hoyCompletado ? t('inicio.hoyLeido') : t('inicio.leeHoy')}</p>
                </div>
            </div>
            {racha.semana?.length > 0 && <div className="mt-4"><SemanaRacha semana={racha.semana} /></div>}
            <div className="flex justify-between text-xs text-texto-sec mt-4 pt-3 border-t border-linea">
                <span>{t('racha.mejor')} <span className="text-texto">{racha.mejorRacha}</span></span>
                <span className="flex items-center gap-1" title={t('racha.protectores')}>
                    <ShieldCheck size={14} className="text-acento" /> {t('racha.protectores')}: {t('racha.deDos', { n: racha.protectores })}
                </span>
            </div>
        </section>
    )
}

// Si dejaste de leer algún día y tienes protectores, se pregunta si gastarlos o dejar ir la racha
export function DialogoProtector() {
    const { racha, decidir } = useRacha() || {}
    const { t } = useTranslation()
    const [aplazado, setAplazado] = useState(false)
    const [enviando, setEnviando] = useState(false)
    if (!racha?.diasSinLeer || aplazado) return null
    const huecos = racha.diasSinLeer
    const elegir = async (accion) => {
        setEnviando(true)
        try { await decidir(accion) } finally { setEnviando(false) }
    }
    return (
        <Dialogo titulo={t('racha.salvarTitulo', { n: racha.racha, dias: t('racha.dias', { count: racha.racha }) })} onCerrar={() => setAplazado(true)}
                 acciones={<>
                     <button onClick={() => elegir('renunciar')} disabled={enviando} className="btn-texto px-2">{t('racha.dejarIr')}</button>
                     <button onClick={() => elegir('proteger')} disabled={enviando} className="btn-acento inline-flex items-center gap-1.5">
                         <ShieldCheck size={16} weight="fill" /> {t('racha.usarProtector', { count: huecos })}
                     </button>
                 </>}>
            {t('racha.salvarTexto', { count: huecos, p: racha.protectores })}
        </Dialogo>
    )
}

function useContador(desde, hasta, duracion = 900) {
    const [valor, setValor] = useState(hasta)
    const marco = useRef(0)
    useEffect(() => {
        if (desde === hasta) { setValor(hasta); return }
        const inicio = performance.now()
        const paso = (ahora) => {
            const t = Math.min(1, (ahora - inicio) / duracion)
            const suave = 1 - Math.pow(1 - t, 3)
            setValor(Math.round(desde + (hasta - desde) * suave))
            if (t < 1) marco.current = requestAnimationFrame(paso)
        }
        setValor(desde)
        marco.current = requestAnimationFrame(paso)
        return () => cancelAnimationFrame(marco.current)
    }, [desde, hasta, duracion])
    return valor
}

export function RachaCelebracion() {
    const { celebracion, cerrarCelebracion } = useRacha() || {}
    const n = celebracion?.racha ?? 0
    const desde = celebracion?.diaNuevo ? (celebracion.anterior ?? n) : n
    const numero = useContador(desde, n)
    const { t, i18n } = useTranslation()

    useEffect(() => {
        if (!celebracion) return
        const t = setTimeout(cerrarCelebracion, 5000)
        return () => clearTimeout(t)
    }, [celebracion, cerrarCelebracion])

    if (!celebracion) return null
    const esHito = celebracion.diaNuevo && HITOS.includes(n)
    const dias = t('racha.dias', { count: n })
    const frase = esHito
        ? t('racha.hito', { n: n.toLocaleString(i18n.language), dias })
        : celebracion.diaNuevo ? diasSeguidos(n, t, i18n.language) : t('racha.sigues')

    return (
        <div className="fixed top-16 left-0 right-0 z-[60] flex justify-center px-4 pointer-events-none">
            <div onClick={cerrarCelebracion} role="status"
                 className="animate-tira pointer-events-auto cursor-pointer bg-superficie border border-linea border-t-2 border-t-acento rounded px-6 py-5 w-full max-w-sm">
                <div className="flex items-center gap-5">
                    {esHito ? (
                        <Sello numero={numero} etiqueta={dias} className="w-20 h-20 flex-shrink-0" />
                    ) : (
                        <span className="font-serif text-6xl leading-none text-acento tabular-nums w-20 text-center flex-shrink-0">{numero}</span>
                    )}
                    <div className="min-w-0">
                        <p className="font-serif text-xl leading-snug text-texto">{frase}</p>
                        {celebracion.nuevoProtector && (
                            <p className="text-texto-sec text-sm mt-2 flex items-center gap-1.5">
                                <ShieldCheck size={16} className="text-acento" /> {t('racha.nuevoProtector')}
                            </p>
                        )}
                    </div>
                </div>
                {celebracion.semana?.length > 0 && <div className="mt-5"><SemanaRacha semana={celebracion.semana} /></div>}
            </div>
        </div>
    )
}
