-- Cardápio em feed: banco de dados no Supabase
-- Como usar: no painel do Supabase, abra "SQL Editor", cole este arquivo inteiro e clique em "Run".

-- 1) Restaurantes (cada cliente seu é uma linha aqui)
create table if not exists restaurantes (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,            -- vai no link: seusite.com/?r=cafe-laranja
  nome text not null,
  dono uuid references auth.users on delete set null,
  criado_em timestamptz default now()
);

-- 2) Pratos
create table if not exists pratos (
  id uuid primary key default gen_random_uuid(),
  restaurante_id uuid not null references restaurantes on delete cascade,
  ordem int not null default 0,
  cat text not null default 'Outros',
  nome text not null,
  descricao text default '',
  preco numeric(10,2) not null default 0,
  tag text,
  img text,
  ing text[] not null default '{}',
  veg boolean not null default false,
  esgotado boolean not null default false,
  criado_em timestamptz default now()
);
create index if not exists pratos_rest_ordem on pratos (restaurante_id, ordem);

-- 3) Eventos anônimos do feed (visita, tempo de tela, quero, tirou)
create table if not exists eventos (
  id bigint generated always as identity primary key,
  restaurante_id uuid not null references restaurantes on delete cascade,
  sessao text not null,
  prato_id uuid references pratos on delete set null,
  tipo text not null check (tipo in ('visita','view','quero','tirou')),
  ms int not null default 0 check (ms between 0 and 600000),
  criado_em timestamptz not null default now()
);
create index if not exists eventos_rest_data on eventos (restaurante_id, criado_em);

-- Regras de acesso (RLS)
alter table restaurantes enable row level security;
alter table pratos enable row level security;
alter table eventos enable row level security;

-- qualquer pessoa vê o restaurante e o cardápio
drop policy if exists "ler restaurantes" on restaurantes;
create policy "ler restaurantes" on restaurantes for select using (true);
drop policy if exists "dono edita restaurante" on restaurantes;
create policy "dono edita restaurante" on restaurantes for update using (dono = auth.uid());

drop policy if exists "ler pratos" on pratos;
create policy "ler pratos" on pratos for select using (true);
drop policy if exists "dono gerencia pratos" on pratos;
create policy "dono gerencia pratos" on pratos for all
  using (exists (select 1 from restaurantes r where r.id = restaurante_id and r.dono = auth.uid()))
  with check (exists (select 1 from restaurantes r where r.id = restaurante_id and r.dono = auth.uid()));

-- clientes (sem login) só registram eventos; só o dono lê
drop policy if exists "registrar eventos" on eventos;
create policy "registrar eventos" on eventos for insert to anon, authenticated with check (true);
drop policy if exists "dono le eventos" on eventos;
create policy "dono le eventos" on eventos for select
  using (exists (select 1 from restaurantes r where r.id = restaurante_id and r.dono = auth.uid()));

-- Fotos: bucket público para leitura; só usuários logados enviam
insert into storage.buckets (id, name, public) values ('fotos','fotos', true)
  on conflict (id) do nothing;
drop policy if exists "enviar fotos" on storage.objects;
create policy "enviar fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos');

-- ---------------------------------------------------------------
-- Para cadastrar um restaurante novo:
-- 1. Em Authentication > Users, crie o usuário do dono (e-mail e senha).
-- 2. Rode, trocando os valores:
--    insert into restaurantes (slug, nome, dono)
--    values ('cafe-laranja', 'Café Laranja',
--            (select id from auth.users where email = 'dono@exemplo.com'));
-- ---------------------------------------------------------------
