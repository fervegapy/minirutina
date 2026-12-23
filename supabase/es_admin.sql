-- Quién es admin para la base. CAMBIAR el correo antes de correr: tiene que ser
-- el mismo de ADMIN_EMAILS en Vercel. Este repositorio es público: no escribir
-- acá el correo real.
--
-- En producción ya está aplicado (diciembre 2026). Es lo que manda: las
-- políticas "auth ..." de los demás archivos dan permiso a cualquier cuenta
-- registrada, y esta regla las limita a los correos de admin.
begin;
create or replace function public.es_admin() returns boolean
language plpgsql stable set search_path = '' as $$
declare admins text[] := array['CAMBIAR@ejemplo.com'];
begin
  return lower(coalesce(auth.jwt() ->> 'email', '')) = any (admins);
end $$;

do $$ declare t record; begin
  if exists (select 1 from pg_proc where proname = 'es_admin' and prosrc like '%CAMBIAR@%') then
    raise exception 'Falta poner el correo de admin en es_admin.sql';
  end if;
  for t in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'public' and c.relkind in ('r','p') loop
    execute format('alter table public.%I enable row level security', t.relname);
    execute format('drop policy if exists "solo admins" on public.%I', t.relname);
    execute format('create policy "solo admins" on public.%I as restrictive for all to authenticated using (public.es_admin()) with check (public.es_admin())', t.relname);
  end loop;
end $$;
drop policy if exists "solo admins" on storage.objects;
create policy "solo admins" on storage.objects as restrictive for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

drop policy if exists "pedidos admin" on public.pedidos;
create policy "pedidos admin" on public.pedidos for all to authenticated
  using (public.es_admin()) with check (public.es_admin());
commit;
