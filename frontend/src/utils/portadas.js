export function mejorarPortada(url) {
    if (!url) return url
    return url
        .replace(/^http:\/\//i, 'https://')
        .replace(/[?&]edge=curl/gi, (m) => (m.startsWith('?') ? '?' : ''))
        .replace(/\?&/, '?')
        // Google sirve la miniatura a 128 px; fife pide hasta 600 (o la mayor que tenga).
        // Los escaneos de biblioteca (id …MAAJ) a veces devuelven la portadilla interior en vez de la cubierta.
        .replace(/^(https:\/\/books\.google\.[^?]+\?(?=.*zoom=1)(?!.*fife=)(?!.*id=[\w-]*MAAJ\b).*)$/i, '$1&fife=w600')
}
