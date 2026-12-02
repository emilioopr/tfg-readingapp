import { NavLink, useLocation } from 'react-router-dom'
import { House, Compass, MagnifyingGlass, UsersThree, User } from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext'
import { EXPLORAR } from '../utils/navegacion'

const PESTANAS = [
    { ruta: '/', nombre: 'Inicio', icono: House, exacta: true },
    { ruta: '/catalogo', nombre: 'Explorar', icono: Compass, tambien: EXPLORAR.map(e => e.ruta) },
    { ruta: '/buscar', nombre: 'Buscar', icono: MagnifyingGlass },
    { ruta: '/clubs', nombre: 'Clubs', icono: UsersThree },
    { ruta: '/perfil', nombre: 'Perfil', icono: User },
]

export default function BarraInferior() {
    const { usuario } = useAuth()
    const { pathname } = useLocation()
    if (!usuario) return null

    const activa = (p) => p.exacta ? pathname === p.ruta
        : [p.ruta, ...(p.tambien ?? [])].some(r => pathname === r || pathname.startsWith(r + '/'))

    return (
        <nav aria-label="Navegación principal"
             className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-fondo/95 backdrop-blur border-t border-linea pb-[env(safe-area-inset-bottom)]">
            <ul className="grid grid-cols-5">
                {PESTANAS.map((p) => {
                    const on = activa(p)
                    const Icono = p.icono
                    return (
                        <li key={p.ruta}>
                            <NavLink to={p.ruta} aria-current={on ? 'page' : undefined}
                                     className={`flex flex-col items-center gap-1 pt-2.5 pb-2 text-[11px] ${on ? 'text-texto' : 'text-texto-ter'}`}>
                                <Icono size={22} weight={on ? 'fill' : 'regular'} />
                                {p.nombre}
                            </NavLink>
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}
