import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { Lock, UsersThree, Plus } from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext'
import Portada from '../components/Portada'
import { useDatos } from '../api/consultas'
import { mejorarPortada } from '../utils/portadas'
import { ES_APP } from '../utils/plataforma'
import { useTranslation, Trans } from 'react-i18next'

// Tarjeta grande: arriba la portada del libro que leen sobre su propia imagen difuminada; abajo nombre y datos en píldoras
function TarjetaClub({ club, className = '' }) {
    const { t } = useTranslation()
    const l = club.lecturaActual
    return (
        <Link to={`/clubs/${club.idclub}`} className={`group block rounded-2xl bg-superficie overflow-hidden active:opacity-80 ${className}`}>
            <div className="relative aspect-[4/3] overflow-hidden bg-superficie-alta flex items-center justify-center">
                {l?.portada && <img src={mejorarPortada(l.portada)} alt="" className="absolute inset-0 w-full h-full object-cover scale-125 blur-xl opacity-50" />}
                {l ? <Portada src={l.portada} titulo={l.titulo} className="relative w-[36%] shadow-xl shadow-black/50" elevar={false} />
                   : <UsersThree size={44} className="text-texto-ter" />}
            </div>
            <div className="p-4">
                <p className="font-semibold text-texto leading-snug line-clamp-2 group-hover:text-acento">{club.nombre}</p>
                <div className="flex flex-wrap gap-1.5 mt-3 text-xs text-texto-sec">
                    <span className={PILDORA}><UsersThree size={13} weight="fill" /> {club.numMiembros}</span>
                    {!club.esPublico && <span className={PILDORA}><Lock size={12} weight="fill" /> {t('clubs.privadoCorto')}</span>}
                    {club.miRol === 'ADMIN' && <span className={PILDORA}>{t('clubs.admin')}</span>}
                </div>
                <p className="text-sm text-texto-sec mt-3 line-clamp-1">
                    {l ? <Trans i18nKey="clubs.leyendo" values={{ titulo: l.titulo }} components={{ libro: <span className="text-texto" /> }} /> : club.descripcion || t('clubs.sinLibro')}
                </p>
            </div>
        </Link>
    )
}

const PILDORA = 'inline-flex items-center gap-1 rounded-full bg-superficie-alta px-2.5 py-1'

// Fila de tarjetas que se desliza en horizontal, con la siguiente asomando
function FilaClubs({ titulo, clubs }) {
    if (!clubs.length) return null
    return (
        <section className="mb-10">
            <h2 className="etiqueta mb-4">{titulo}</h2>
            <div className="-mx-4 px-4 scroll-px-4 sm:mx-0 sm:px-0 flex gap-4 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1">
                {clubs.map(c => <TarjetaClub key={c.idclub} club={c} className="w-[72%] sm:w-72 shrink-0 snap-start" />)}
            </div>
        </section>
    )
}

export default function Clubs() {
    const { usuario } = useAuth()
    const { t } = useTranslation()
    const [params, setParams] = useSearchParams()
    const { data: mios } = useDatos(usuario && '/clubs/mios')
    const { data: publicos } = useDatos(usuario && '/clubs')

    if (!usuario) return <Navigate to="/login" />
    const descubrir = publicos?.filter(c => !c.miRol)
    // Si ya estás en algún club, se abre en los tuyos; si no, en descubrir
    const pestana = params.get('ver') ?? (mios?.length ? 'tuyos' : 'descubrir')

    return (
        <div className="max-w-5xl mx-auto">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-2">
                <h1 className={`font-serif leading-none tracking-tight text-texto ${ES_APP ? 'text-4xl' : 'text-4xl sm:text-5xl'}`}>{t('clubs.titulo')}</h1>
                {!ES_APP && <Link to="/clubs/nuevo" className="btn-acento">{t('clubs.crear')}</Link>}
            </div>
            {!ES_APP && <p className="text-texto-sec mb-8">{t('clubs.sub')}</p>}

            <nav className="flex gap-6 border-b border-linea mt-6 mb-6" aria-label={t('clubs.titulo')}>
                {[['descubrir', t('clubs.descubrir')], ['tuyos', t('clubs.tuyos')]].map(([id, texto]) => (
                    <button key={id} onClick={() => setParams({ ver: id }, { replace: true })} aria-current={pestana === id}
                            className={`relative -mb-px pb-3 text-[15px] font-semibold ${pestana === id ? 'text-texto' : 'text-texto-ter'}`}>
                        {texto}
                        {pestana === id && <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-texto" />}
                    </button>
                ))}
            </nav>

            {pestana === 'tuyos' ? (
                mios === undefined ? <p className="text-texto-sec text-sm">{t('comun.cargando')}</p>
                    : mios.length === 0 ? <p className="text-texto-sec text-sm">{t('clubs.sinClubs')}</p>
                    : <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">{mios.map(c => <TarjetaClub key={c.idclub} club={c} />)}</div>
            ) : (
                descubrir === undefined ? <p className="text-texto-sec text-sm">{t('comun.cargando')}</p>
                    : descubrir.length === 0 ? <p className="text-texto-sec text-sm">{t('clubs.sinPublicos')}</p>
                    : <>
                        <FilaClubs titulo={t('clubs.conLibro')} clubs={descubrir.filter(c => c.lecturaActual)} />
                        <FilaClubs titulo={t('clubs.eligiendo')} clubs={descubrir.filter(c => !c.lecturaActual)} />
                    </>
            )}

            {/* En la app, crear club es un botón flotante sobre la barra inferior */}
            {ES_APP && (
                <Link to="/clubs/nuevo" aria-label={t('clubs.crear')}
                        className="fixed left-1/2 -translate-x-1/2 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 w-14 h-14 rounded-full bg-texto text-fondo flex items-center justify-center shadow-xl shadow-black/60 active:scale-95 transition-transform">
                    <Plus size={26} weight="bold" />
                </Link>
            )}
        </div>
    )
}
