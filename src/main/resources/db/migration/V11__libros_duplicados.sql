-- Dos importaciones simultáneas del mismo libro de Google (p. ej. un doble clic en la búsqueda) creaban el libro
-- (y a veces su autor) dos veces. Se fusionan los repetidos en el más antiguo y un índice único lo impide en adelante.

-- 1. Libros con el mismo id de Google
CREATE TEMP TABLE libro_dup AS
SELECT idlibro AS viejo, min(idlibro) OVER (PARTITION BY idapiexterna) AS bueno
FROM public.libro WHERE idapiexterna IS NOT NULL;
DELETE FROM libro_dup WHERE viejo = bueno;

-- Tablas con una fila por usuario/lista y libro: se mueve solo si el libro bueno no la tiene ya
UPDATE public.favorito t SET idlibro = d.bueno FROM libro_dup d WHERE t.idlibro = d.viejo
    AND NOT EXISTS (SELECT 1 FROM public.favorito x WHERE x.idlibro = d.bueno AND x.idusuario = t.idusuario);
UPDATE public.lista_libro t SET idlibro = d.bueno FROM libro_dup d WHERE t.idlibro = d.viejo
    AND NOT EXISTS (SELECT 1 FROM public.lista_libro x WHERE x.idlibro = d.bueno AND x.idlista = t.idlista);
UPDATE public.valoracion t SET idlibro = d.bueno FROM libro_dup d WHERE t.idlibro = d.viejo
    AND NOT EXISTS (SELECT 1 FROM public.valoracion x WHERE x.idlibro = d.bueno AND x.idusuario = t.idusuario);
DELETE FROM public.favorito WHERE idlibro IN (SELECT viejo FROM libro_dup);
DELETE FROM public.lista_libro WHERE idlibro IN (SELECT viejo FROM libro_dup);
DELETE FROM public.valoracion WHERE idlibro IN (SELECT viejo FROM libro_dup);

-- El resto se mueve entero
UPDATE public.seguimiento t SET idlibro = d.bueno FROM libro_dup d WHERE t.idlibro = d.viejo;
UPDATE public.resena t SET idlibro = d.bueno FROM libro_dup d WHERE t.idlibro = d.viejo;
UPDATE public.anotacion t SET idlibro = d.bueno FROM libro_dup d WHERE t.idlibro = d.viejo;
UPDATE public.recomendacion t SET idlibro = d.bueno FROM libro_dup d WHERE t.idlibro = d.viejo;
UPDATE public.notificacion t SET idlibro = d.bueno FROM libro_dup d WHERE t.idlibro = d.viejo;
UPDATE public.lectura_club t SET idlibro = d.bueno FROM libro_dup d WHERE t.idlibro = d.viejo;
UPDATE public.edicion t SET idlibro = d.bueno FROM libro_dup d WHERE t.idlibro = d.viejo;

DELETE FROM public.libro WHERE idlibro IN (SELECT viejo FROM libro_dup);
CREATE UNIQUE INDEX uk_libro_idapiexterna ON public.libro (idapiexterna);

-- 2. Autores repetidos (mismo nombre sin tildes ni mayúsculas, como los busca la app)
CREATE TEMP TABLE autor_dup AS
SELECT idautor AS viejo, min(idautor) OVER (PARTITION BY lower(unaccent(nombre))) AS bueno
FROM public.autor;
DELETE FROM autor_dup WHERE viejo = bueno;

UPDATE public.libro t SET idautor = d.bueno FROM autor_dup d WHERE t.idautor = d.viejo;
UPDATE public.sigue_autor t SET idautor = d.bueno FROM autor_dup d WHERE t.idautor = d.viejo
    AND NOT EXISTS (SELECT 1 FROM public.sigue_autor x WHERE x.idautor = d.bueno AND x.idusuario = t.idusuario);
DELETE FROM public.sigue_autor WHERE idautor IN (SELECT viejo FROM autor_dup);
DELETE FROM public.autor WHERE idautor IN (SELECT viejo FROM autor_dup);
UPDATE public.autor a SET seguidores = (SELECT count(*) FROM public.sigue_autor s WHERE s.idautor = a.idautor)
WHERE a.idautor IN (SELECT DISTINCT bueno FROM autor_dup);

DROP TABLE libro_dup;
DROP TABLE autor_dup;
