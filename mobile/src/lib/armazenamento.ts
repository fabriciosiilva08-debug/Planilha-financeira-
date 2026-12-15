import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Conexao, Dados } from './tipos';

const CHAVE_CONEXAO = 'conexao_planilha';
const CHAVE_CACHE = 'cache_dados';

// No navegador não existe armazenamento seguro; usamos o localStorage só para testes no PC.
async function ler(chave: string) {
  if (Platform.OS === 'web') return globalThis.localStorage?.getItem(chave) ?? null;
  return SecureStore.getItemAsync(chave);
}
async function gravar(chave: string, valor: string) {
  if (Platform.OS === 'web') return globalThis.localStorage?.setItem(chave, valor);
  return SecureStore.setItemAsync(chave, valor);
}
async function apagar(chave: string) {
  if (Platform.OS === 'web') return globalThis.localStorage?.removeItem(chave);
  return SecureStore.deleteItemAsync(chave);
}

export async function lerConexao(): Promise<Conexao | null> {
  const v = await ler(CHAVE_CONEXAO);
  return v ? (JSON.parse(v) as Conexao) : null;
}
export const salvarConexao = (c: Conexao) => gravar(CHAVE_CONEXAO, JSON.stringify(c));
export async function esquecerConexao() {
  await apagar(CHAVE_CONEXAO);
  await AsyncStorage.removeItem(CHAVE_CACHE);
}

// O cache (para abrir o app sem internet) vai no AsyncStorage: o SecureStore tem limite de tamanho.
export const salvarCache = (d: Dados) => AsyncStorage.setItem(CHAVE_CACHE, JSON.stringify(d));
export async function lerCache(): Promise<Dados | null> {
  try {
    const v = await AsyncStorage.getItem(CHAVE_CACHE);
    return v ? (JSON.parse(v) as Dados) : null;
  } catch {
    return null;
  }
}
