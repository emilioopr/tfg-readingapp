import axios from 'axios'
import i18n from '../i18n'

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

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            const sinToken = !localStorage.getItem('token')
            const esRutaPublica = error.config.url?.includes('/auth/')

            if (!esRutaPublica && !sinToken) {
                localStorage.removeItem('token')
                localStorage.removeItem('usuario')
                window.location.href = '/login'
            }
        }
        return Promise.reject(error)
    }
)

export default api