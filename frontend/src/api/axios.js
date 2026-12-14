import axios from 'axios'
import i18n from '../i18n'
import { ES_APP } from '../utils/plataforma'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
})

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    // el backend traduce sus mensajes de error según este idioma
    config.headers['Accept-Language'] = i18n.language
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// En la app, las lecturas (GET) se guardan en memoria para que volver a una pantalla no la recargue.
// Cualquier escritura vacía la caché, así nunca se ven datos propios desactualizados.
// shortcut: lo que cambian otros usuarios puede tardar hasta CADUCA en verse; si hiciera falta, pasar a revalidar en segundo plano (SWR/React Query)
if (ES_APP) {
    const CADUCA = 5 * 60 * 1000
    const SIN_CACHE = ['/notificaciones', '/auth/']
    const cache = new Map()
    const peticion = axios.getAdapter(api.defaults.adapter)

    api.defaults.adapter = async (config) => {
        if (config.method !== 'get') {
            try { return await peticion(config) } finally { cache.clear() }
        }
        if (config.sinCache || (config.responseType && config.responseType !== 'json') || SIN_CACHE.some(r => config.url?.includes(r))) {
            return peticion(config)
        }
        // la clave lleva el token: al cambiar de cuenta no se mezclan datos
        const clave = `${api.getUri(config)}|${config.headers?.Authorization ?? ''}`
        const guardada = cache.get(clave)
        if (guardada && Date.now() - guardada.hora < CADUCA) {
            return { ...guardada.respuesta, data: structuredClone(guardada.respuesta.data), config }
        }
        const respuesta = await peticion(config)
        cache.set(clave, { hora: Date.now(), respuesta: { ...respuesta, data: structuredClone(respuesta.data) } })
        return respuesta
    }
}

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            const habiaSesion = localStorage.getItem('token') || localStorage.getItem('usuario')
            const esRutaPublica = error.config.url?.includes('/auth/')

            if (!esRutaPublica && habiaSesion) {
                localStorage.removeItem('token')
                localStorage.removeItem('usuario')
                window.location.href = '/login'
            }
        }
        return Promise.reject(error)
    }
)

export default api