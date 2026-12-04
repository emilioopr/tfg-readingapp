import { Link } from 'react-router-dom'
import { ACTUALIZADO } from '../utils/legal'
import { useTranslation } from 'react-i18next'

export default function PaginaLegal({ titulo, children }) {
    const { t, i18n } = useTranslation()
    const fecha = new Date(ACTUALIZADO + 'T00:00').toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric' })
    return (
        <article className="max-w-[68ch] mx-auto pb-16">
            <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto">{titulo}</h1>
            <p className="text-texto-ter text-sm mt-3 mb-10">{t('legal.actualizado', { fecha })}</p>
            {i18n.language !== 'es' && <p className="text-texto-sec text-sm -mt-6 mb-10">{t('legal.traduccion')}</p>}
            <div className="text-texto/90 leading-[1.7] space-y-4
                            [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:text-texto [&_h2]:mt-10 [&_h2]:mb-3
                            [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5
                            [&_a]:underline [&_a]:underline-offset-4 [&_a]:decoration-texto-ter hover:[&_a]:decoration-texto
                            [&_strong]:text-texto [&_strong]:font-medium">
                {children}
            </div>
            <nav className="border-t border-linea mt-14 pt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-texto-sec">
                <Link to="/privacidad" className="hover:text-texto">{t('nav.privacidad')}</Link>
                <Link to="/terminos" className="hover:text-texto">{t('nav.terminos')}</Link>
                <Link to="/aviso-legal" className="hover:text-texto">{t('nav.avisoLegal')}</Link>
            </nav>
        </article>
    )
}
