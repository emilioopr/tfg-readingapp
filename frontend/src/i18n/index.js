import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import es from './es.json'
import en from './en.json'

export const IDIOMAS = [
    { codigo: 'es', nombre: 'Español' },
    { codigo: 'en', nombre: 'English' },
]
const codigos = IDIOMAS.map(i => i.codigo)

function leerGuardado() {
    try { return localStorage.getItem('idioma') } catch { return null }
}

// Lo elegido en Ajustes manda; si no, el idioma del navegador, y si no lo tenemos, inglés
const delNavegador = (navigator.language || '').slice(0, 2)
const inicial = [leerGuardado(), delNavegador].find(c => codigos.includes(c)) || 'en'

i18n.use(initReactI18next).init({
    resources: { es: { translation: es }, en: { translation: en } },
    lng: inicial,
    fallbackLng: 'es',
    interpolation: { escapeValue: false },
})

// lang de la página y descripción para buscadores y vistas previas, en el idioma activo
function aplicarDocumento(lng) {
    document.documentElement.lang = lng
    document.querySelectorAll('meta[name="description"], meta[property="og:description"]')
        .forEach(m => m.setAttribute('content', i18n.t('meta.descripcion')))
}
aplicarDocumento(inicial)
i18n.on('languageChanged', (lng) => {
    aplicarDocumento(lng)
    try { localStorage.setItem('idioma', lng) } catch { /* sin almacenamiento: dura hasta recargar */ }
})

export default i18n
