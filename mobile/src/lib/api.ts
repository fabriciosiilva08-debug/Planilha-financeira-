import type { Dados, Lancamento } from './tipos';

type Resposta = { ok: boolean; erro?: string } & Partial<Dados>;

/**
 * Conversa com o App da Web do Apps Script.
 * O corpo vai como text/plain para o navegador não fazer a checagem CORS prévia,
 * e o redirecionamento que o Google faz (script.googleusercontent.com) é seguido automaticamente.
 */
async function chamar(url: string, token: string, acao: string, extra: object = {}, tempoMs = 30000): Promise<Resposta> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), tempoMs);
  try {
    const r = await fetch(url.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ token: token.trim(), acao, ...extra }),
      signal: ctrl.signal,
    });
    const texto = await r.text();
    let json: Resposta;
    try {
      json = JSON.parse(texto);
    } catch {
      throw new Error('A planilha não respondeu como esperado. Confira se a URL termina em /exec e se o App da Web está publicado para "Qualquer pessoa".');
    }
    if (!json.ok) throw new Error(json.erro || 'Erro desconhecido na planilha.');
    return json;
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new Error('A planilha demorou demais para responder. Tente de novo.');
    if (e instanceof TypeError) throw new Error('Sem conexão com a planilha. Verifique a internet e a URL.');
    throw e;
  } finally {
    clearTimeout(t);
  }
}

const extrairDados = (r: Resposta): Dados => ({
  atualizadoEm: r.atualizadoEm ?? null,
  totais: r.totais ?? { investido: 0, atual: 0 },
  ativos: r.ativos ?? [],
  historico: r.historico ?? [],
  lancamentos: r.lancamentos ?? [],
});

export const buscarDados = async (url: string, token: string) => extrairDados(await chamar(url, token, 'dados'));

/** Pede para a planilha baixar cotações agora (pode levar até ~2 minutos). */
export const atualizarPlanilha = async (url: string, token: string) =>
  extrairDados(await chamar(url, token, 'atualizar', {}, 180000));

export const enviarLancamento = async (url: string, token: string, lancamento: Lancamento) => {
  await chamar(url, token, 'lancamento', { lancamento });
};

export const urlValida = (url: string) => /^https:\/\/script\.google(usercontent)?\.com\/.+\/exec\/?$/.test(url.trim());
