// Ajustes que solo se aplican dentro de la app móvil (Capacitor)
import { App } from '@capacitor/app'
import { StatusBar, Style } from '@capacitor/status-bar'
import { Keyboard } from '@capacitor/keyboard'
import { ES_APP } from './utils/plataforma'

if (ES_APP) {
    // Estilos solo de la app (index.css, bloque html.app)
    document.documentElement.classList.add('app')

    // Con el teclado abierto se oculta la barra inferior, que si no sube pegada al teclado
    Keyboard.addListener('keyboardWillShow', () => document.documentElement.classList.add('teclado'))
    Keyboard.addListener('keyboardWillHide', () => document.documentElement.classList.remove('teclado'))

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

    // Quita la pantalla de arranque (index.html) tras un momento, con un fundido
    const splash = document.getElementById('splash')
    if (splash) setTimeout(() => { splash.style.opacity = '0'; setTimeout(() => splash.remove(), 300) }, 900)

    StatusBar.setStyle({ style: Style.Dark }).catch(() => {})
    StatusBar.setBackgroundColor({ color: '#000000' }).catch(() => {})
}
