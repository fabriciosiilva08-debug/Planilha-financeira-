import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { ReactNode } from 'react';
import { cor, raio } from '../lib/tema';

export function Cartao({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.cartao, style]}>{children}</View>;
}

export function Titulo({ children, direita }: { children: ReactNode; direita?: ReactNode }) {
  return (
    <View style={s.tituloLinha}>
      <Text style={s.titulo}>{children}</Text>
      {direita}
    </View>
  );
}

type BotaoProps = {
  titulo: string;
  onPress: () => void;
  variante?: 'primario' | 'secundario' | 'perigo';
  carregando?: boolean;
  desabilitado?: boolean;
  icone?: ReactNode;
};

export function Botao({ titulo, onPress, variante = 'primario', carregando, desabilitado, icone }: BotaoProps) {
  const inativo = desabilitado || carregando;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inativo, busy: !!carregando }}
      onPress={onPress}
      disabled={inativo}
      style={({ pressed }) => [
        s.botao,
        variante === 'secundario' && s.botaoSec,
        variante === 'perigo' && s.botaoPerigo,
        (pressed || inativo) && { opacity: 0.6 },
      ]}>
      {carregando ? (
        <ActivityIndicator color={variante === 'primario' ? cor.hero : cor.texto} />
      ) : (
        <View style={s.botaoConteudo}>
          {icone}
          <Text style={[s.botaoTexto, variante === 'perigo' && { color: cor.negativo }]}>{titulo}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function Variacao({ valor, texto, claro }: { valor: number; texto: string; claro?: boolean }) {
  const c = valor > 0 ? (claro ? cor.destaque : cor.positivo) : valor < 0 ? (claro ? '#FF7B7C' : cor.negativo) : claro ? cor.heroSecundario : cor.textoSecundario;
  const seta = valor > 0 ? '▲' : valor < 0 ? '▼' : '';
  return <Text style={{ color: c, fontWeight: '600' }}>{seta ? `${seta} ` : ''}{texto}</Text>;
}

export const s = StyleSheet.create({
  cartao: {
    backgroundColor: cor.superficie,
    borderRadius: raio.card,
    padding: 18,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: cor.borda,
  },
  tituloLinha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, marginBottom: 10 },
  titulo: { fontSize: 18, fontWeight: '700', color: cor.texto },
  botao: {
    backgroundColor: cor.destaque,
    borderRadius: raio.botao,
    paddingVertical: 15,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  botaoSec: { backgroundColor: cor.superficie, borderWidth: 1, borderColor: cor.borda },
  botaoPerigo: { backgroundColor: cor.superficie, borderWidth: 1, borderColor: '#F3C7C7' },
  botaoConteudo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  botaoTexto: { fontSize: 16, fontWeight: '700', color: cor.hero },
});
