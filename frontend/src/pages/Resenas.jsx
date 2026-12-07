import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import ResenaCard from '../components/ResenaCard'
import api from '../api/axios'
import { useDatos } from '../api/consultas'
import { useAvisos } from '../context/AvisosContext'
import { useTranslation } from 'react-i18next'

const contenido = (d) => d?.content || d || []

export default function Resenas() {
    const { avisarCarga } = useAvisos()
    const { t } = useTranslation()
    const { usuario } = useAuth()
    const { data: resenasAmigos = [], isPending: cargandoAmigos } = useDatos(
        usuario && `/resenas/seguidos/${usuario.id}?size=20`, { error: t('errores.resenasAmigos'), select: contenido })
    const { data: primeras = [] } = useDatos('/resenas/populares?size=20&page=0', { error: t('errores.resenasPopulares'), select: contenido })
    const [mas, setMas] = useState({ pagina: 0, resenas: [], hayMas: null })
    const resenasPopulares = [...primeras, ...mas.resenas]
    const hayMasPopulares = mas.hayMas ?? primeras.length === 20
    const loading = !!usuario && cargandoAmigos
    const [cargandoMas, setCargandoMas] = useState(false)

    const cargarMasPopulares = async () => {
        setCargandoMas(true)
        try {
            const siguiente = mas.pagina + 1
            const res = await api.get(`/resenas/populares?size=20&page=${siguiente}`)
            const nuevas = contenido(res.data)
            setMas(m => ({ pagina: siguiente, resenas: [...m.resenas, ...nuevas], hayMas: nuevas.length === 20 }))
        } catch (err) { avisarCarga(err, t('errores.resenasPopulares')) }
        setCargandoMas(false)
    }

    if (loading) return <p className="text-texto-sec">{t('comun.cargando')}</p>

    return (
        <div className="max-w-3xl mx-auto">
            <h1 className="font-serif text-4xl leading-none text-texto mb-8">{t('resenasPag.titulo')}</h1>

            {usuario && (
                <section className="border-t border-linea pt-8 mb-12">
                    <h2 className="etiqueta mb-2">{t('resenasPag.nuevasAmigos')}</h2>
                    {resenasAmigos.length === 0 ? (
                        <div className="py-6">
                            <p className="font-serif text-xl text-texto-sec mb-3">{t('resenasPag.amigosSin')}</p>
                        </div>
                    ) : (
                        <div>
                            {resenasAmigos.map((r) => (
                                <ResenaCard key={r.idresena} resena={r} />
                            ))}
                        </div>
                    )}
                </section>
            )}

            <section className="border-t border-linea pt-8 mb-12">
                <h2 className="etiqueta mb-2">{t('resenasPag.populares')}</h2>
                {resenasPopulares.length === 0 ? (
                    <div className="py-6">
                        <p className="font-serif text-xl text-texto-sec mb-3">{t('resenasPag.sinPopulares')}</p>
                    </div>
                ) : (
                    <>
                        <div>
                            {resenasPopulares.map((r) => (
                                <ResenaCard key={r.idresena} resena={r} />
                            ))}
                        </div>
                        {hayMasPopulares && (
                            <div className="text-center mt-6">
                                <button onClick={cargarMasPopulares} disabled={cargandoMas}
                                        className="btn-secundario">
                                    {cargandoMas ? t('comun.cargando') : t('comun.verMas')}
                                </button>
                            </div>
                        )}
                    </>
                )}
            </section>
        </div>
    )
}