import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../api/axios'
import { CaretLeft } from '@phosphor-icons/react'
import { Contador, TarjetaInterruptor } from '../components/Formulario'
import { useAvisos } from '../context/AvisosContext'
import { useTranslation } from 'react-i18next'

export default function CrearLista() {
    const { avisarCarga } = useAvisos()
    const { t } = useTranslation()
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const volver = searchParams.get('volver')
    const idlista = searchParams.get('editar')
    const esEdicion = !!idlista

    const [nombre, setNombre] = useState('')
    const [descripcion, setDescripcion] = useState('')
    const [esPublica, setEsPublica] = useState(true)
    const [error, setError] = useState('')

    const cargarLista = useCallback(async () => {
        try {
            const res = await api.get(`/listas/${idlista}`)
            const lista = res.data
            setNombre(lista.nombre || '')
            setDescripcion(lista.descripcion || '')
            setEsPublica(lista.esPublica)
        } catch (err) { console.error('Error:', err); avisarCarga(err, t('errores.listaEditar')) }
    }, [avisarCarga, idlista, t])

    useEffect(() => {
        if (esEdicion) cargarLista()
    }, [cargarLista, esEdicion, idlista])

    const handleSubmit = async (e) => {
        e.preventDefault(); setError('')
        if (!nombre.trim()) { setError(t('listas.nombreObligatorio')); return }
        try {
            if (esEdicion) {
                await api.put(`/listas/${idlista}`, { nombre, descripcion, esPublica })
                navigate(volver || `/lista/${idlista}`)
            } else {
                await api.post(`/listas`, { nombre, descripcion, esPublica })
                navigate(volver || '/listas')
            }
        } catch (err) { setError(err.response?.data?.mensaje || (esEdicion ? t('crearResena.errorActualizar') : t('listas.errorCrear'))) }
    }

    return (
        <form onSubmit={handleSubmit} className="max-w-md mx-auto min-h-[calc(100dvh-8rem)] flex flex-col">
            <div className="h-10 mb-6 flex items-center">
                <button type="button" onClick={() => navigate(-1)} aria-label={t('comun.cerrar')}
                        className="-ml-2 p-2 text-texto active:opacity-60"><CaretLeft size={24} /></button>
            </div>
            <h1 className="font-serif font-bold text-4xl leading-tight tracking-tight text-texto mb-8">{esEdicion ? t('listas.editar') : t('listas.nueva')}</h1>

            <label htmlFor="nombre-lista" className="block text-sm text-texto-sec">{t('listas.nombre')}</label>
            <input id="nombre-lista" type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={100}
                   className="campo-linea" placeholder={t('listas.nombrePlaceholder')} required />
            <Contador n={nombre.length} max={100} />

            <label htmlFor="descripcion-lista" className="block text-sm text-texto-sec mt-4">{t('listas.descripcion')} <span className="text-texto-ter">{t('comun.opcional')}</span></label>
            <textarea id="descripcion-lista" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={3} maxLength={500}
                      className="campo-linea resize-none" placeholder={t('listas.descripcionPlaceholderNuevo')} />
            <Contador n={descripcion.length} max={500} />

            <h2 className="text-lg font-semibold text-texto mt-8 mb-3">{t('nuevoClub.privacidad')}</h2>
            <TarjetaInterruptor titulo={t('listas.publica')} activo={esPublica} onCambiar={setEsPublica}
                                texto={esPublica ? t('listas.publicaSub') : t('listas.privadaSub')} />

            {!esEdicion && <p className="text-sm text-texto-sec mt-6">{t('listas.despuesLibros')}</p>}

            {error && <p className="text-error text-sm mt-4">{error}</p>}
            <div className="mt-auto pt-10">
                <button type="submit" disabled={!nombre.trim()} className="btn-primario w-full rounded-full py-3.5 text-base font-semibold disabled:opacity-40">
                    {esEdicion ? t('crearResena.guardarCambios') : t('listas.crear')}
                </button>
            </div>
        </form>
    )
}
