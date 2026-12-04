import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { X, Camera } from '@phosphor-icons/react'
import { recortarCuadrado } from '../utils/imagen'
import { useAvisos } from '../context/AvisosContext'
import { useTranslation } from 'react-i18next'

export default function EditarPerfil() {
    const { avisarCarga } = useAvisos()
    const { t } = useTranslation()
    const { usuario, login } = useAuth()
    const navigate = useNavigate()
    const [nombre, setNombre] = useState('')
    const [biografia, setBiografia] = useState('')
    const [avatar, setAvatar] = useState('')
    const [error, setError] = useState('')
    const [exito, setExito] = useState('')
    const [subiendo, setSubiendo] = useState(false)

    const cargarPerfil = useCallback(async () => {
        try { const res = await api.get(`/usuarios/${usuario.id}`); setNombre(res.data.nombre || ''); setBiografia(res.data.biografia || ''); setAvatar(res.data.avatar || '') }
        catch (err) { console.error('Error:', err); avisarCarga(err, t('errores.perfilEditar')) }
    }, [avisarCarga, usuario, t])

    useEffect(() => { cargarPerfil() }, [cargarPerfil])

    // Rehace el objeto de sesión para que la barra de navegación recargue nombre y foto
    const refrescarSesion = (nuevoNombre = usuario.nombre) =>
        login({ token: localStorage.getItem('token'), idusuario: usuario.id, nombre: nuevoNombre, email: usuario.email, rol: usuario.rol })

    const subirFoto = async (e) => {
        const archivo = e.target.files?.[0]
        e.target.value = ''
        if (!archivo) return
        setError(''); setExito(''); setSubiendo(true)
        try {
            const datos = new FormData()
            datos.append('imagen', await recortarCuadrado(archivo), 'avatar')
            const res = await api.post('/usuarios/yo/avatar', datos)
            setAvatar(res.data.avatar)
            refrescarSesion()
        } catch (err) { setError(err.response?.data?.mensaje || t('pequenas.errorFoto')) }
        finally { setSubiendo(false) }
    }

    const quitarFoto = async () => {
        setError(''); setExito('')
        try { await api.delete('/usuarios/yo/avatar'); setAvatar(''); refrescarSesion() }
        catch (err) { setError(err.response?.data?.mensaje || t('comun.errorGenerico')) }
    }

    const handleSubmit = async (e) => {
        e.preventDefault(); setError(''); setExito('')
        if (!nombre.trim()) { setError(t('pequenas.nombreObligatorio')); return }
        try {
            const res = await api.put(`/usuarios/yo`, { nombre, biografia })
            refrescarSesion(res.data.nombre)
            setExito(t('pequenas.perfilActualizado'))
        } catch (err) { setError(err.response?.data?.mensaje || t('crearResena.errorActualizar')) }
    }

    return (
        <div className="max-w-md mx-auto">
            <div className="flex items-start justify-between mb-8">
                <h1 className="font-serif text-4xl leading-none tracking-tight text-texto">{t('perfil.editarPerfil')}</h1>
                <button onClick={() => navigate('/perfil')} className="text-texto-sec hover:text-texto" aria-label={t('comun.cerrar')}><X size={22} /></button>
            </div>
            {error && <p className="text-error text-sm mb-4">{error}</p>}
            {exito && <p className="text-exito text-sm mb-4">{exito}</p>}
            <div className="flex items-center gap-5 mb-8">
                {avatar ? (
                    <img src={avatar} alt={t('pequenas.vistaPrevia')} className="w-20 h-20 rounded-full object-cover border border-linea flex-shrink-0" />
                ) : (
                    <span className="w-20 h-20 rounded-full border border-linea flex items-center justify-center font-serif text-2xl text-texto-sec flex-shrink-0">
                        {nombre.charAt(0).toUpperCase()}
                    </span>
                )}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <label className={`btn-secundario cursor-pointer ${subiendo ? 'opacity-60 pointer-events-none' : ''}`}>
                        <Camera size={16} /> {subiendo ? t('pequenas.subiendoFoto') : avatar ? t('pequenas.cambiarFoto') : t('pequenas.subirFoto')}
                        <input type="file" accept="image/*" onChange={subirFoto} className="sr-only" disabled={subiendo} />
                    </label>
                    {avatar && !subiendo && (
                        <button type="button" onClick={quitarFoto} className="text-sm text-texto-sec hover:text-error">{t('pequenas.quitarFoto')}</button>
                    )}
                </div>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="etiqueta block mb-2">{t('auth.nombre')}</label>
                    <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} className="campo" required />
                </div>
                <div>
                    <label className="etiqueta block mb-2">{t('pequenas.biografia')}</label>
                    <textarea value={biografia} onChange={(e) => setBiografia(e.target.value)} rows={3}
                              className="campo resize-none" placeholder={t('pequenas.bioPlaceholder')} />
                </div>
                <button type="submit" className="btn-acento w-full">{t('crearResena.guardarCambios')}</button>
            </form>
        </div>
    )
}
