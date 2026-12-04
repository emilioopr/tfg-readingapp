import i18n from '../i18n'

export const formatoMedia = (n) => Number(n).toLocaleString(i18n.language, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
