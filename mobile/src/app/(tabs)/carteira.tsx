import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDados } from '../../lib/DadosContext';
import { brl, comSinal, porcentagem, quantidade } from '../../lib/formato';
import { cor, corDaClasse } from '../../lib/tema';
import type { Ativo } from '../../lib/tipos';
import { Variacao } from '../../components/ui';

type Ordem = 'valor' | 'resultado' | 'nome';
const ORDENS: { id: Ordem; nome: string }[] = [
  { id: 'valor', nome: 'Maior valor' },
  { id: 'resultado', nome: 'Rentabilidade' },
  { id: 'nome', nome: 'A–Z' },
];
const rent = (a: Ativo) => (a.custo ? (a.valorAtual - a.custo) / a.custo : 0);

export default function Carteira() {
  const { dados, carregando, recarregar } = useDados();
  const [ordem, setOrdem] = useState<Ordem>('valor');
  const [aberto, setAberto] = useState<string | null>(null);

  const secoes = useMemo(() => {
    const total = dados?.totais.atual || 1;
    const grupos = new Map<string, Ativo[]>();
    (dados?.ativos ?? []).forEach(a => grupos.set(a.classe, [...(grupos.get(a.classe) ?? []), a]));
    const ordenar = (lista: Ativo[]) =>
      [...lista].sort((a, b) =>
        ordem === 'nome' ? a.ativo.localeCompare(b.ativo) : ordem === 'resultado' ? rent(b) - rent(a) : b.valorAtual - a.valorAtual);
    return [...grupos.entries()]
      .map(([classe, itens]) => {
        const valor = itens.reduce((s, a) => s + a.valorAtual, 0);
        return { classe, valor, pct: valor / total, data: ordenar(itens) };
      })
      .sort((a, b) => b.valor - a.valor);
  }, [dados, ordem]);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: cor.fundo }}>
      <SectionList
        sections={secoes}
        keyExtractor={a => a.classe + a.ativo}
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        stickySectionHeadersEnabled={false}
        refreshControl={<RefreshControl refreshing={carregando} onRefresh={recarregar} />}
        ListHeaderComponent={
          <View style={{ marginBottom: 6 }}>
            <Text style={st.titulo}>Carteira</Text>
            <View style={st.filtros}>
              {ORDENS.map(o => (
                <Pressable
                  key={o.id}
                  onPress={() => setOrdem(o.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: ordem === o.id }}
                  style={[st.filtro, ordem === o.id && st.filtroAtivo]}>
                  <Text style={[st.filtroTexto, ordem === o.id && { color: cor.heroTexto }]}>{o.nome}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={<Text style={st.vazio}>Nenhum ativo na carteira ainda.</Text>}
        renderSectionHeader={({ section }) => (
          <View style={st.secao}>
            <View style={[st.ponto, { backgroundColor: corDaClasse(section.classe) }]} />
            <Text style={st.secaoNome}>{section.classe}</Text>
            <Text style={st.secaoValor}>{brl(section.valor)} · {porcentagem(section.pct)}</Text>
          </View>
        )}
        renderItem={({ item, index, section }) => {
          const r = item.valorAtual - item.custo;
          const id = item.classe + item.ativo;
          const exp = aberto === id;
          const primeiro = index === 0;
          const ultimo = index === section.data.length - 1;
          return (
            <Pressable
              onPress={() => setAberto(exp ? null : id)}
              accessibilityRole="button"
              accessibilityHint="Mostra os detalhes do ativo"
              style={[st.item, primeiro && st.itemTopo, ultimo && st.itemBase, !primeiro && st.itemBorda]}>
              <View style={st.itemLinha}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={st.ativo} numberOfLines={exp ? undefined : 1}>{item.ativo}</Text>
                  <Text style={st.sub}>
                    {item.quantidade === 1 && item.classe === 'Renda Fixa' ? `Aplicado ${brl(item.custo)}` : `${quantidade(item.quantidade)} × ${brl(item.cotacao)}`}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={st.valor}>{brl(item.valorAtual)}</Text>
                  <Variacao valor={r} texto={comSinal(porcentagem(rent(item)), r)} />
                </View>
              </View>
              {exp && (
                <View style={st.detalhes}>
                  <Detalhe rotulo="Preço médio" valor={brl(item.precoMedio)} />
                  <Detalhe rotulo="Cotação" valor={brl(item.cotacao)} />
                  <Detalhe rotulo="Custo total" valor={brl(item.custo)} />
                  <Detalhe rotulo="Resultado" valor={comSinal(brl(r), r)} />
                </View>
              )}
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

function Detalhe({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View style={{ width: '50%', paddingVertical: 4 }}>
      <Text style={st.detRotulo}>{rotulo}</Text>
      <Text style={st.detValor}>{valor}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  titulo: { fontSize: 26, fontWeight: '800', color: cor.texto, marginTop: 4 },
  filtros: { flexDirection: 'row', gap: 8, marginTop: 14 },
  filtro: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: cor.superficie, borderWidth: 1, borderColor: cor.borda },
  filtroAtivo: { backgroundColor: cor.hero, borderColor: cor.hero },
  filtroTexto: { fontSize: 13, fontWeight: '600', color: cor.texto },
  vazio: { color: cor.textoSecundario, textAlign: 'center', marginTop: 40 },
  secao: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 20, marginBottom: 8 },
  ponto: { width: 10, height: 10, borderRadius: 5 },
  secaoNome: { fontSize: 16, fontWeight: '700', color: cor.texto, flex: 1 },
  secaoValor: { fontSize: 13, color: cor.textoSecundario, fontVariant: ['tabular-nums'] },
  item: { backgroundColor: cor.superficie, paddingHorizontal: 16, paddingVertical: 14, borderLeftWidth: StyleSheet.hairlineWidth, borderRightWidth: StyleSheet.hairlineWidth, borderColor: cor.borda },
  itemTopo: { borderTopLeftRadius: 16, borderTopRightRadius: 16, borderTopWidth: StyleSheet.hairlineWidth },
  itemBase: { borderBottomLeftRadius: 16, borderBottomRightRadius: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  itemBorda: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: cor.borda },
  itemLinha: { flexDirection: 'row', alignItems: 'center' },
  ativo: { fontSize: 15, fontWeight: '700', color: cor.texto },
  sub: { fontSize: 13, color: cor.textoSecundario, marginTop: 3, fontVariant: ['tabular-nums'] },
  valor: { fontSize: 15, fontWeight: '700', color: cor.texto, marginBottom: 2, fontVariant: ['tabular-nums'] },
  detalhes: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: cor.borda },
  detRotulo: { fontSize: 12, color: cor.textoSecundario },
  detValor: { fontSize: 14, fontWeight: '600', color: cor.texto, marginTop: 2, fontVariant: ['tabular-nums'] },
});
