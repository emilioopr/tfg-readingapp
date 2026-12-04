import { useState, useEffect, useCallback } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import Hilo from './Hilo'
import { useTranslation } from 'react-i18next'

export default function Comentarios({ resena }) {
    const { usuario } = useAuth()
    const { t } = useTranslation()
    const [comentarios, setComentarios] = useState(null)

    const cargar = useCallback(async () => {
        try { setComentarios((await api.get(`/resenas/${resena.idresena}/comentarios`)).data || []) }
        catch { setComentarios([]) }
    }, [resena.idresena])

    useEffect(() => { cargar() }, [cargar])

    if (!resena.esPublica) return null

    return (
        <section className="max-w-3xl mx-auto mt-10" aria-labelledby="titulo-comentarios">
            <h2 id="titulo-comentarios" className="etiqueta mb-2">
                {t('comentarios.titulo')}{comentarios?.length > 0 && ` · ${comentarios.length}`}
            </h2>
            <Hilo
                mensajes={comentarios}
                idDe={(c) => c.idcomentario}
                tipoDenuncia="COMENTARIO"
                maximo={1000}
                placeholder={t('comentarios.placeholder')}
                vacio={t('comentarios.vacio')}
                puedeBorrar={(c) => usuario && (usuario.id === c.idusuario || usuario.id === resena.idusuario || usuario.rol === 'ADMIN')}
                onBorrar={async (c) => { await api.delete(`/comentarios/${c.idcomentario}`); cargar() }}
                onEnviar={usuario ? async (texto) => { await api.post(`/resenas/${resena.idresena}/comentarios`, { texto }); cargar() } : null}
            />
        </section>
    )
}
