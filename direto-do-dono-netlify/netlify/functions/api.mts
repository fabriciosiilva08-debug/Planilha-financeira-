// API do Direto do Dono: anúncios, fotos e aprovações guardados no Netlify Blobs.
// Quem é quem vem do Netlify Identity (cookie nf_jwt). A equipe é definida por
// e-mail na variável de ambiente DD_ADMINS (separados por vírgula) ou pelo papel "admin" no Identity.
import { getStore } from "@netlify/blobs";
import { getUser, admin as idAdmin } from "@netlify/identity";
import type { Config, Context } from "@netlify/functions";
import OFERTAS_RAW from "./dados/ofertas.json";

const DIA = 864e5;
const PLANOS: Record<string, { dias: number; destaque?: number }> = { mensal: { dias: 30 }, unico: { dias: 90 }, destaque: { dias: 90, destaque: 15 } };
const OPCS = ["Ar-condicionado", "Direção elétrica ou hidráulica", "Vidros elétricos", "Travas elétricas", "Airbag", "Freios ABS", "Multimídia", "Câmera de ré", "Sensor de estacionamento", "Rodas de liga leve", "Bancos de couro", "Teto solar", "Piloto automático", "Único dono", "Revisões em dia", "Manual e chave reserva", "IPVA pago", "Aceita troca"];
const MAX_FOTO = 2 * 1024 * 1024;

type Anuncio = Record<string, any> & { id: string; owner: string };
type Aprovacao = { status: "ativo" | "suspenso"; fipe: number | null; pago_em: string | null; ativado_em: string; expira_em: string; destaque_ate: string | null };

const anuncios = () => getStore({ name: "anuncios", consistency: "strong" });
const aprovacoes = () => getStore({ name: "aprovacoes", consistency: "strong" });
const fotos = () => getStore({ name: "fotos", consistency: "strong" });
const radares = () => getStore({ name: "radares", consistency: "strong" });
const remocoes = () => getStore({ name: "remocoes", consistency: "strong" });
const ajustes = () => getStore({ name: "config", consistency: "strong" });
const acessos = () => getStore({ name: "acessos", consistency: "strong" });
const pedidos = () => getStore({ name: "pedidos", consistency: "strong" });

// Quem compra: liberar o contato das ofertas de garagens. Valores em reais.
const COMPRAS: Record<string, { nome: string; valor: number }> = {
  contato: { nome: "Contato avulso", valor: 9.9 }, basico: { nome: "Plano Básico", valor: 49.9 }, ilimitado: { nome: "Plano Ilimitado", valor: 79.9 } };
const LIMITE_BASICO = 30;
const codigoOferta = (o: any) => "G" + String(o.foto).split("/").pop()!.replace(/\.jpg$/, "").replace(/[^a-z0-9]/gi, "").slice(0, 7).toUpperCase();
const OFERTAS: any[] = ((OFERTAS_RAW as any).ofertas || []).map((o: any) => ({ ...o, codigo: codigoOferta(o), coletadoEm: (OFERTAS_RAW as any).coletadoEm }));
// O que todo mundo vê de uma oferta: tudo menos quem anuncia e como chegar até ele.
const ofertaPublica = ({ loja, endereco, url, outras_lojas, ...resto }: any) => resto;
const contatoDe = (o: any) => ({ loja: o.loja, endereco: o.endereco || null, url: o.url || null, fonte: o.fonte, outras_lojas: o.outras_lojas || [] });
const mesAtual = () => new Date().toISOString().slice(0, 7);
type Acesso = { plano: "basico" | "ilimitado" | null; plano_ate: string | null; liberados: string[]; usados: Record<string, number> };
const lerAcesso = async (uid: string): Promise<Acesso> => ({ plano: null, plano_ate: null, liberados: [], usados: {}, ...(((await acessos().get(uid, { type: "json" })) as any) || {}) });
const planoAtivo = (a: Acesso) => !!a.plano && !!a.plano_ate && new Date(a.plano_ate).getTime() > Date.now();
const TIPOS = ["Hatch", "Sedã", "SUV", "Picape", "Perua", "Minivan", "Cupê", "Conversível"];

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "cache-control": "no-store" } });
const erro = (msg: string, status = 400) => json({ erro: msg }, status);

const ehAdmin = (u: any) => {
  if (!u) return false;
  const lista = (Netlify.env.get("DD_ADMINS") || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return lista.includes(String(u.email || "").toLowerCase()) || (u.roles || []).includes("admin");
};
const noAr = (a: Anuncio, p: Aprovacao | null) => !a.vendido && !!p && p.status === "ativo" && new Date(p.expira_em).getTime() > Date.now();

const texto = (v: unknown, min: number, max: number) => { const s = String(v ?? "").trim(); return s.length >= min && s.length <= max ? s : null; };
const inteiro = (v: unknown, min: number, max: number) => { const n = Number(v); return Number.isInteger(n) && n >= min && n <= max ? n : null; };

// Valida e limpa o que o vendedor envia. Devolve [dados, null] ou [null, mensagem].
function validar(b: any, uid: string): [Record<string, any> | null, string | null] {
  const d: Record<string, any> = {
    plano: ["mensal", "unico", "destaque"].includes(b.plano) ? b.plano : null,
    marca: texto(b.marca, 1, 40), modelo: texto(b.modelo, 1, 100),
    ano: inteiro(b.ano, 1950, 2100), km: inteiro(b.km, 0, 2000000),
    cambio: ["Manual", "Automático"].includes(b.cambio) ? b.cambio : "Manual",
    comb: ["Flex", "Gasolina", "Diesel", "Híbrido", "Elétrico", "GNV"].includes(b.comb) ? b.comb : "Flex",
    tipo: TIPOS.includes(b.tipo) ? b.tipo : null,
    cor: b.cor ? texto(b.cor, 1, 20) : null,
    preco: inteiro(b.preco, 1000, 10000000),
    fipe: b.fipe ? inteiro(b.fipe, 1000, 10000000) : null,
    descricao: b.descricao ? texto(b.descricao, 1, 1500) : null,
    opcionais: Array.isArray(b.opcionais) ? b.opcionais.filter((o: unknown) => OPCS.includes(String(o))) : [],
    fotos: Array.isArray(b.fotos) ? b.fotos.filter((f: unknown) => typeof f === "string" && f.startsWith(uid + "/")).slice(0, 10) : [],
    nome: texto(b.nome, 1, 40), whats: texto(b.whats, 10, 20), bairro: texto(b.bairro, 1, 40),
  };
  for (const k of ["plano", "marca", "modelo", "ano", "km", "preco", "nome", "whats", "bairro"]) if (d[k] == null) return [null, `Campo inválido: ${k}`];
  if (String(d.whats).replace(/\D/g, "").length < 10) return [null, "Campo inválido: whats"];
  return [d, null];
}

// Uma página só por enquanto: listar tudo e juntar aprovações (volume de uma cidade).
async function tudo() {
  const [la, lp] = await Promise.all([anuncios().list(), aprovacoes().list()]);
  const [as, ps] = await Promise.all([
    Promise.all(la.blobs.map((b) => anuncios().get(b.key, { type: "json" }))),
    Promise.all(lp.blobs.map(async (b) => [b.key, await aprovacoes().get(b.key, { type: "json" })] as const)),
  ]);
  const ap = new Map(ps);
  return (as.filter(Boolean) as Anuncio[]).map((a) => ({ a, p: (ap.get(a.owner) as Aprovacao) || null }));
}
const publico = (a: Anuncio, p: Aprovacao | null, completo: boolean) => {
  const { owner, ...resto } = a;
  return { ...resto, aprovacao: p, ...(completo ? {} : { pagamento_informado_em: undefined, pix_txid: undefined }) };
};

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const rota = url.pathname.replace(/^\/api\/?/, "");
  const metodo = req.method;
  let user: any = null;
  try { user = await getUser(); } catch { user = null; }
  const admin = ehAdmin(user);

  // Fotos são públicas (só servimos o que está guardado).
  if (metodo === "GET" && rota.startsWith("foto/")) {
    const chave = decodeURIComponent(rota.slice(5));
    const r = await fotos().getWithMetadata(chave, { type: "arrayBuffer" });
    if (!r) return new Response("Não encontrada", { status: 404 });
    return new Response(r.data, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=86400" } });
  }

  // Códigos de ofertas que a equipe ocultou (por pedido de remoção ou outro motivo). Público.
  if (metodo === "GET" && rota === "ocultas") return json(((await ajustes().get("ocultas", { type: "json" })) as string[]) || []);

  // Pedido de remoção de dados (LGPD): aberto a qualquer pessoa, sem login.
  if (metodo === "POST" && rota === "remocao") {
    const b = await req.json().catch(() => ({}));
    const d = { nome: texto(b.nome, 1, 80), contato: texto(b.contato, 5, 80), email: b.email ? texto(b.email, 3, 120) : null,
      veiculo: b.veiculo ? texto(b.veiculo, 1, 300) : null, obs: b.obs ? texto(b.obs, 1, 1000) : null };
    if (!d.nome || !d.contato || b.declaro !== true) return erro("Preencha nome, contato e a declaração.");
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await remocoes().setJSON(id, { id, ...d, criado_em: new Date().toISOString(), feito: false });
    return json({ ok: true, id }, 201);
  }

  // Ofertas de garagens sem o contato (público).
  if (metodo === "GET" && rota === "ofertas") return json(OFERTAS.map(ofertaPublica));

  if (metodo === "GET" && rota === "eu") return json({ user: user ? { id: user.id, email: user.email } : null, admin });

  if (metodo === "GET" && rota === "anuncios") {
    const L = await tudo();
    return json(L.filter(({ a, p }) => noAr(a, p) || (user && a.owner === user.id) || admin)
      .map(({ a, p }) => ({ ...publico(a, p, admin || (user && a.owner === user.id)), meu: !!(user && a.owner === user.id) })));
  }

  if (!user) return erro("Entre na sua conta.", 401);
  const meuAnuncio = (await anuncios().get(user.id, { type: "json" })) as Anuncio | null;

  // ---------- quem compra: acesso aos contatos ----------
  if (metodo === "GET" && rota === "acesso") {
    const a = await lerAcesso(user.id);
    const l = await pedidos().list({ prefix: user.id + "/" });
    const meus = (await Promise.all(l.blobs.map((b) => pedidos().get(b.key, { type: "json" })))).filter(Boolean) as any[];
    return json({ plano: planoAtivo(a) ? a.plano : null, plano_ate: a.plano_ate, usados: a.usados[mesAtual()] || 0, limite: LIMITE_BASICO, liberados: a.liberados,
      pendentes: meus.filter((p) => p.status === "pendente").map((p) => ({ tipo: p.tipo, codigo: p.codigo || null, criado_em: p.criado_em })), precos: COMPRAS });
  }
  if (metodo === "POST" && rota.startsWith("contato/")) {
    const codigo = decodeURIComponent(rota.slice(8));
    const o = OFERTAS.find((x) => x.codigo === codigo);
    if (!o) return erro("Oferta não encontrada.", 404);
    if (admin) return json(contatoDe(o));
    const a = await lerAcesso(user.id);
    if (a.liberados.includes(codigo)) return json(contatoDe(o));
    if (planoAtivo(a)) {
      const mes = mesAtual(), usados = a.usados[mes] || 0;
      if (a.plano === "basico" && usados >= LIMITE_BASICO) return erro(`Você já usou os ${LIMITE_BASICO} contatos do mês no plano Básico.`, 402);
      a.liberados.push(codigo);
      a.usados = { [mes]: usados + 1 };
      await acessos().setJSON(user.id, a);
      return json(contatoDe(o));
    }
    return erro("Contato bloqueado.", 402);
  }
  if (metodo === "POST" && rota === "compra") {
    const b = await req.json().catch(() => ({}));
    const c = COMPRAS[b.tipo];
    if (!c) return erro("Compra inválida.");
    const codigo = b.tipo === "contato" ? texto(b.codigo, 2, 20) : null;
    if (b.tipo === "contato" && !OFERTAS.some((x) => x.codigo === codigo)) return erro("Oferta não encontrada.", 404);
    const id = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    await pedidos().setJSON(id, { id, uid: user.id, email: user.email || "", tipo: b.tipo, codigo, valor: c.valor, tx: texto(b.tx, 1, 25), criado_em: new Date().toISOString(), status: "pendente" });
    return json({ ok: true }, 201);
  }
  if (metodo === "GET" && rota === "admin/pedidos") {
    if (!admin) return erro("Só a equipe.", 403);
    const l = await pedidos().list();
    const todos = (await Promise.all(l.blobs.map((b) => pedidos().get(b.key, { type: "json" })))).filter(Boolean) as any[];
    return json(todos.map((p) => ({ ...p, carro: p.codigo ? (OFERTAS.find((o) => o.codigo === p.codigo)?.versao || p.codigo) : null }))
      .sort((x, y) => (x.status === "pendente" ? 0 : 1) - (y.status === "pendente" ? 0 : 1) || String(y.criado_em).localeCompare(String(x.criado_em))));
  }
  if (metodo === "POST" && rota === "admin/pedido") {
    if (!admin) return erro("Só a equipe.", 403);
    const b = await req.json().catch(() => ({}));
    const p = (await pedidos().get(String(b.id || ""), { type: "json" })) as any;
    if (!p) return erro("Pedido não encontrado.", 404);
    if (p.status !== "pendente") return erro("Esse pedido já foi resolvido.");
    if (b.acao === "ok") {
      const a = await lerAcesso(p.uid);
      if (p.tipo === "contato" && p.codigo && !a.liberados.includes(p.codigo)) a.liberados.push(p.codigo);
      if (p.tipo === "basico" || p.tipo === "ilimitado") {
        const base = planoAtivo(a) ? new Date(a.plano_ate!).getTime() : Date.now();
        a.plano = p.tipo; a.plano_ate = new Date(base + 30 * DIA).toISOString();
      }
      await acessos().setJSON(p.uid, a);
    }
    await pedidos().setJSON(p.id, { ...p, status: b.acao === "ok" ? "aprovado" : "recusado", resolvido_em: new Date().toISOString() });
    return json({ ok: true });
  }

  if (metodo === "POST" && rota === "foto") {
    const buf = await req.arrayBuffer();
    if (!buf.byteLength || buf.byteLength > MAX_FOTO) return erro("Foto muito grande.");
    const b = new Uint8Array(buf.slice(0, 3));
    if (!(b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff)) return erro("Envie a foto em JPEG.");
    const chave = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    await fotos().set(chave, buf);
    return json({ chave });
  }

  if (metodo === "POST" && rota === "anuncio") {
    const [d, msg] = validar(await req.json().catch(() => ({})), user.id);
    if (!d) return erro(msg!);
    const agora = new Date().toISOString();
    const novo: Anuncio = meuAnuncio
      ? { ...meuAnuncio, ...d, atualizado_em: agora }
      : { id: crypto.randomUUID(), owner: user.id, vendido: false, criado_em: agora, atualizado_em: agora, ...d };
    await anuncios().setJSON(user.id, novo);
    const tiradas = (meuAnuncio?.fotos || []).filter((f: string) => !novo.fotos.includes(f));
    await Promise.all(tiradas.map((f: string) => fotos().delete(f)));
    return json(publico(novo, null, true), meuAnuncio ? 200 : 201);
  }

  if (metodo === "POST" && rota === "anuncio/pagamento") {
    if (!meuAnuncio) return erro("Você ainda não tem anúncio.", 404);
    const b = await req.json().catch(() => ({}));
    meuAnuncio.pagamento_informado_em = new Date().toISOString();
    meuAnuncio.pix_txid = texto(b.tx, 1, 25);
    await anuncios().setJSON(user.id, meuAnuncio);
    return json({ ok: true });
  }

  if (metodo === "POST" && rota === "anuncio/vendido") {
    if (!meuAnuncio) return erro("Você ainda não tem anúncio.", 404);
    const b = await req.json().catch(() => ({}));
    meuAnuncio.vendido = !!b.vendido;
    await anuncios().setJSON(user.id, meuAnuncio);
    return json({ ok: true });
  }

  if (metodo === "DELETE" && rota === "anuncio") {
    if (!meuAnuncio) return json({ ok: true });
    await Promise.all((meuAnuncio.fotos || []).map((f: string) => fotos().delete(f)));
    await Promise.all([anuncios().delete(user.id), aprovacoes().delete(user.id)]);
    return json({ ok: true });
  }

  // Radar: até 5 buscas salvas por pessoa; o site compara com os carros novos desde a última visita.
  if (rota === "radar") {
    const atual = ((await radares().get(user.id, { type: "json" })) as any) || { buscas: [], visto_em: null };
    if (metodo === "GET") return json(atual);
    if (metodo === "POST") {
      const b = await req.json().catch(() => ({}));
      if (b.acao === "visto") { atual.visto_em = new Date().toISOString(); }
      else if (b.acao === "apagar") { atual.buscas = atual.buscas.filter((x: any) => x.id !== b.id); }
      else {
        const nome = texto(b.nome, 1, 60), filtros = b.filtros && typeof b.filtros === "object" ? b.filtros : null;
        if (!nome || !filtros) return erro("Busca inválida.");
        const limpo: Record<string, string> = {};
        for (const [k, v] of Object.entries(filtros)) if (/^[a-z]{1,10}$/.test(k) && typeof v === "string" && v.length <= 60) limpo[k] = v;
        if (atual.buscas.length >= 5) return erro("O radar guarda até 5 buscas. Apague uma para salvar outra.");
        atual.buscas.push({ id: crypto.randomUUID(), nome, filtros: limpo, criado_em: new Date().toISOString() });
        if (!atual.visto_em) atual.visto_em = new Date().toISOString();
      }
      await radares().setJSON(user.id, atual);
      return json(atual);
    }
  }

  // Cadastros: todas as contas do site, com a situação do anúncio de cada uma (só a equipe).
  if (metodo === "GET" && rota === "admin/usuarios") {
    if (!admin) return erro("Só a equipe pode ver os cadastros.", 403);
    const contas: any[] = [];
    for (let page = 1; page <= 20; page++) {
      const lote = await idAdmin.listUsers({ page, perPage: 100 } as any);
      contas.push(...lote);
      if (lote.length < 100) break;
    }
    const L = await tudo(), porDono = new Map(L.map(({ a, p }) => [a.owner, { a, p }]));
    return json(contas.map((u) => {
      const x = porDono.get(u.id), a = x?.a, p = x?.p;
      const situacao = !a ? "sem anúncio" : a.vendido ? "vendido" : !p ? "aguardando pagamento" : p.status === "suspenso" ? "suspenso" : new Date(p.expira_em).getTime() < Date.now() ? "expirado" : "no ar";
      return { email: u.email || "", criado_em: u.createdAt || null, confirmado: !!u.confirmedAt, situacao,
        anuncio: a ? { id: a.id, carro: `${a.marca} ${a.modelo} ${a.ano}`, preco: a.preco, plano: a.plano, whats: a.whats, nome: a.nome, pagamento_informado_em: a.pagamento_informado_em || null } : null };
    }).sort((x, y) => String(y.criado_em).localeCompare(String(x.criado_em))));
  }

  if (metodo === "GET" && rota === "admin/remocoes") {
    if (!admin) return erro("Só a equipe.", 403);
    const l = await remocoes().list();
    const itens = await Promise.all(l.blobs.map((b) => remocoes().get(b.key, { type: "json" })));
    return json((itens.filter(Boolean) as any[]).sort((x, y) => String(y.criado_em).localeCompare(String(x.criado_em))));
  }
  if (metodo === "POST" && rota === "admin/remocao-feita") {
    if (!admin) return erro("Só a equipe.", 403);
    const b = await req.json().catch(() => ({}));
    const atual = (await remocoes().get(String(b.id || ""), { type: "json" })) as any;
    if (!atual) return erro("Pedido não encontrado.", 404);
    await remocoes().setJSON(atual.id, { ...atual, feito: true, feito_em: new Date().toISOString() });
    return json({ ok: true });
  }
  if (metodo === "POST" && rota === "admin/ocultar") {
    if (!admin) return erro("Só a equipe.", 403);
    const b = await req.json().catch(() => ({}));
    const codigo = texto(b.codigo, 2, 40);
    if (!codigo) return erro("Código inválido.");
    const atual = new Set(((await ajustes().get("ocultas", { type: "json" })) as string[]) || []);
    if (b.mostrar) atual.delete(codigo); else atual.add(codigo);
    await ajustes().setJSON("ocultas", [...atual]);
    return json([...atual]);
  }

  if (metodo === "POST" && rota === "admin/aprovar") {
    if (!admin) return erro("Só a equipe pode aprovar.", 403);
    const b = await req.json().catch(() => ({}));
    const L = await tudo();
    const alvo = L.find(({ a }) => a.id === b.id);
    if (!alvo) return erro("Anúncio não encontrado.", 404);
    const plano = PLANOS[alvo.a.plano] || PLANOS.unico;
    const t = Date.now(), iso = (x: number) => new Date(x).toISOString(), p = alvo.p;
    const fipe = b.fipe ? inteiro(b.fipe, 1000, 10000000) : (p?.fipe ?? null);
    let novo: Aprovacao;
    if (b.acao === "ok") novo = { status: "ativo", fipe, pago_em: iso(t), ativado_em: iso(t), expira_em: iso(t + plano.dias * DIA), destaque_ate: plano.destaque ? iso(t + plano.destaque * DIA) : null };
    else if (b.acao === "mais") novo = { ...(p || { ativado_em: iso(t), destaque_ate: null }), status: "ativo", fipe, pago_em: iso(t), expira_em: iso(Math.max(p ? new Date(p.expira_em).getTime() : 0, t) + 30 * DIA) } as Aprovacao;
    else if (b.acao === "susp" && p) novo = { ...p, status: "suspenso", fipe };
    else if (b.acao === "reativar" && p) novo = { ...p, status: "ativo", fipe };
    else return erro("Ação inválida.");
    await aprovacoes().setJSON(alvo.a.owner, novo);
    return json({ ok: true });
  }

  return erro("Rota não encontrada.", 404);
};

export const config: Config = { path: "/api/*" };
