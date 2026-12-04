import { Link } from 'react-router-dom'
import PaginaLegal from '../components/PaginaLegal'
import { TITULAR } from '../utils/legal'
import TerminosEn from './legal/TerminosEn'
import { useTranslation } from 'react-i18next'

export default function Terminos() {
    const { i18n } = useTranslation()
    if (i18n.language !== 'es') return <TerminosEn />
    return (
        <PaginaLegal titulo="Términos de uso">
            <p>
                Estas condiciones regulan el uso de Bookmark, la red social de lectura ofrecida por {TITULAR.nombre} (más
                datos en el <Link to="/aviso-legal">aviso legal</Link>). Al crear una cuenta las aceptas, así que léelas con calma.
            </p>

            <h2>1. Tu cuenta</h2>
            <ul>
                <li>Debes tener al menos 14 años.</li>
                <li>Los datos que nos das deben ser ciertos y la cuenta es personal: no la compartas.</li>
                <li>Eres responsable de mantener tu contraseña en secreto y de lo que se haga desde tu cuenta. Si crees que alguien
                    ha entrado en ella, cambia la contraseña cuanto antes.</li>
                <li>El nombre de usuario no puede suplantar a otra persona ni ser ofensivo.</li>
            </ul>

            <h2>2. El servicio</h2>
            <p>
                Bookmark te permite llevar el registro de tus lecturas y compartirlas: estanterías, progreso, rachas, retos, reseñas,
                anotaciones, listas, recomendaciones y seguir a otros lectores. Ahora mismo es gratuito. Podemos añadir, cambiar o
                retirar funciones para mejorarlo, y te avisaremos con antelación de los cambios importantes.
            </p>
            <p>
                Los datos de los libros (títulos, sinopsis, portadas, autores) proceden de fuentes externas como Google Books y Open
                Library y pueden contener errores. Si ves alguno, avísanos.
            </p>

            <h2>3. Lo que publicas</h2>
            <ul>
                <li><strong>Sigue siendo tuyo.</strong> Conservas todos los derechos sobre tus reseñas, anotaciones y listas.</li>
                <li>Para que podamos mostrarlo en la app nos das un permiso gratuito, no exclusivo y mundial para alojarlo, mostrarlo
                    y adaptarlo al formato de la app, solo para prestar el servicio. Ese permiso termina cuando lo borras o eliminas
                    tu cuenta.</li>
                <li>Eres responsable de lo que publicas. Las citas de libros deben ser fragmentos breves, como permite el derecho de
                    cita (art. 32 de la Ley de Propiedad Intelectual), y no la reproducción de obras completas o capítulos.</li>
            </ul>

            <h2>4. Normas de convivencia</h2>
            <p>No está permitido:</p>
            <ul>
                <li>Publicar contenido ilegal, que incite al odio o a la violencia, o que acose, amenace o insulte a otras personas.</li>
                <li>Publicar datos personales de terceros sin su permiso.</li>
                <li>Hacer spam, publicidad no solicitada o crear cuentas falsas o automáticas.</li>
                <li>Infringir derechos de autor u otros derechos de terceros.</li>
                <li>Destripar argumentos sin marcar el contenido como spoiler.</li>
                <li>Intentar acceder a cuentas ajenas, saturar el servicio o saltarse sus medidas de seguridad.</li>
            </ul>
            <p>
                Si alguien incumple estas normas, podemos retirar el contenido y, en casos graves o repetidos, suspender o eliminar
                la cuenta. Si crees que hemos retirado algo por error, escríbenos y lo revisaremos.
            </p>

            <h2>5. Responsabilidad</h2>
            <p>
                Hacemos todo lo posible para que Bookmark funcione bien y sin interrupciones, pero no podemos garantizarlo siempre:
                puede haber fallos o paradas por mantenimiento. No somos responsables de lo que publiquen otros usuarios, aunque
                actuaremos con rapidez cuando nos avisen de contenido ilegal. Nada de lo anterior limita los derechos que te
                reconoce la normativa de consumidores.
            </p>

            <h2>6. Darte de baja</h2>
            <p>
                Puedes eliminar tu cuenta cuando quieras desde <Link to="/ajustes">Ajustes</Link>. Se borrarán tus datos como
                explicamos en la <Link to="/privacidad">política de privacidad</Link>. Antes puedes descargar una copia de todo.
            </p>

            <h2>7. Cambios en estas condiciones</h2>
            <p>
                Si las cambiamos de forma importante, te avisaremos en la app antes de que se apliquen. Si no estás de acuerdo con
                los cambios, puedes eliminar tu cuenta.
            </p>

            <h2>8. Ley aplicable</h2>
            <p>
                Estas condiciones se rigen por la ley española. Si eres consumidor, para cualquier conflicto serán competentes los
                juzgados de tu domicilio. Para cualquier duda o queja, escríbenos a <a href={`mailto:${TITULAR.email}`}>{TITULAR.email}</a>.
            </p>
        </PaginaLegal>
    )
}
