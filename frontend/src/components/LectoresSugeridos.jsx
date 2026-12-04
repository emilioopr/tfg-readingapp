import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { useAvisos } from '../context/AvisosContext'
import { useTranslation } from 'react-i18next'

export default function LectoresSugeridos({ limite = 12, vacio = null }) {
    const { avisar } = useAvisos()
    const { t } = useTranslation()
    const [lectores, setLectores] = useState(null)
    const [siguiendo, setSiguiendo] = useState(new Set())

    useEffect(() => {
        api.get('/usuarios/sugeridos')
            .then(res => setLectores((res.data || []).slice(0, limite)))
            .catch(() => setLectores([]))
    }, [limite])

    const alternar = async (id) => {
        const sigo = siguiendo.has(id)
        try {
            if (sigo) await api.delete(`/usuarios/${id}/seguir`)
            else await api.post(`/usuarios/${id}/seguir`)
            setSiguiendo(prev => { const s = new Set(prev); if (sigo) s.delete(id); else s.add(id); return s })
        } catch (err) { avisar(err.response?.data?.mensaje || t('comun.errorSeguir')) }
    }

    if (lectores === null) return <p className="text-texto-sec text-sm">{t('comun.cargando')}</p>
    if (lectores.length === 0) return vacio && <p className="text-texto-sec text-sm">{vacio}</p>

    return (
        <ul className="divide-y divide-linea border-y border-linea">
            {lectores.map(l => (
                <li key={l.idusuario} className="flex items-center gap-4 py-3">
                    {l.avatar ? (
                        <img src={l.avatar} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" />
                    ) : (
                        <span className="w-10 h-10 rounded-full border border-linea flex items-center justify-center font-serif text-texto-sec shrink-0">
                            {l.nombre.charAt(0).toUpperCase()}
                        </span>
                    )}
                    <div className="flex-1 min-w-0">
                        <Link to={`/usuario/${l.idusuario}`} className="text-texto hover:text-acento truncate block">{l.nombre}</Link>
                        <p className="text-texto-sec text-xs truncate">
                            {t('comun.seguidores', { count: l.seguidores })}{l.biografia && ` · ${l.biografia}`}
                        </p>
                    </div>
                    <button onClick={() => alternar(l.idusuario)} className={siguiendo.has(l.idusuario) ? 'btn-secundario' : 'btn-acento'}>
                        {siguiendo.has(l.idusuario) ? t('comun.siguiendo') : t('comun.seguir')}
                    </button>
                </li>
            ))}
        </ul>
    )
}
