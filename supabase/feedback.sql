-- Feedback de quienes usan el sitio: el botón de los personalizadores
-- (tipo = 'comentario') y la calificación al terminar el pedido
-- (tipo = 'calificacion'). Correr una vez en el SQL editor de Supabase.
-- Se ve en /admin/feedback. No guarda nombre, email ni teléfono.

create table if not exists public.feedback (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  tipo          text not null check (tipo in ('comentario', 'calificacion')),
  motivo        text check (motivo in ('idea', 'error', 'otro')),
  puntaje       smallint check (puntaje between 1 and 5),
  texto         text,
  pantalla      text,
  pedido_id     uuid,
  idioma        text,
  user_agent    text,
  ip            text
);

create index if not exists feedback_created_idx on public.feedback (created_at desc);
create index if not exists feedback_ip_idx      on public.feedback (ip, created_at desc);

-- Solo escribe el servidor (service role, saltea RLS). Lo leen los admins.
alter table public.feedback enable row level security;

drop policy if exists "feedback auth select" on public.feedback;
create policy "feedback auth select"
  on public.feedback for select
  using (auth.role() = 'authenticated');
