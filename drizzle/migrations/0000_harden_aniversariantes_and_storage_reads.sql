DROP POLICY IF EXISTS "Aniversariantes públicos" ON public.aniversariantes;

CREATE OR REPLACE FUNCTION public.aniversariantes_do_mes(_mes int)
RETURNS TABLE (id uuid, nome text, dia int, mes int, foto_url text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT a.id, a.nome, extract(day from a.data_nascimento)::int, extract(month from a.data_nascimento)::int, a.foto_url
  FROM public.aniversariantes a
  WHERE extract(month from a.data_nascimento)::int = _mes
  ORDER BY 3;
$$;
REVOKE EXECUTE ON FUNCTION public.aniversariantes_do_mes(int) FROM public;
GRANT EXECUTE ON FUNCTION public.aniversariantes_do_mes(int) TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "Galeria: leitura pública" ON storage.objects;
DROP POLICY IF EXISTS "eventos_storage_select_anon" ON storage.objects;
DROP POLICY IF EXISTS "eventos_storage_select_auth" ON storage.objects;
DROP POLICY IF EXISTS "Public read content buckets" ON storage.objects;

CREATE POLICY "Admins read content buckets" ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = ANY (ARRAY['banners','lideres','aniversariantes','eventos','galeria']) AND (select public.has_role((select auth.uid()), 'admin')));