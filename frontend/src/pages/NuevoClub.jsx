import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { CaretLeft, ArrowRight, Copy, UsersThree } from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext'
import { useAvisos } from '../context/AvisosContext'
import api from '../api/axios'
import BuscadorLibro from '../components/BuscadorLibro'
import BotonCompartir from '../components/BotonCompartir'
import { URL_PUBLICA } from '../utils/plataforma'
import { useTranslation } from 'react-i18next'

const BOTON = 'btn-primario w-full rounded-full py-3.5 text-base font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-40'
const TARJETA = 'w-full flex items-center justify-between gap-4 rounded-2xl bg-superficie px-5 py-4 font-semibold text-texto active:opacity-70'

function Contador({ n, max }) {
    return <p className="text-right text-xs text-texto-ter mt-1 tabular-nums"><span className="text-texto-sec">{n}</span>/{max}</p>
}

// Crear un club en dos pasos: los datos del club y, ya creado, el enlace para invitar a gente
export default function NuevoClub() {
    const { usuario } = useAuth()
    const { avisar } = useAvisos()
    const { t } = useTranslation()
    const navigate = useNavigate()
    const [nombre, setNombre] = useState('')
    const [descripcion, setDescripcion] = useState('')
    const [esPublico, setEsPublico] = useState(true)
    const [libro, setLibro] = useState(null)
    const [fechaFin, setFechaFin] = useState('')
    const [error, setError] = useState('')
    const [creando, setCreando] = useState(false)
    const [club, setClub] = useState(null)

    if (!usuario) return <Navigate to="/login" />

    const crear = async (e) => {
        e.preventDefault()
        setError(''); setCreando(true)
        try {
            const res = await api.post('/clubs', { nombre, descripcion, esPublico, idlibro: libro?.idlibro, fechaFin: fechaFin || null })
            setClub(res.data)
            window.scrollTo({ top: 0 })
        } catch (err) { setError(err.response?.data?.mensaje || t('clubs.errorCrear')) }
        finally { setCreando(false) }
    }

    const ruta = club && `/clubs/invitacion/${club.codigo}`
    const copiar = async () => {
        try { await navigator.clipboard.writeText(URL_PUBLICA + ruta); avisar(t('club.invitacionCopiada'), 'info') }
        catch { avisar(t('comun.errorCopiar')) }
    }
    const irAlClub = () => navigate(`/clubs/${club.idclub}`, { replace: true })

    return (
        <div className="max-w-md mx-auto min-h-[calc(100dvh-8rem)] flex flex-col">
            <div className="relative flex items-center justify-center h-10 mb-6">
                <button onClick={() => club ? irAlClub() : navigate(-1)} aria-label={t('comun.cerrar')}
                        className="absolute left-0 -ml-2 p-2 text-texto active:opacity-60"><CaretLeft size={24} /></button>
                <div className="flex gap-2" aria-label={t('nuevoClub.paso', { n: club ? 2 : 1 })}>
                    <span className={`w-2 h-2 rounded-full ${club ? 'border border-texto-ter' : 'bg-texto'}`} />
                    <span className={`w-2 h-2 rounded-full ${club ? 'bg-texto' : 'border border-texto-ter'}`} />
                </div>
            </div>

            {!club ? (
                <form onSubmit={crear} className="flex-1 flex flex-col">
                    <h1 className="font-serif font-bold text-4xl leading-tight tracking-tight text-texto mb-8">{t('clubs.nuevo')}</h1>

                    <h2 className="text-lg font-semibold text-texto mb-4">{t('nuevoClub.detalles')}</h2>
                    <label htmlFor="nombre-club" className="block text-sm text-texto-sec">{t('club.nombre')}</label>
                    <input id="nombre-club" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={80} required className="campo-linea" />
                    <Contador n={nombre.length} max={80} />

                    <label htmlFor="descripcion-club" className="block text-sm text-texto-sec mt-4">{t('club.descripcion')} <span className="text-texto-ter">{t('comun.opcional')}</span></label>
                    <textarea id="descripcion-club" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={500} rows={2} className="campo-linea resize-none" />
                    <Contador n={descripcion.length} max={500} />

                    <h2 className="text-lg font-semibold text-texto mt-8 mb-1">{t('clubs.primerLibro')}</h2>
                    <p className="text-sm text-texto-sec mb-3">{t('nuevoClub.primerLibroSub')}</p>
                    <BuscadorLibro elegido={libro} onElegir={setLibro} claseCampo="campo-linea" />
                    {libro && (
                        <div className="mt-4">
                            <label htmlFor="fin-club" className="block text-sm text-texto-sec">{t('clubs.terminarAntes')} <span className="text-texto-ter">{t('comun.opcional')}</span></label>
                            <input id="fin-club" type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} className="campo-linea" />
                        </div>
                    )}

                    <h2 className="text-lg font-semibold text-texto mt-8 mb-3">{t('nuevoClub.privacidad')}</h2>
                    <label className="flex items-center justify-between gap-4 rounded-2xl bg-superficie p-5 cursor-pointer">
                        <span>
                            <span className="block text-texto">{t('nuevoClub.hacerPublico')}</span>
                            <span className="block text-sm text-texto-sec mt-1">{esPublico ? t('nuevoClub.publicoSub') : t('nuevoClub.privadoSub')}</span>
                        </span>
                        <input type="checkbox" role="switch" checked={esPublico} onChange={(e) => setEsPublico(e.target.checked)} className="sr-only peer" />
                        <span aria-hidden className="relative shrink-0 w-12 h-7 rounded-full bg-superficie-alta peer-checked:bg-texto transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-acento
                                     after:absolute after:top-1 after:left-1 after:w-5 after:h-5 after:rounded-full after:bg-texto-sec after:transition-transform peer-checked:after:translate-x-5 peer-checked:after:bg-fondo" />
                    </label>

                    {error && <p className="text-error text-sm mt-4">{error}</p>}
                    <div className="mt-auto pt-10">
                        <button type="submit" disabled={creando || !nombre.trim()} className={BOTON}>
                            {creando ? t('clubs.creando') : <>{t('nuevoClub.continuar')} <ArrowRight size={18} weight="bold" /></>}
                        </button>
                    </div>
                </form>
            ) : (
                <div className="flex-1 flex flex-col">
                    <h1 className="font-serif font-bold text-4xl leading-tight tracking-tight text-texto mb-8">{t('nuevoClub.invitar')}</h1>

                    <h2 className="text-lg font-semibold text-texto">{t('nuevoClub.compartir')}</h2>
                    <p className="text-sm text-texto-sec mt-1 mb-5">{t('nuevoClub.compartirSub', { nombre: club.nombre })}</p>
                    <p className="rounded-2xl border border-dashed border-linea px-5 py-4 text-acento font-medium truncate mb-3">{(URL_PUBLICA + ruta).replace(/^https?:\/\//, '')}</p>
                    <div className="space-y-3">
                        <BotonCompartir titulo={club.nombre} ruta={ruta} conTexto texto={t('nuevoClub.compartirVia')} className={`${TARJETA} flex-row-reverse`} />
                        <button onClick={copiar} className={TARJETA}>{t('nuevoClub.copiar')} <Copy size={20} /></button>
                    </div>

                    <h2 className="text-lg font-semibold text-texto mt-10 flex items-center gap-2"><UsersThree size={20} /> {t('nuevoClub.adminTitulo')}</h2>
                    <p className="text-sm text-texto-sec mt-1">{t('nuevoClub.adminSub')}</p>

                    <div className="mt-auto pt-10">
                        <button onClick={irAlClub} className={BOTON}>{t('nuevoClub.terminar')}</button>
                    </div>
                </div>
            )}
        </div>
    )
}
