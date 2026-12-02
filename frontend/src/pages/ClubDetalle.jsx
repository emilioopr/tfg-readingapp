import { useState, useEffect, useCallback } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Lock, LinkSimple } from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext'
import { useAvisos } from '../context/AvisosContext'
import api from '../api/axios'
import Portada from '../components/Portada'
import BuscadorLibro from '../components/BuscadorLibro'
import BotonDenunciar from '../components/BotonDenunciar'
import Hilo from '../components/Hilo'

const fecha = (f) => new Date(f).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })

function CambiarLibro({ idclub, onHecho, onCancelar }) {
    const [libro, setLibro] = useState(null)
    const [fechaFin, setFechaFin] = useState('')
    const [error, setError] = useState('')

    const guardar = async () => {
        setError('')
        try {
            await api.post(`/clubs/${idclub}/lecturas`, { idlibro: libro.idlibro, fechaFin: fechaFin || null })
            onHecho()
        } catch (err) { setError(err.response?.data?.mensaje || 'No se ha podido cambiar el libro') }
    }

    return (
        <div className="border border-linea rounded p-4 space-y-3">
            <p className="text-texto text-sm">Elegid el siguiente libro. Avisaremos a todos los miembros.</p>
            <BuscadorLibro elegido={libro} onElegir={setLibro} />
            {libro && (
                <label className="flex flex-wrap items-center gap-3 text-sm text-texto-sec">
                    Terminarlo antes del (opcional)
                    <input type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} className="campo w-auto" />
                </label>
            )}
            {error && <p className="text-error text-sm">{error}</p>}
            <div className="flex gap-3">
                <button onClick={guardar} disabled={!libro} className="btn-acento">Empezar esta lectura</button>
                {onCancelar && <button onClick={onCancelar} className="btn-texto px-2">Cancelar</button>}
            </div>
        </div>
    )
}

function Debate({ lectura, soyMiembro, soyAdmin }) {
    const { usuario } = useAuth()
    const [mensajes, setMensajes] = useState(null)

    const cargar = useCallback(async () => {
        try { setMensajes((await api.get(`/clubs/lecturas/${lectura.idlectura}/mensajes`)).data) }
        catch { setMensajes([]) }
    }, [lectura.idlectura])

    useEffect(() => { setMensajes(null); cargar() }, [cargar])

    return (
        <Hilo
            mensajes={mensajes}
            idDe={(m) => m.idmensaje}
            tipoDenuncia="MENSAJE_CLUB"
            conSpoiler
            maximo={2000}
            placeholder={`¿Qué te está pareciendo ${lectura.titulo}?`}
            vacio="Nadie ha escrito todavía. ¡Abre tú el debate!"
            sinPermiso="Únete al club para participar en el debate."
            puedeBorrar={(m) => soyAdmin || m.idusuario === usuario?.id}
            onBorrar={async (m) => { await api.delete(`/clubs/mensajes/${m.idmensaje}`); cargar() }}
            onEnviar={soyMiembro ? async (texto, tieneSpoiler) => {
                await api.post(`/clubs/lecturas/${lectura.idlectura}/mensajes`, { texto, tieneSpoiler }); cargar()
            } : null}
        />
    )
}

export default function ClubDetalle() {
    const { id } = useParams()
    const { usuario } = useAuth()
    const { avisar, confirmar } = useAvisos()
    const navigate = useNavigate()
    const [club, setClub] = useState(null)
    const [error, setError] = useState('')
    const [lecturaDebate, setLecturaDebate] = useState(null)
    const [cambiando, setCambiando] = useState(false)
    const [editando, setEditando] = useState(false)
    const [form, setForm] = useState({ nombre: '', descripcion: '', esPublico: true })

    const cargar = useCallback(async () => {
        try {
            const res = await api.get(`/clubs/${id}`)
            setClub(res.data)
            setLecturaDebate(prev => prev && [res.data.lecturaActual, ...res.data.lecturasAnteriores].some(l => l?.idlectura === prev.idlectura)
                ? prev : res.data.lecturaActual)
        } catch (err) { setError(err.response?.data?.mensaje || 'No se ha podido cargar el club') }
    }, [id])

    useEffect(() => { if (usuario) cargar() }, [cargar, usuario])

    if (!usuario) return <Navigate to="/login" />
    if (error) return <p className="font-serif text-xl text-texto-sec">{error}</p>
    if (!club) return <p className="text-texto-sec">Cargando…</p>

    const soyMiembro = !!club.miRol
    const soyAdmin = club.miRol === 'ADMIN'
    const actual = club.lecturaActual
    const lecturas = [actual, ...club.lecturasAnteriores].filter(Boolean)

    const accion = async (fn, exito) => {
        try { await fn(); if (exito) avisar(exito, 'info'); cargar() }
        catch (err) { avisar(err.response?.data?.mensaje || 'Algo ha fallado. Inténtalo de nuevo.') }
    }

    const invitar = async () => {
        const url = `${window.location.origin}/clubs/invitacion/${club.codigo}`
        try { await navigator.clipboard.writeText(url); avisar('Enlace de invitación copiado. Compártelo con quien quieras.', 'info') }
        catch { avisar(url, 'info') }
    }

    const salir = async () => {
        if (!await confirmar({ titulo: '¿Salir del club?', texto: soyAdmin && club.numMiembros > 1
                ? 'Si eres el único administrador, otro miembro pasará a serlo.' : club.numMiembros === 1
                ? 'Eres el único miembro: el club se borrará.' : 'Podrás volver a unirte más tarde.', aceptar: 'Salir', peligro: true })) return
        try { await api.delete(`/clubs/${id}/miembros/yo`); navigate('/clubs') }
        catch (err) { avisar(err.response?.data?.mensaje || 'No se ha podido salir') }
    }

    const eliminar = async () => {
        if (!await confirmar({ titulo: '¿Eliminar el club?', texto: 'Se borrarán sus lecturas y todo el debate. No se puede deshacer.', aceptar: 'Eliminar', peligro: true })) return
        try { await api.delete(`/clubs/${id}`); navigate('/clubs') }
        catch (err) { avisar(err.response?.data?.mensaje || 'No se ha podido eliminar') }
    }

    const guardarEdicion = async (e) => {
        e.preventDefault()
        await accion(() => api.put(`/clubs/${id}`, form))
        setEditando(false)
    }

    return (
        <div className="max-w-6xl mx-auto">
            <Link to="/clubs" className="text-sm text-texto-sec hover:text-texto">← Clubs</Link>

            {editando ? (
                <form onSubmit={guardarEdicion} className="border border-linea rounded p-5 mt-4 mb-8 space-y-3 max-w-xl">
                    <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} maxLength={80} required aria-label="Nombre" className="campo" />
                    <textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} maxLength={500} rows={2} aria-label="Descripción" className="campo" />
                    <label className="flex items-center gap-2 text-sm text-texto">
                        <input type="checkbox" checked={!form.esPublico} onChange={(e) => setForm({ ...form, esPublico: !e.target.checked })} className="accent-texto" />
                        Privado (solo con invitación)
                    </label>
                    <div className="flex gap-3">
                        <button type="submit" className="btn-acento">Guardar</button>
                        <button type="button" onClick={() => setEditando(false)} className="btn-texto px-2">Cancelar</button>
                    </div>
                </form>
            ) : (
                <header className="mt-4 mb-10">
                    <h1 className="font-serif text-4xl sm:text-5xl leading-none tracking-tight text-texto">{club.nombre}</h1>
                    {club.descripcion && <p className="text-texto-sec mt-3 max-w-2xl">{club.descripcion}</p>}
                    <p className="text-texto-ter text-sm mt-3 flex items-center gap-1.5">
                        {!club.esPublico && <><Lock size={12} /> Privado ·</>}
                        {club.numMiembros} {club.numMiembros === 1 ? 'miembro' : 'miembros'}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-5 text-sm">
                        {!soyMiembro && club.esPublico && (
                            <button onClick={() => accion(() => api.post(`/clubs/${id}/unirse`), 'Te has unido al club')} className="btn-acento">Unirme al club</button>
                        )}
                        {soyMiembro && (
                            <button onClick={invitar} className="btn-secundario"><LinkSimple size={14} /> Invitar</button>
                        )}
                        {soyAdmin && (
                            <button onClick={() => { setForm({ nombre: club.nombre, descripcion: club.descripcion || '', esPublico: club.esPublico }); setEditando(true) }}
                                    className="text-texto-sec hover:text-texto">Editar</button>
                        )}
                        {soyMiembro && <button onClick={salir} className="text-texto-sec hover:text-error">Salir del club</button>}
                        {soyAdmin && <button onClick={eliminar} className="text-texto-ter hover:text-error">Eliminar club</button>}
                        <BotonDenunciar tipo="CLUB" idcontenido={club.idclub} idautor={soyAdmin ? usuario.id : null} />
                    </div>
                </header>
            )}

            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
                <div className="min-w-0">
                    <section className="mb-10">
                        <h2 className="etiqueta mb-4">Leyendo ahora</h2>
                        {actual ? (
                            <div className="flex gap-5">
                                <Portada src={actual.portada} titulo={actual.titulo} id={actual.idlibro} className="w-24 shrink-0" />
                                <div className="min-w-0">
                                    <Link to={`/libro/${actual.idlibro}`} className="font-serif text-2xl text-texto hover:text-acento leading-tight">{actual.titulo}</Link>
                                    <p className="text-texto-sec mt-1">{actual.nombreAutor}</p>
                                    <p className="text-texto-ter text-sm mt-3">
                                        Desde el {fecha(actual.fechaInicio)}{actual.fechaFin && ` · hasta el ${fecha(actual.fechaFin)}`}
                                    </p>
                                    {soyAdmin && !cambiando && (
                                        <button onClick={() => setCambiando(true)} className="text-sm text-texto-sec hover:text-texto mt-3">Cambiar de libro</button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <p className="text-texto-sec text-sm mb-4">
                                {soyAdmin ? 'Elegid el primer libro para empezar.' : 'Todavía no han elegido libro.'}
                            </p>
                        )}
                        {soyAdmin && (cambiando || !actual) && (
                            <div className="mt-4">
                                <CambiarLibro idclub={id} onHecho={() => { setCambiando(false); setLecturaDebate(null); cargar() }}
                                              onCancelar={actual ? () => setCambiando(false) : null} />
                            </div>
                        )}
                    </section>

                    {lecturaDebate && (
                        <section>
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                                <h2 className="etiqueta">Debate</h2>
                                {lecturas.length > 1 && (
                                    <select value={lecturaDebate.idlectura} aria-label="Lectura"
                                            onChange={(e) => setLecturaDebate(lecturas.find(l => l.idlectura === Number(e.target.value)))}
                                            className="campo w-auto text-sm">
                                        {lecturas.map((l, i) => <option key={l.idlectura} value={l.idlectura}>{i === 0 ? `${l.titulo} (actual)` : l.titulo}</option>)}
                                    </select>
                                )}
                            </div>
                            <Debate lectura={lecturaDebate} soyMiembro={soyMiembro} soyAdmin={soyAdmin} />
                        </section>
                    )}
                </div>

                <aside>
                    <h2 className="etiqueta mb-4">Miembros</h2>
                    <ul className="space-y-4">
                        {club.miembros.map(m => (
                            <li key={m.idusuario}>
                                <div className="flex items-center justify-between gap-2 text-sm">
                                    <Link to={`/usuario/${m.idusuario}`} className="text-texto hover:text-acento truncate">{m.nombre}</Link>
                                    <span className="flex items-center gap-3 shrink-0 text-xs text-texto-ter">
                                        {m.rol === 'ADMIN' && 'Admin'}
                                        {soyAdmin && m.rol !== 'ADMIN' && (
                                            <button onClick={async () => {
                                                if (await confirmar({ titulo: `¿Expulsar a ${m.nombre}?`, aceptar: 'Expulsar', peligro: true })) {
                                                    accion(() => api.delete(`/clubs/${id}/miembros/${m.idusuario}`))
                                                }
                                            }} className="hover:text-error">Expulsar</button>
                                        )}
                                    </span>
                                </div>
                                {actual && (
                                    <>
                                        <div className="h-1 bg-linea rounded mt-1.5 overflow-hidden">
                                            <div className="h-full bg-acento" style={{ width: `${m.porcentaje ?? 0}%` }} />
                                        </div>
                                        <p className="text-texto-ter text-[11px] mt-1">
                                            {m.estado === 'LEIDO' ? 'Terminado'
                                                : m.estado === 'LEYENDO' ? (m.porcentaje != null ? `${m.porcentaje} % · pág. ${m.pagina}` : `Página ${m.pagina}`)
                                                : m.estado === 'PENDIENTE' ? 'En su lista de pendientes'
                                                : m.estado === 'ABANDONADO' ? 'Lo ha dejado' : 'Aún no ha empezado'}
                                        </p>
                                    </>
                                )}
                            </li>
                        ))}
                    </ul>
                    {actual && (
                        <p className="text-texto-ter text-xs mt-6">
                            El progreso sale de lo que cada uno marca en el libro. <Link to={`/libro/${actual.idlibro}`} className="underline">Actualiza el tuyo</Link>.
                        </p>
                    )}
                </aside>
            </div>
        </div>
    )
}
