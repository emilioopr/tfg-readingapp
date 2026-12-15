import { useState, useEffect, useCallback } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { Lightning, CaretLeft } from '@phosphor-icons/react'
import { TarjetaInterruptor } from '../components/Formulario'
import Portada from '../components/Portada'
import { fraseRitmo } from '../utils/ritmo'
import { formatoMedia } from '../utils/notas'
import { ETIQUETAS, nombreEtiqueta } from '../utils/etiquetas'
import { useAvisos } from '../context/AvisosContext'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from 'react-i18next'

export default function CrearResena() {
    const { avisarCarga } = useAvisos()
    const { t } = useTranslation()
    const { idlibro } = useParams()
    const [searchParams] = useSearchParams()
    const idresena = searchParams.get('editar')
    const esEdicion = !!idresena
    const navigate = useNavigate()
    const [libro, setLibro] = useState(null)
    const { usuario } = useAuth()
    const [lectura, setLectura] = useState(null)
    const [texto, setTexto] = useState('')
    const [puntuacion, setPuntuacion] = useState(0)
    const [hoverPuntuacion, setHoverPuntuacion] = useState(0)
    const [bloqueadoEstrellas, setBloqueadoEstrellas] = useState(false)
    const [ritmo, setRitmo] = useState(0)
    const [hoverRitmo, setHoverRitmo] = useState(0)
    const [bloqueadoRitmo, setBloqueadoRitmo] = useState(false)
    const [etiquetas, setEtiquetas] = useState([])
    const [esPublica, setEsPublica] = useState(true)
    const [tieneSpoiler, setTieneSpoiler] = useState(false)
    const [leidoPreviamente, setLeidoPreviamente] = useState(false)
    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)

    const cargarLibro = useCallback(async () => {
        try { const res = await api.get(`/libros/${idlibro}`); setLibro(res.data) }
        catch (err) { console.error('Error:', err); avisarCarga(err, t('errores.libro')) }
    }, [avisarCarga, idlibro, t])

    const cargarResena = useCallback(async () => {
        try {
            const res = await api.get(`/resenas/${idresena}`)
            const r = res.data
            setTexto(r.texto || '')
            setPuntuacion(r.puntuacion || 0)
            setBloqueadoEstrellas(true)
            setRitmo(r.ritmo || 0)
            setBloqueadoRitmo(r.ritmo > 0)
            setEtiquetas(r.etiquetas || [])
            setEsPublica(r.esPublica)
            setTieneSpoiler(r.tieneSpoiler)
            setLeidoPreviamente(r.leidopreviamente || false)
        } catch (err) { console.error('Error:', err); avisarCarga(err, t('errores.resenaEditar')) }
    }, [avisarCarga, idresena, t])

    const cargarValoracion = useCallback(async () => {
        try {
            const res = await api.get(`/valoraciones/libro/${idlibro}/mia`)
            if (res.status === 200 && res.data?.puntuacion) {
                setPuntuacion(Number(res.data.puntuacion))
                setBloqueadoEstrellas(true)
            }
        } catch (err) { console.error('Error:', err) }
    }, [idlibro])

    useEffect(() => { cargarLibro() }, [cargarLibro, idlibro])
    // Tu última lectura del libro, para enseñar la edición que leíste
    useEffect(() => {
        if (!usuario) return
        api.get(`/seguimientos/usuario/${usuario.id}/libro/${idlibro}`).then(res => setLectura((res.data || []).at(-1) || null)).catch(() => {})
    }, [usuario, idlibro])
    const datosEdicion = lectura && [lectura.idExternoEdicion && lectura.editorialEdicion, lectura.idExternoEdicion && lectura.anioEdicion,
        lectura.totalPaginas && t('comun.pags', { n: lectura.totalPaginas })].filter(Boolean).join(' · ')
    useEffect(() => { if (esEdicion) cargarResena(); else cargarValoracion() }, [cargarResena, cargarValoracion, esEdicion, idresena])

    const soloPuntuar = async () => {
        setError('')
        if (puntuacion === 0) { setError(t('crearResena.eligePuntuacion')); return }
        if (enviando) return
        setEnviando(true)
        try {
            await api.put(`/valoraciones/libro/${idlibro}`, { puntuacion })
            navigate(`/libro/${idlibro}`)
        } catch (err) { setError(err.response?.data?.mensaje || t('crearResena.errorPuntuacion')); setEnviando(false) }
    }

    const toggleEtiqueta = (et) => { setEtiquetas(prev => prev.includes(et) ? prev.filter(e => e !== et) : [...prev, et]) }

    const handleSubmit = async (e) => {
        e.preventDefault(); setError('')
        if (puntuacion === 0) { setError(t('crearResena.puntuacionObligatoria')); return }
        if (ritmo === 0) { setError(t('crearResena.ritmoObligatorio')); return }
        if (enviando) return
        setEnviando(true)
        try {
            if (esEdicion) {
                await api.put(`/resenas/${idresena}`, { texto, puntuacion, ritmo, etiquetas, esPublica, tieneSpoiler })
                navigate(`/resena/${idresena}`)
            } else {
                const res = await api.post('/resenas', { texto, puntuacion, ritmo, etiquetas, esPublica, tieneSpoiler, leidopreviamente: leidoPreviamente, idlibro: parseInt(idlibro) })
                navigate(`/resena/${res.data.idresena}`, { replace: true, state: { compartir: true } })
            }
        } catch (err) { setError(err.response?.data?.mensaje || (esEdicion ? t('crearResena.errorActualizar') : t('crearResena.errorCrear'))); setEnviando(false) }
    }

    const handleClickEstrella = (estrella, esMitadIzquierda) => {
        const valor = esMitadIzquierda ? estrella - 0.5 : estrella
        if (bloqueadoEstrellas && valor === puntuacion) setBloqueadoEstrellas(false)
        else { setPuntuacion(valor); setBloqueadoEstrellas(true) }
    }
    const handleHoverEstrella = (estrella, esMitadIzquierda) => {
        if (!bloqueadoEstrellas) setHoverPuntuacion(esMitadIzquierda ? estrella - 0.5 : estrella)
    }
    const teclaEstrellas = (e) => {
        const pasos = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }
        let valor = null
        if (e.key in pasos) valor = Math.min(5, Math.max(0.5, (puntuacion || 0) + pasos[e.key]))
        else if (e.key === 'Home') valor = 0.5
        else if (e.key === 'End') valor = 5
        if (valor == null) return
        e.preventDefault()
        setPuntuacion(valor); setBloqueadoEstrellas(true); setHoverPuntuacion(0)
    }
    const renderEstrellas = () => {
        const activa = bloqueadoEstrellas ? puntuacion : (hoverPuntuacion || puntuacion)
        return [1, 2, 3, 4, 5].map((estrella) => {
            let fill = 'empty'
            if (activa >= estrella) fill = 'full'
            else if (activa >= estrella - 0.5) fill = 'half'
            return (
                <span key={estrella} className="relative inline-block cursor-pointer select-none" onMouseLeave={() => { if (!bloqueadoEstrellas) setHoverPuntuacion(0) }}>
          <span className="absolute inset-0 w-1/2 overflow-hidden z-10" onClick={() => handleClickEstrella(estrella, true)} onMouseEnter={() => handleHoverEstrella(estrella, true)} />
          <span className="absolute inset-0 left-1/2 w-1/2 z-10" onClick={() => handleClickEstrella(estrella, false)} onMouseEnter={() => handleHoverEstrella(estrella, false)} />
                    {/* Estrella gris de base y encima la blanca recortada al 0, 50 o 100 % */}
                    <span className="text-texto-ter">★</span>
                    <span aria-hidden className={`absolute inset-y-0 left-0 overflow-hidden text-texto ${fill === 'full' ? 'w-full' : fill === 'half' ? 'w-1/2' : 'w-0'}`}>★</span>
        </span>
            )
        })
    }
    const handleClickRayo = (valor) => {
        if (bloqueadoRitmo && valor === ritmo) setBloqueadoRitmo(false)
        else { setRitmo(valor); setBloqueadoRitmo(true) }
    }
    const handleHoverRayo = (valor) => { if (!bloqueadoRitmo) setHoverRitmo(valor) }
    const renderRayos = () => {
        const activo = bloqueadoRitmo ? ritmo : (hoverRitmo || ritmo)
        return [1, 2, 3].map((r) => (
            <button key={r} type="button" onClick={() => handleClickRayo(r)} onMouseEnter={() => handleHoverRayo(r)}
                    onMouseLeave={() => { if (!bloqueadoRitmo) setHoverRitmo(0) }}
                    aria-label={t('crearResena.ritmoAria', { r, frase: fraseRitmo(r).toLowerCase() })} aria-pressed={ritmo === r}
                    className={`select-none px-1 py-1 rounded transition-colors ${activo >= r ? 'text-texto' : 'text-texto-ter'}`}>
                <Lightning size={26} weight={activo >= r ? 'fill' : 'light'} />
            </button>
        ))
    }

    const claseChip = (activa) => `rounded-full border px-3.5 py-1.5 text-sm ${activa ? 'border-texto bg-texto text-fondo font-semibold' : 'border-linea text-texto-sec active:text-texto hover:text-texto'}`

    return (
        <form onSubmit={handleSubmit} className="max-w-md mx-auto min-h-[calc(100dvh-8rem)] flex flex-col">
            <div className="h-10 mb-6 flex items-center">
                <button type="button" onClick={() => navigate(-1)} aria-label={t('comun.cerrar')}
                        className="-ml-2 p-2 text-texto active:opacity-60"><CaretLeft size={24} /></button>
            </div>
            <h1 className="font-serif font-bold text-4xl leading-tight tracking-tight text-texto mb-6">{esEdicion ? t('crearResena.editar') : t('crearResena.escribir')}</h1>

            {libro && (
                <div className="flex items-center gap-4 mb-8">
                    <Portada src={lectura?.portadaLibro || libro.portada} titulo={libro.titulo} autor={libro.nombreAutor} id={libro.idlibro} elevar={false} className="w-20 shrink-0" />
                    <div className="min-w-0">
                        <p className="text-xl font-semibold text-texto leading-snug line-clamp-3">{libro.titulo}</p>
                        <p className="text-texto-sec truncate mt-0.5">{libro.nombreAutor}</p>
                        {datosEdicion && <p className="text-sm text-texto-ter mt-1">{datosEdicion}</p>}
                    </div>
                </div>
            )}

            <h2 className="text-lg font-semibold text-texto mb-2">{t('crearResena.puntuacion')}</h2>
            <div className="flex items-center gap-1">
                <div role="slider" tabIndex={0} aria-label={t('crearResena.puntuacion')} aria-valuemin={0.5} aria-valuemax={5} aria-valuenow={puntuacion || undefined}
                     aria-valuetext={puntuacion ? t('puntuar.deCinco', { nota: formatoMedia(puntuacion) }) : t('crearResena.sinPuntuar')}
                     onKeyDown={teclaEstrellas} className="flex items-center gap-1.5 rounded text-[2.5rem] leading-none">{renderEstrellas()}</div>
                {puntuacion > 0 && <span className="ml-3 text-2xl font-bold text-texto tabular-nums">{formatoMedia(puntuacion)}</span>}
            </div>

            <h2 className="text-lg font-semibold text-texto mt-8 mb-2">{t('libro.ritmo')}</h2>
            <div className="flex items-center gap-1">{renderRayos()}{ritmo > 0 && <span className="ml-3 text-texto-sec text-sm">{fraseRitmo(ritmo)}</span>}</div>

            <h2 className="text-lg font-semibold text-texto mt-8 mb-3">{t('libro.ambiente')}</h2>
            <div className="flex flex-wrap gap-2">
                {ETIQUETAS.map((et) => (
                    <button key={et} type="button" onClick={() => toggleEtiqueta(et)} aria-pressed={etiquetas.includes(et)}
                            className={claseChip(etiquetas.includes(et))}>{nombreEtiqueta(et)}</button>
                ))}
            </div>

            <h2 className="text-lg font-semibold text-texto mt-8 mb-1">{t('crearResena.tuResena')} <span className="text-sm font-normal text-texto-ter">{t('comun.opcional')}</span></h2>
            <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={6} aria-label={t('crearResena.tuResena')}
                      className="campo-linea resize-none leading-relaxed" placeholder={t('puntuar.queTalSi')} />

            <div className="space-y-2.5 mt-8">
                <TarjetaInterruptor titulo={t('crearResena.publica')} activo={esPublica} onCambiar={setEsPublica}
                                    texto={esPublica ? t('crearResena.publicaSub') : t('crearResena.privadaSub')} />
                <TarjetaInterruptor titulo={t('crearResena.spoilers')} activo={tieneSpoiler} onCambiar={setTieneSpoiler} texto={t('crearResena.spoilersSub')} />
                {!esEdicion && <TarjetaInterruptor titulo={t('crearResena.relectura')} activo={leidoPreviamente} onCambiar={setLeidoPreviamente} />}
            </div>

            {error && <p className="text-error text-sm mt-4">{error}</p>}
            <div className="mt-auto pt-10 space-y-2">
                <button type="submit" disabled={enviando} className="btn-primario w-full rounded-full py-3.5 text-base font-semibold disabled:opacity-40">
                    {enviando ? t('comun.guardando') : esEdicion ? t('crearResena.guardarCambios') : t('crearResena.publicar')}
                </button>
                {!esEdicion && (
                    <button type="button" onClick={soloPuntuar} disabled={enviando}
                            className="w-full py-3 text-sm font-semibold text-texto-sec active:text-texto hover:text-texto disabled:opacity-40">
                        {t('crearResena.soloPuntuar')}
                    </button>
                )}
            </div>
        </form>
    )
}
