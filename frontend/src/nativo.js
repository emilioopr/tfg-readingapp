// Ajustes que solo se aplican dentro de la app móvil (Capacitor)
import { App } from '@capacitor/app'
import { StatusBar, Style } from '@capacitor/status-bar'
import { ES_APP } from './utils/plataforma'

if (ES_APP) {
    // Botón atrás de Android: volver a la pantalla anterior; en la primera, salir
    App.addListener('backButton', ({ canGoBack }) => {
        if (canGoBack) window.history.back()
        else App.exitApp()
    })

    // Enlaces de la web pública que abren la app (invitaciones, libros…): ir a esa ruta dentro de la app
    App.addListener('appUrlOpen', ({ url }) => {
        const { pathname, search } = new URL(url)
        window.location.href = pathname + search
    })

    StatusBar.setStyle({ style: Style.Dark }).catch(() => {})
    StatusBar.setBackgroundColor({ color: '#0F1114' }).catch(() => {})
}
