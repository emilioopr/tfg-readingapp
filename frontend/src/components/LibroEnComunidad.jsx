import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { UsersThree } from '@phosphor-icons/react'
import api from '../api/axios'
import FilaLibros from './FilaLibros'
import { useTranslation } from 'react-i18next'

export default function LibroEnComunidad({ libro }) {
    const [social, setSocial] = useState({ amigos: [], clubs: [] })
    const { t } = useTranslation()
    const [delAutor, setDelAutor] = useState([])

    useEffect(() => {
        api.get(`/libros/${libro.idlibro}/social`).then(res => setSocial(res.data)).catch(() => {})
        if (libro.idautor) {
            api.get(`/libros/autor/${libro.idautor}?size=13`)
                .then(res => setDelAutor((res.data.content || res.data || []).filter(l => l.idlibro !== libro.idlibro)))
                .catch(() => {})
        }
    }, [libro.idlibro, libro.idautor])

    return (
        <>
            {(social.amigos.length > 0 || social.clubs.length > 0) && (
                <section className="border-t border-linea pt-8 mb-12 grid gap-10 md:grid-cols-2">
                    {social.amigos.length > 0 && (
                        <div>
                            <h2 className="etiqueta mb-4">{t('comunidad.personasQueSigues')}</h2>
                            <ul className="space-y-3">
                                {social.amigos.slice(0, 8).map(a => (
                                    <li key={a.idusuario} className="flex items-center gap-3 text-sm">
                                        {a.avatar ? (
                                            <img src={a.avatar} alt="" className="w-7 h-7 rounded-full object-cover" />
                                        ) : (
                                            <span className="w-7 h-7 rounded-full border border-linea flex items-center justify-center font-serif text-xs text-texto-sec">
                                                {a.nombre.charAt(0).toUpperCase()}
                                            </span>
                                        )}
                                        <Link to={`/usuario/${a.idusuario}`} className="text-texto hover:text-acento">{a.nombre}</Link>
                                        <span className="text-texto-ter">{t(`comunidad.${a.estado}`)}</span>
                                    </li>
                                ))}
                            </ul>
                            {social.amigos.length > 8 && <p className="text-texto-ter text-xs mt-3">{t('comunidad.yMas', { n: social.amigos.length - 8 })}</p>}
                        </div>
                    )}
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
