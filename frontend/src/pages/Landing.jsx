import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'

const QUE_HACE = [
    ['Seguimiento de lectura', 'Marca lo que estás leyendo, apunta la página por la que vas y mantén tu racha. Todo tu historial, en un sitio.'],
    ['Reseñas que dicen algo', 'Medias estrellas, el ritmo del libro y su ambiente. No solo un número: la impresión completa. Pública o solo para ti.'],
    ['Comunidad lectora', 'Sigue a otros lectores, comenta sus reseñas, únete a clubs y recomienda libros de persona a persona.'],
]

const DIFERENCIAS = [
    ['Clubs de lectura', 'Leed el mismo libro a la vez, ved por qué página va cada uno y debatid sin miedo: los spoilers se ocultan.'],
    ['Trae tu biblioteca', '¿Vienes de Goodreads o StoryGraph? Sube su archivo y en un minuto tienes aquí tus lecturas, notas y reseñas.'],
    ['Retos con amigos', 'Personales o compartidos: por libros, páginas u horas. El progreso se actualiza solo mientras lees.'],
    ['Recomendaciones directas', 'Pásale un libro a alguien en una conversación privada. Sin algoritmos, solo personas que conoces.'],
    ['Notas, citas y tu mural', 'Anota lo que piensas, guarda las frases que te marcan y cuélgalas en tu perfil.'],
    ['Tu edición', 'Elige la edición que tienes en las manos: las páginas y la portada cuadran con tu ejemplar.'],
]

function Captura({ src, alt, ancho, alto, className = '', prioridad = false }) {
    return (
        <img src={src} alt={alt} width={ancho} height={alto} loading={prioridad ? 'eager' : 'lazy'} decoding="async"
             className={`block w-full h-auto rounded-lg border border-linea shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] ${className}`} />
    )
}

function Movil({ src, alt, className = '' }) {
    return (
        <div className={`rounded-[2rem] border-[6px] border-superficie-alta bg-fondo overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.9)] ${className}`}>
            <img src={src} alt={alt} width={780} height={1560} loading="lazy" decoding="async" className="block w-full h-auto" />
        </div>
    )
}

export default function Landing() {
    return (
        <div className="min-h-screen bg-fondo overflow-x-hidden">
            <Navbar />

            <section className="max-w-4xl mx-auto px-6 pt-24 pb-16 sm:pt-32 sm:pb-20 text-center">
                <p className="etiqueta mb-6">Tu cuaderno de lectura</p>
                <h1 className="font-serif text-5xl sm:text-7xl leading-[1.02] tracking-tight text-texto">
                    Cada libro es un mundo.<br />
                    <em className="text-texto-sec">Construye el tuyo.</em>
                </h1>
                <p className="text-lg text-texto-sec leading-relaxed mt-8 max-w-xl mx-auto">
                    Guarda lo que lees, comenta con otros lectores y descubre qué están leyendo tus amigos.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 mt-10">
                    <Link to="/registro" className="btn-acento px-6 py-3 text-base">Empieza gratis</Link>
                    <Link to="/catalogo" className="btn-secundario px-6 py-3 text-base">Explorar libros</Link>
                </div>
                <p className="text-texto-ter text-sm mt-6">¿Vienes de Goodreads o StoryGraph? Te traes todo tu historial.</p>
            </section>

            <section className="max-w-6xl mx-auto px-6 pb-24 relative">
                <Captura src="/landing/inicio.webp" ancho={1280} alto={760} prioridad
                         alt="Pantalla de inicio de Bookmark: el libro que estás leyendo con tu página actual, tu racha de lectura y la actividad de tus amigos" />
                <Movil src="/landing/movil-inicio.webp" alt="Bookmark en el móvil"
                       className="hidden md:block absolute -bottom-2 right-0 lg:-right-6 w-48 lg:w-56" />
            </section>

            <section className="border-t border-linea">
                <div className="max-w-5xl mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-0 md:divide-x divide-linea">
                    {QUE_HACE.map(([titulo, texto], i) => (
                        <div key={titulo} className="md:px-8 first:md:pl-0 last:md:pr-0">
                            <p className="font-serif text-texto-ter text-lg mb-3 tabular-nums">{String(i + 1).padStart(2, '0')}</p>
                            <h3 className="font-serif text-2xl text-texto mb-3">{titulo}</h3>
                            <p className="text-texto-sec text-sm leading-relaxed">{texto}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="border-t border-linea">
                <div className="max-w-6xl mx-auto px-6 py-24 grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center">
                    <div>
                        <p className="etiqueta mb-4">Cada libro, con su gente</p>
                        <h2 className="font-serif text-4xl sm:text-5xl tracking-tight text-texto leading-[1.05]">Mucho más que una ficha.</h2>
                        <p className="text-texto-sec leading-relaxed mt-6">
                            La nota de la comunidad, el ritmo y el ambiente del libro, qué personas de las que sigues lo están leyendo
                            y qué clubs lo comentan ahora mismo. Y tus reseñas, notas y citas, todas juntas.
                        </p>
                    </div>
                    <Captura src="/landing/libro.webp" ancho={1280} alto={760}
                             alt="Ficha de un libro en Bookmark con su nota media, la edición elegida, los amigos que lo leen y los clubs que lo comentan" />
                </div>
            </section>

            <section className="border-t border-linea">
                <div className="max-w-6xl mx-auto px-6 py-24 grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-center">
                    <div className="relative order-2 lg:order-1">
                        <Captura src="/landing/club.webp" ancho={1280} alto={760}
                                 alt="Un club de lectura en Bookmark: el libro del momento, el debate con spoilers ocultos y el progreso de cada miembro" />
                        <Movil src="/landing/movil-club.webp" alt="Un club de lectura en el móvil"
                               className="hidden sm:block absolute -bottom-12 -right-2 lg:-right-8 w-36 lg:w-44" />
                    </div>
                    <div className="order-1 lg:order-2">
                        <p className="etiqueta mb-4">Clubs de lectura</p>
                        <h2 className="font-serif text-4xl sm:text-5xl tracking-tight text-texto leading-[1.05]">Leed juntos, a vuestro ritmo.</h2>
                        <p className="text-texto-sec leading-relaxed mt-6">
                            Elegid un libro y una fecha, ved por qué página va cada uno y comentadlo en el debate del club.
                            Lo que destripa la trama se queda oculto hasta que quieras leerlo.
                        </p>
                    </div>
                </div>
            </section>

            <section className="border-t border-linea">
                <div className="max-w-5xl mx-auto px-6 py-20">
                    <h2 className="font-serif text-4xl sm:text-5xl tracking-tight text-texto mb-14">No es solo otra app de libros.</h2>
                    <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-16">
                        {DIFERENCIAS.map(([titulo, texto]) => (
                            <div key={titulo} className="border-t border-linea py-6">
                                <dt className="font-serif text-xl text-texto mb-2">{titulo}</dt>
                                <dd className="text-texto-sec text-sm leading-relaxed">{texto}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <section className="border-t border-linea">
                <div className="max-w-3xl mx-auto px-6 py-24 text-center">
                    <h2 className="font-serif text-4xl sm:text-5xl tracking-tight text-texto">¿Empezamos?</h2>
                    <p className="text-texto-sec text-lg mt-4 mb-10">Tu próxima lectura ya te está esperando.</p>
                    <Link to="/registro" className="btn-acento px-6 py-3 text-base">Crear cuenta gratis</Link>
                </div>
            </section>

            <footer className="border-t border-linea py-8 px-6">
                <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
                    <span className="font-serif text-xl text-texto">Bookmark</span>
                    <nav className="flex flex-wrap gap-x-5 gap-y-2 text-texto-ter text-sm">
                        <Link to="/privacidad" className="hover:text-texto">Privacidad</Link>
                        <Link to="/terminos" className="hover:text-texto">Términos de uso</Link>
                        <Link to="/aviso-legal" className="hover:text-texto">Aviso legal</Link>
                    </nav>
                </div>
            </footer>
        </div>
    )
}
