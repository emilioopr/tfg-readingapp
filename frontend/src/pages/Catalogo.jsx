import { Link, useSearchParams } from 'react-router-dom'
import LibroCard from '../components/LibroCard'
import FilaLibros from '../components/FilaLibros'
import { useDatos } from '../api/consultas'
import Portada from '../components/Portada'
import { formatoMedia } from '../utils/notas'
import { nombreCategoria, nombreCategoriaSlug, tituloFila } from '../utils/categorias'
import { useTranslation } from 'react-i18next'
import { ES_APP } from '../utils/plataforma'

// En la app, centrado como el libro que estás leyendo en el inicio
function DestacadoApp({ libro }) {
    const { t } = useTranslation()
    return (
        <section className="text-center mb-10">
            <p className="etiqueta mb-4">{t('catalogo.recomendadoHoy')}</p>
            <Link to={`/libro/${libro.idlibro}`} className="inline-block">
                <Portada src={libro.portada} titulo={libro.titulo} autor={libro.nombreAutor} id={libro.idlibro} className="w-40 shadow-2xl" />
            </Link>
            <h2 className="text-2xl font-bold leading-tight tracking-tight text-texto mt-5">{libro.titulo}</h2>
            <p className="text-sm text-texto-sec mt-1">
                {[libro.nombreAutor, libro.anioPublicacion, libro.categoria && nombreCategoria(libro.categoria)].filter(Boolean).join(' · ')}
                {libro.notaMedia != null && <span className="text-texto tabular-nums"> · ★ {formatoMedia(libro.notaMedia)}</span>}
            </p>
            {libro.sinopsis && <p className="text-sm text-texto-sec leading-relaxed mt-4 line-clamp-3 text-left">{libro.sinopsis}</p>}
            <Link to={`/libro/${libro.idlibro}`} className="btn-acento w-72 max-w-full mt-5">{t('catalogo.verLibro')}</Link>
        </section>
    )
}

function Destacado({ libro }) {
    const { t } = useTranslation()
    if (ES_APP) return <DestacadoApp libro={libro} />
    return (
        <section className="flex flex-col sm:flex-row gap-6 sm:gap-10 items-start mb-12">
            <Link to={`/libro/${libro.idlibro}`} className="group flex-shrink-0">
                <Portada src={libro.portada} titulo={libro.titulo} autor={libro.nombreAutor} id={libro.idlibro} className="w-32 sm:w-44" />
            </Link>
            <div className="min-w-0 max-w-2xl">
                <p className="etiqueta mb-3">{t('catalogo.recomendadoHoy')}</p>
                <h2 className="font-serif text-3xl sm:text-5xl leading-[1.05] tracking-tight text-texto">{libro.titulo}</h2>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-3 text-sm text-texto-sec">
                    <span className="text-texto/90">{libro.nombreAutor}</span>
                    {libro.anioPublicacion && <><span className="text-texto-ter">·</span><span>{libro.anioPublicacion}</span></>}
                    {libro.categoria && <><span className="text-texto-ter">·</span><span>{nombreCategoria(libro.categoria)}</span></>}
                    {libro.notaMedia != null && <><span className="text-texto-ter">·</span><span className="text-texto tabular-nums">★ {formatoMedia(libro.notaMedia)}</span></>}
                </div>
                {libro.sinopsis && (
                    <p className="font-serif text-texto/85 text-[17px] leading-[1.65] mt-5 line-clamp-4">{libro.sinopsis}</p>
                )}
                <Link to={`/libro/${libro.idlibro}`} className="btn-acento mt-6">{t('catalogo.verLibro')}</Link>
            </div>
        </section>
    )
}

function Esqueleto() {
    return (
        <div className="animate-pulse">
            <div className="flex gap-10 mb-12">
                <div className="w-44 aspect-[2/3] bg-superficie rounded-[2px]" />
                <div className="flex-1 space-y-4 pt-2"><div className="h-3 w-32 bg-superficie" /><div className="h-10 w-2/3 bg-superficie" /><div className="h-4 w-1/3 bg-superficie" /></div>
            </div>
            {[0, 1].map((i) => (
                <div key={i} className="border-t border-linea pt-8 mb-12">
                    <div className="h-3 w-40 bg-superficie mb-6" />
                    <div className="flex gap-6 overflow-hidden">
                        {Array.from({ length: 8 }).map((_, j) => <div key={j} className="w-36 aspect-[2/3] bg-superficie rounded-[2px] flex-shrink-0" />)}
                    </div>
                </div>
            ))}
        </div>
    )
}

export default function Catalogo() {
    const [searchParams] = useSearchParams()
    const query = searchParams.get('q') || ''
    const { t } = useTranslation()

    const { data: catalogo, isPending: cargandoCatalogo } = useDatos(query ? null : '/libros/catalogo')
    const { data: resultados = [], isPending: cargandoResultados } = useDatos(
        query ? `/libros/buscar?titulo=${encodeURIComponent(query)}&size=24` : null, { select: (d) => d?.content || d || [] })
    const cargando = query ? cargandoResultados : cargandoCatalogo

    if (query) {
        return (
            <div>
                <p className="etiqueta mb-2">{t('catalogo.libros')}</p>
                <h1 className="font-serif text-4xl text-texto mb-10">«{query}»</h1>
                {cargando ? <p className="text-texto-sec">{t('comun.buscando')}</p> : resultados.length === 0 ? (
                    <p className="font-serif text-xl text-texto-sec">{t('catalogo.ningunoCoincide', { q: query })}</p>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-5 gap-y-8">
                        {resultados.map((libro) => <LibroCard key={libro.idlibro} libro={libro} className="w-full" />)}
                    </div>
                )}
            </div>
        )
    }

    if (cargando) return <Esqueleto />
    if (!catalogo) return <p className="text-texto-sec">{t('catalogo.errorCargar')}</p>

    return (
        <div>
            {catalogo.destacado && <Destacado libro={catalogo.destacado} />}

            {catalogo.categorias?.length > 0 && (
                <div className={`flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden mb-10 ${ES_APP ? '-mx-4 px-4' : ''}`}>
                    {catalogo.categorias.map((c) => (
                        <Link key={c.slug} to={`/catalogo/categoria/${c.slug}`}
                              className={`flex-shrink-0 border border-linea hover:border-texto-ter hover:text-texto text-texto-sec text-sm px-3 py-1.5 ${ES_APP ? 'rounded-full -mx-0' : 'rounded'}`}>
                            {nombreCategoriaSlug(c.slug, c.nombre)}
                        </Link>
                    ))}
                </div>
            )}

            {catalogo.filas.map((fila) => (
                <FilaLibros key={fila.clave} titulo={tituloFila(fila)} libros={fila.libros}
                            verTodo={fila.slugCategoria ? `/catalogo/categoria/${fila.slugCategoria}` : null} />
            ))}
        </div>
    )
}
