import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { DadosProvider, useDados } from '../lib/DadosContext';
import { cor } from '../lib/tema';

function Navegacao() {
  const { pronto, conexao } = useDados();
  if (!pronto) return null;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cor.fundo } }}>
      <Stack.Protected guard={!!conexao}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={!conexao}>
        <Stack.Screen name="conectar" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <DadosProvider>
      <StatusBar style="dark" />
      <Navegacao />
    </DadosProvider>
  );
}
