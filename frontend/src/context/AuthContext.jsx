import { createContext, useContext, useState } from 'react'
import { queryClient } from '../api/consultas'

const AuthContext = createContext()

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(() => {
        const saved = localStorage.getItem('usuario')
        // sin token la sesión no vale: no dar por conectado a nadie solo por tener sus datos guardados
        return saved && localStorage.getItem('token') ? JSON.parse(saved) : null
    })

    const login = (datos) => {
        localStorage.setItem('token', datos.token)
        guardar({
            id: parseInt(datos.idusuario),
            nombre: datos.nombre,
            email: datos.email,
            rol: datos.rol,
            emailVerificado: datos.emailVerificado,
        })
    }

    const guardar = (nuevo) => {
        localStorage.setItem('usuario', JSON.stringify(nuevo))
        setUsuario(nuevo)
    }

    const marcarVerificado = () => {
        if (usuario) guardar({ ...usuario, emailVerificado: true })
    }

    const logout = () => {
        queryClient.clear() // que la siguiente cuenta no vea datos de esta
        localStorage.removeItem('token')
        localStorage.removeItem('usuario')
        setUsuario(null)
        window.location.href = '/landing'
    }

    return (
        <AuthContext.Provider value={{ usuario, login, logout, marcarVerificado }}>
            {children}
        </AuthContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)