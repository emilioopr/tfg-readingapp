import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useTranslation } from 'react-i18next'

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
    const { t } = useTranslation()
    const queHace = t('landing.queHace', { returnObjects: true })
    const diferencias = t('landing.diferencias', { returnObjects: true })
    return (
        <div className="min-h-screen bg-fondo overflow-x-hidden">
            <Navbar />

            <section className="max-w-4xl mx-auto px-6 pt-24 pb-16 sm:pt-32 sm:pb-20 text-center">
                <p className="etiqueta mb-6">{t('landing.etiqueta')}</p>
                <h1 className="font-serif text-5xl sm:text-7xl leading-[1.02] tracking-tight text-texto">
                    {t('landing.titulo1')}<br />
                    <em className="text-texto-sec">{t('landing.titulo2')}</em>
                </h1>
                <p className="text-lg text-texto-sec leading-relaxed mt-8 max-w-xl mx-auto">
                    {t('landing.sub')}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 mt-10">
                    <Link to="/registro" className="btn-acento px-6 py-3 text-base">{t('landing.empieza')}</Link>
                    <Link to="/catalogo" className="btn-secundario px-6 py-3 text-base">{t('landing.explorar')}</Link>
                </div>
                <p className="text-texto-ter text-sm mt-6">{t('landing.vienes')}</p>
            </section>

            <section className="max-w-6xl mx-auto px-6 pb-24 relative">
                <Captura src="/landing/inicio.webp" ancho={1280} alto={760} prioridad
                         alt={t('landing.altInicio')} />
                <Movil src="/landing/movil-inicio.webp" alt={t('landing.altMovil')}
                       className="hidden md:block absolute -bottom-2 right-0 lg:-right-6 w-48 lg:w-56" />
            </section>

            <section className="border-t border-linea">
                <div className="max-w-5xl mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-0 md:divide-x divide-linea">
                    {queHace.map(([titulo, texto], i) => (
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
                        <p className="etiqueta mb-4">{t('landing.fichaEtiqueta')}</p>
                        <h2 className="font-serif text-4xl sm:text-5xl tracking-tight text-texto leading-[1.05]">{t('landing.fichaTitulo')}</h2>
                        <p className="text-texto-sec leading-relaxed mt-6">
                            {t('landing.fichaTexto')}
                        </p>
                    </div>
                    <Captura src="/landing/libro.webp" ancho={1280} alto={760}
                             alt={t('landing.altLibro')} />
                </div>
            </section>

            <section className="border-t border-linea">
                <div className="max-w-6xl mx-auto px-6 py-24 grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-center">
                    <div className="relative order-2 lg:order-1">
                        <Captura src="/landing/club.webp" ancho={1280} alto={760}
                                 alt={t('landing.altClub')} />
                        <Movil src="/landing/movil-club.webp" alt={t('landing.altMovilClub')}
                               className="hidden sm:block absolute -bottom-12 -right-2 lg:-right-8 w-36 lg:w-44" />
                    </div>
                    <div className="order-1 lg:order-2">
                        <p className="etiqueta mb-4">{t('landing.clubsEtiqueta')}</p>
                        <h2 className="font-serif text-4xl sm:text-5xl tracking-tight text-texto leading-[1.05]">{t('landing.clubsTitulo')}</h2>
                        <p className="text-texto-sec leading-relaxed mt-6">
                            {t('landing.clubsTexto')}
                        </p>
                    </div>
                </div>
            </section>

            <section className="border-t border-linea">
                <div className="max-w-5xl mx-auto px-6 py-20">
                    <h2 className="font-serif text-4xl sm:text-5xl tracking-tight text-texto mb-14">{t('landing.noEsOtra')}</h2>
                    <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-16">
                        {diferencias.map(([titulo, texto]) => (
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
                    <h2 className="font-serif text-4xl sm:text-5xl tracking-tight text-texto">{t('landing.empezamos')}</h2>
                    <p className="text-texto-sec text-lg mt-4 mb-10">{t('landing.proxima')}</p>
                    <Link to="/registro" className="btn-acento px-6 py-3 text-base">{t('landing.crearGratis')}</Link>
                </div>
            </section>

            <footer className="border-t border-linea py-8 px-6">
                <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
                    <span className="font-serif text-xl text-texto">Bookmark</span>
                    <nav className="flex flex-wrap gap-x-5 gap-y-2 text-texto-ter text-sm">
                        <Link to="/privacidad" className="hover:text-texto">{t('nav.privacidad')}</Link>
                        <Link to="/terminos" className="hover:text-texto">{t('nav.terminos')}</Link>
                        <Link to="/aviso-legal" className="hover:text-texto">{t('nav.avisoLegal')}</Link>
                    </nav>
                </div>
            </footer>
        </div>
    )
}
