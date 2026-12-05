import api from '../api/axios'

// Tamaño de una historia de Instagram
const ANCHO = 1080
const ALTO = 1920
const MARGEN = 96
const FUENTE = '"Geist Variable", system-ui, sans-serif'
const COLOR = { fondo: '#0F1114', superficie: '#1F232A', estrellaVacia: '#3A404A', texto: '#EEF0F3', sec: '#9AA1AC', ter: '#626A75', acento: '#5EE6C7' }
const AURORA = ['#3DDC97', '#4FD8E0', '#8B7CFF']

function cargarImagen(src) {
    return new Promise((resolve, reject) => {
        const img = new Image()
        img.onload = () => resolve(img)
        img.onerror = reject
        img.src = src
    })
}

// La portada pasa por nuestro backend: Google no permite leerla desde un canvas (sin CORS)
async function cargarPortada(idlibro) {
    try {
        const res = await api.get(`/libros/${idlibro}/portada-imagen`, { responseType: 'blob' })
        return await cargarImagen(URL.createObjectURL(res.data))
    } catch {
        return null
    }
}

/** Parte el texto en líneas que caben en `ancho`; si no caben en `maxLineas`, corta la última con «…». */
function partirLineas(ctx, texto, ancho, maxLineas = Infinity) {
    const lineas = []
    for (const parrafo of texto.split('\n')) {
        let linea = ''
        for (const palabra of parrafo.split(/\s+/).filter(Boolean)) {
            const prueba = linea ? `${linea} ${palabra}` : palabra
            if (ctx.measureText(prueba).width > ancho && linea) { lineas.push(linea); linea = palabra }
            else linea = prueba
        }
        lineas.push(linea)
    }
    if (lineas.length <= maxLineas) return lineas
    const cortadas = lineas.slice(0, maxLineas)
    let ultima = cortadas[maxLineas - 1]
    // Quita palabras enteras hasta que quepa el «…»
    while (ultima.includes(' ') && ctx.measureText(`${ultima}…`).width > ancho) ultima = ultima.replace(/\s+\S*$/, '')
    cortadas[maxLineas - 1] = `${ultima.trimEnd()}…`
    return cortadas
}

/** Elige el mayor tamaño de letra (entre max y min) con el que el texto cabe en el alto disponible. */
function ajustarTexto(ctx, texto, { ancho, alto, max, min, peso = 500, interlineado = 1.35 }) {
    for (let tam = max; tam >= min; tam -= 2) {
        ctx.font = `${peso} ${tam}px ${FUENTE}`
        const lineas = partirLineas(ctx, texto, ancho)
        if (lineas.length * tam * interlineado <= alto) return { tam, lineas }
    }
    ctx.font = `${peso} ${min}px ${FUENTE}`
    return { tam: min, lineas: partirLineas(ctx, texto, ancho, Math.floor(alto / (min * interlineado))) }
}

function dibujarLineas(ctx, lineas, y, tam, interlineado = 1.35) {
    lineas.forEach((l, i) => ctx.fillText(l, ANCHO / 2, y + i * tam * interlineado))
    return y + lineas.length * tam * interlineado
}

function dibujarFondo(ctx) {
    ctx.fillStyle = COLOR.fondo
    ctx.fillRect(0, 0, ANCHO, ALTO)
    // Aurora: tres manchas de luz difuminadas arriba, como el icono
    ctx.save()
    ctx.filter = 'blur(140px)'
    ctx.globalAlpha = 0.45
    ;[[180, 160], [560, 60], [920, 200]].forEach(([x, y], i) => {
        ctx.fillStyle = AURORA[i]
        ctx.beginPath()
        ctx.ellipse(x, y, 360, 200, -0.2, 0, Math.PI * 2)
        ctx.fill()
    })
    ctx.restore()
}

function dibujarPortada(ctx, portada, titulo, x, y, w, h) {
    ctx.save()
    ctx.shadowColor = 'rgba(0,0,0,0.55)'
    ctx.shadowBlur = 60
    ctx.shadowOffsetY = 24
    ctx.fillStyle = COLOR.superficie
    ctx.fillRect(x, y, w, h)
    ctx.restore()
    if (portada) {
        // Recorta como object-fit: cover para respetar la proporción 2:3
        const escala = Math.max(w / portada.width, h / portada.height)
        const sw = w / escala, sh = h / escala
        ctx.drawImage(portada, (portada.width - sw) / 2, (portada.height - sh) / 2, sw, sh, x, y, w, h)
    } else {
        ctx.fillStyle = COLOR.texto
        ctx.textAlign = 'center'
        const { tam, lineas } = ajustarTexto(ctx, titulo, { ancho: w - 60, alto: h - 80, max: 48, min: 28, peso: 600 })
        dibujarLineas(ctx, lineas, y + h / 2 - (lineas.length * tam * 1.35) / 2 + tam, tam)
    }
}

function dibujarEstrellas(ctx, nota, y) {
    const tam = 52, hueco = 12, total = 5 * tam + 4 * hueco
    let x = (ANCHO - total) / 2
    for (let i = 0; i < 5; i++) {
        const relleno = Math.max(0, Math.min(1, nota - i))
        ctx.save()
        ctx.beginPath()
        for (let p = 0; p < 10; p++) {
            const r = p % 2 === 0 ? tam / 2 : tam / 4.6
            const a = -Math.PI / 2 + (p * Math.PI) / 5
            ctx.lineTo(x + tam / 2 + r * Math.cos(a), y + tam / 2 + r * Math.sin(a))
        }
        ctx.closePath()
        ctx.fillStyle = COLOR.estrellaVacia
        ctx.fill()
        ctx.clip()
        ctx.fillStyle = COLOR.acento
        ctx.fillRect(x, y, tam * relleno, tam)
        ctx.restore()
        x += tam + hueco
    }
    return y + tam
}

/**
 * Genera la tarjeta como PNG de 1080×1920.
 * tipo: 'cita' | 'resena' | 'terminado'
 */
export async function generarTarjeta({ tipo, idlibro, titulo, autor, texto, nota, usuario, etiqueta, pie }) {
    await document.fonts.load(`600 40px ${FUENTE}`)
    const [portada, icono] = await Promise.all([cargarPortada(idlibro), cargarImagen('/favicon.svg').catch(() => null)])

    const canvas = document.createElement('canvas')
    canvas.width = ANCHO
    canvas.height = ALTO
    const ctx = canvas.getContext('2d')
    dibujarFondo(ctx)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'

    // Marca
    ctx.font = `600 44px ${FUENTE}`
    const anchoMarca = ctx.measureText('Bookmark').width
    const xMarca = (ANCHO - anchoMarca - (icono ? 64 : 0)) / 2
    if (icono) ctx.drawImage(icono, xMarca, 96, 48, 48)
    ctx.fillStyle = COLOR.texto
    ctx.textAlign = 'left'
    ctx.fillText('Bookmark', xMarca + (icono ? 64 : 0), 136)
    ctx.textAlign = 'center'

    // La cita lleva la portada más pequeña para dejar sitio al texto
    const wPortada = tipo === 'cita' ? 300 : 460
    const hPortada = wPortada * 1.5
    const yPortada = 240
    dibujarPortada(ctx, portada, titulo, (ANCHO - wPortada) / 2, yPortada, wPortada, hPortada)
    const inicio = yPortada + hPortada + 90
    const limite = ALTO - 230

    // El texto se dibuja aparte y luego se centra en el hueco entre la portada y el pie
    const lienzo = document.createElement('canvas')
    lienzo.width = ANCHO
    lienzo.height = ALTO
    const final = dibujarContenido(lienzo.getContext('2d'), { tipo, titulo, autor, texto, nota, etiqueta }, inicio, limite)
    // Margen arriba y abajo para no cortar las letras que sobresalen de la primera y la última línea
    const desde = inicio - 60, alto = final - desde + 30
    ctx.drawImage(lienzo, 0, desde, ANCHO, alto, 0, desde + Math.max(0, (limite - final) / 2), ANCHO, alto)

    // Pie
    ctx.fillStyle = COLOR.ter
    ctx.font = `500 32px ${FUENTE}`
    ctx.fillText(pie || (usuario ? `@${usuario}` : ''), ANCHO / 2, ALTO - 110)

    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}

function dibujarContenido(ctx, { tipo, titulo, autor, texto, nota, etiqueta }, y, limite) {
    ctx.textAlign = 'center'
    const anchoTexto = ANCHO - MARGEN * 2
    if (tipo === 'cita') {
        ctx.fillStyle = COLOR.acento
        ctx.font = `700 120px ${FUENTE}`
        ctx.fillText('“', ANCHO / 2, y + 90)
        y += 120
        ctx.fillStyle = COLOR.texto
        const reservado = 130
        const { tam, lineas } = ajustarTexto(ctx, texto, { ancho: anchoTexto, alto: limite - y - reservado, max: 64, min: 34, peso: 500 })
        y = dibujarLineas(ctx, lineas, y + tam, tam) + 30
        ctx.fillStyle = COLOR.sec
        ctx.font = `500 36px ${FUENTE}`
        return dibujarLineas(ctx, partirLineas(ctx, [titulo, autor].filter(Boolean).join(' · '), anchoTexto, 2), y + 36, 36)
    }
    {
        if (etiqueta) {
            ctx.fillStyle = COLOR.acento
            ctx.font = `600 34px ${FUENTE}`
            ctx.letterSpacing = '6px'
            ctx.fillText(etiqueta.toUpperCase(), ANCHO / 2, y)
            ctx.letterSpacing = '0px'
            y += 50
        }
        ctx.fillStyle = COLOR.texto
        ctx.font = `700 68px ${FUENTE}`
        const lineasTitulo = partirLineas(ctx, titulo, anchoTexto, 2)
        y = dibujarLineas(ctx, lineasTitulo, y + 68, 68, 1.15)
        if (autor) {
            ctx.fillStyle = COLOR.sec
            ctx.font = `500 40px ${FUENTE}`
            y = dibujarLineas(ctx, partirLineas(ctx, autor, anchoTexto, 1), y + 20 + 40, 40)
        }
        if (nota) y = dibujarEstrellas(ctx, nota, y + 40)
        if (texto) {
            ctx.fillStyle = COLOR.texto
            ctx.font = `400 40px ${FUENTE}`
            const maxLineas = Math.max(1, Math.floor((limite - y - 60) / (40 * 1.45)))
            y = dibujarLineas(ctx, partirLineas(ctx, texto, anchoTexto, maxLineas), y + 60 + 40, 40, 1.45)
        }
        return y
    }
}
