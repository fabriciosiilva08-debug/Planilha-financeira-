-- Direto do Dono: banco de dados no Supabase.
-- Cole este arquivo inteiro no SQL Editor do Supabase e clique em Run.
-- Depois, rode a última linha (insert into admins) trocando pelo SEU e-mail.

-- ===================== Tabelas =====================

create table if not exists public.admins (
  email text primary key
);

create table if not exists public.anuncios (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null unique default auth.uid(),       -- 1 anúncio por conta
  plano text not null default 'unico' check (plano in ('mensal', 'unico', 'destaque')),
  marca text not null check (length(marca) between 1 and 40),
  modelo text not null check (length(modelo) between 1 and 100),
  ano int not null check (ano between 1950 and 2100),
  km int not null check (km between 0 and 2000000),
  cambio text not null default 'Manual',
  comb text not null default 'Flex',
  cor text,
  preco int not null check (preco between 1000 and 10000000),
  fipe int check (fipe is null or fipe between 1000 and 10000000),
  descricao text check (descricao is null or length(descricao) <= 1500),
  opcionais text[] not null default '{}',
  fotos text[] not null default '{}' check (cardinality(fotos) <= 10),
  nome text not null check (length(nome) between 1 and 40),
  whats text not null check (length(whats) between 10 and 20),
  bairro text not null check (length(bairro) between 1 and 40),
  vendido boolean not null default false,
  pagamento_informado_em timestamptz,
  pagamento_metodo text,
  pix_txid text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- Aprovação: só a equipe grava. É o que põe o anúncio no ar.
create table if not exists public.aprovacoes (
  anuncio_id uuid primary key references public.anuncios(id) on delete cascade,
  status text not null default 'ativo' check (status in ('ativo', 'suspenso')),
  fipe int,
  pago_em timestamptz,
  ativado_em timestamptz not null default now(),
  expira_em timestamptz not null,
  destaque_ate timestamptz
);

-- Ofertas de garagens abaixo da FIPE (carregadas pela equipe).
create table if not exists public.ofertas (
  id text primary key,
  dados jsonb not null,
  atualizado_em timestamptz not null default now()
);

-- ===================== Funções =====================

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

create or replace function public.anuncio_no_ar(a public.anuncios) returns boolean
language sql stable security definer set search_path = public as $$
  select not a.vendido and exists (
    select 1 from public.aprovacoes p where p.anuncio_id = a.id and p.status = 'ativo' and p.expira_em > now());
$$;

-- O vendedor não pode trocar o dono nem a data de criação ao editar.
create or replace function public.protege_anuncio() returns trigger
language plpgsql as $$
begin
  if tg_op = 'UPDATE' then
    new.owner := old.owner;
    new.criado_em := old.criado_em;
  end if;
  new.atualizado_em := now();
  return new;
end $$;

drop trigger if exists protege_anuncio on public.anuncios;
create trigger protege_anuncio before insert or update on public.anuncios
  for each row execute function public.protege_anuncio();

-- ===================== Regras de acesso (RLS) =====================

alter table public.admins enable row level security;
alter table public.anuncios enable row level security;
alter table public.aprovacoes enable row level security;
alter table public.ofertas enable row level security;

drop policy if exists "admins: equipe le" on public.admins;
create policy "admins: equipe le" on public.admins for select using (public.is_admin());

drop policy if exists "anuncios: ver no ar, proprio ou equipe" on public.anuncios;
create policy "anuncios: ver no ar, proprio ou equipe" on public.anuncios for select
  using (public.anuncio_no_ar(anuncios) or owner = auth.uid() or public.is_admin());
drop policy if exists "anuncios: criar o proprio" on public.anuncios;
create policy "anuncios: criar o proprio" on public.anuncios for insert to authenticated
  with check (owner = auth.uid());
drop policy if exists "anuncios: editar o proprio ou equipe" on public.anuncios;
create policy "anuncios: editar o proprio ou equipe" on public.anuncios for update to authenticated
  using (owner = auth.uid() or public.is_admin()) with check (owner = auth.uid() or public.is_admin());
drop policy if exists "anuncios: excluir o proprio ou equipe" on public.anuncios;
create policy "anuncios: excluir o proprio ou equipe" on public.anuncios for delete to authenticated
  using (owner = auth.uid() or public.is_admin());

drop policy if exists "aprovacoes: todos leem" on public.aprovacoes;
create policy "aprovacoes: todos leem" on public.aprovacoes for select using (true);
drop policy if exists "aprovacoes: so equipe grava" on public.aprovacoes;
create policy "aprovacoes: so equipe grava" on public.aprovacoes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "ofertas: todos leem" on public.ofertas;
create policy "ofertas: todos leem" on public.ofertas for select using (true);
drop policy if exists "ofertas: so equipe grava" on public.ofertas;
create policy "ofertas: so equipe grava" on public.ofertas for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant select on public.anuncios, public.aprovacoes, public.ofertas to anon, authenticated;
grant insert, update, delete on public.anuncios, public.aprovacoes, public.ofertas to authenticated;
grant select on public.admins to authenticated;

-- ===================== Fotos (Storage) =====================

insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true)
  on conflict (id) do nothing;

drop policy if exists "fotos: dono envia na propria pasta" on storage.objects;
create policy "fotos: dono envia na propria pasta" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "fotos: dono apaga as proprias" on storage.objects;
create policy "fotos: dono apaga as proprias" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- ===================== Você como equipe =====================
-- Troque pelo e-mail que você vai usar para entrar no site e rode esta linha:
-- insert into public.admins (email) values ('seu-email@exemplo.com');
