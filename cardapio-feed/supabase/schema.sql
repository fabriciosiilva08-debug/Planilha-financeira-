-- Cardápio em feed: banco de dados no Supabase
-- Como usar: no painel do Supabase, abra "SQL Editor", cole este arquivo inteiro e clique em "Run".

-- 1) Restaurantes (cada cliente seu é uma linha aqui)
create table if not exists restaurantes (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,            -- vai no link: seusite.com/?r=cafe-laranja
  nome text not null,
  dono uuid references auth.users on delete set null,
  contato text,                         -- e-mail do dono (só o administrador vê)
  mesas int not null default 10,
  ativo boolean not null default true,  -- false = cardápio fora do ar (ex.: mensalidade atrasada)
  criado_em timestamptz default now()
);
-- (para quem já rodou a versão anterior deste arquivo)
alter table restaurantes add column if not exists contato text;
alter table restaurantes add column if not exists mesas int not null default 10;
alter table restaurantes add column if not exists ativo boolean not null default true;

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
  mesa int,
  criado_em timestamptz not null default now()
);
alter table eventos add column if not exists mesa int;
create index if not exists eventos_rest_data on eventos (restaurante_id, criado_em);

-- 4) Administradores (você). Quem estiver aqui vê e gerencia todos os restaurantes.
create table if not exists admins (
  user_id uuid primary key references auth.users on delete cascade
);
create or replace function is_admin() returns boolean
  language sql stable security definer set search_path = public
  as $$ select exists (select 1 from admins where user_id = auth.uid()) $$;

-- Regras de acesso (RLS)
alter table admins enable row level security;
drop policy if exists "ver a si mesmo" on admins;
create policy "ver a si mesmo" on admins for select using (user_id = auth.uid());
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

-- o administrador faz tudo
drop policy if exists "admin restaurantes" on restaurantes;
create policy "admin restaurantes" on restaurantes for all using (is_admin()) with check (is_admin());
drop policy if exists "admin pratos" on pratos;
create policy "admin pratos" on pratos for all using (is_admin()) with check (is_admin());
drop policy if exists "admin le eventos" on eventos;
create policy "admin le eventos" on eventos for select using (is_admin());

-- o e-mail do dono não fica visível para o público
revoke select on restaurantes from anon;
grant select (id, slug, nome, dono, mesas, ativo, criado_em) on restaurantes to anon;

-- o dono muda nome do restaurante, mas não o status, o link, as mesas nem o dono
create or replace function protege_restaurante() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then
    new.ativo := old.ativo; new.dono := old.dono; new.slug := old.slug;
    new.mesas := old.mesas; new.contato := old.contato;
  end if;
  return new;
end $$;
drop trigger if exists protege_restaurante on restaurantes;
create trigger protege_restaurante before update on restaurantes
  for each row execute function protege_restaurante();

-- Fotos: bucket público para leitura; cada dono só envia na pasta do próprio restaurante
insert into storage.buckets (id, name, public) values ('fotos','fotos', true)
  on conflict (id) do nothing;
drop policy if exists "enviar fotos" on storage.objects;
create policy "enviar fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (
    is_admin() or exists (select 1 from restaurantes r
      where r.id::text = (storage.foldername(name))[1] and r.dono = auth.uid())));

-- ---------------------------------------------------------------
-- Primeira vez (uma vez só):
-- 1. Em Authentication > Users, crie o SEU usuário (e-mail e senha).
-- 2. Rode, trocando o e-mail, para virar administrador:
--      insert into admins (user_id)
--      values ((select id from auth.users where email = 'voce@exemplo.com'));
-- 3. Em Authentication > Sign In / Providers, deixe "Allow new users to sign up"
--    LIGADO (a tela de administração cria o login do dono por ele).
--    Se "Confirm email" estiver ligado, o dono precisa clicar no e-mail de
--    confirmação antes do primeiro acesso. Para pular isso, desligue "Confirm email".
-- 4. Abra o site com #admin no fim do endereço e cadastre os restaurantes.
--
-- Sem a tela de administração, dá para cadastrar à mão:
--    insert into restaurantes (slug, nome, dono, contato)
--    values ('cafe-laranja', 'Café Laranja',
--            (select id from auth.users where email = 'dono@exemplo.com'), 'dono@exemplo.com');
-- ---------------------------------------------------------------
