
-- ---------- Perfiles (rol de cada usuario) ----------
create table if not exists public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null check (length(trim(nombre)) >= 3),
  rol text not null check (rol in ('vendedor', 'cliente')),
  created_at timestamptz not null default now()
);

-- El perfil se crea solo al registrarse, con el nombre y rol enviados en signUp
create or replace function public.crear_perfil()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.perfiles (id, nombre, rol)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nombre'), ''), split_part(new.email, '@', 1)),
    case when new.raw_user_meta_data ->> 'rol' = 'vendedor' then 'vendedor' else 'cliente' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists al_registrarse on auth.users;
create trigger al_registrarse after insert on auth.users
  for each row execute function public.crear_perfil();

create or replace function public.mi_rol()
returns text
language sql stable security definer set search_path = ''
as $$ select rol from public.perfiles where id = auth.uid() $$;

-- ---------- Productos ----------
create table if not exists public.productos (
  id uuid primary key default gen_random_uuid(),
  vendedor_id uuid not null references public.perfiles (id) on delete cascade,
  vendedor_nombre text not null,
  nombre text not null check (length(trim(nombre)) >= 3),
  descripcion text not null,
  precio numeric(10, 2) not null check (precio > 0),
  emoji text not null default '📦',
  color text not null default '#5B4BFF',
  created_at timestamptz not null default now()
);

-- ---------- Conversaciones (una por cliente y producto) ----------
create table if not exists public.conversaciones (
  id uuid primary key default gen_random_uuid(),
  producto_id uuid not null references public.productos (id) on delete cascade,
  producto_nombre text not null,
  producto_emoji text not null,
  cliente_id uuid not null references public.perfiles (id) on delete cascade,
  cliente_nombre text not null,
  vendedor_id uuid not null references public.perfiles (id) on delete cascade,
  vendedor_nombre text not null,
  ultimo_mensaje text,
  actualizado_en timestamptz not null default now(),
  unique (producto_id, cliente_id)
);

-- ---------- Mensajes ----------
create table if not exists public.mensajes (
  id uuid primary key default gen_random_uuid(),
  conversacion_id uuid not null references public.conversaciones (id) on delete cascade,
  autor_id uuid not null references public.perfiles (id) on delete cascade,
  contenido text not null check (length(trim(contenido)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists mensajes_conversacion_idx on public.mensajes (conversacion_id, created_at);

-- Cada mensaje actualiza el resumen de la conversación (bandeja en vivo)
create or replace function public.actualizar_conversacion()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.conversaciones
     set ultimo_mensaje = left(new.contenido, 120), actualizado_en = now()
   where id = new.conversacion_id;
  return new;
end;
$$;

drop trigger if exists al_enviar_mensaje on public.mensajes;
create trigger al_enviar_mensaje after insert on public.mensajes
  for each row execute function public.actualizar_conversacion();

-- ---------- Seguridad por filas (RLS) ----------
alter table public.perfiles enable row level security;
alter table public.productos enable row level security;
alter table public.conversaciones enable row level security;
alter table public.mensajes enable row level security;

drop policy if exists "perfiles visibles" on public.perfiles;
create policy "perfiles visibles" on public.perfiles for select to authenticated using (true);

drop policy if exists "productos visibles" on public.productos;
create policy "productos visibles" on public.productos for select to authenticated using (true);

drop policy if exists "vendedor publica" on public.productos;
create policy "vendedor publica" on public.productos for insert to authenticated
  with check (vendedor_id = auth.uid() and public.mi_rol() = 'vendedor');

drop policy if exists "participantes ven conversacion" on public.conversaciones;
create policy "participantes ven conversacion" on public.conversaciones for select to authenticated
  using (auth.uid() in (cliente_id, vendedor_id));

drop policy if exists "cliente inicia conversacion" on public.conversaciones;
create policy "cliente inicia conversacion" on public.conversaciones for insert to authenticated
  with check (
    cliente_id = auth.uid()
    and public.mi_rol() = 'cliente'
    and exists (select 1 from public.productos p where p.id = producto_id and p.vendedor_id = conversaciones.vendedor_id)
  );

drop policy if exists "participantes leen mensajes" on public.mensajes;
create policy "participantes leen mensajes" on public.mensajes for select to authenticated
  using (exists (
    select 1 from public.conversaciones c
    where c.id = conversacion_id and auth.uid() in (c.cliente_id, c.vendedor_id)
  ));

drop policy if exists "participantes escriben" on public.mensajes;
create policy "participantes escriben" on public.mensajes for insert to authenticated
  with check (
    autor_id = auth.uid()
    and exists (
      select 1 from public.conversaciones c
      where c.id = conversacion_id and auth.uid() in (c.cliente_id, c.vendedor_id)
    )
  );

grant usage on schema public to authenticated;
grant select on public.perfiles to authenticated;
grant select, insert on public.productos, public.conversaciones, public.mensajes to authenticated;

-- ---------- Realtime ----------
do $$ begin
  alter publication supabase_realtime add table public.mensajes;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.conversaciones;
exception when duplicate_object then null; end $$;
