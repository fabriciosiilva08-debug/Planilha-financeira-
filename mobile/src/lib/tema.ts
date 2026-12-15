export const cor = {
  fundo: '#F4F5F7',
  superficie: '#FFFFFF',
  hero: '#0F1B2D',
  heroTexto: '#FFFFFF',
  heroSecundario: '#9FB0C8',
  destaque: '#2EC27E',
  destaqueEscuro: '#1E9E63',
  texto: '#191919',
  textoSecundario: '#666666',
  borda: '#E4E6EA',
  positivo: '#008A17',
  negativo: '#D93A3B',
  grade: '#ECEDEF',
};

// Paleta categórica (ordem fixa, validada para daltonismo). A cor segue a classe, nunca a posição.
const SERIES = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
const ORDEM_CLASSES = ['Ação', 'FII', 'Renda Fixa', 'Tesouro Direto', 'ETF', 'Cripto', 'BDR'];

export const corDaClasse = (classe: string) => {
  const i = ORDEM_CLASSES.indexOf(classe);
  return i >= 0 ? SERIES[i] : SERIES[7]; // Outro, Fundos, Previdência... dividem o último slot
};

export const SERIE_ATUAL = SERIES[0];
export const SERIE_INVESTIDO = '#8A94A6';

export const raio = { card: 20, botao: 14 };
