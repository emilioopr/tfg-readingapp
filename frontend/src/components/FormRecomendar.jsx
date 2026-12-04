import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Check } from '@phosphor-icons/react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import Portada from './Portada'
import BuscadorLibro from './BuscadorLibro'
import { useTranslation, Trans } from 'react-i18next'

function Inicial({ persona, elegida }) {
    return (
        <span className={`relative w-9 h-9 rounded-full flex items-center justify-center font-serif text-sm shrink-0 overflow-hidden
                          ${elegida ? 'bg-texto text-fondo' : 'border border-linea text-texto-sec'}`}>
            {persona.avatar && !elegida ? <img src={persona.avatar} alt="" className="w-full h-full object-cover" />
                : elegida ? <Check size={16} weight="bold" /> : persona.nombre.charAt(0).toUpperCase()}
        </span>
    )
}

export default function FormRecomendar({ libro: libroFijo = null, idsIniciales = [], onEnviado }) {
    const { usuario } = useAuth()
    const { t } = useTranslation()
    const [contactos, setContactos] = useState(null)
    const [elegidos, setElegidos] = useState(new Set(idsIniciales))
    const [libro, setLibro] = useState(libroFijo)
    const [mensaje, setMensaje] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        Promise.all([api.get(`/usuarios/${usuario.id}/seguidos`), api.get(`/usuarios/${usuario.id}/seguidores`)])
            .then(([seguidos, seguidores]) => {
                const meSiguen = new Set((seguidores.data || []).map(u => u.idusuario))
                setContactos((seguidos.data || []).filter(u => meSiguen.has(u.idusuario)))
            })
            .catch(() => setContactos([]))
    }, [usuario.id])

    const alternar = (id) => setElegidos(prev => {
        const s = new Set(prev)
        if (s.has(id)) s.delete(id); else s.add(id)
        return s
    })

    const enviar = async (e) => {
        e.preventDefault()
        setError(''); setEnviando(true)
        const fallos = []
        for (const id of elegidos) {
            try { await api.post('/recomendaciones', { idlibro: libro.idlibro, idusuarioReceptor: id, mensaje: mensaje.trim() }) }
            catch (err) { fallos.push(err.response?.data?.mensaje || t('comun.errorEnviar')) }
        }
        setEnviando(false)
        if (fallos.length === elegidos.size) { setError(fallos[0]); return }
        onEnviado(elegidos.size - fallos.length, [...elegidos])
    }

    if (contactos === null) return <p className="text-texto-sec text-sm">{t('comun.cargando')}</p>

    if (contactos.length === 0) {
        return (
            <p className="text-texto-sec text-sm">
                <Trans i18nKey="recomendar.sinMutuos" components={{ enlace: <Link to="/buscar" className="text-texto underline underline-offset-4" /> }} />
            </p>
        )
    }

    return (
        <form onSubmit={enviar} className="space-y-6">
            <fieldset>
                <legend className="etiqueta mb-3">{t('recomendar.aQuien')}</legend>
                <div className="flex flex-wrap gap-2">
                    {contactos.map(p => {
                        const elegida = elegidos.has(p.idusuario)
                        return (
                            <button key={p.idusuario} type="button" onClick={() => alternar(p.idusuario)} aria-pressed={elegida}
                                    className={`flex items-center gap-2 pl-1 pr-3.5 py-1 rounded-full border text-sm
                                               ${elegida ? 'border-texto text-texto' : 'border-linea text-texto-sec hover:text-texto hover:border-texto-ter'}`}>
                                <Inicial persona={p} elegida={elegida} />
                                {p.nombre}
                            </button>
                        )
                    })}
                </div>
                {elegidos.size > 1 && <p className="text-texto-ter text-xs mt-2">{t('recomendar.porSeparado')}</p>}
            </fieldset>

            <div>
                <p className="etiqueta mb-3">{t('comun.libroEtiqueta')}</p>
                {libroFijo ? (
                    <div className="flex gap-4 items-center">
                        <Portada src={libro.portada} titulo={libro.titulo} autor={libro.nombreAutor} className="w-14 shrink-0" elevar={false} />
                        <div className="min-w-0">
                            <p className="font-serif text-xl text-texto leading-tight">{libro.titulo}</p>
                            <p className="text-texto-sec text-sm mt-0.5">{libro.nombreAutor}</p>
                        </div>
                    </div>
                ) : (
                    <BuscadorLibro elegido={libro} onElegir={setLibro} />
                )}
            </div>

            <div>
                <label htmlFor="mensaje-recomendacion" className="etiqueta block mb-3">{t('recomendar.porQue')} <span className="normal-case text-texto-ter">{t('comun.opcional')}</span></label>
                <textarea id="mensaje-recomendacion" value={mensaje} onChange={(e) => setMensaje(e.target.value)} rows={3} maxLength={500}
                          className="campo" placeholder={t('recomendar.placeholder')} />
                <p className="text-texto-ter text-xs mt-1 text-right">{mensaje.length}/500</p>
            </div>

            {error && <p className="text-error text-sm">{error}</p>}
            <button type="submit" disabled={enviando || elegidos.size === 0 || !libro} className="btn-acento w-full py-2.5">
                {enviando ? t('comun.enviando') : elegidos.size > 1 ? t('recomendar.aVarias', { n: elegidos.size }) : t('recomendar.enviar')}
            </button>
        </form>
    )
}
