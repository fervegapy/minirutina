-- Seguridad, paso 2: el navegador deja de escribir directo en la base. Todo
-- entra por el servidor, que valida y limita.
-- Correr DESPUÉS de publicar el código: el checkout viejo todavía lo necesita.
-- Requiere public.es_admin() (supabase/es_admin.sql).
begin;
do $$ declare p record; begin
  for p in select tablename, policyname from pg_policies
           where schemaname = 'public' and policyname <> 'solo admins'
             and (tablename = 'pedido_items'
                  or (tablename in ('pedidos', 'mensajes', 'eventos_sesion', 'feedback')
                      and cmd in ('INSERT', 'ALL') and policyname <> 'pedidos admin')) loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;
create policy "pedido_items admin" on public.pedido_items for all to authenticated
  using (public.es_admin()) with check (public.es_admin());
revoke insert, update, delete, truncate on
  public.pedidos, public.pedido_items, public.mensajes, public.eventos_sesion, public.feedback from anon;
commit;
