import { Compass, Star, Quotes, ListBullets } from '@phosphor-icons/react'

export const EXPLORAR = [
    // clave: nav.<clave> y nav.<clave>Desc en los ficheros de idioma
    { ruta: '/catalogo', clave: 'catalogo', icono: Compass, publica: true },
    { ruta: '/resenas', clave: 'resenas', icono: Star, publica: true },
    { ruta: '/citas', clave: 'citas', icono: Quotes },
    { ruta: '/listas', clave: 'listas', icono: ListBullets },
]
