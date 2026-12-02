import { Suspense } from 'react'
import { Outlet, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import ToastNotificaciones from '../components/ToastNotificaciones'
import { RachaCelebracion } from '../components/Racha'
import Cargando from '../components/Cargando'

export default function MainLayout() {
    return (
        <div className="min-h-screen bg-fondo text-texto">
            <Navbar />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
                <Suspense fallback={<Cargando />}>
                    <Outlet />
                </Suspense>
            </main>
            <footer className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                <nav className="border-t border-linea pt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-texto-ter">
                    <Link to="/privacidad" className="hover:text-texto">Privacidad</Link>
                    <Link to="/terminos" className="hover:text-texto">Términos de uso</Link>
                    <Link to="/aviso-legal" className="hover:text-texto">Aviso legal</Link>
                </nav>
            </footer>
            <ToastNotificaciones />
            <RachaCelebracion />
        </div>
    )
}