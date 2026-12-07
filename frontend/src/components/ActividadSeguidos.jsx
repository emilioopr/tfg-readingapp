import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import LectoresSugeridos from './LectoresSugeridos'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import Portada from './Portada'
import { useAvisos } from '../context/AvisosContext'
import { Trans, useTranslation } from 'react-i18next'
import i18n from '../i18n'

const EN_INICIO = 5

function haceCuanto(fechaIso) {
    const dia = new Date(fechaIso.slice(0, 10) + 'T00:00:00')
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0)
    const dias = Math.round((hoy - dia) / 86400000)
    if (dias <= 0) return i18n.t('fechas.hoy')
    if (dias === 1) return i18n.t('fechas.ayer')
    if (dias < 7) return i18n.t('fechas.haceDias', { count: dias })
    return dia.toLocaleDateString(i18n.language, { day: 'numeric', month: 'short' })
}

function Avatar({ e }) {
    return e.avatarUsuario ? (
        <img src={e.avatarUsuario} alt={e.nombreUsuario} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
    ) : (
        <div className="w-9 h-9 bg-superficie border border-linea rounded-full flex items-center justify-center text-texto-sec text-sm font-serif flex-shrink-0">
            {e.nombreUsuario?.charAt(0).toUpperCase()}
        </div>
    )
}

function Descripcion({ e }) {
    const { i18n: { language } } = useTranslation()
    if (!['EMPEZO', 'TERMINO', 'QUIERE_LEER', 'RESENA', 'RETO_CONSEGUIDO'].includes(e.tipo)) return null
    return (
        <>
            <Trans i18nKey={`actividad.${e.tipo}`} values={{ titulo: e.tituloLibro, reto: e.tituloReto }}
                   components={{
                       libro: <Link to={`/libro/${e.idlibro}`} className="font-serif italic text-texto hover:text-acento" />,
                       enlace: <Link to={`/resena/${e.idresena}`} className="hover:text-acento transition-colors underline decoration-linea underline-offset-2" />,
                       reto: <Link to="/retos" className="text-texto hover:text-acento" />,
                   }} />
            {e.tipo === 'RESENA' && e.puntuacion != null && <span className="text-acento ml-1.5">★ {Number(e.puntuacion).toLocaleString(language)}</span>}
        </>
    )
}

export function FilaActividad({ e }) {
    return (
        <div className="group/fila flex items-center gap-3 py-3.5">
            <Link to={`/usuario/${e.idusuario}`}><Avatar e={e} /></Link>
            <p className="flex-1 min-w-0 text-sm text-texto-sec leading-snug">
                <Link to={`/usuario/${e.idusuario}`} className="text-texto font-medium hover:text-acento">
                    {e.nombreUsuario}
                </Link>{' '}
                <Descripcion e={e} />
                <span className="block text-[11px] text-texto-ter mt-1">{haceCuanto(e.fecha)}</span>
            </p>
            {e.idlibro && (
                <Link to={`/libro/${e.idlibro}`} className="group flex-shrink-0">
                    <Portada src={e.portadaLibro} titulo={e.tituloLibro} id={e.idlibro} className="w-9" />
                </Link>
            )}
        </div>
    )
}

const claveEvento = (e) => `${e.tipo}-${e.idusuario}-${e.idlibro ?? e.idreto}-${e.idresena ?? ''}-${e.fecha}`

export default function ActividadSeguidos() {
    const { avisarCarga } = useAvisos()
    const { usuario } = useAuth()
    const { t } = useTranslation()
    const [datos, setDatos] = useState(null)

    useEffect(() => {
        if (!usuario) return
        api.get(`/actividad/seguidos?page=0&size=${EN_INICIO}`)
            .then(res => setDatos(res.data))
            .catch(err => { console.error('Error:', err); avisarCarga(err, t('actividad.error')) })
    }, [avisarCarga, usuario, t])

    if (!datos) return null
    const eventos = datos.eventos || []

    return (
        <section className="border-t border-linea pt-5 sm:pt-8 mb-8 sm:mb-12">
            <div className="flex items-baseline justify-between mb-4">
                <h2 className="etiqueta">{t('actividad.titulo')}</h2>
                {datos.hayMas && (
                    <Link to="/actividad" className="text-xs text-texto-sec hover:text-acento">{t('actividad.verToda')}</Link>
                )}
            </div>
            {eventos.length === 0 ? (
                <div className="py-6">
                    <p className="font-serif text-lg sm:text-xl text-texto">{t('actividad.vacio')}</p>
                    <p className="text-texto-sec text-sm mt-1">
                        {t('actividad.vacioTexto')}
                    </p>
                    <div className="max-w-xl mt-5">
                        <LectoresSugeridos limite={5} vacio={t('actividad.sinSugeridos')} />
                    </div>
                </div>
            ) : (
                <div className="divide-y divide-linea max-w-3xl">
                    {eventos.map((e) => <FilaActividad key={claveEvento(e)} e={e} />)}
                </div>
            )}
        </section>
    )
}
