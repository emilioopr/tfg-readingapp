import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api/axios'
import Balda from '../components/Balda'
import { useAvisos } from '../context/AvisosContext'
import { useTranslation } from 'react-i18next'

const TITULOS = { PENDIENTE: 'perfil.quieroLeer', LEYENDO: 'perfil.leyendo', LEIDO: 'perfil.leidos', ABANDONADO: 'perfil.abandonados' }

export default function EstanteriaCompleta() {
    const { avisarCarga } = useAvisos()
    const { t } = useTranslation()
    const { idusuario, estado } = useParams()
    const [libros, setLibros] = useState([])
    const [loading, setLoading] = useState(true)

    const cargarLibros = useCallback(async () => {
        try {
            const res = await api.get(`/seguimientos/usuario/${idusuario}/estado/${estado}`)
            setLibros(res.data || [])
        } catch (err) { console.error('Error:', err); avisarCarga(err, t('errores.estanteria')) }
        finally { setLoading(false) }
    }, [avisarCarga, estado, idusuario, t])

    useEffect(() => { cargarLibros() }, [idusuario, estado, cargarLibros])

    if (loading) return <p className="text-texto-sec">{t('comun.cargando')}</p>

    return (
        <div className="max-w-5xl mx-auto">
            <header className="flex items-end justify-between gap-4 mb-10">
                <div>
                    <p className="etiqueta mb-2">{t('perfil.estanteria')}</p>
                    <h1 className="font-serif text-4xl sm:text-5xl leading-none text-texto">{TITULOS[estado] ? t(TITULOS[estado]) : estado}</h1>
                </div>
                <span className="text-texto-sec text-sm">{t('comun.libros', { count: libros.length })}</span>
            </header>

            {libros.length === 0 ? (
                <p className="font-serif text-xl text-texto-sec">{t('pequenas.baldaVacia')}</p>
            ) : (
                <Balda libros={libros.map((s) => ({
                    key: s.idseguimiento, idlibro: s.idlibro, titulo: s.tituloLibro, autor: s.nombreAutor, portada: s.portadaLibro,
                }))} />
            )}
        </div>
    )
}
