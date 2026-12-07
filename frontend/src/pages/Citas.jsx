import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import TarjetaCita from '../components/TarjetaCita'
import api from '../api/axios'
import { useDatos, queryClient } from '../api/consultas'
import Pestanas from '../components/Pestanas'
import { useAvisos } from '../context/AvisosContext'
import { useTranslation, Trans } from 'react-i18next'

const TAMANIO = 20

const ORDENES = ['populares', 'recientes']

export default function Citas() {
    const { avisar, avisarCarga } = useAvisos()
    const { t } = useTranslation()
    const { usuario } = useAuth()
    const [searchParams, setSearchParams] = useSearchParams()
    const orden = searchParams.get('orden') === 'recientes' ? 'recientes' : 'populares'
    const clave = `/citas?orden=${orden}&page=0&size=${TAMANIO}`
    const { data: primera, isPending: cargando } = useDatos(usuario && clave, { error: t('errores.citas') })
    const { data: citaDelDia = null } = useDatos(usuario && '/citas/del-dia')
    // páginas pedidas con "cargar más" (se descartan al cambiar de orden)
    const [mas, setMas] = useState({ orden, pagina: 0, citas: [], hayMas: null })
    const masDeEste = mas.orden === orden ? mas : { orden, pagina: 0, citas: [], hayMas: null }
    const citas = [...(primera?.citas || []), ...masDeEste.citas]
    const hayMas = masDeEste.hayMas ?? !!primera?.hayMas

    const cargarMas = async () => {
        try {
            const pagina = masDeEste.pagina + 1
            const res = await api.get(`/citas?orden=${orden}&page=${pagina}&size=${TAMANIO}`)
            setMas({ orden, pagina, citas: [...masDeEste.citas, ...(res.data.citas || [])], hayMas: res.data.hayMas })
        } catch (err) { console.error('Error:', err); avisarCarga(err, t('errores.masCitas')) }
    }

    const toggleGuardar = async (cita) => {
        try {
            if (cita.guardada) await api.delete(`/citas/${cita.idanotacion}/guardar`)
            else await api.post(`/citas/${cita.idanotacion}/guardar`)
            // se marca al momento; la recarga de fondo lo confirma con el servidor
            const cambiar = (c) => c.idanotacion === cita.idanotacion
                ? { ...c, guardada: !c.guardada, vecesGuardada: Math.max((c.vecesGuardada || 0) + (c.guardada ? -1 : 1), 0) }
                : c
            queryClient.setQueryData([clave], (d) => d && { ...d, citas: (d.citas || []).map(cambiar) })
            setMas(m => ({ ...m, citas: m.citas.map(cambiar) }))
        } catch (err) { avisar(err.response?.data?.mensaje || t('comun.errorGenerico')) }
    }

    if (!usuario) return <Navigate to="/login" />

    return (
        <div className="max-w-5xl mx-auto">
            <h1 className="font-serif text-4xl leading-none text-texto">{t('citas.titulo')}</h1>
            <p className="text-texto-sec text-sm mt-1 mb-6">
                <Trans i18nKey="citas.ayuda" components={{ enlace: <Link to="/perfil?tab=citas" className="text-acento hover:text-acento-hover transition-colors" /> }} />
            </p>

            {citaDelDia && (
                <figure className="border border-linea rounded px-5 py-5 mb-8">
                    <h2 className="etiqueta mb-3">{t('citas.paraReleer')}</h2>
                    <blockquote className="font-serif italic text-texto text-xl leading-relaxed whitespace-pre-line">
                        {citaDelDia.texto}
                    </blockquote>
                    <figcaption className="text-xs text-texto-sec mt-3">
                        <Link to={`/libro/${citaDelDia.idlibro}`} className="font-serif text-sm text-texto hover:text-acento">{citaDelDia.tituloLibro}</Link>
                        {citaDelDia.nombreAutor && <> · {citaDelDia.nombreAutor}</>}
                        {citaDelDia.parte && <> · {citaDelDia.parte}</>}
                    </figcaption>
                </figure>
            )}

            <Pestanas pestanas={ORDENES.map(k => ({ key: k, label: t(`citas.${k}`) }))} activa={orden} className="mb-6"
                      onCambiar={(k) => setSearchParams(p => { const n = new URLSearchParams(p); if (k === 'populares') n.delete('orden'); else n.set('orden', k); return n })} />

            {cargando ? <p className="text-texto-sec">{t('comun.cargando')}</p> : citas.length === 0 ? (
                <div className="py-6">
                    <p className="font-serif text-xl text-texto-sec">{t('citas.vacio')}</p>
                </div>
            ) : (
                <>
                    <div className="columns-1 md:columns-2 gap-4">
                        {citas.map((c) => (
                            <TarjetaCita key={c.idanotacion} cita={c} esMia={c.idusuario === usuario.id} onGuardar={toggleGuardar} />
                        ))}
                    </div>
                    {hayMas && (
                        <div className="flex justify-center mt-6">
                            <button onClick={cargarMas}
                                    className="btn-secundario">
                                {t('comun.cargarMas')}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}
