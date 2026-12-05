import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
    MagnifyingGlass, ChatsCircle, CaretDown, List, X, User, Users, Bell, Star,
    Heart, GearSix, SignOut, ShieldCheck, Books, Timer,
} from '@phosphor-icons/react'
import { EXPLORAR } from '../utils/navegacion'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { RachaNavbar } from './Racha'
import { useNotificaciones } from '../context/NotificacionesContext'
import { useTranslation } from 'react-i18next'

const DIRECTOS = [
    { ruta: '/clubs', clave: 'clubs' },
    { ruta: '/retos', clave: 'retos' },
    { ruta: '/calendario', clave: 'calendario' },
]

const estaActivo = (e, location) => e.activa ? e.activa(location) : location.pathname.startsWith(e.ruta)

const claseEnlace = ({ isActive }) =>
    `text-sm whitespace-nowrap transition-colors ${isActive ? 'text-acento' : 'text-texto-sec hover:text-texto'}`

function useClicFuera(ref, alSalir) {
    useEffect(() => {
        const manejar = (e) => { if (ref.current && !ref.current.contains(e.target)) alSalir() }
        document.addEventListener('mousedown', manejar)
        return () => document.removeEventListener('mousedown', manejar)
    }, [ref, alSalir])
}

function Buscador({ onBuscar, autoFocus = false, className = '' }) {
    const [texto, setTexto] = useState('')
    const { t } = useTranslation()
    const enviar = (e) => {
        e.preventDefault()
        if (!texto.trim()) return
        onBuscar(texto)
        setTexto('')
    }
    return (
        <form onSubmit={enviar} role="search" className={`relative ${className}`}>
            <MagnifyingGlass aria-hidden size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-texto-ter pointer-events-none" />
            <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} autoFocus={autoFocus}
                   placeholder={t('nav.buscadorPlaceholder')} aria-label={t('nav.buscadorAria')}
                   className="w-full bg-superficie border border-linea rounded pl-9 pr-3 py-1.5 text-sm text-texto placeholder-texto-ter focus:border-acento focus:outline-none" />
        </form>
    )
}

function ElementoMenu({ icono: Icono, children, onClick, peligro = false, extra }) {
    return (
        <button onClick={onClick}
                className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2.5 hover:bg-superficie-alta ${peligro ? 'text-error' : 'text-texto'}`}>
            <Icono aria-hidden size={16} className={peligro ? '' : 'text-texto-sec'} />
            {children}
            {extra}
        </button>
    )
}

function MenuExplorar({ secciones }) {
    const [abierto, setAbierto] = useState(false)
    const ref = useRef()
    const { t } = useTranslation()
    const location = useLocation()
    useClicFuera(ref, useCallback(() => setAbierto(false), []))
    useEffect(() => { setAbierto(false) }, [location.pathname])
    const activo = secciones.some(s => location.pathname.startsWith(s.ruta))

    return (
        <div className="relative" ref={ref}>
            <button onClick={() => setAbierto(v => !v)} aria-expanded={abierto} aria-haspopup="true"
                    className={`flex items-center gap-1 text-sm transition-colors ${activo ? 'text-acento' : 'text-texto-sec hover:text-texto'}`}>
                {t('nav.explorar')} <CaretDown aria-hidden size={12} className={`transition-transform duration-200 ${abierto ? 'rotate-180' : ''}`} />
            </button>
            {abierto && (
                <div className="absolute left-0 top-9 bg-superficie border border-linea rounded w-80 p-2 z-50">
                    {secciones.map(({ ruta, clave, icono: Icono }) => (
                        <Link key={ruta} to={ruta} className="flex gap-3 p-3 rounded hover:bg-superficie-alta group">
                            <Icono size={20} className="text-texto-sec group-hover:text-acento shrink-0 mt-0.5" />
                            <span>
                                <span className="block text-sm text-texto">{t(`nav.${clave}`)}</span>
                                <span className="block text-xs text-texto-sec mt-0.5">{t(`nav.${clave}Desc`)}</span>
                            </span>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}

export default function Navbar() {
    const { usuario, logout } = useAuth()
    const { t } = useTranslation()
    const [avatar, setAvatar] = useState(null)
    const [menuAbierto, setMenuAbierto] = useState(false)
    const [menuMovilAbierto, setMenuMovilAbierto] = useState(false)
    const [buscadorMovil, setBuscadorMovil] = useState(false)
    const { numNoLeidas: noLeidas } = useNotificaciones()
    const menuRef = useRef()
    const navigate = useNavigate()
    const location = useLocation()

    useEffect(() => {
        setMenuMovilAbierto(false)
        setBuscadorMovil(false)
    }, [location.pathname])

    useClicFuera(menuRef, useCallback(() => setMenuAbierto(false), []))

    const cargarAvatar = useCallback(async () => {
        try {
            const res = await api.get(`/usuarios/${usuario.id}`)
            setAvatar(res.data.avatar)
        } catch (err) {
            console.error('Error cargando avatar:', err)
        }
    }, [usuario])

    useEffect(() => {
        if (usuario) cargarAvatar()
    }, [cargarAvatar, usuario])

    const buscar = (texto) => navigate(`/buscar?q=${encodeURIComponent(texto)}`)

    const irA = (ruta) => {
        setMenuAbierto(false)
        navigate(ruta)
    }

    const explorar = EXPLORAR.filter(e => usuario || e.publica)
    const directos = usuario ? DIRECTOS : []

    return (
        <nav className="bg-fondo border-b border-linea sticky top-0 z-50 px-4 sm:px-6">
            <div className="max-w-7xl mx-auto h-14 flex items-center gap-7">
                <Link to="/" className="flex items-center gap-2 flex-shrink-0 text-texto hover:text-texto" aria-label={t('nav.inicioAria')}>
                    <img src="/favicon.svg" alt="" className="w-7 h-7" />
                    <span className="font-serif text-2xl leading-none tracking-tight">Bookmark</span>
                </Link>

                <div className="hidden lg:flex items-center gap-6">
                    <MenuExplorar secciones={explorar} />
                    {directos.map((e) => (
                        <Link key={e.ruta} to={e.ruta} aria-current={estaActivo(e, location) ? 'page' : undefined}
                              className={claseEnlace({ isActive: estaActivo(e, location) })}>{t(`nav.${e.clave}`)}</Link>
                    ))}
                </div>

                <div className="ml-auto flex items-center gap-4 sm:gap-5 min-w-0">
                    <Buscador onBuscar={buscar} className="hidden lg:block w-52 xl:w-72" />
                    {!usuario && (
                        <button onClick={() => setBuscadorMovil(v => !v)} className="lg:hidden text-texto-sec hover:text-texto"
                                aria-label={t('nav.buscar')} aria-expanded={buscadorMovil}>
                            <MagnifyingGlass size={20} />
                        </button>
                    )}

                    {usuario ? (
                        <>
                            {/* En el inicio la racha ya se ve en grande */}
                            {location.pathname !== '/' && <RachaNavbar />}

                            <Link to="/recomendaciones" className="text-texto-sec hover:text-texto" title={t('nav.recomendaciones')} aria-label={t('nav.recomendaciones')}>
                                <ChatsCircle size={20} />
                            </Link>

                            <div className="relative" ref={menuRef}>
                                <button onClick={() => setMenuAbierto(v => !v)} aria-expanded={menuAbierto} aria-label={t('nav.tuMenu')}
                                        className="flex items-center gap-1 relative">
                                    {avatar ? (
                                        <img src={avatar} alt={usuario.nombre} className="w-8 h-8 rounded-full object-cover" />
                                    ) : (
                                        <span className="w-8 h-8 bg-superficie border border-linea rounded-full flex items-center justify-center text-texto-sec text-sm font-serif">
                                            {usuario.nombre?.charAt(0).toUpperCase()}
                                        </span>
                                    )}
                                    {noLeidas > 0 && (
                                        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-acento rounded-full border-2 border-fondo" />
                                    )}
                                    <CaretDown aria-hidden size={12} className={`hidden sm:block text-texto-sec transition-transform duration-200 ${menuAbierto ? 'rotate-180' : ''}`} />
                                </button>

                                {menuAbierto && (
                                    <div className="absolute right-0 top-11 bg-superficie border border-linea rounded w-60 py-1 z-50 max-h-[calc(100vh-5rem)] overflow-y-auto">
                                        <div className="px-4 py-3 border-b border-linea mb-1">
                                            <p className="text-texto text-sm truncate">{usuario.nombre}</p>
                                            <p className="text-texto-ter text-xs truncate">{usuario.email}</p>
                                        </div>
                                        <ElementoMenu icono={User} onClick={() => irA('/perfil')}>{t('nav.perfil')}</ElementoMenu>
                                        <ElementoMenu icono={Bell} onClick={() => irA('/notificaciones')}
                                                      extra={noLeidas > 0 && (
                                                          <span className="ml-auto min-w-5 h-5 px-1 bg-acento rounded-full flex items-center justify-center text-fondo text-xs font-medium">
                                                              {noLeidas > 9 ? '9+' : noLeidas}
                                                          </span>
                                                      )}>
                                            {t('nav.notificaciones')}
                                        </ElementoMenu>
                                        <ElementoMenu icono={Users} onClick={() => irA('/conexiones')}>{t('nav.conexiones')}</ElementoMenu>
                                        <div className="border-t border-linea my-1" />
                                        <ElementoMenu icono={Books} onClick={() => irA('/perfil?tab=estanteria')}>{t('nav.estanteria')}</ElementoMenu>
                                        <ElementoMenu icono={Timer} onClick={() => irA('/timer')}>{t('nav.sesion')}</ElementoMenu>
                                        <ElementoMenu icono={Star} onClick={() => irA('/mis-resenas')}>{t('nav.misResenas')}</ElementoMenu>
                                        <ElementoMenu icono={Heart} onClick={() => irA('/mis-likes')}>{t('nav.meGusta')}</ElementoMenu>
                                        <div className="border-t border-linea my-1" />
                                        {usuario.rol === 'ADMIN' && (
                                            <ElementoMenu icono={ShieldCheck} onClick={() => irA('/admin')}>{t('nav.admin')}</ElementoMenu>
                                        )}
                                        <ElementoMenu icono={GearSix} onClick={() => irA('/ajustes')}>{t('nav.ajustes')}</ElementoMenu>
                                        <ElementoMenu icono={SignOut} peligro onClick={() => { setMenuAbierto(false); logout() }}>
                                            {t('nav.cerrarSesion')}
                                        </ElementoMenu>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-texto-sec hover:text-texto text-sm whitespace-nowrap">{t('nav.iniciarSesion')}</Link>
                            <Link to="/registro" className="hidden sm:inline-block bg-texto hover:bg-texto/90 text-fondo px-4 py-1.5 rounded text-sm">
                                {t('nav.crearCuenta')}
                            </Link>
                        </>
                    )}

                    <button onClick={() => setMenuMovilAbierto(v => !v)} className="lg:hidden text-texto-sec hover:text-texto"
                            aria-label={t('nav.masSecciones')} aria-expanded={menuMovilAbierto}>
                        {menuMovilAbierto ? <X size={22} /> : <List size={22} />}
                    </button>
                </div>
            </div>

            {buscadorMovil && (
                <div className="lg:hidden max-w-7xl mx-auto pb-3">
                    <Buscador onBuscar={buscar} autoFocus />
                </div>
            )}

            {menuMovilAbierto && (
                <div className="lg:hidden max-w-7xl mx-auto pb-3 pt-2 border-t border-linea grid grid-cols-2 gap-x-4">
                    {[...explorar, ...directos].map((e) => (
                        <Link key={e.ruta} to={e.ruta} className={`py-2.5 ${claseEnlace({ isActive: estaActivo(e, location) })}`}>{t(`nav.${e.clave}`)}</Link>
                    ))}
                    {!usuario && (
                        <Link to="/registro" className="sm:hidden py-2.5 text-sm text-acento">{t('nav.crearCuenta')}</Link>
                    )}
                </div>
            )}
        </nav>
    )
}
