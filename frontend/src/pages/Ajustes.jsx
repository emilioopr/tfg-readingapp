import { useState, useEffect } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import CampoPassword from '../components/CampoPassword'
import ImportarExportar from '../components/ImportarExportar'
import { useAvisos } from '../context/AvisosContext'
import { useTranslation } from 'react-i18next'
import { IDIOMAS } from '../i18n'
import { ES_APP } from '../utils/plataforma'

const estiloInput = 'campo'

function Seccion({ titulo, descripcion, peligro = false, children }) {
    return (
        <section className="border-t border-linea pt-8 grid sm:grid-cols-[14rem_1fr] gap-x-10 gap-y-4">
            <div>
                <h2 className={`font-serif text-xl ${peligro ? 'text-error' : 'text-texto'}`}>{titulo}</h2>
                {descripcion && <p className="text-texto-sec text-sm mt-1.5 leading-relaxed">{descripcion}</p>}
            </div>
            <div className="min-w-0">{children}</div>
        </section>
    )
}

export default function Ajustes() {
    const { usuario, logout } = useAuth()
    const { t, i18n } = useTranslation()
    const [fechaAlta, setFechaAlta] = useState(null)

    useEffect(() => {
        if (!usuario) return
        api.get(`/usuarios/${usuario.id}`)
            .then(res => setFechaAlta(res.data.fechaAlta))
            .catch(err => console.error('Error:', err))
    }, [usuario])

    if (!usuario) return <Navigate to="/login" />

    return (
        <div className="max-w-3xl mx-auto space-y-10">
            <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto">{t('ajustes.titulo')}</h1>

            <Seccion titulo={t('ajustes.cuenta')}>
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                    <dt className="text-texto-sec">{t('ajustes.nombreUsuario')}</dt>
                    <dd className="text-texto">{usuario.nombre}</dd>
                    <dt className="text-texto-sec">{t('ajustes.email')}</dt>
                    <dd className="text-texto break-all">{usuario.email}</dd>
                    {fechaAlta && (
                        <>
                            <dt className="text-texto-sec">{t('ajustes.miembroDesde')}</dt>
                            <dd className="text-texto">
                                {new Date(fechaAlta).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric' })}
                            </dd>
                        </>
                    )}
                </dl>
                <Link to="/editar-perfil" className="btn-secundario mt-5">
                    {t('ajustes.editarPerfil')}
                </Link>
            </Seccion>

            <Seccion titulo={t('ajustes.idioma')} descripcion={t('ajustes.idiomaTexto')}>
                <select value={i18n.resolvedLanguage} onChange={(e) => i18n.changeLanguage(e.target.value)}
                        aria-label={t('ajustes.idioma')} className="campo w-auto">
                    {IDIOMAS.map(i => <option key={i.codigo} value={i.codigo}>{i.nombre}</option>)}
                </select>
            </Seccion>

            <Seccion titulo={t('ajustes.importar')} descripcion={t('ajustes.importarTexto')}>
                <ImportarExportar />
            </Seccion>

            <Seccion titulo={t('ajustes.password')} descripcion={t('ajustes.passwordTexto')}>
                <CambiarPassword />
            </Seccion>

            <Seccion titulo={t('ajustes.sesion')}>
                <button onClick={logout} className="btn-secundario">
                    {t('nav.cerrarSesion')}
                </button>
            </Seccion>

            <Seccion titulo={t('ajustes.bloqueados')} descripcion={t('ajustes.bloqueadosTexto')}>
                <Bloqueados />
            </Seccion>

            <Seccion titulo={t('ajustes.datos')} descripcion={t('ajustes.datosTexto')}>
                <DescargarDatos />
            </Seccion>

            <Seccion titulo={t('ajustes.eliminar')} peligro
                     descripcion={t('ajustes.eliminarTexto')}>
                <EliminarCuenta />
            </Seccion>

            {/* En la web están en el pie de página, que la app no tiene */}
            {ES_APP && (
                <nav className="border-t border-linea pt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-texto-sec">
                    <Link to="/privacidad">{t('nav.privacidad')}</Link>
                    <Link to="/terminos">{t('nav.terminos')}</Link>
                    <Link to="/aviso-legal">{t('nav.avisoLegal')}</Link>
                </nav>
            )}
        </div>
    )
}

function Bloqueados() {
    const { avisar } = useAvisos()
    const { t } = useTranslation()
    const [lista, setLista] = useState(null)

    useEffect(() => {
        api.get('/usuarios/yo/bloqueados')
            .then(res => setLista(res.data || []))
            .catch(() => setLista([]))
    }, [])

    const desbloquear = async (id) => {
        try {
            await api.delete(`/usuarios/${id}/bloquear`)
            setLista(prev => prev.filter(b => b.idusuario !== id))
        } catch (err) { avisar(err.response?.data?.mensaje || t('ajustes.errorDesbloquear')) }
    }

    if (lista === null) return <p className="text-texto-sec text-sm">{t('comun.cargando')}</p>
    if (lista.length === 0) return <p className="text-texto-sec text-sm">{t('ajustes.sinBloqueados')}</p>
    return (
        <ul className="divide-y divide-linea border-y border-linea max-w-sm">
            {lista.map(b => (
                <li key={b.idusuario} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                    <Link to={`/usuario/${b.idusuario}`} className="text-texto hover:text-acento truncate">{b.nombre}</Link>
                    <button onClick={() => desbloquear(b.idusuario)} className="text-texto-sec hover:text-texto shrink-0">{t('ajustes.desbloquear')}</button>
                </li>
            ))}
        </ul>
    )
}

function DescargarDatos() {
    const [descargando, setDescargando] = useState(false)
    const { t } = useTranslation()
    const [error, setError] = useState('')

    const descargar = async () => {
        setDescargando(true); setError('')
        try {
            const res = await api.get('/usuarios/yo/datos', { responseType: 'blob' })
            const url = URL.createObjectURL(res.data)
            const enlace = document.createElement('a')
            enlace.href = url
            enlace.download = 'bookmark-mis-datos.json'
            enlace.click()
            URL.revokeObjectURL(url)
        } catch { setError(t('ajustes.errorDescarga')) }
        finally { setDescargando(false) }
    }

    return (
        <div>
            <button onClick={descargar} disabled={descargando} className="btn-secundario">
                {descargando ? t('ajustes.preparando') : t('ajustes.descargar')}
            </button>
            {error && <p className="text-error text-sm mt-2">{error}</p>}
        </div>
    )
}

function CambiarPassword() {
    const [actual, setActual] = useState('')
    const { t } = useTranslation()
    const [nueva, setNueva] = useState('')
    const [repetida, setRepetida] = useState('')
    const [error, setError] = useState('')
    const [exito, setExito] = useState('')
    const [guardando, setGuardando] = useState(false)

    const cambiar = async (e) => {
        e.preventDefault()
        setError('')
        setExito('')
        if (nueva.length < 8) { setError(t('ajustes.passwordCorta')); return }
        if (nueva !== repetida) { setError(t('ajustes.noCoinciden')); return }
        setGuardando(true)
        try {
            const res = await api.put(`/usuarios/yo/password`, { actual, nueva })
            localStorage.setItem('token', res.data.token)
            setExito(t('ajustes.passwordCambiada'))
            setActual(''); setNueva(''); setRepetida('')
        } catch (err) {
            setError(err.response?.data?.mensaje || t('ajustes.errorPassword'))
        } finally {
            setGuardando(false)
        }
    }

    return (
        <form onSubmit={cambiar} className="space-y-3 max-w-sm">
            <CampoPassword placeholder={t('ajustes.passwordActual')} aria-label={t('ajustes.passwordActual')} value={actual} onChange={(e) => setActual(e.target.value)}
                   autoComplete="current-password" required className={estiloInput} />
            <CampoPassword placeholder={t('ajustes.passwordNueva')} aria-label={t('ajustes.passwordNuevaAria')} value={nueva} onChange={(e) => setNueva(e.target.value)}
                   autoComplete="new-password" required className={estiloInput} />
            <CampoPassword placeholder={t('ajustes.passwordRepite')} aria-label={t('ajustes.passwordRepite')} value={repetida} onChange={(e) => setRepetida(e.target.value)}
                   autoComplete="new-password" required className={estiloInput} />
            {error && <p className="text-error text-sm">{error}</p>}
            {exito && <p className="text-exito text-sm">{exito}</p>}
            <button type="submit" disabled={guardando} className="btn-acento">
                {guardando ? t('comun.guardando') : t('ajustes.cambiarPassword')}
            </button>
        </form>
    )
}

function EliminarCuenta() {
    const { logout } = useAuth()
    const { t } = useTranslation()
    const [abierto, setAbierto] = useState(false)
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [borrando, setBorrando] = useState(false)

    const eliminar = async (e) => {
        e.preventDefault()
        setError('')
        setBorrando(true)
        try {
            await api.post(`/usuarios/yo/eliminar-cuenta`, { password })
            logout()
        } catch (err) {
            setError(err.response?.data?.mensaje || t('ajustes.errorEliminar'))
            setBorrando(false)
        }
    }

    if (!abierto) {
        return (
            <button onClick={() => setAbierto(true)} className="btn border border-error/50 text-error hover:bg-error/10">
                {t('ajustes.eliminarMiCuenta')}
            </button>
        )
    }

    return (
        <form onSubmit={eliminar} className="border border-error/40 rounded p-4 space-y-3 max-w-sm">
            <label className="block text-texto text-sm">{t('ajustes.confirmaPassword')}</label>
            <CampoPassword value={password} onChange={(e) => setPassword(e.target.value)} autoFocus required
                   autoComplete="current-password"
                   className="campo focus:border-error" />
            {error && <p className="text-error text-sm">{error}</p>}
            <div className="flex gap-3">
                <button type="submit" disabled={borrando || !password}
                        className="btn bg-error text-fondo hover:bg-error/85">
                    {borrando ? t('ajustes.eliminando') : t('ajustes.eliminarDefinitivo')}
                </button>
                <button type="button" onClick={() => { setAbierto(false); setPassword(''); setError('') }}
                        className="btn-texto px-2">
                    {t('comun.cancelar')}
                </button>
            </div>
        </form>
    )
}
