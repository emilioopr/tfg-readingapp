import { Suspense } from 'react'
import { Outlet, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Navbar from '../components/Navbar'
import ToastNotificaciones from '../components/ToastNotificaciones'
import { RachaCelebracion } from '../components/Racha'
import Cargando from '../components/Cargando'
import BarraInferior from '../components/BarraInferior'
import AvisoVerificacion from '../components/AvisoVerificacion'
import { useAuth } from '../context/AuthContext'

export default function MainLayout() {
    const { usuario } = useAuth()
    const { t } = useTranslation()
    return (
        <div className="min-h-screen bg-fondo text-texto">
            <Navbar />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
                <AvisoVerificacion />
                <Suspense fallback={<Cargando />}>
                    <Outlet />
                </Suspense>
            </main>
            <footer className={`max-w-7xl mx-auto px-4 sm:px-6 py-8 ${usuario ? 'pb-24 lg:pb-8' : ''}`}>
                <nav className="border-t border-linea pt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-texto-ter">
                    <Link to="/privacidad" className="hover:text-texto">{t('nav.privacidad')}</Link>
                    <Link to="/terminos" className="hover:text-texto">{t('nav.terminos')}</Link>
                    <Link to="/aviso-legal" className="hover:text-texto">{t('nav.avisoLegal')}</Link>
                </nav>
            </footer>
            <BarraInferior />
            <ToastNotificaciones />
            <RachaCelebracion />
        </div>
    )
}