export const porcentajeDe = (pagina, total) => Math.round(100 * (pagina || 0) / total)

// El porcentaje se guarda como página; si al redondear no avanza, cuenta como la página siguiente
export function paginaDesdePorcentaje(valor, pagina, total) {
    const actual = pagina || 0
    const nueva = Math.round(Math.min(100, valor) * total / 100)
    return valor > porcentajeDe(actual, total) && nueva <= actual ? actual + 1 : nueva
}
