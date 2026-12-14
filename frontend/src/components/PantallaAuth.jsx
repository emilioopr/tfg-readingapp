// Marco de las pantallas de entrar y registrarse: logo, título y, abajo del todo, el enlace a la otra pantalla
export default function PantallaAuth({ titulo, sub, pie, onSubmit, children }) {
    return (
        <form onSubmit={onSubmit} className="w-full max-w-sm mx-auto min-h-[calc(100dvh-7rem)] flex flex-col pt-8 sm:pt-16">
            <img src="/favicon.svg" alt="" className="w-12 h-12 mx-auto" />
            <h1 className="font-serif font-bold text-4xl leading-tight tracking-tight text-texto text-center mt-6">{titulo}</h1>
            {sub && <p className="text-texto-sec text-sm text-center mt-2">{sub}</p>}
            <div className="mt-10">{children}</div>
            <p className="mt-auto pt-10 text-texto-sec text-sm text-center">{pie}</p>
        </form>
    )
}

