import { NavLink, useLocation } from 'react-router-dom'
import { House, CalendarBlank, MagnifyingGlass, UsersThree, User } from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from 'react-i18next'
import { EXPLORAR } from '../utils/navegacion'

const PESTANAS = [
    { ruta: '/', clave: 'inicio', icono: House, exacta: true },
    { ruta: '/calendario', clave: 'calendario', icono: CalendarBlank },
    // Buscar incluye todo lo de Explorar: sin texto muestra el catálogo bajo la barra
    { ruta: '/buscar', clave: 'buscar', icono: MagnifyingGlass, tambien: EXPLORAR.map(e => e.ruta) },
    { ruta: '/clubs', clave: 'clubs', icono: UsersThree },
    { ruta: '/perfil', clave: 'perfil', icono: User, tambien: ['/mas'] },
]

export default function BarraInferior() {
    const { usuario } = useAuth()
    const { pathname } = useLocation()
    const { t } = useTranslation()
    if (!usuario) return null

    const activa = (p) => p.exacta ? pathname === p.ruta
        : [p.ruta, ...(p.tambien ?? [])].some(r => pathname === r || pathname.startsWith(r + '/'))

    return (
        <nav aria-label={t('nav.principal')}
             className="barra-inferior lg:hidden fixed bottom-0 inset-x-0 z-40 bg-fondo/95 backdrop-blur border-t border-linea pb-[env(safe-area-inset-bottom)]">
            <ul className="grid grid-cols-5">
                {PESTANAS.map((p) => {
                    const on = activa(p)
                    const Icono = p.icono
                    return (
                        <li key={p.ruta}>
                            {/* Tocar la pestaña en la que ya estás sube al principio, como en las apps */}
                            <NavLink to={p.ruta} aria-current={on ? 'page' : undefined}
                                     onClick={() => { if (on) window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                                     className={`flex flex-col items-center gap-1 pt-2.5 pb-2 text-[11px] active:opacity-60 ${on ? 'text-texto' : 'text-texto-ter'}`}>
                                <Icono size={22} weight={on ? 'fill' : 'regular'} />
                                {t(`nav.${p.clave}`)}
                            </NavLink>
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}
