import { useEffect } from 'react'
import { QueryClient, useQuery } from '@tanstack/react-query'
import api from './axios'
import { useAvisos } from '../context/AvisosContext'

// Lo ya visto se pinta al instante desde memoria y se vuelve a pedir por detrás al entrar en la pantalla;
// si llega algo distinto, la pantalla se actualiza sola sin pasar por "Cargando"
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            // la clave es la URL: useDatos('/libros/populares?size=12')
            // sinCache: que no conteste la caché antigua de axios.js
            queryFn: ({ queryKey: [url], signal }) => api.get(url, { signal, sinCache: true }).then(res => res.data),
            staleTime: 0,
            gcTime: 30 * 60 * 1000,
            retry: 1,
        },
    },
})

// Cualquier cambio (POST, PUT, DELETE…) deja todos los datos como viejos: las pantallas abiertas se refrescan por detrás
api.interceptors.response.use((res) => {
    if (res.config.method !== 'get') queryClient.invalidateQueries()
    return res
})

// Pide `url` (null = todavía no) y avisa con `error` si falla la primera carga
export function useDatos(url, { error, select } = {}) {
    const { avisarCarga } = useAvisos()
    const consulta = useQuery({ queryKey: [url], enabled: !!url, select })
    useEffect(() => {
        if (consulta.error && error) avisarCarga(consulta.error, error)
    }, [consulta.error, error, avisarCarga])
    return consulta
}
