import i18n from '../i18n'

export function fechaHoraCorta(fechaIso) {
    const fecha = new Date(fechaIso)
    const idioma = i18n.language
    const hora = fecha.toLocaleTimeString(idioma, { hour: '2-digit', minute: '2-digit' })
    const dia = new Date(fecha); dia.setHours(0, 0, 0, 0)
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0)
    const dias = Math.round((hoy - dia) / 86400000)
    if (dias === 0) return i18n.t('fechas.conHora', { dia: i18n.t('fechas.hoy'), hora })
    if (dias === 1) return i18n.t('fechas.conHora', { dia: i18n.t('fechas.ayer'), hora })
    const opciones = { day: 'numeric', month: 'short', ...(fecha.getFullYear() !== hoy.getFullYear() && { year: 'numeric' }) }
    return i18n.t('fechas.conHora', { dia: fecha.toLocaleDateString(idioma, opciones), hora })
}
