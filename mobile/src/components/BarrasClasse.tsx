import { StyleSheet, Text, View } from 'react-native';
import { brl, porcentagem } from '../lib/formato';
import { cor, corDaClasse } from '../lib/tema';
import type { Ativo } from '../lib/tipos';

/** Distribuição por classe: barras horizontais com nome e valor escritos (a cor nunca é a única pista). */
export function BarrasClasse({ ativos }: { ativos: Ativo[] }) {
  const porClasse = new Map<string, number>();
  ativos.forEach(a => porClasse.set(a.classe, (porClasse.get(a.classe) ?? 0) + a.valorAtual));
  const total = [...porClasse.values()].reduce((s, v) => s + v, 0);
  const linhas = [...porClasse.entries()].sort((a, b) => b[1] - a[1]);
  const maior = linhas[0]?.[1] ?? 1;

  return (
    <View style={{ gap: 14 }}>
      {linhas.map(([classe, valor]) => (
        <View key={classe} accessible accessibilityLabel={`${classe}: ${brl(valor)}, ${porcentagem(valor / total)} da carteira`}>
          <View style={st.rotulos}>
            <Text style={st.nome}>{classe}</Text>
            <Text style={st.valor}>
              {brl(valor)} <Text style={st.pct}>· {porcentagem(valor / total)}</Text>
            </Text>
          </View>
          <View style={st.trilho}>
            <View style={[st.barra, { width: `${Math.max(2, (valor / maior) * 100)}%`, backgroundColor: corDaClasse(classe) }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

const st = StyleSheet.create({
  rotulos: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  nome: { color: cor.texto, fontWeight: '600', fontSize: 14 },
  valor: { color: cor.texto, fontSize: 14, fontVariant: ['tabular-nums'] },
  pct: { color: cor.textoSecundario },
  trilho: { height: 10, borderRadius: 4, backgroundColor: cor.grade, overflow: 'hidden' },
  barra: { height: 10, borderRadius: 4 },
});
