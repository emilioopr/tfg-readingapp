// Recorta la imagen al cuadrado central y la reduce a lado×lado, para subir fotos de perfil ligeras (~20 KB)
export async function recortarCuadrado(archivo, lado = 256) {
    const url = URL.createObjectURL(archivo)
    try {
        const img = await new Promise((resolver, rechazar) => {
            const i = new Image()
            i.onload = () => resolver(i)
            i.onerror = rechazar
            i.src = url
        })
        const corte = Math.min(img.naturalWidth, img.naturalHeight)
        const lienzo = document.createElement('canvas')
        lienzo.width = lienzo.height = lado
        const ctx = lienzo.getContext('2d')
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(img, (img.naturalWidth - corte) / 2, (img.naturalHeight - corte) / 2, corte, corte, 0, 0, lado, lado)
        const comoBlob = (tipo) => new Promise(r => lienzo.toBlob(r, tipo, 0.85))
        const webp = await comoBlob('image/webp')
        // Safari antiguo no genera WebP y devuelve PNG: en ese caso, JPEG pesa menos
        return webp?.type === 'image/webp' ? webp : comoBlob('image/jpeg')
    } finally {
        URL.revokeObjectURL(url)
    }
}
