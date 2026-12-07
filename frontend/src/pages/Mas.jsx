import { Link, Navigate } from 'react-router-dom'
import {
    Bell, ChatsCircle, Users, Books, Timer, Star, Heart, Quotes, ListBullets, Trophy,
    CalendarBlank, ShieldCheck, GearSix, SignOut, CaretRight,
} from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext'
import { useNotificaciones } from '../context/NotificacionesContext'
import { useTranslation } from 'react-i18next'

// En la app no hay barra superior: aquí está todo lo que se alcanzaba desde sus menús
const GRUPOS = [
    [
        { ruta: '/notificaciones', clave: 'notificaciones', icono: Bell },
        { ruta: '/recomendaciones', clave: 'recomendaciones', icono: ChatsCircle },
        { ruta: '/conexiones', clave: 'conexiones', icono: Users },
    ],
    [
        { ruta: '/perfil?tab=estanteria', clave: 'estanteria', icono: Books },
        { ruta: '/timer', clave: 'sesion', icono: Timer },
        { ruta: '/mis-resenas', clave: 'misResenas', icono: Star },
        { ruta: '/mis-likes', clave: 'meGusta', icono: Heart },
    ],
    [
        { ruta: '/resenas', clave: 'resenas', icono: Star },
        { ruta: '/citas', clave: 'citas', icono: Quotes },
        { ruta: '/listas', clave: 'listas', icono: ListBullets },
        { ruta: '/retos', clave: 'retos', icono: Trophy },
        { ruta: '/calendario', clave: 'calendario', icono: CalendarBlank },
    ],
]

const claseFila = 'w-full flex items-center gap-3 py-3.5 text-texto active:opacity-60'

export default function Mas() {
    const { usuario, logout } = useAuth()
    const { numNoLeidas } = useNotificaciones()
    const { t } = useTranslation()
    if (!usuario) return <Navigate to="/login" />

    const ajustes = [
        ...(usuario.rol === 'ADMIN' ? [{ ruta: '/admin', clave: 'admin', icono: ShieldCheck }] : []),
        { ruta: '/ajustes', clave: 'ajustes', icono: GearSix },
    ]

    return (
        <div className="max-w-xl mx-auto">
            {[...GRUPOS, ajustes].map((grupo, i) => (
                <ul key={i} className="divide-y divide-linea border-b border-linea mb-6">
                    {grupo.map(({ ruta, clave, icono: Icono }) => (
                        <li key={ruta}>
                            <Link to={ruta} className={claseFila}>
                                <Icono size={20} className="text-texto-sec" />
                                <span className="flex-1">{t(`nav.${clave}`)}</span>
                                {clave === 'notificaciones' && numNoLeidas > 0 && (
                                    <span className="min-w-5 h-5 px-1 bg-acento rounded-full flex items-center justify-center text-fondo text-xs font-medium">
                                        {numNoLeidas > 9 ? '9+' : numNoLeidas}
                                    </span>
                                )}
                                <CaretRight size={14} className="text-texto-ter" />
                            </Link>
                        </li>
                    ))}
                </ul>
            ))}
            <button onClick={logout} className={`${claseFila} text-error`}>
                <SignOut size={20} /> {t('nav.cerrarSesion')}
            </button>
        </div>
    )
}
