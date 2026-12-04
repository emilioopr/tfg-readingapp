-- Foto de perfil subida por el usuario (ya recortada y comprimida en el navegador, unos 20 KB).
-- Tabla aparte para no cargar la imagen cada vez que se lee un usuario.
CREATE TABLE public.avatar_usuario (
    idusuario bigint PRIMARY KEY REFERENCES public.usuario (idusuario) ON DELETE CASCADE,
    datos bytea NOT NULL,
    tipo character varying(20) NOT NULL
);
