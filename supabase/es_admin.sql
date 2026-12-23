-- Quién es admin para la base. CAMBIAR los correos antes de correr: el equipo
-- (los mismos de ADMIN_EMAILS en Vercel) y la cuenta titular, la única que ve
-- las claves de pago (dlocal_config). Este repositorio es público: no escribir
-- acá los correos reales. Van en minúsculas.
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
           where n.nspname = 'public' and c.relkind in ('r','p')
             and c.relname <> 'dlocal_config' loop   -- tiene su propia regla, abajo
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

-- Claves de pago: solo la cuenta titular, no todo el equipo.
create or replace function public.es_titular() returns boolean
language sql stable set search_path = '' as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = 'CAMBIAR-TITULAR@ejemplo.com'
$$;
do $$ begin
  if exists (select 1 from pg_proc where proname = 'es_titular' and prosrc like '%CAMBIAR-TITULAR@%') then
    raise exception 'Falta poner el correo titular en es_admin.sql';
  end if;
end $$;
drop policy if exists "solo admins" on public.dlocal_config;
create policy "solo admins" on public.dlocal_config as restrictive for all to authenticated
  using (public.es_titular()) with check (public.es_titular());
commit;
