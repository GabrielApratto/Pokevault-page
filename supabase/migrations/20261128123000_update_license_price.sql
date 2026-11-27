create table if not exists public.pagamentos_pokevault (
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

alter table public.pagamentos_pokevault enable row level security;

drop policy if exists "Usuário consulta seus pagamentos" on public.pagamentos_pokevault;
create policy "Usuário consulta seus pagamentos"
  on public.pagamentos_pokevault for select
  to authenticated
  using (usuario_id = (select auth.uid()));

alter table public.acessos_usuarios
  drop constraint if exists acessos_usuarios_pagamento_id_fkey;
