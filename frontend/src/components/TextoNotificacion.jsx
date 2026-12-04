import { Trans, useTranslation } from 'react-i18next'

// Monta la frase en el idioma activo a partir de los datos; las notificaciones antiguas sin esos datos usan su mensaje guardado
export default function TextoNotificacion({ n, resaltar = true }) {
    const { t, i18n } = useTranslation()
    const quien = n.nombreUsuarioOrigen
    const necesita = {
        NUEVO_SEGUIDOR: [quien],
        NUEVA_RESENA_SEGUIDO: [quien, n.tituloLibro],
        NUEVA_RECOMENDACION: [quien, n.tituloLibro],
        LIKE_RESENA: [quien],
        LIKE_CITA: [quien, n.tituloLibro],
        LIKE_LISTA: [quien, n.nombreLista],
        COMENTARIO_RESENA: [quien, n.tituloLibro],
        NUEVA_LECTURA_CLUB: [n.nombreClub, n.tituloLibro],
        NUEVO_LIBRO_AUTOR: [n.tituloLibro],
        RETO_CUMPLIDO: [n.tituloReto],
    }[n.tipo]
    // notificaciones antiguas sin datos: su texto guardado está en español
    if (!necesita || necesita.some(v => !v)) {
        return i18n.language === 'es' ? n.mensaje : t(`notificaciones.aviso.${n.tipo}`, { defaultValue: t('notificaciones.aviso.otro') })
    }

    const clave = n.tipo === 'RETO_CUMPLIDO' && n.retoColaborativo ? 'RETO_CUMPLIDO_colaborativo' : n.tipo
    return (
        <Trans i18nKey={`notificaciones.${clave}`}
               values={{ quien, libro: n.tituloLibro, lista: n.nombreLista, club: n.nombreClub, reto: n.tituloReto }}
               components={{
                   nombre: <span className={resaltar ? 'text-texto font-medium' : undefined} />,
                   obra: <span className={resaltar ? 'font-serif italic text-texto' : 'italic'} />,
               }} />
    )
}
