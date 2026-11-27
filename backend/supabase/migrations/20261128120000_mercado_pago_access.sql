create table if not exists public.jogos_catalogo (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  titulo text not null,
  console text not null,
  caminho_storage text not null unique,
  tamanho_bytes bigint,
  exige_pagamento boolean not null default true,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

alter table public.jogos_catalogo enable row level security;

drop policy if exists "Catálogo ativo visível" on public.jogos_catalogo;
create policy "Catálogo ativo visível"
  on public.jogos_catalogo for select
  to anon, authenticated
  using (ativo = true);

create table if not exists public.pagamentos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references auth.users(id) on delete cascade,
  referencia_externa uuid not null unique,
  preferencia_id text unique,
  pagamento_mercado_pago_id text unique,
  valor_brl numeric(10, 2) not null default 12.99,
  moeda text not null default 'BRL' check (moeda = 'BRL'),
  status text not null default 'pending',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

alter table public.pagamentos enable row level security;

drop policy if exists "Usuário consulta seus pagamentos" on public.pagamentos;
create policy "Usuário consulta seus pagamentos"
  on public.pagamentos for select
  to authenticated
  using (usuario_id = (select auth.uid()));

create table if not exists public.acessos_usuarios (
  usuario_id uuid primary key references auth.users(id) on delete cascade,
  pagamento_id uuid not null references public.pagamentos(id),
  ativo boolean not null default false,
  liberado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

alter table public.acessos_usuarios enable row level security;

drop policy if exists "Usuário consulta próprio acesso" on public.acessos_usuarios;
create policy "Usuário consulta próprio acesso"
  on public.acessos_usuarios for select
  to authenticated
  using (usuario_id = (select auth.uid()));

update storage.buckets
set public = false
where id = 'game-files';

drop policy if exists "Bloquear leitura direta dos jogos" on storage.objects;
create policy "Bloquear leitura direta dos jogos"
  on storage.objects as restrictive
  for select
  to anon, authenticated
  using (bucket_id <> 'game-files');
