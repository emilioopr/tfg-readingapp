import { FUERA } from '../utils/plataforma'
import { Link } from 'react-router-dom'
import PaginaLegal from '../components/PaginaLegal'
import { TITULAR } from '../utils/legal'
import PrivacidadEn from './legal/PrivacidadEn'
import { useTranslation } from 'react-i18next'

export default function Privacidad() {
    const { i18n } = useTranslation()
    if (i18n.language !== 'es') return <PrivacidadEn />
    return (
        <PaginaLegal titulo="Política de privacidad">
            <p>
                Aquí te contamos qué datos tuyos guarda Bookmark, para qué los usa, con quién los comparte y cómo puedes
                ejercer tus derechos. La hemos escrito para que se entienda sin ser jurista.
            </p>

            <h2>Quién es el responsable</h2>
            <ul>
                <li><strong>Responsable:</strong> {TITULAR.nombre}</li>
                {TITULAR.nif && <li><strong>NIF:</strong> {TITULAR.nif}</li>}
                {TITULAR.domicilio && <li><strong>Domicilio:</strong> {TITULAR.domicilio}</li>}
                <li><strong>Contacto:</strong> <a href={`mailto:${TITULAR.email}`}>{TITULAR.email}</a></li>
            </ul>

            <h2>Qué datos guardamos</h2>
            <ul>
                <li><strong>Tu cuenta:</strong> nombre de usuario, email y contraseña. La contraseña nunca se guarda tal cual:
                    solo un resumen cifrado (BCrypt) que no permite recuperarla.</li>
                <li><strong>Tu perfil:</strong> biografía y foto de perfil, si las añades. La foto se guarda en nuestra base de datos, reducida a 256×256 píxeles.</li>
                <li><strong>Tu actividad de lectura:</strong> estanterías, progreso, edición elegida, sesiones de lectura, racha
                    y días protegidos.</li>
                <li><strong>Lo que escribes:</strong> reseñas y sus comentarios, valoraciones, anotaciones y citas, listas, retos,
                    recomendaciones, y los clubs de lectura en los que participas con sus mensajes.</li>
                <li><strong>Tu actividad social:</strong> a quién sigues, quién te sigue, autores que sigues, lo que te gusta y
                    las citas que guardas, los usuarios que bloqueas y tus notificaciones.</li>
                <li><strong>Denuncias:</strong> las que envías (qué denuncias, el motivo y tu comentario). La persona denunciada
                    nunca sabe quién la ha denunciado.</li>
                <li><strong>Fechas:</strong> de alta y de aceptación de estas condiciones.</li>
                <li><strong>Datos técnicos:</strong> tu dirección IP se usa de forma temporal, solo en memoria, para limitar
                    intentos de inicio de sesión y peticiones abusivas. No la guardamos en la base de datos. Los proveedores
                    de alojamiento pueden registrarla en sus registros técnicos durante un tiempo limitado.</li>
            </ul>
            <p>No te pedimos datos especialmente protegidos (salud, ideología, etc.). Si los incluyes en lo que escribes, será
                porque tú decides hacerlos públicos.</p>

            <h2>Qué ven los demás</h2>
            <p>
                Tu nombre de usuario, biografía, foto, las personas a las que sigues y que te siguen, y todo lo que marques como
                público (reseñas, anotaciones, listas) es visible para otros usuarios. Lo que marques como privado solo lo ves tú.
                Tu email nunca se muestra.
            </p>

            <h2>Para qué los usamos y con qué base legal</h2>
            <ul>
                <li><strong>Prestarte el servicio</strong> (tu cuenta, tus lecturas, la parte social, las recomendaciones dentro de
                    la app y los correos de recuperación de contraseña). Base legal: la ejecución del contrato que aceptas al
                    registrarte (art. 6.1.b del RGPD).</li>
                <li><strong>Mantener la seguridad y moderar</strong> (evitar accesos indebidos, spam y abusos, y revisar las
                    denuncias). Base legal: nuestro interés
                    legítimo en proteger el servicio y a sus usuarios (art. 6.1.f del RGPD).</li>
            </ul>
            <p>
                No vendemos tus datos, no mostramos publicidad, no te enviamos correos comerciales y no usamos herramientas de
                analítica ni de seguimiento.
            </p>

            <h2>Con quién los compartimos</h2>
            <p>Solo con los proveedores que necesitamos para que Bookmark funcione, que actúan como encargados del tratamiento
                y siguen nuestras instrucciones:</p>
            <ul>
                <li><strong>Render</strong> (servidor de la aplicación), con los servidores en Frankfurt (Alemania).</li>
                <li><strong>Neon</strong> (base de datos), con los servidores en Frankfurt (Alemania).</li>
                <li><strong>Vercel</strong> (entrega de la web), que usa una red de servidores repartidos por el mundo.</li>
                <li><strong>Resend</strong> (envío de los correos de recuperación de contraseña).</li>
            </ul>
            <p>
                Vercel y Resend son empresas de Estados Unidos. Cuando un dato sale del Espacio Económico Europeo, se hace con
                las garantías que exige el RGPD: el Marco de Privacidad de Datos UE-EE. UU. o las cláusulas contractuales tipo de
                la Comisión Europea.
            </p>
            <p>
                Los datos de los libros los consultamos en Google Books y Open Library desde nuestro servidor: solo les enviamos
                el texto que buscas, nunca tus datos. Eso sí, las portadas y las fotos de los autores se muestran directamente
                desde sus servidores, así que tu navegador se conecta a ellos al verlas y reciben tu dirección IP. Lo mismo
                pasa con las fotos de perfil que enlazan a otras webs.
            </p>
            <p>Solo cederemos datos a las autoridades si una ley nos obliga a hacerlo.</p>

            <h2>Cuánto tiempo los guardamos</h2>
            <p>
                Mientras tengas la cuenta. Si la eliminas desde <Link to="/ajustes">Ajustes</Link>, se borran al momento y para
                siempre tu perfil y todo lo que has creado. Solo pueden quedar durante un tiempo limitado en las copias de
                seguridad automáticas del proveedor de la base de datos, que se sobrescriben solas. Los enlaces de recuperación de
                contraseña caducan en una hora y se borran al usarse.
            </p>

            <h2>Qué se guarda en tu navegador</h2>
            <p>
                Bookmark no usa cookies. Para mantener tu sesión iniciada guarda en el almacenamiento local de tu navegador tu
                token de sesión, tus datos básicos de usuario y el idioma elegido. Es imprescindible para que la app funcione, por eso no te pedimos
                consentimiento. Se borra al cerrar sesión.
            </p>

            <h2>Tus derechos</h2>
            <p>Puedes ejercer en cualquier momento tus derechos de:</p>
            <ul>
                <li><strong>Acceso y portabilidad:</strong> descarga todos tus datos en un archivo, o tu biblioteca en CSV para llevarla a
                    otra app, desde <Link to="/ajustes">Ajustes</Link>.</li>
                <li><strong>Rectificación:</strong> cambia tu perfil desde <Link to="/editar-perfil">Editar perfil</Link>.</li>
                <li><strong>Supresión:</strong> elimina tu cuenta desde <Link to="/ajustes">Ajustes</Link>.</li>
                <li><strong>Oposición y limitación</strong> del tratamiento.</li>
            </ul>
            <p>
                Para cualquiera de ellos, o si tienes dudas, escríbenos a <a href={`mailto:${TITULAR.email}`}>{TITULAR.email}</a>.
                Te responderemos en un plazo máximo de un mes. Si crees que no hemos tratado bien tus datos, puedes reclamar ante
                la Agencia Española de Protección de Datos en <a href="https://www.aepd.es" {...FUERA}>aepd.es</a>.
            </p>

            <h2>Edad mínima</h2>
            <p>Para crear una cuenta debes tener al menos 14 años, la edad que fija la ley española para consentir el tratamiento
                de tus datos.</p>

            <h2>Seguridad</h2>
            <p>
                Toda la comunicación va cifrada (HTTPS), las contraseñas se guardan cifradas, las sesiones caducan y se cierran
                todas al cambiar la contraseña, y limitamos los intentos para evitar ataques. Si detectamos una brecha de
                seguridad que afecte a tus datos, te avisaremos y lo comunicaremos a la autoridad como exige la ley.
            </p>

            <h2>Cambios en esta política</h2>
            <p>Si la cambiamos de forma importante, te avisaremos en la app antes de que el cambio se aplique.</p>
        </PaginaLegal>
    )
}
