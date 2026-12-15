import { useEffect, useState } from 'react'
import { ImageSquare } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import Dialogo from './Dialogo'
import { generarTarjeta } from '../utils/tarjetaCompartir'
import { Share } from '@capacitor/share'
import { Filesystem, Directory } from '@capacitor/filesystem'
import { ES_APP } from '../utils/plataforma'

const aBase64 = (blob) => new Promise((resolve, reject) => {
    const lector = new FileReader()
    lector.onload = () => resolve(String(lector.result).split(',')[1])
    lector.onerror = reject
    lector.readAsDataURL(blob)
})

/** Botón que genera una imagen vertical (historias de Instagram) y deja compartirla o descargarla. */
export default function BotonTarjeta({ datos, archivo = 'bookmark.png', className = 'hover:text-texto', conTexto = false, tamIcono, abrirAlInicio = false, titulo }) {
    const { t } = useTranslation()
    const [abierto, setAbierto] = useState(abrirAlInicio)
    const [imagen, setImagen] = useState(null)
    const [error, setError] = useState(false)

    useEffect(() => {
        if (!abierto) return
        let url
        let cancelado = false
        setImagen(null)
        setError(false)
        generarTarjeta(datos)
            .then(blob => {
                if (cancelado || !blob) return
                url = URL.createObjectURL(blob)
                setImagen({ blob, url })
            })
            .catch(() => !cancelado && setError(true))
        return () => { cancelado = true; if (url) URL.revokeObjectURL(url) }
        // datos se regenera en cada render del padre; basta con generar al abrir
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [abierto])

    const fichero = imagen && new File([imagen.blob], archivo, { type: 'image/png' })
    // En la app el WebView no comparte archivos ni descarga: se guarda en la caché y se usa el menú nativo
    const puedeCompartir = fichero && (ES_APP || navigator.canShare?.({ files: [fichero] }))

    const compartir = async () => {
        try {
            if (ES_APP) {
                const { uri } = await Filesystem.writeFile({ path: archivo, data: await aBase64(imagen.blob), directory: Directory.Cache })
                await Share.share({ files: [uri] })
            } else {
                await navigator.share({ files: [fichero] })
            }
        } catch { /* cancelado por el usuario */ }
    }

    return (
        <>
            <button type="button" onClick={(e) => { e.stopPropagation(); setAbierto(true) }}
                    title={t('tarjeta.boton')} aria-label={t('tarjeta.boton')} className={`flex items-center gap-1.5 ${className}`}>
                <ImageSquare size={tamIcono ?? (conTexto ? 16 : 22)} />
                {conTexto && <span>{t('tarjeta.boton')}</span>}
            </button>
            {abierto && (
                <Dialogo titulo={titulo || t('tarjeta.titulo')} onCerrar={() => setAbierto(false)}
                         acciones={<>
                             <button onClick={() => setAbierto(false)} className="btn-texto px-2">{t('comun.cerrar')}</button>
                             {imagen && !ES_APP && <a href={imagen.url} download={archivo} className={puedeCompartir ? 'btn-texto px-2' : 'btn-acento'}>{t('tarjeta.descargar')}</a>}
                             {puedeCompartir && <button onClick={compartir} className="btn-acento">{t('comun.compartir')}</button>}
                         </>}>
                    <div className="flex justify-center">
                        {imagen ? (
                            <img src={imagen.url} alt={t('tarjeta.vistaPrevia')} className="max-h-[60vh] w-auto rounded border border-linea" />
                        ) : (
                            <p className="py-16" role="status">{error ? t('comun.errorGenerico') : t('tarjeta.generando')}</p>
                        )}
                    </div>
                </Dialogo>
            )}
        </>
    )
}
