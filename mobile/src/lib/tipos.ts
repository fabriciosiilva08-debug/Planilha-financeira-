export type Ativo = {
  classe: string;
  ativo: string;
  quantidade: number;
  precoMedio: number;
  custo: number;
  cotacao: number;
  valorAtual: number;
};

export type PontoHistorico = { data: string; investido: number; atual: number };

export type Lancamento = {
  data: string; // aaaa-mm-dd
  operacao: 'Compra' | 'Venda';
  classe: string;
  ativo: string;
  quantidade: number;
  preco: number;
  taxas: number;
  observacao?: string;
};

export type Dados = {
  atualizadoEm: string | null;
  totais: { investido: number; atual: number };
  ativos: Ativo[];
  historico: PontoHistorico[];
  lancamentos: Lancamento[];
};

export type Conexao = { url: string; token: string } | { demo: true };

export const CLASSES = ['Ação', 'FII', 'ETF', 'BDR', 'Tesouro Direto', 'Cripto', 'Outro'] as const;
