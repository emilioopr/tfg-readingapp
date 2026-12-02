import { useState, useEffect } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Check } from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext'
import { useAvisos } from '../context/AvisosContext'
import api from '../api/axios'
import Portada from '../components/Portada'
import ImportarExportar from '../components/ImportarExportar'
import { Estrellas5 } from '../components/PuntuarLibro'

const PASOS = ['Tus géneros', 'Tus libros', 'Otros lectores']

function LibroInicial({ libro, onAnadido }) {
    const { avisar } = useAvisos()
    const [estado, setEstado] = useState(null)
    const [nota, setNota] = useState(null)
    const [guardando, setGuardando] = useState(false)

    const guardar = async (accion, nuevoEstado) => {
        if (guardando) return
        setGuardando(true)
        try {
            await accion()
            if (!estado) onAnadido()
            setEstado(nuevoEstado)
        } catch (err) { avisar(err.response?.data?.mensaje || 'No se ha podido guardar') }
        finally { setGuardando(false) }
    }

    const quieroLeer = () => guardar(() => api.post('/seguimientos', { estado: 'PENDIENTE', idlibro: libro.idlibro }), 'PENDIENTE')
    const puntuar = (valor) => guardar(async () => {
        await api.put(`/valoraciones/libro/${libro.idlibro}`, { puntuacion: valor })
        setNota(valor)
    }, 'LEIDO')

    return (
        <div className="flex flex-col">
            <Portada src={libro.portada} titulo={libro.titulo} autor={libro.nombreAutor} className="w-full" elevar={false} />
            <p className="font-serif text-texto leading-snug mt-2 line-clamp-2">{libro.titulo}</p>
            <p className="text-texto-sec text-xs truncate">{libro.nombreAutor}</p>
            <div className="mt-2 space-y-1.5">
                {estado === 'PENDIENTE' ? (
                    <p className="text-acento text-xs flex items-center gap-1"><Check size={12} /> En Quiero leer</p>
                ) : estado !== 'LEIDO' && (
                    <button onClick={quieroLeer} disabled={guardando} className="text-xs text-texto-sec hover:text-texto underline underline-offset-4 decoration-texto-ter">
                        Quiero leerlo
                    </button>
                )}
                {estado !== 'PENDIENTE' && (
                    <div>
                        <p className="text-texto-ter text-[11px]">{estado === 'LEIDO' ? 'Leído · tu nota' : '¿Ya lo leíste? Puntúalo'}</p>
                        <div className="flex">
                            <Estrellas5 valor={nota} activas={!guardando} onElegir={puntuar} tamano="text-xl" />
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default function Bienvenida() {
    const { usuario } = useAuth()
    const navigate = useNavigate()
    const [paso, setPaso] = useState(0)
    const [categorias, setCategorias] = useState(null)
    const [elegidas, setElegidas] = useState([])
    const [libros, setLibros] = useState(null)
    const [anadidos, setAnadidos] = useState(0)
    const [importar, setImportar] = useState(false)
    const [lectores, setLectores] = useState(null)
    const [siguiendo, setSiguiendo] = useState(new Set())

    useEffect(() => {
        if (!usuario) return
        api.get('/libros/catalogo')
            .then(res => setCategorias((res.data.categorias || []).filter(c => c.total > 0)))
            .catch(() => setCategorias([]))
    }, [usuario])

    useEffect(() => {
        if (paso !== 1 || libros !== null) return
        Promise.all(elegidas.map(slug => api.get(`/libros/categoria/${slug}?size=12`)
            .then(res => res.data.libros || []).catch(() => [])))
            .then(listas => {
                const vistos = new Set(), mezcla = []
                for (let i = 0; i < 12; i++) {
                    for (const lista of listas) {
                        const libro = lista[i]
                        if (libro && !vistos.has(libro.idlibro)) { vistos.add(libro.idlibro); mezcla.push(libro) }
                    }
                }
                setLibros(mezcla.slice(0, 30))
            })
    }, [paso, elegidas, libros])

    useEffect(() => {
        if (paso !== 2 || lectores !== null) return
        api.get('/usuarios/sugeridos').then(res => setLectores(res.data || [])).catch(() => setLectores([]))
    }, [paso, lectores])

    if (!usuario) return <Navigate to="/login" />

    const alternarCategoria = (slug) => {
        setElegidas(prev => prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug])
        setLibros(null)
    }

    const alternarSeguir = async (id) => {
        const sigo = siguiendo.has(id)
        try {
            if (sigo) await api.delete(`/usuarios/${id}/seguir`)
            else await api.post(`/usuarios/${id}/seguir`)
            setSiguiendo(prev => { const s = new Set(prev); if (sigo) s.delete(id); else s.add(id); return s })
        } catch { /* el botón se queda como estaba */ }
    }

    const terminar = () => navigate('/')

    return (
        <div className="max-w-3xl mx-auto pb-16">
            <div className="flex items-center justify-between gap-4 mb-8">
                <ol className="flex items-center gap-2 text-xs text-texto-ter" aria-label="Pasos">
                    {PASOS.map((nombre, i) => (
                        <li key={nombre} className={`flex items-center gap-2 ${i === paso ? 'text-texto' : ''}`}
                            aria-current={i === paso ? 'step' : undefined}>
                            <span className={`w-5 h-5 rounded-full border flex items-center justify-center ${i < paso ? 'bg-texto text-fondo border-texto' : i === paso ? 'border-texto' : 'border-linea'}`}>
                                {i < paso ? <Check size={10} /> : i + 1}
                            </span>
                            <span className="hidden sm:inline">{nombre}</span>
                        </li>
                    ))}
                </ol>
                <button onClick={terminar} className="text-sm text-texto-sec hover:text-texto">Saltar</button>
            </div>

            {paso === 0 && (
                <section>
                    <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto">Hola, {usuario.nombre}</h1>
                    <p className="text-texto-sec mt-3 mb-8">¿Qué te gusta leer? Elige uno o varios géneros y te enseñamos libros para empezar.</p>
                    {categorias === null ? (
                        <p className="text-texto-sec text-sm">Cargando…</p>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {categorias.map(c => (
                                <button key={c.slug} onClick={() => alternarCategoria(c.slug)} aria-pressed={elegidas.includes(c.slug)}
                                        className={`px-3.5 py-2 rounded text-sm ${elegidas.includes(c.slug) ? 'bg-texto text-fondo' : 'border border-linea text-texto-sec hover:text-texto'}`}>
                                    {c.nombre}
                                </button>
                            ))}
                        </div>
                    )}
                    <div className="flex items-center gap-4 mt-10">
                        <button onClick={() => setPaso(1)} disabled={elegidas.length === 0} className="btn-acento">Siguiente</button>
                        <button onClick={() => { setImportar(true); setPaso(1) }} className="text-sm text-texto-sec hover:text-texto">
                            Vengo de Goodreads o StoryGraph
                        </button>
                    </div>
                </section>
            )}

            {paso === 1 && (
                <section>
                    <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto">Llena tus estanterías</h1>
                    <p className="text-texto-sec mt-3 mb-6">
                        Marca los que quieres leer y puntúa los que ya has leído. Con unos pocos basta para empezar.
                    </p>

                    <div className="border border-linea rounded p-4 mb-8">
                        {importar ? (
                            <ImportarExportar soloImportar />
                        ) : (
                            <button onClick={() => setImportar(true)} className="text-sm text-texto-sec hover:text-texto text-left">
                                ¿Vienes de Goodreads o StoryGraph? <span className="text-texto underline underline-offset-4">Importa tu biblioteca</span>
                            </button>
                        )}
                    </div>

                    {elegidas.length > 0 && (libros === null ? (
                        <p className="text-texto-sec text-sm">Buscando libros…</p>
                    ) : libros.length === 0 ? (
                        <p className="text-texto-sec text-sm">Todavía no hay libros de esos géneros en el catálogo. Puedes buscarlos más tarde.</p>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-x-5 gap-y-8">
                            {libros.map(l => <LibroInicial key={l.idlibro} libro={l} onAnadido={() => setAnadidos(n => n + 1)} />)}
                        </div>
                    ))}

                    <div className="sticky bottom-0 bg-fondo/95 border-t border-linea mt-10 py-4 flex items-center justify-between gap-4">
                        <button onClick={() => setPaso(0)} className="text-sm text-texto-sec hover:text-texto">Atrás</button>
                        <span className="text-texto-sec text-sm">{anadidos} {anadidos === 1 ? 'libro añadido' : 'libros añadidos'}</span>
                        <button onClick={() => setPaso(2)} className="btn-acento">Siguiente</button>
                    </div>
                </section>
            )}

            {paso === 2 && (
                <section>
                    <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto">Sigue a otros lectores</h1>
                    <p className="text-texto-sec mt-3 mb-8">Verás lo que leen y opinan en tu inicio.</p>
                    {lectores === null ? (
                        <p className="text-texto-sec text-sm">Cargando…</p>
                    ) : lectores.length === 0 ? (
                        <p className="text-texto-sec text-sm">Todavía somos pocos por aquí. Más adelante podrás buscar lectores desde el buscador.</p>
                    ) : (
                        <ul className="divide-y divide-linea border-y border-linea">
                            {lectores.map(l => (
                                <li key={l.idusuario} className="flex items-center gap-4 py-3">
                                    {l.avatar ? (
                                        <img src={l.avatar} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" />
                                    ) : (
                                        <span className="w-10 h-10 rounded-full border border-linea flex items-center justify-center font-serif text-texto-sec shrink-0">
                                            {l.nombre.charAt(0).toUpperCase()}
                                        </span>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <p className="text-texto truncate">{l.nombre}</p>
                                        <p className="text-texto-sec text-xs truncate">
                                            {l.seguidores} {l.seguidores === 1 ? 'seguidor' : 'seguidores'}{l.biografia && ` · ${l.biografia}`}
                                        </p>
                                    </div>
                                    <button onClick={() => alternarSeguir(l.idusuario)}
                                            className={siguiendo.has(l.idusuario) ? 'btn-secundario' : 'btn-acento'}>
                                        {siguiendo.has(l.idusuario) ? 'Siguiendo' : 'Seguir'}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                    <div className="flex items-center justify-between gap-4 mt-10">
                        <button onClick={() => setPaso(1)} className="text-sm text-texto-sec hover:text-texto">Atrás</button>
                        <button onClick={terminar} className="btn-acento">Empezar a leer</button>
                    </div>
                </section>
            )}
        </div>
    )
}
