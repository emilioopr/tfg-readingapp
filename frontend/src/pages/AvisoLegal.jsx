import { Link } from 'react-router-dom'
import PaginaLegal from '../components/PaginaLegal'
import { TITULAR } from '../utils/legal'
import AvisoLegalEn from './legal/AvisoLegalEn'
import { useTranslation } from 'react-i18next'

export default function AvisoLegal() {
    const { i18n } = useTranslation()
    if (i18n.language !== 'es') return <AvisoLegalEn />
    return (
        <PaginaLegal titulo="Aviso legal">
            <p>
                Estos son los datos del titular de Bookmark, conforme a la Ley 34/2002, de servicios de la sociedad de la
                información y de comercio electrónico (LSSI):
            </p>
            <ul>
                <li><strong>Titular:</strong> {TITULAR.nombre}</li>
                {TITULAR.nif && <li><strong>NIF:</strong> {TITULAR.nif}</li>}
                {TITULAR.domicilio && <li><strong>Domicilio:</strong> {TITULAR.domicilio}</li>}
                <li><strong>Correo electrónico:</strong> <a href={`mailto:${TITULAR.email}`}>{TITULAR.email}</a></li>
            </ul>

            <h2>Objeto</h2>
            <p>
                Bookmark es una red social de lectura para llevar el registro de lo que lees y compartirlo con otros lectores.
                Su uso está regulado por los <Link to="/terminos">términos de uso</Link> y el tratamiento de tus datos por la{' '}
                <Link to="/privacidad">política de privacidad</Link>.
            </p>

            <h2>Propiedad intelectual</h2>
            <p>
                El diseño, el código y la marca de Bookmark pertenecen a su titular. Las portadas, sinopsis y demás datos de los
                libros pertenecen a sus respectivos autores y editoriales y se obtienen de Google Books y Open Library. El contenido
                que publican los usuarios es de sus autores.
            </p>

            <h2>Enlaces externos</h2>
            <p>
                Bookmark puede enlazar a webs de terceros. No controlamos su contenido ni somos responsables de él.
            </p>
        </PaginaLegal>
    )
}
