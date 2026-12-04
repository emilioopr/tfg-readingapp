import i18n from '../i18n'

export const fraseRitmo = (n) => n ? i18n.t(`ritmo.${n}`) : ''

export const nivelRitmo = (r) => Math.min(3, Math.max(1, Math.round(r)))
