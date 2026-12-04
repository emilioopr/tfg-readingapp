import { Link } from 'react-router-dom'
import PaginaLegal from '../../components/PaginaLegal'
import { TITULAR } from '../../utils/legal'

export default function AvisoLegalEn() {
    return (
        <PaginaLegal titulo="Legal notice">
            <p>
                These are the details of the owner of Bookmark, as required by Spanish Law 34/2002 on information society
                services and electronic commerce (LSSI):
            </p>
            <ul>
                <li><strong>Owner:</strong> {TITULAR.nombre}</li>
                {TITULAR.nif && <li><strong>Tax ID:</strong> {TITULAR.nif}</li>}
                {TITULAR.domicilio && <li><strong>Address:</strong> {TITULAR.domicilio}</li>}
                <li><strong>Email:</strong> <a href={`mailto:${TITULAR.email}`}>{TITULAR.email}</a></li>
            </ul>

            <h2>Purpose</h2>
            <p>
                Bookmark is a social reading network for keeping track of what you read and sharing it with other readers. Its use
                is governed by the <Link to="/terminos">terms of use</Link> and the processing of your data by
                the <Link to="/privacidad">privacy policy</Link>.
            </p>

            <h2>Intellectual property</h2>
            <p>
                The design, code and brand of Bookmark belong to its owner. Covers, synopses and other book data belong to their
                respective authors and publishers and are obtained from Google Books and Open Library. Content posted by users
                belongs to its authors.
            </p>

            <h2>External links</h2>
            <p>
                Bookmark may link to third-party websites. We don't control their content and aren't responsible for it.
            </p>
        </PaginaLegal>
    )
}
