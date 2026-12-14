import { Suspense, useEffect } from 'react'
import { Outlet, Link, useLocation, useNavigationType } from 'react-router-dom'
import { ES_APP } from '../utils/plataforma'
import { useTranslation } from 'react-i18next'
import Navbar from '../components/Navbar'
import ToastNotificaciones from '../components/ToastNotificaciones'
import { RachaCelebracion, DialogoProtector } from '../components/Racha'
import Cargando from '../components/Cargando'
import BarraInferior from '../components/BarraInferior'
import AvisoVerificacion from '../components/AvisoVerificacion'
import { useAuth } from '../context/AuthContext'

export default function MainLayout() {
    const { usuario } = useAuth()
    const { t } = useTranslation()
    const { pathname } = useLocation()
    const tipoNavegacion = useNavigationType()

    // Una pantalla nueva empieza arriba; al volver atrás (POP) el navegador recupera la posición
    useEffect(() => {
        if (tipoNavegacion !== 'POP') window.scrollTo(0, 0)
    }, [pathname, tipoNavegacion])

    // Pasos de creación a pantalla completa, sin la barra inferior
    const pantallaCompleta = ['/clubs/nuevo', '/crear-reto', '/crear-lista'].includes(pathname) || /^\/libro\/\d+\/resena$/.test(pathname)

    return (
        <div className="min-h-screen bg-fondo text-texto">
            {/* En la app la navegación va en la barra inferior; lo demás está en /mas (desde el perfil) */}
            {!ES_APP && <Navbar />}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
                <AvisoVerificacion />
                <Suspense fallback={<Cargando />}>
                    <Outlet />
                </Suspense>
            </main>
            {/* En la app no hay pie de página: los enlaces legales están en Ajustes */}
            {ES_APP ? (
                usuario && !pantallaCompleta && <div className="h-20 lg:hidden" />
            ) : (
                <footer className={`max-w-7xl mx-auto px-4 sm:px-6 py-8 ${usuario ? 'pb-24 lg:pb-8' : ''}`}>
                    <nav className="border-t border-linea pt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-texto-ter">
                        <Link to="/privacidad" className="hover:text-texto">{t('nav.privacidad')}</Link>
                        <Link to="/terminos" className="hover:text-texto">{t('nav.terminos')}</Link>
                        <Link to="/aviso-legal" className="hover:text-texto">{t('nav.avisoLegal')}</Link>
                    </nav>
                </footer>
            )}
            {!pantallaCompleta && <BarraInferior />}
            <ToastNotificaciones />
            <RachaCelebracion />
            <DialogoProtector />
        </div>
    )
}