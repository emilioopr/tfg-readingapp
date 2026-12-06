import { FUERA } from '../../utils/plataforma'
import { Link } from 'react-router-dom'
import PaginaLegal from '../../components/PaginaLegal'
import { TITULAR } from '../../utils/legal'

export default function PrivacidadEn() {
    return (
        <PaginaLegal titulo="Privacy policy">
            <p>
                This page explains what data Bookmark keeps about you, what it uses it for, who it shares it with and how you can
                exercise your rights. We've written it so you can understand it without being a lawyer.
            </p>

            <h2>Who is responsible</h2>
            <ul>
                <li><strong>Data controller:</strong> {TITULAR.nombre}</li>
                {TITULAR.nif && <li><strong>Tax ID:</strong> {TITULAR.nif}</li>}
                {TITULAR.domicilio && <li><strong>Address:</strong> {TITULAR.domicilio}</li>}
                <li><strong>Contact:</strong> <a href={`mailto:${TITULAR.email}`}>{TITULAR.email}</a></li>
            </ul>

            <h2>What data we keep</h2>
            <ul>
                <li><strong>Your account:</strong> username, email and password. The password is never stored as is: only an
                    encrypted hash (BCrypt) that can't be reversed.</li>
                <li><strong>Your profile:</strong> bio and profile photo, if you add them. The photo is stored in our database, scaled down to 256×256 pixels.</li>
                <li><strong>Your reading activity:</strong> shelves, progress, chosen edition, reading sessions, streak and
                    protected days.</li>
                <li><strong>What you write:</strong> reviews and their comments, ratings, notes and quotes, lists, challenges,
                    recommendations, and the book clubs you take part in along with their messages.</li>
                <li><strong>Your social activity:</strong> who you follow, who follows you, authors you follow, what you like and
                    the quotes you save, the users you block and your notifications.</li>
                <li><strong>Reports:</strong> the ones you send (what you report, the reason and your comment). The reported person
                    never knows who reported them.</li>
                <li><strong>Dates:</strong> when you signed up and when you accepted these terms.</li>
                <li><strong>Technical data:</strong> your IP address is used temporarily, in memory only, to limit login attempts
                    and abusive requests. We don't store it in the database. Hosting providers may record it in their technical
                    logs for a limited time.</li>
            </ul>
            <p>We don't ask for specially protected data (health, beliefs, etc.). If you include it in what you write, it's because
                you choose to make it public.</p>

            <h2>What others can see</h2>
            <p>
                Your username, bio, photo, the people you follow and who follow you, and everything you mark as public (reviews,
                notes, lists) is visible to other users. What you mark as private is only visible to you. Your email is never shown.
            </p>

            <h2>What we use it for and on what legal basis</h2>
            <ul>
                <li><strong>Providing the service</strong> (your account, your reading, the social features, in-app recommendations
                    and password recovery emails). Legal basis: performance of the contract you accept when signing up
                    (art. 6.1.b GDPR).</li>
                <li><strong>Keeping things secure and moderating</strong> (preventing unauthorised access, spam and abuse, and
                    reviewing reports). Legal basis: our legitimate interest in protecting the service and its users
                    (art. 6.1.f GDPR).</li>
            </ul>
            <p>
                We don't sell your data, we don't show ads, we don't send you marketing emails and we don't use analytics or
                tracking tools.
            </p>

            <h2>Who we share it with</h2>
            <p>Only with the providers we need for Bookmark to work, who act as data processors and follow our instructions:</p>
            <ul>
                <li><strong>Render</strong> (application server), with servers in Frankfurt (Germany).</li>
                <li><strong>Neon</strong> (database), with servers in Frankfurt (Germany).</li>
                <li><strong>Vercel</strong> (website delivery), which uses a network of servers around the world.</li>
                <li><strong>Resend</strong> (sending password recovery emails).</li>
            </ul>
            <p>
                Vercel and Resend are US companies. When data leaves the European Economic Area, it does so with the safeguards
                required by the GDPR: the EU-US Data Privacy Framework or the European Commission's standard contractual clauses.
            </p>
            <p>
                We look up book data on Google Books and Open Library from our server: we only send them the text you search for,
                never your data. However, covers and author photos are shown directly from their servers, so your browser connects
                to them when you view them and they receive your IP address. The same applies to profile photos that link to other
                websites.
            </p>
            <p>We'll only hand over data to the authorities if the law requires us to.</p>

            <h2>How long we keep it</h2>
            <p>
                As long as you have your account. If you delete it from <Link to="/ajustes">Settings</Link>, your profile and
                everything you've created are deleted immediately and permanently. They may only remain for a limited time in the
                database provider's automatic backups, which overwrite themselves. Password recovery links expire after one hour
                and are deleted once used.
            </p>

            <h2>What's stored in your browser</h2>
            <p>
                Bookmark doesn't use cookies. To keep you logged in, it stores your session token and basic user details in your
                browser's local storage, along with your chosen language. This is essential for the app to work, so we don't ask
                for consent. It's cleared when you log out.
            </p>

            <h2>Your rights</h2>
            <p>You can exercise your rights at any time:</p>
            <ul>
                <li><strong>Access and portability:</strong> download all your data as a file, or your library as a CSV to take to
                    another app, from <Link to="/ajustes">Settings</Link>.</li>
                <li><strong>Rectification:</strong> change your profile from <Link to="/editar-perfil">Edit profile</Link>.</li>
                <li><strong>Erasure:</strong> delete your account from <Link to="/ajustes">Settings</Link>.</li>
                <li><strong>Objection and restriction</strong> of processing.</li>
            </ul>
            <p>
                For any of them, or if you have questions, write to us at <a href={`mailto:${TITULAR.email}`}>{TITULAR.email}</a>.
                We'll reply within one month at most. If you think we haven't handled your data properly, you can complain to the
                Spanish Data Protection Agency at <a href="https://www.aepd.es" {...FUERA}>aepd.es</a>.
            </p>

            <h2>Minimum age</h2>
            <p>You must be at least 14 to create an account, the age set by Spanish law to consent to the processing of your data.</p>

            <h2>Security</h2>
            <p>
                All communication is encrypted (HTTPS), passwords are stored encrypted, sessions expire and are all closed when you
                change your password, and we limit attempts to prevent attacks. If we detect a security breach affecting your data,
                we'll let you know and report it to the authority as the law requires.
            </p>

            <h2>Changes to this policy</h2>
            <p>If we change it significantly, we'll let you know in the app before the change applies.</p>
        </PaginaLegal>
    )
}
