-- Seguridad, paso 1: solo agrega cosas. Correr ANTES de publicar el código.
begin;

-- Límite de intentos por visitante (lib/limites.ts). Guarda una huella, no la IP.
create table if not exists public.limites (
  clave  text primary key,
  cuenta int not null default 1,
  hasta  timestamptz not null
);
alter table public.limites enable row level security;   -- sin políticas: solo el servidor

create or replace function public.consumir_limite(p_clave text, p_maximo int, p_segundos int)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v int;
begin
  insert into public.limites as l (clave, cuenta, hasta)
  values (p_clave, 1, now() + make_interval(secs => p_segundos))
  on conflict (clave) do update set
    cuenta = case when l.hasta < now() then 1 else l.cuenta + 1 end,
    hasta  = case when l.hasta < now() then excluded.hasta else l.hasta end
  returning cuenta into v;
  if random() < 0.01 then delete from public.limites where hasta < now() - interval '1 day'; end if;
  return v <= p_maximo;
end $$;

-- Un uso de cupón por pedido, sin pasarse del máximo aunque lleguen dos a la vez.
create or replace function public.reservar_cupon(
  p_cupon uuid, p_pedido uuid, p_email text, p_original int, p_descuento int, p_final int
) returns boolean language plpgsql security definer set search_path = '' as $$
declare c public.cupones; ya boolean;
begin
  select * into c from public.cupones where id = p_cupon for update;
  if not found then return false; end if;
  select exists (select 1 from public.cupon_usos where cupon_id = p_cupon and pedido_id = p_pedido) into ya;
  if not ya then
    if not c.activo or (c.max_usos is not null and c.usos >= c.max_usos) then return false; end if;
    insert into public.cupon_usos (cupon_id, codigo, pedido_id, email, monto_original, monto_descuento, monto_final)
    values (p_cupon, c.codigo, p_pedido, p_email, p_original, p_descuento, p_final);
    update public.cupones set usos = usos + 1 where id = p_cupon;
  end if;
  update public.pedidos set cupon_codigo = c.codigo, cupon_descuento = p_descuento
    where id = p_pedido and estado = 'pendiente';
  return true;
end $$;

revoke all on public.limites from anon, authenticated;
revoke all on function public.consumir_limite(text, int, int) from public, anon, authenticated;
revoke all on function public.reservar_cupon(uuid, uuid, text, int, int, int) from public, anon, authenticated;
grant execute on function public.consumir_limite(text, int, int) to service_role;
grant execute on function public.reservar_cupon(uuid, uuid, text, int, int, int) to service_role;
commit;
