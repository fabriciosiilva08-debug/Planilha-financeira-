const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const pct = new Intl.NumberFormat('pt-BR', { style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const qtd = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 8 });

export const brl = (v: number) => reais.format(v || 0);
export const brlCompacto = (v: number) =>
  Math.abs(v) >= 1_000_000 ? `R$ ${(v / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`
  : Math.abs(v) >= 10_000 ? `R$ ${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} mil`
  : brl(v);
export const porcentagem = (v: number) => (isFinite(v) ? pct.format(v) : '–');
export const quantidade = (v: number) => qtd.format(v || 0);
export const comSinal = (txt: string, v: number) => (v > 0 ? `+${txt}` : txt);

/** "aaaa-mm-dd" -> "dd/mm/aaaa" */
export const dataBr = (iso: string) => {
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
};

/** "dd/mm/aaaa" -> "aaaa-mm-dd" ou null */
export const dataIso = (br: string) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(br.trim());
  if (!m) return null;
  const [, d, mes, a] = m;
  const dt = new Date(Number(a), Number(mes) - 1, Number(d));
  if (dt.getDate() !== Number(d) || dt.getMonth() !== Number(mes) - 1) return null;
  return `${a}-${mes}-${d}`;
};

export const hojeBr = () => {
  const h = new Date();
  return `${String(h.getDate()).padStart(2, '0')}/${String(h.getMonth() + 1).padStart(2, '0')}/${h.getFullYear()}`;
};

/** Aceita "1.234,56", "1234.56", "1234,5" */
export const lerNumero = (s: string) => {
  let t = s.replace(/[R$\s]/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(t);
  return isNaN(n) ? NaN : n;
};

export const dataHora = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
