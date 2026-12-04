import i18n from '../i18n'

export const ETIQUETAS = [
    'MELANCOLICO', 'TRISTE', 'ALEGRE', 'OSCURO', 'ESPERANZADOR',
    'TENSO', 'ROMANTICO', 'DIVERTIDO', 'REFLEXIVO', 'INQUIETANTE',
    'INSPIRADOR', 'NOSTALGICO', 'MISTERIOSO', 'EPICO', 'INTIMO',
    'PERTURBADOR', 'RECONFORTANTE', 'AVENTURERO', 'POETICO', 'PROVOCADOR',
]

export const nombreEtiqueta = (valor) => i18n.t(`etiqueta.${valor?.toUpperCase()}`, { defaultValue: valor?.toLowerCase() })
