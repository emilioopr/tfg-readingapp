import { useState, useEffect } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import Pestanas from '../components/Pestanas'
import BotonCompartir from '../components/BotonCompartir'
import { useAvisos } from '../context/AvisosContext'
import { useTranslation } from 'react-i18next'

export default function Conexiones() {
    const { avisar, avisarCarga } = useAvisos()
    const { t } = useTranslation()
    const { usuario } = useAuth()
    const [searchParams, setSearchParams] = useSearchParams()
    const tab = searchParams.get('tab') === 'seguidos' ? 'seguidos' : 'seguidores'

    const [seguidores, setSeguidores] = useState([])
    const [seguidos, setSeguidos] = useState([])
    const [cargando, setCargando] = useState(true)

    useEffect(() => {
        if (!usuario) return
        const cargar = async () => {
            try {
                const [seguidoresRes, seguidosRes] = await Promise.all([
                    api.get(`/usuarios/${usuario.id}/seguidores`),
                    api.get(`/usuarios/${usuario.id}/seguidos`),
                ])
                setSeguidores(seguidoresRes.data || [])
                setSeguidos(seguidosRes.data || [])
            } catch (err) { console.error('Error:', err); avisarCarga(err, t('errores.conexiones')) }
            finally { setCargando(false) }
        }
        cargar()
    }, [avisarCarga, usuario, t])

    const idsSeguidos = new Set(seguidos.map(u => u.idusuario))

    const toggleSeguir = async (otro) => {
        try {
            if (idsSeguidos.has(otro.idusuario)) {
                await api.delete(`/usuarios/${otro.idusuario}/seguir`)
                setSeguidos(prev => prev.filter(u => u.idusuario !== otro.idusuario))
            } else {
                await api.post(`/usuarios/${otro.idusuario}/seguir`)
                setSeguidos(prev => [...prev, otro])
            }
        } catch (err) { avisar(err.response?.data?.mensaje || t('comun.errorGenerico')) }
    }

    if (!usuario) return <Navigate to="/login" />

    const lista = tab === 'seguidores' ? seguidores : seguidos
    const tabs = [
        { key: 'seguidores', label: t('conexiones.seguidores'), total: seguidores.length },
        { key: 'seguidos', label: t('conexiones.seguidos'), total: seguidos.length },
    ]

    return (
        <div className="max-w-2xl mx-auto">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 mb-8">
                <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto">{t('conexiones.titulo')}</h1>
                <BotonCompartir conTexto titulo={t('conexiones.invitarTitulo')} texto={t('conexiones.invitar')}
                                ruta={`/registro?invita=${encodeURIComponent(usuario.nombre)}`}
                                className="text-sm text-texto-sec hover:text-texto" />
            </div>

            <Pestanas activa={tab} onCambiar={(k) => setSearchParams({ tab: k })} className="mb-2"
                      pestanas={tabs.map((p) => ({ key: p.key, label: <>{p.label} {!cargando && <span className="text-texto-ter font-normal tabular-nums ml-1">{p.total}</span>}</> }))} />

            {cargando ? <p className="text-texto-sec py-6">{t('comun.cargando')}</p> : lista.length === 0 ? (
                <p className="font-serif text-xl text-texto-sec py-6">
                    {tab === 'seguidores' ? t('conexiones.sinSeguidores') : t('conexiones.sinSeguidos')}
                </p>
            ) : (
                <div className="divide-y divide-linea">
                    {lista.map((u) => {
                        const loSigo = idsSeguidos.has(u.idusuario)
                        return (
                            <div key={u.idusuario} className="flex items-center gap-4 py-4">
                                <Link to={`/usuario/${u.idusuario}`} className="flex items-center gap-4 flex-1 min-w-0 group">
                                    {u.avatar ? (
                                        <img src={u.avatar} alt="" className="w-11 h-11 rounded-full object-cover flex-shrink-0 border border-linea" />
                                    ) : (
                                        <div className="w-11 h-11 border border-linea rounded-full flex items-center justify-center text-texto-sec font-serif text-lg flex-shrink-0">
                                            {u.nombre?.charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                    <div className="min-w-0">
                                        <p className="font-serif text-lg text-texto truncate group-hover:text-acento">{u.nombre}</p>
                                        {u.biografia && <p className="text-texto-sec text-sm truncate">{u.biografia}</p>}
                                    </div>
                                </Link>
                                <button onClick={() => toggleSeguir(u)}
                                        className={`flex-shrink-0 ${loSigo ? 'btn-secundario' : 'btn-acento'}`}>
                                    {loSigo ? t('perfil.dejarSeguir') : t('conexiones.seguirTambien')}
                                </button>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
