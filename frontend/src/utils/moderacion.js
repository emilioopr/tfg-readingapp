export const MOTIVOS = [
    { key: 'SPAM', label: 'Spam o publicidad' },
    { key: 'ACOSO', label: 'Acoso o insultos' },
    { key: 'ODIO', label: 'Discurso de odio' },
    { key: 'SPOILER', label: 'Spoiler sin marcar' },
    { key: 'INAPROPIADO', label: 'Contenido sexual o violento' },
    { key: 'DERECHOS_AUTOR', label: 'Infringe derechos de autor' },
    { key: 'OTRO', label: 'Otro motivo' },
]

export const NOMBRE_MOTIVO = Object.fromEntries(MOTIVOS.map(m => [m.key, m.label]))

export const NOMBRE_TIPO = {
    RESENA: 'Reseña', ANOTACION: 'Anotación', LISTA: 'Lista', USUARIO: 'Usuario',
    COMENTARIO: 'Comentario', CLUB: 'Club', MENSAJE_CLUB: 'Mensaje de club',
}
