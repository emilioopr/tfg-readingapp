import { useState, useEffect, useRef, useCallback } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import Portada from '../components/Portada'
import Pestanas from '../components/Pestanas'
import { useAvisos } from '../context/AvisosContext'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import Catalogo from './Catalogo'
import Resenas from './Resenas'
import Citas from './Citas'
import Listas from './Listas'
import { EXPLORAR } from '../utils/navegacion'
import { ES_APP } from '../utils/plataforma'

const SIZE = 24

function Avatar({ src, nombre }) {
    return src
        ? <img src={src} alt="" className="w-12 h-12 rounded-full object-cover flex-shrink-0 border border-linea" />
        : <div className="w-12 h-12 rounded-full flex-shrink-0 border border-linea flex items-center justify-center text-texto-sec font-serif text-lg">{nombre?.charAt(0).toUpperCase()}</div>
}

const vacio = (texto) => <p className="font-serif text-xl text-texto-sec py-6">{texto}</p>

const claveLibro = (l) => (l.externo ? `g-${l.idExterno}` : `l-${l.idlibro}`)

const normalizar = (s) => (s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim()
const tituloPrincipal = (t) => normalizar((t || '').split(/[:.(/]/)[0])
const palabrasAutor = (a) => normalizar(a).split(' ').filter(p => p.length >= 4)
// Mismo autor si comparten 2 palabras del nombre (o la única del más corto): Brian y Frank Herbert no son el mismo
const mismoAutor = (a, b) => {
    const [pa, pb] = [palabrasAutor(a), palabrasAutor(b)]
    const comunes = pa.filter(p => pb.includes(p)).length
    return comunes > 0 && comunes >= Math.min(2, pa.length, pb.length)
}
const mismaObra = (a, b) => tituloPrincipal(a.titulo) === tituloPrincipal(b.titulo) && mismoAutor(a.nombreAutor, b.nombreAutor)

function CajaBusqueda({ inicial, autoFocus, className = '' }) {
    const navigate = useNavigate()
    const { t } = useTranslation()
    const [texto, setTexto] = useState(inicial)
    return (
        <form role="search" className={`relative ${className}`}
              onSubmit={(e) => { e.preventDefault(); if (texto.trim()) navigate(`/buscar?q=${encodeURIComponent(texto.trim())}`) }}>
            <MagnifyingGlass aria-hidden size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-texto-ter pointer-events-none" />
            <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} autoFocus={autoFocus}
                   placeholder={t('nav.buscadorPlaceholder')} aria-label={t('nav.buscadorAria')}
                   className="campo pl-10 py-2.5" />
        </form>
    )
}

const GOOGLE_INICIO = { titulo: 0, autor: 0, general: 0 }
const MAX_TANDAS_GOOGLE = 5

export default function Busqueda() {
    const { avisar, avisarCarga } = useAvisos()
    const { t } = useTranslation()
    const [searchParams, setSearchParams] = useSearchParams()
    const query = searchParams.get('q') || ''
    const { usuario } = useAuth()
    const navigate = useNavigate()

    const [tab, setTab] = useState('libros')
    const [resultados, setResultados] = useState([])
    const [loading, setLoading] = useState(false)
    const [hayMas, setHayMas] = useState(false)
    const [cargandoMas, setCargandoMas] = useState(false)
    const [buscandoExternos, setBuscandoExternos] = useState(false)
    const [abriendo, setAbriendo] = useState(null)
    const importando = useRef(false)
    const [seguidos, setSeguidos] = useState([])

    const paginaLocal = useRef(0)
    const localAgotado = useRef(false)
    const googleIndex = useRef(GOOGLE_INICIO)
    const googleAgotado = useRef(false)
    const busquedaId = useRef(0)
    const librosMostrados = useRef([])
    const librosPendientes = useRef([])

    const acumularLibros = useCallback((libros) => {
        const vistos = [...librosMostrados.current, ...librosPendientes.current]
        const claves = new Set(vistos.map(claveLibro))
        const nuevos = libros.filter(l => !claves.has(claveLibro(l)) && !(l.externo && vistos.some(p => mismaObra(p, l))))
        librosPendientes.current = [...librosPendientes.current, ...nuevos]
    }, [])

    const mostrarLibros = useCallback((cuantos) => {
        const lote = librosPendientes.current.slice(0, cuantos)
        librosPendientes.current = librosPendientes.current.slice(lote.length)
        librosMostrados.current = [...librosMostrados.current, ...lote]
        setResultados(librosMostrados.current)
        return lote.length
    }, [])

    const cargarMasLibros = useCallback(async () => {
        const id = busquedaId.current
        try {
            let faltan = SIZE - mostrarLibros(SIZE)

            if (faltan > 0 && !localAgotado.current) {
                const res = await api.get(`/libros/buscar?titulo=${encodeURIComponent(query)}&page=${paginaLocal.current}&size=${SIZE}`)
                if (id !== busquedaId.current) return
                const locales = (res.data.content || res.data || []).map(l => ({ ...l, externo: false }))
                paginaLocal.current += 1
                if (locales.length < SIZE) localAgotado.current = true
                acumularLibros(locales)
                faltan -= mostrarLibros(faltan)
                setLoading(false)
            }

            if (!usuario) googleAgotado.current = true

            for (let tanda = 0; faltan > 0 && !googleAgotado.current && tanda < MAX_TANDAS_GOOGLE; tanda++) {
                setBuscandoExternos(true)
                const res = await api.get('/libros/buscar/google', { params: { q: query, ...googleIndex.current } })
                if (id !== busquedaId.current) return
                googleIndex.current = res.data.siguiente
                googleAgotado.current = !res.data.hayMas
                acumularLibros(res.data.resultados || [])
                faltan -= mostrarLibros(faltan)
            }

            setHayMas(librosPendientes.current.length > 0 || !(localAgotado.current && googleAgotado.current))
        } catch (err) {
            console.error('Error buscando libros:', err); avisarCarga(err, t('errores.buscarLibros'))
        } finally {
            if (id === busquedaId.current) {
                setLoading(false)
                setBuscandoExternos(false)
                setCargandoMas(false)
            }
        }
    }, [avisarCarga, acumularLibros, mostrarLibros, query, usuario, t])

    const verMas = async () => {
        setCargandoMas(true)
        await cargarMasLibros()
    }

    const abrirLibro = async (libro) => {
        if (!libro.externo) {
            navigate(`/libro/${libro.idlibro}`)
            return
        }
        if (importando.current) return // un doble clic importaba el libro dos veces
        importando.current = true
        setAbriendo(libro.idExterno)
        try {
            const res = await api.post(`/libros/importar/google/${libro.idExterno}`)
            navigate(`/libro/${res.data.idlibro}`)
        } catch (err) {
            avisar(err.response?.data?.mensaje || t('busqueda.errorAbrir'))
        } finally {
            importando.current = false
            setAbriendo(null)
        }
    }

    const cargarSeguidos = useCallback(async () => {
        try {
            const res = await api.get(`/usuarios/${usuario.id}/seguidos`)
            setSeguidos((res.data || []).map(u => u.idusuario))
        } catch (err) { console.error('Error:', err) }
    }, [usuario])

    const buscarAutores = useCallback(async () => {
        try {
            const res = await api.get(`/autores/buscar?nombre=${encodeURIComponent(query)}`)
            setResultados(res.data.content || res.data || [])
        } catch (err) { console.error('Error:', err); avisarCarga(err, t('errores.buscarAutores')) }
        finally { setLoading(false) }
    }, [avisarCarga, query, t])

    const buscarUsuarios = useCallback(async () => {
        try {
            const res = await api.get(`/usuarios/buscar?nombre=${encodeURIComponent(query)}`)
            setResultados(res.data.content || res.data || [])
        } catch (err) { console.error('Error:', err); avisarCarga(err, t('errores.buscarUsuarios')) }
        finally { setLoading(false) }
    }, [avisarCarga, query, t])

    useEffect(() => {
        if (!query) return
        busquedaId.current++
        librosMostrados.current = []
        librosPendientes.current = []
        setResultados([])
        setHayMas(false)
        setLoading(true)
        setBuscandoExternos(false)
        paginaLocal.current = 0
        localAgotado.current = false
        googleIndex.current = GOOGLE_INICIO
        googleAgotado.current = false

        if (tab === 'libros') {
            cargarMasLibros()
        } else if (tab === 'autores') {
            buscarAutores()
        } else {
            buscarUsuarios()
            if (usuario) cargarSeguidos()
        }
    }, [buscarAutores, buscarUsuarios, cargarMasLibros, cargarSeguidos, query, tab, usuario])

    const toggleSeguir = async (idusuario) => {
        try {
            if (seguidos.includes(idusuario)) {
                await api.delete(`/usuarios/${idusuario}/seguir`)
                setSeguidos(prev => prev.filter(id => id !== idusuario))
            } else {
                await api.post(`/usuarios/${idusuario}/seguir`)
                setSeguidos(prev => [...prev, idusuario])
            }
        } catch (err) { avisar(err.response?.data?.mensaje || t('comun.errorGenerico')) }
    }

    const tabs = [
        { key: 'libros', label: t('busqueda.libros') },
        { key: 'autores', label: t('busqueda.autores') },
        ...(usuario ? [{ key: 'usuarios', label: t('busqueda.usuarios') }] : []),
    ]

    // Secciones de Explorar que se eligen bajo la barra cuando no hay búsqueda (?ver=)
    const PAGINAS = { catalogo: Catalogo, resenas: Resenas, citas: Citas, listas: Listas }
    // En la app, reseñas, citas y listas están en las pestañas del inicio: aquí solo queda el catálogo
    const secciones = EXPLORAR.filter(e => (usuario || e.publica) && (!ES_APP || e.clave === 'catalogo')).map(e => e.clave === 'catalogo'
        ? { id: 'libros', label: t('catalogo.libros'), Pagina: Catalogo }
        : { id: e.clave, label: t(`nav.${e.clave}`), Pagina: PAGINAS[e.clave] })
    const seccion = secciones.find(s => s.id === searchParams.get('ver')) ?? secciones[0]
    // Las secciones ya abiertas se quedan montadas (solo se ocultan) para no recargarlas al volver a ellas
    const [abiertas, setAbiertas] = useState(() => new Set([seccion.id]))
    if (!abiertas.has(seccion.id)) setAbiertas(new Set(abiertas).add(seccion.id))

    if (!query) {
        return (
            // Sin búsqueda, debajo de la barra va todo lo de Explorar (catálogo, reseñas, citas y listas)
            <div>
                <CajaBusqueda key="vacia" inicial="" className="max-w-3xl mb-4" />
                {secciones.length > 1 && <nav className="flex gap-2 mb-8">
                    {secciones.map(({ id, label }) => (
                        <button key={id} onClick={() => setSearchParams(id === 'libros' ? {} : { ver: id }, { replace: true })}
                                aria-pressed={id === seccion.id}
                                className={`flex-1 min-w-0 truncate text-center border text-sm px-2 py-1.5 rounded ${id === seccion.id ? 'border-texto bg-texto text-fondo' : 'border-linea text-texto-sec hover:text-texto hover:border-texto-ter'}`}>
                            {label}
                        </button>
                    ))}
                </nav>}
                {secciones.filter(s => abiertas.has(s.id) || s.id === seccion.id).map(({ id, Pagina }) => (
                    <div key={id} hidden={id !== seccion.id}><Pagina /></div>
                ))}
            </div>
        )
    }

    return (
        <div className="max-w-3xl mx-auto">
            <CajaBusqueda key={query} inicial={query} className="lg:hidden mb-6" />
            <p className="etiqueta mb-2">{t('busqueda.resultadosPara')}</p>
            <h1 className="font-serif text-4xl sm:text-5xl leading-tight tracking-tight text-texto mb-8 break-words">«{query}»</h1>

            <Pestanas pestanas={tabs} activa={tab} onCambiar={setTab} className="mb-2" />

            {loading && <p className="text-texto-sec py-6">{t('comun.buscando')}</p>}

            {!loading && tab === 'libros' && (
                <>
                    {resultados.length === 0 && !buscandoExternos ? vacio(t('busqueda.sinLibros', { q: query })) : (
                        <div className="divide-y divide-linea">
                            {resultados.map((libro) => (
                                <button key={claveLibro(libro)} type="button" onClick={() => abrirLibro(libro)}
                                        className="w-full text-left py-5 flex gap-5 group relative">
                                    <Portada src={libro.portada} titulo={libro.titulo} autor={libro.nombreAutor} id={libro.idlibro ?? libro.idExterno}
                                             elevar={false} className="w-16 flex-shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <p className="font-serif text-xl leading-snug text-texto group-hover:text-acento line-clamp-2">{libro.titulo}</p>
                                        <p className="text-texto-sec text-sm mt-0.5">
                                            {libro.nombreAutor}
                                            {libro.genero && <span className="text-texto-ter"> · {libro.genero}</span>}
                                            {libro.numPaginas && <span className="text-texto-ter"> · {t('busqueda.pag', { n: libro.numPaginas })}</span>}
                                        </p>
                                        {libro.sinopsis && (
                                            <p className="text-texto-sec text-sm mt-2 line-clamp-2">{libro.sinopsis}</p>
                                        )}
                                    </div>
                                    {abriendo === libro.idExterno && (
                                        <span className="absolute inset-0 bg-fondo/70 flex items-center justify-center text-texto text-sm">{t('busqueda.abriendo')}</span>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}

                    {buscandoExternos && (
                        <p className="text-texto-sec text-sm text-center mt-6">{t('busqueda.buscandoMas')}</p>
                    )}

                    {hayMas && !buscandoExternos && resultados.length > 0 && (
                        <div className="text-center mt-8">
                            <button onClick={verMas} disabled={cargandoMas} className="btn-secundario">
                                {cargandoMas ? t('comun.cargando') : t('comun.verMas')}
                            </button>
                        </div>
                    )}
                </>
            )}

            {!loading && tab === 'autores' && (
                resultados.length === 0 ? vacio(t('busqueda.sinAutores', { q: query })) : (
                    <div className="divide-y divide-linea">
                        {resultados.map((autor) => (
                            <Link key={autor.idautor} to={`/autor/${autor.idautor}`} className="py-4 flex items-center gap-4 group">
                                <Avatar src={autor.foto} nombre={autor.nombre} />
                                <div className="flex-1 min-w-0">
                                    <p className="font-serif text-lg text-texto group-hover:text-acento">{autor.nombre}</p>
                                    {autor.nacionalidad && <p className="text-texto-sec text-sm">{autor.nacionalidad}</p>}
                                </div>
                            </Link>
                        ))}
                    </div>
                )
            )}

            {!loading && tab === 'usuarios' && (
                resultados.length === 0 ? vacio(t('busqueda.sinUsuarios', { q: query })) : (
                    <div className="divide-y divide-linea">
                        {resultados.map((u) => (
                            <div key={u.idusuario} className="py-4 flex items-center gap-4">
                                <Link to={`/usuario/${u.idusuario}`} className="flex items-center gap-4 flex-1 min-w-0 group">
                                    <Avatar src={u.avatar} nombre={u.nombre} />
                                    <div className="min-w-0">
                                        <p className="font-serif text-lg text-texto group-hover:text-acento truncate">{u.nombre}</p>
                                        <p className="text-texto-sec text-sm">{t('comun.seguidores', { count: u.seguidores || 0 })}</p>
                                    </div>
                                </Link>
                                {usuario && u.idusuario !== usuario.id && (
                                    <button onClick={() => toggleSeguir(u.idusuario)}
                                            className={`flex-shrink-0 ${seguidos.includes(u.idusuario) ? 'btn-secundario' : 'btn-acento'}`}>
                                        {seguidos.includes(u.idusuario) ? t('comun.siguiendo') : t('comun.seguir')}
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )
            )}
        </div>
    )
}
