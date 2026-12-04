import { useState, useEffect } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Lock, UsersThree } from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import Portada from '../components/Portada'
import BuscadorLibro from '../components/BuscadorLibro'
import { useTranslation, Trans } from 'react-i18next'

function TarjetaClub({ club }) {
    const { t } = useTranslation()
    const l = club.lecturaActual
    return (
        <Link to={`/clubs/${club.idclub}`} className="group flex gap-4 border border-linea rounded p-4 hover:border-texto-ter">
            {l ? <Portada src={l.portada} titulo={l.titulo} className="w-14 shrink-0" />
               : <span className="w-14 h-20 shrink-0 rounded-sm bg-superficie-alta flex items-center justify-center text-texto-ter"><UsersThree size={22} /></span>}
            <div className="min-w-0">
                <p className="font-serif text-xl text-texto leading-tight group-hover:text-acento truncate">{club.nombre}</p>
                <p className="text-texto-sec text-xs mt-1 flex items-center gap-1.5">
                    {!club.esPublico && <Lock size={11} />}
                    {t('comun.miembros', { count: club.numMiembros })}
                    {club.miRol === 'ADMIN' && t('clubs.administras')}
                </p>
                <p className="text-texto-sec text-sm mt-2 line-clamp-2">
                    {l ? <Trans i18nKey="clubs.leyendo" values={{ titulo: l.titulo }} components={{ libro: <span className="text-texto" /> }} /> : club.descripcion || t('clubs.sinLibro')}
                </p>
            </div>
        </Link>
    )
}

function CrearClub({ onCancelar }) {
    const navigate = useNavigate()
    const { t } = useTranslation()
    const [nombre, setNombre] = useState('')
    const [descripcion, setDescripcion] = useState('')
    const [esPublico, setEsPublico] = useState(true)
    const [libro, setLibro] = useState(null)
    const [fechaFin, setFechaFin] = useState('')
    const [error, setError] = useState('')
    const [creando, setCreando] = useState(false)

    const crear = async (e) => {
        e.preventDefault()
        setError(''); setCreando(true)
        try {
            const res = await api.post('/clubs', { nombre, descripcion, esPublico, idlibro: libro?.idlibro, fechaFin: fechaFin || null })
            navigate(`/clubs/${res.data.idclub}`)
        } catch (err) { setError(err.response?.data?.mensaje || t('clubs.errorCrear')) }
        finally { setCreando(false) }
    }

    return (
        <form onSubmit={crear} className="border border-linea rounded p-5 mb-10 space-y-4 max-w-xl">
            <h2 className="font-serif text-2xl text-texto">{t('clubs.nuevo')}</h2>
            <div>
                <label htmlFor="nombre-club" className="etiqueta block mb-2">{t('club.nombre')}</label>
                <input id="nombre-club" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={80} required className="campo" />
            </div>
            <div>
                <label htmlFor="descripcion-club" className="etiqueta block mb-2">{t('club.descripcion')} <span className="normal-case text-texto-ter">{t('comun.opcional')}</span></label>
                <textarea id="descripcion-club" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={500} rows={2} className="campo" />
            </div>
            <fieldset className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <legend className="etiqueta mb-2">{t('clubs.quien')}</legend>
                <label className="flex items-center gap-2 text-texto"><input type="radio" checked={esPublico} onChange={() => setEsPublico(true)} className="accent-texto" /> {t('clubs.publico')}</label>
                <label className="flex items-center gap-2 text-texto"><input type="radio" checked={!esPublico} onChange={() => setEsPublico(false)} className="accent-texto" /> {t('clubs.privado')}</label>
            </fieldset>
            <div>
                <p className="etiqueta mb-2">{t('clubs.primerLibro')} <span className="normal-case text-texto-ter">{t('clubs.primerLibroOpcional')}</span></p>
                <BuscadorLibro elegido={libro} onElegir={setLibro} />
            </div>
            {libro && (
                <div>
                    <label htmlFor="fin-club" className="etiqueta block mb-2">{t('clubs.terminarAntes')} <span className="normal-case text-texto-ter">{t('comun.opcional')}</span></label>
                    <input id="fin-club" type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} className="campo w-auto" />
                </div>
            )}
            {error && <p className="text-error text-sm">{error}</p>}
            <div className="flex gap-3">
                <button type="submit" disabled={creando} className="btn-acento">{creando ? t('clubs.creando') : t('clubs.crear')}</button>
                <button type="button" onClick={onCancelar} className="btn-texto px-2">{t('comun.cancelar')}</button>
            </div>
        </form>
    )
}

export default function Clubs() {
    const { usuario } = useAuth()
    const { t } = useTranslation()
    const [mios, setMios] = useState(null)
    const [publicos, setPublicos] = useState(null)
    const [creando, setCreando] = useState(false)

    useEffect(() => {
        if (!usuario) return
        api.get('/clubs/mios').then(r => setMios(r.data)).catch(() => setMios([]))
        api.get('/clubs').then(r => setPublicos(r.data)).catch(() => setPublicos([]))
    }, [usuario])

    if (!usuario) return <Navigate to="/login" />
    const descubrir = publicos?.filter(c => !c.miRol) ?? null

    return (
        <div className="max-w-5xl mx-auto">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-2">
                <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto">{t('clubs.titulo')}</h1>
                {!creando && <button onClick={() => setCreando(true)} className="btn-acento">{t('clubs.crear')}</button>}
            </div>
            <p className="text-texto-sec mb-8">{t('clubs.sub')}</p>

            {creando && <CrearClub onCancelar={() => setCreando(false)} />}

            <section className="mb-12">
                <h2 className="etiqueta mb-4">{t('clubs.tuyos')}</h2>
                {mios === null ? <p className="text-texto-sec text-sm">{t('comun.cargando')}</p>
                    : mios.length === 0 ? <p className="text-texto-sec text-sm">{t('clubs.sinClubs')}</p>
                    : <div className="grid sm:grid-cols-2 gap-4">{mios.map(c => <TarjetaClub key={c.idclub} club={c} />)}</div>}
            </section>

            <section>
                <h2 className="etiqueta mb-4">{t('clubs.descubrir')}</h2>
                {descubrir === null ? <p className="text-texto-sec text-sm">{t('comun.cargando')}</p>
                    : descubrir.length === 0 ? <p className="text-texto-sec text-sm">{t('clubs.sinPublicos')}</p>
                    : <div className="grid sm:grid-cols-2 gap-4">{descubrir.map(c => <TarjetaClub key={c.idclub} club={c} />)}</div>}
            </section>
        </div>
    )
}
