import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { UsersThree } from '@phosphor-icons/react'
import api from '../api/axios'
import FilaLibros from './FilaLibros'
import { useDatos } from '../api/consultas'
import { useTranslation } from 'react-i18next'

export default function LibroEnComunidad({ libro }) {
    const { data: social = { clubs: [] } } = useDatos(`/libros/${libro.idlibro}/social`)
    const { t } = useTranslation()
    const [delAutor, setDelAutor] = useState([])

    useEffect(() => {
        if (libro.idautor) {
            api.get(`/libros/autor/${libro.idautor}?size=13`)
                .then(res => setDelAutor((res.data.content || res.data || []).filter(l => l.idlibro !== libro.idlibro)))
                .catch(() => {})
        }
    }, [libro.idlibro, libro.idautor])

    return (
        <>
            {social.clubs.length > 0 && (
                <section className="border-t border-linea pt-8 mb-12">
                    {social.clubs.length > 0 && (
                        <div>
                            <h2 className="etiqueta mb-4">{t('comunidad.clubsLeyendo')}</h2>
                            <ul className="space-y-3">
                                {social.clubs.map(c => (
                                    <li key={c.idclub}>
                                        <Link to={`/clubs/${c.idclub}`} className="flex items-center gap-3 text-sm group">
                                            <UsersThree size={18} className="text-texto-ter" />
                                            <span className="text-texto group-hover:text-acento">{c.nombre}</span>
                                            <span className="text-texto-ter">
                                                {t('comun.miembros', { count: c.numMiembros })}{c.miRol && t('comunidad.estasDentro')}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </section>
            )}
            {delAutor.length > 0 && (
                <FilaLibros titulo={t('comunidad.masDe', { autor: libro.nombreAutor })} libros={delAutor} verTodo={`/autor/${libro.idautor}`} />
            )}
        </>
    )
}
