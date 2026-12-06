import { Capacitor } from '@capacitor/core'

export const ES_APP = Capacitor.isNativePlatform()

// En la app window.location.origin es https://localhost: los enlaces que se comparten o abren fuera usan la web pública
export const URL_PUBLICA = import.meta.env.VITE_PUBLIC_URL || window.location.origin

// En la web abre una pestaña nueva; en la app, un enlace a otro dominio ya se abre en el navegador del móvil
export const FUERA = ES_APP ? {} : { target: '_blank', rel: 'noopener noreferrer' }
