-- Verificación del correo al registrarse. Las cuentas que ya existían se dan por verificadas.
ALTER TABLE public.usuario ADD COLUMN email_verificado boolean NOT NULL DEFAULT false;
UPDATE public.usuario SET email_verificado = true;
-- Resumen SHA-256 del enlace enviado por correo (no se guarda el enlace en claro)
ALTER TABLE public.usuario ADD COLUMN token_verificacion character varying(64) UNIQUE;
