import { useState } from 'react'
import { Eye, EyeSlash } from '@phosphor-icons/react'

export default function CampoPassword({ className = 'campo', ...props }) {
    const [visible, setVisible] = useState(false)
    return (
        <div className="relative">
            <input {...props} type={visible ? 'text' : 'password'} className={`${className} pr-10`} />
            <button type="button" onClick={() => setVisible(v => !v)} aria-pressed={visible}
                    aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    title={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute inset-y-0 right-0 px-3 flex items-center text-texto-ter hover:text-texto">
                {visible ? <EyeSlash size={18} /> : <Eye size={18} />}
            </button>
        </div>
    )
}
