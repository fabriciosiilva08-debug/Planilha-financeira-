\set ON_ERROR_STOP 0
\pset tuples_only on
insert into public.admins values ('equipe@teste.com');
create function pg_temp.como(papel text, uid text, email text) returns void language plpgsql as $$
begin perform set_config('request.jwt.claim.sub', coalesce(uid, ''), false);
      perform set_config('request.jwt.claims', case when email is null then '' else json_build_object('email', email)::text end, false);
      execute format('set role %I', papel); end $$;
\echo == A cria anuncio
select pg_temp.como('authenticated','11111111-1111-1111-1111-111111111111','a@teste.com');
insert into anuncios (marca, modelo, ano, km, preco, nome, whats, bairro) values ('Fiat','Mobi',2022,30000,59000,'Ana','54999990000','Centro');
\echo == A tenta criar segundo anuncio (deve falhar: 1 por conta)
insert into anuncios (marca, modelo, ano, km, preco, nome, whats, bairro) values ('Fiat','Uno',2012,90000,25000,'Ana','54999990000','Centro');
\echo == A tenta se aprovar (deve falhar)
insert into aprovacoes (anuncio_id, expira_em) select id, now() + interval '30 days' from anuncios;
\echo == A tenta trocar o dono (deve continuar o mesmo)
update anuncios set owner = '22222222-2222-2222-2222-222222222222', preco = 58000;
select 'dono continua A: ' || (owner = '11111111-1111-1111-1111-111111111111') || ', preco: ' || preco from anuncios;
reset role;
\echo == B nao ve o anuncio de A (ainda nao aprovado) e nao consegue editar
select pg_temp.como('authenticated','22222222-2222-2222-2222-222222222222','b@teste.com');
select 'B ve ' || count(*) || ' anuncio(s)' from anuncios;
update anuncios set preco = 1000; select 'linhas alteradas por B: 0 esperado';
reset role;
\echo == visitante nao ve anuncio pendente
select pg_temp.como('anon', null, null);
select 'visitante ve ' || count(*) || ' anuncio(s)' from anuncios;
reset role;
\echo == equipe ve e aprova
select pg_temp.como('authenticated','33333333-3333-3333-3333-333333333333','Equipe@Teste.com');
select 'equipe ve ' || count(*) || ' anuncio(s)' from anuncios;
insert into aprovacoes (anuncio_id, expira_em, pago_em) select id, now() + interval '30 days', now() from anuncios;
select 'aprovacoes: ' || count(*) from aprovacoes;
reset role;
\echo == visitante agora ve o anuncio aprovado
select pg_temp.como('anon', null, null);
select 'visitante ve ' || count(*) || ' anuncio(s): ' || string_agg(marca || ' ' || modelo || ' ' || preco, ', ') from anuncios;
\echo == visitante tenta gravar (deve falhar)
insert into ofertas values ('x', '{}');
reset role;
\echo == anuncio vendido some para o visitante
select pg_temp.como('authenticated','11111111-1111-1111-1111-111111111111','a@teste.com');
update anuncios set vendido = true;
reset role; select pg_temp.como('anon', null, null);
select 'visitante ve ' || count(*) || ' anuncio(s) depois de vendido' from anuncios;
reset role;
\echo == fotos: A envia na propria pasta, nao na de B
select pg_temp.como('authenticated','11111111-1111-1111-1111-111111111111','a@teste.com');
insert into storage.objects (bucket_id, name) values ('fotos', '11111111-1111-1111-1111-111111111111/foto1.jpg');
select 'foto de A gravada';
insert into storage.objects (bucket_id, name) values ('fotos', '22222222-2222-2222-2222-222222222222/invasao.jpg');
reset role;
\echo == expirado some do visitante
update anuncios set vendido = false; update aprovacoes set expira_em = now() - interval '1 day';
select pg_temp.como('anon', null, null);
select 'visitante ve ' || count(*) || ' anuncio(s) com prazo vencido' from anuncios;
reset role;
