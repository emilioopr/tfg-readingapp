import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function AvisoVerificacion() {
    const { usuario, marcarVerificado } = useAuth()
    const { pathname } = useLocation()
    const { t } = useTranslation()
    const [estado, setEstado] = useState('')

    // Solo cuentas nuevas sin verificar; las sesiones antiguas no traen el dato y no ven el aviso
    if (usuario?.emailVerificado !== false || pathname === '/verificar') return null

    const reenviar = async () => {
        setEstado('enviando')
        try {
            const res = await api.post('/usuarios/yo/verificacion')
            if (res.data.emailVerificado) marcarVerificado()
            else setEstado('enviado')
        } catch (err) {
            setEstado(err.response?.data?.mensaje || t('comun.errorEnviar'))
        }
    }

    return (
        <div role="status" className="mb-6 border border-linea rounded px-4 py-3 text-sm flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="flex-1 min-w-0">
                <span className="font-medium">{t('auth.verificaTitulo')}.</span>{' '}
                <span className="text-texto-sec">{t('auth.verificaAviso', { email: usuario.email })}</span>
            </p>
            {estado === 'enviado'
                ? <span className="text-texto-sec">{t('auth.reenviado')}</span>
                : <button type="button" onClick={reenviar} disabled={estado === 'enviando'}
                          className="underline underline-offset-4 decoration-texto-ter hover:decoration-texto">
                      {t('auth.reenviar')}
                  </button>}
            {estado && estado !== 'enviado' && estado !== 'enviando' && <span className="text-error w-full">{estado}</span>}
        </div>
    )
}
