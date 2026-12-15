import type { Ativo, Dados, PontoHistorico } from './tipos';

// Dados fictícios para conhecer o app sem conectar a planilha.
const ativos: Ativo[] = [
  ['Ação', 'BBAS3', 200, 24.1, 27.85],
  ['Ação', 'ITSA4', 500, 9.4, 10.62],
  ['Ação', 'WEGE3', 60, 41.3, 38.9],
  ['FII', 'HGLG11', 25, 158.0, 162.4],
  ['FII', 'MXRF11', 400, 9.85, 9.61],
  ['ETF', 'IVVB11', 30, 310.0, 352.7],
  ['Tesouro Direto', 'Tesouro IPCA+ 2035', 2.1, 1950, 2071.4],
  ['Cripto', 'BTC', 0.012, 320000, 548300],
  ['Renda Fixa', 'CDB Liquidez (Nubank)', 1, 8000, 8634.2],
  ['Renda Fixa', 'LCI 2027 (Inter)', 1, 10000, 10712.9],
].map(([classe, ativo, q, pm, cot]) => {
  const quantidade = q as number;
  return {
    classe: classe as string, ativo: ativo as string, quantidade,
    precoMedio: pm as number, custo: quantidade * (pm as number),
    cotacao: cot as number, valorAtual: quantidade * (cot as number),
  };
});

function historico(): PontoHistorico[] {
  const pontos: PontoHistorico[] = [];
  const hoje = new Date();
  const investidoFinal = ativos.reduce((s, a) => s + a.custo, 0);
  const atualFinal = ativos.reduce((s, a) => s + a.valorAtual, 0);
  const dias = 180;
  for (let i = dias; i >= 0; i -= 3) {
    const d = new Date(hoje);
    d.setDate(d.getDate() - i);
    const p = 1 - i / dias;
    const investido = investidoFinal * (0.72 + 0.28 * Math.min(1, Math.round(p * 6) / 6));
    const ruido = Math.sin(i / 7) * 0.012 + Math.cos(i / 17) * 0.008;
    const atual = investido * (1 + (atualFinal / investidoFinal - 1) * p + ruido);
    pontos.push({ data: d.toISOString().slice(0, 10), investido, atual: i === 0 ? atualFinal : atual });
  }
  return pontos;
}

export function dadosDemo(): Dados {
  return {
    atualizadoEm: new Date().toISOString(),
    totais: {
      investido: ativos.reduce((s, a) => s + a.custo, 0),
      atual: ativos.reduce((s, a) => s + a.valorAtual, 0),
    },
    ativos,
    historico: historico(),
    lancamentos: [
      { data: '2026-12-02', operacao: 'Compra', classe: 'FII', ativo: 'MXRF11', quantidade: 100, preco: 9.7, taxas: 0 },
      { data: '2026-11-18', operacao: 'Compra', classe: 'Ação', ativo: 'BBAS3', quantidade: 50, preco: 26.3, taxas: 0 },
      { data: '2026-11-05', operacao: 'Venda', classe: 'Ação', ativo: 'PETR4', quantidade: 100, preco: 38.2, taxas: 0 },
    ],
  };
}
