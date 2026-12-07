import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { useQuery } from '@tanstack/react-query'
import { useDatos } from '../api/consultas'
import { Plus } from '@phosphor-icons/react'
import ListaCard from '../components/ListaCard'
import Pestanas from '../components/Pestanas'
import { useTranslation } from 'react-i18next'

const contenido = (d) => d?.content || d || []

export default function Listas() {
    const { t } = useTranslation()
    const { usuario } = useAuth()
    const [tab, setTab] = useState('explorar')
    const { data: todasPublicas = [], isPending: loading } = useDatos('/listas/publicas', { error: t('errores.listas'), select: contenido })
    const publicas = todasPublicas.filter(l => !usuario || l.idusuario !== usuario.id)
    const { data: misListas = [] } = useDatos(usuario && `/listas/usuario/${usuario.id}`, { error: t('errores.listas'), select: contenido })
    // listas públicas de la gente que sigues: una petición por cada seguido
    const { data: listasAmigos = [] } = useQuery({
        queryKey: ['listasAmigos', usuario?.id],
        enabled: !!usuario,
        queryFn: async () => {
            const seguidos = (await api.get(`/usuarios/${usuario.id}/seguidos`, { sinCache: true })).data || []
            const porSeguido = await Promise.all(seguidos.map(s =>
                api.get(`/listas/usuario/${s.idusuario}`, { sinCache: true })
                    .then(r => contenido(r.data).filter(l => l.esPublica).map(l => ({ ...l, nombreUsuario: s.nombre })))
                    .catch(() => [])))
            return porSeguido.flat()
        },
    })

    const tabs = [
        { key: 'explorar', label: t('listas.explorar') },
        ...(usuario ? [{ key: 'amigos', label: t('listas.deAmigos') }] : []),
        ...(usuario ? [{ key: 'mis-listas', label: t('listas.mias') }] : []),
    ]

    if (loading) return <p className="text-texto-sec">{t('comun.cargando')}</p>

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-6">
                <h1 className="font-serif text-4xl leading-none text-texto">{t('listas.titulo')}</h1>
                {usuario && (
                    <Link to="/crear-lista" className="btn-acento">
                        <Plus size={14} /> {t('listas.nueva')}
                    </Link>
                )}
            </div>

            {tabs.length > 1 && (
                <Pestanas pestanas={tabs} activa={tab} onCambiar={setTab} className="mb-8" />
            )}

            {tab === 'explorar' && (
                <>
                    {publicas.length === 0 ? (
                        <div className="py-6">
                            <p className="font-serif text-xl text-texto-sec mb-3">{t('listas.nadiePublica')}</p>
                        </div>
                    ) : (
                        <div className="border-t border-linea">
                            {publicas.map((lista) => (
                                <ListaCard key={lista.idlista} lista={lista} />
                            ))}
                        </div>
                    )}
                </>
            )}

            {tab === 'amigos' && (
                <>
                    {listasAmigos.length === 0 ? (
                        <div className="py-6">
                            <p className="font-serif text-xl text-texto-sec mb-3">{t('listas.amigosSinListas')}</p>
                        </div>
                    ) : (
                        <div className="border-t border-linea">
                            {listasAmigos.map((lista) => (
                                <ListaCard key={lista.idlista} lista={lista} />
                            ))}
                        </div>
                    )}
                </>
            )}

            {tab === 'mis-listas' && (
                <>
                    {misListas.length === 0 ? (
                        <div className="py-6">
                            <p className="font-serif text-xl text-texto-sec mb-3">{t('listas.sinListas')}</p>
                            <Link to="/crear-lista" className="text-acento hover:text-acento-hover text-sm transition-colors">
                                {t('listas.crearPrimera')}
                            </Link>
                        </div>
                    ) : (
                        <div className="border-t border-linea">
                            {misListas.map((lista) => (
                                <ListaCard key={lista.idlista} lista={lista} />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    )
}