import { Link } from 'react-router-dom'
import { ACTUALIZADO } from '../utils/legal'

export default function PaginaLegal({ titulo, children }) {
    return (
        <article className="max-w-[68ch] mx-auto pb-16">
            <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto">{titulo}</h1>
            <p className="text-texto-ter text-sm mt-3 mb-10">Última actualización: {ACTUALIZADO}</p>
            <div className="text-texto/90 leading-[1.7] space-y-4
                            [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:text-texto [&_h2]:mt-10 [&_h2]:mb-3
                            [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5
                            [&_a]:underline [&_a]:underline-offset-4 [&_a]:decoration-texto-ter hover:[&_a]:decoration-texto
                            [&_strong]:text-texto [&_strong]:font-medium">
                {children}
            </div>
            <nav className="border-t border-linea mt-14 pt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-texto-sec">
                <Link to="/privacidad" className="hover:text-texto">Privacidad</Link>
                <Link to="/terminos" className="hover:text-texto">Términos de uso</Link>
                <Link to="/aviso-legal" className="hover:text-texto">Aviso legal</Link>
            </nav>
        </article>
    )
}
