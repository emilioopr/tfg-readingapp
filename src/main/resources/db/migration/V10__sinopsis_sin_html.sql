-- Google Books manda algunas sinopsis en HTML (<p>, <b>, <br>…). Se dejan como texto con saltos de línea,
-- igual que hace GoogleBooksService.limpiarSinopsis con los libros que se importen a partir de ahora.
UPDATE public.libro SET sinopsis = btrim(
    regexp_replace(
        regexp_replace(
            regexp_replace(
                replace(replace(replace(replace(replace(replace(
                    regexp_replace(
                        regexp_replace(
                            regexp_replace(sinopsis, '<br\s*/?>', E'\n', 'gi'),
                            '</(p|div|li)>', E'\n\n', 'gi'),
                        '<[^>]*>', '', 'g'),
                    '&quot;', '"'), '&#39;', ''''), '&lt;', '<'), '&gt;', '>'), '&nbsp;', ' '), '&amp;', '&'),
                E'[ \t]*\n[ \t]*', E'\n', 'g'),
            E'[ \t]{2,}', ' ', 'g'),
        E'\n{3,}', E'\n\n', 'g'),
    E' \n')
WHERE sinopsis ~ '<[a-zA-Z/!]' OR sinopsis ~ '&(quot|amp|lt|gt|nbsp|#39);';
