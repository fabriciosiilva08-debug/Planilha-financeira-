import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { atualizarPlanilha, buscarDados, enviarLancamento } from './api';
import { esquecerConexao, lerCache, lerConexao, salvarCache, salvarConexao } from './armazenamento';
import { dadosDemo } from './demo';
import type { Conexao, Dados, Lancamento } from './tipos';

type Estado = {
  pronto: boolean; // terminou de ler o que estava salvo no aparelho
  conexao: Conexao | null;
  dados: Dados | null;
  carregando: boolean;
  erro: string | null;
  demo: boolean;
  conectar: (c: Conexao) => Promise<void>;
  desconectar: () => Promise<void>;
  recarregar: () => Promise<void>;
  atualizarCotacoes: () => Promise<void>;
  lancar: (l: Lancamento) => Promise<void>;
};

const Ctx = createContext<Estado | null>(null);

export function DadosProvider({ children }: { children: ReactNode }) {
  const [pronto, setPronto] = useState(false);
  const [conexao, setConexao] = useState<Conexao | null>(null);
  const [dados, setDados] = useState<Dados | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const demo = !!conexao && 'demo' in conexao;

  const carregar = useCallback(async (c: Conexao) => {
    if ('demo' in c) {
      setDados(dadosDemo());
      setErro(null);
      return;
    }
    setCarregando(true);
    try {
      const d = await buscarDados(c.url, c.token);
      setDados(d);
      setErro(null);
      salvarCache(d).catch(() => {});
    } catch (e: any) {
      setErro(e.message);
      throw e;
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      const c = await lerConexao().catch(() => null);
      if (c) {
        setConexao(c);
        if (!('demo' in c)) {
          const cache = await lerCache();
          if (cache) setDados(cache);
        }
        carregar(c).catch(() => {});
      }
      setPronto(true);
    })();
  }, [carregar]);

  const conectar = useCallback(async (c: Conexao) => {
    await carregar(c); // só salva se a planilha respondeu
    await salvarConexao(c);
    setConexao(c);
  }, [carregar]);

  const desconectar = useCallback(async () => {
    await esquecerConexao();
    setConexao(null);
    setDados(null);
    setErro(null);
  }, []);

  const recarregar = useCallback(async () => {
    if (conexao) await carregar(conexao).catch(() => {});
  }, [conexao, carregar]);

  const atualizarCotacoes = useCallback(async () => {
    if (!conexao || 'demo' in conexao) return;
    setCarregando(true);
    try {
      const d = await atualizarPlanilha(conexao.url, conexao.token);
      setDados(d);
      setErro(null);
      salvarCache(d).catch(() => {});
    } finally {
      setCarregando(false);
    }
  }, [conexao]);

  const lancar = useCallback(async (l: Lancamento) => {
    if (!conexao) throw new Error('Conecte a planilha primeiro.');
    if ('demo' in conexao) throw new Error('No modo demonstração nada é gravado. Conecte sua planilha para lançar de verdade.');
    await enviarLancamento(conexao.url, conexao.token, l);
    await carregar(conexao).catch(() => {});
  }, [conexao, carregar]);

  const valor = useMemo(
    () => ({ pronto, conexao, dados, carregando, erro, demo, conectar, desconectar, recarregar, atualizarCotacoes, lancar }),
    [pronto, conexao, dados, carregando, erro, demo, conectar, desconectar, recarregar, atualizarCotacoes, lancar],
  );
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useDados() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useDados fora do DadosProvider');
  return v;
}
