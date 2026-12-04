import i18n from '../i18n'
import es from '../i18n/es.json'

// El backend manda el nombre de la categoría en español; se busca su slug para traducirlo
const SLUG_DE = Object.fromEntries(Object.entries(es.categoria).map(([slug, nombre]) => [nombre, slug]))

export const nombreCategoria = (nombre) => SLUG_DE[nombre] ? i18n.t(`categoria.${SLUG_DE[nombre]}`) : nombre
export const nombreCategoriaSlug = (slug, nombre) => i18n.t(`categoria.${slug}`, { defaultValue: nombre })

export function tituloFila(fila) {
    if (fila.clave === 'para-ti') return i18n.t('catalogo.fila.paraTi', { categoria: nombreCategoriaSlug(fila.slugCategoria, '').toLowerCase() })
    if (fila.slugCategoria) return nombreCategoriaSlug(fila.slugCategoria, fila.titulo)
    return i18n.t(`catalogo.fila.${fila.clave}`, { defaultValue: fila.titulo })
}
