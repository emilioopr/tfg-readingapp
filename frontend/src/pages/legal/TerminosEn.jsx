import { Link } from 'react-router-dom'
import PaginaLegal from '../../components/PaginaLegal'
import { TITULAR } from '../../utils/legal'

export default function TerminosEn() {
    return (
        <PaginaLegal titulo="Terms of use">
            <p>
                These terms govern the use of Bookmark, the social reading network provided by {TITULAR.nombre} (more details in
                the <Link to="/aviso-legal">legal notice</Link>). By creating an account you accept them, so take your time
                reading them.
            </p>

            <h2>1. Your account</h2>
            <ul>
                <li>You must be at least 14 years old.</li>
                <li>The details you give us must be true and the account is personal: don't share it.</li>
                <li>You're responsible for keeping your password secret and for what's done from your account. If you think someone
                    has got into it, change your password as soon as possible.</li>
                <li>Your username can't impersonate another person or be offensive.</li>
            </ul>

            <h2>2. The service</h2>
            <p>
                Bookmark lets you keep track of your reading and share it: shelves, progress, streaks, challenges, reviews, notes,
                lists, recommendations and following other readers. It's currently free. We may add, change or remove features to
                improve it, and we'll give you advance notice of important changes.
            </p>
            <p>
                Book data (titles, synopses, covers, authors) comes from external sources such as Google Books and Open Library and
                may contain errors. If you spot one, let us know.
            </p>

            <h2>3. What you post</h2>
            <ul>
                <li><strong>It's still yours.</strong> You keep all rights to your reviews, notes and lists.</li>
                <li>So we can show it in the app, you give us a free, non-exclusive, worldwide licence to host it, display it and
                    adapt it to the app's format, solely to provide the service. That licence ends when you delete it or delete
                    your account.</li>
                <li>You're responsible for what you post. Book quotes must be short excerpts, as allowed by the right of quotation
                    (art. 32 of the Spanish Intellectual Property Law), not reproductions of entire works or chapters.</li>
            </ul>

            <h2>4. Community rules</h2>
            <p>You may not:</p>
            <ul>
                <li>Post content that is illegal, incites hatred or violence, or harasses, threatens or insults other people.</li>
                <li>Post other people's personal data without their permission.</li>
                <li>Spam, send unsolicited advertising or create fake or automated accounts.</li>
                <li>Infringe copyright or other third-party rights.</li>
                <li>Give away plots without marking the content as a spoiler.</li>
                <li>Try to access other people's accounts, overload the service or bypass its security measures.</li>
            </ul>
            <p>
                If someone breaks these rules, we may remove the content and, in serious or repeated cases, suspend or delete the
                account. If you think we've removed something by mistake, write to us and we'll review it.
            </p>

            <h2>5. Liability</h2>
            <p>
                We do everything we can to keep Bookmark working well and without interruptions, but we can't always guarantee it:
                there may be failures or maintenance downtime. We're not responsible for what other users post, although we'll act
                quickly when told about illegal content. None of the above limits your rights under consumer protection law.
            </p>

            <h2>6. Leaving</h2>
            <p>
                You can delete your account whenever you like from <Link to="/ajustes">Settings</Link>. Your data will be deleted
                as explained in the <Link to="/privacidad">privacy policy</Link>. You can download a copy of everything first.
            </p>

            <h2>7. Changes to these terms</h2>
            <p>
                If we change them significantly, we'll let you know in the app before they apply. If you don't agree with the
                changes, you can delete your account.
            </p>

            <h2>8. Governing law</h2>
            <p>
                These terms are governed by Spanish law. If you're a consumer, the courts of your place of residence will have
                jurisdiction over any dispute. For any questions or complaints, write to us
                at <a href={`mailto:${TITULAR.email}`}>{TITULAR.email}</a>.
            </p>
        </PaginaLegal>
    )
}
