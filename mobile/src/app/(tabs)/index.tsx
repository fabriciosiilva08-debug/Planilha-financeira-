import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useDados } from '../../lib/DadosContext';
import { brl, comSinal, dataBr, dataHora, porcentagem, quantidade } from '../../lib/formato';
import { cor, corDaClasse, raio } from '../../lib/tema';
import { BarrasClasse } from '../../components/BarrasClasse';
import { GraficoEvolucao } from '../../components/GraficoEvolucao';
import { Botao, Cartao, Titulo, Variacao } from '../../components/ui';

export default function Inicio() {
  const { dados, carregando, erro, recarregar, demo } = useDados();

  const investido = dados?.totais.investido ?? 0;
  const atual = dados?.totais.atual ?? 0;
  const resultado = atual - investido;
  const historico = dados?.historico ?? [];
  const ontem = historico.length >= 2 ? historico[historico.length - 2].atual : null;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: cor.fundo }}>
      <ScrollView
        contentContainerStyle={st.conteudo}
        refreshControl={<RefreshControl refreshing={carregando} onRefresh={recarregar} />}>
        <View style={st.topo}>
          <Text style={st.ola}>Olá 👋</Text>
          <Text style={st.tituloTopo}>Seu patrimônio <Text style={st.hoje}>hoje</Text></Text>
        </View>

        {demo && (
          <View style={st.aviso}>
            <Text style={st.avisoTexto}>Você está vendo dados de exemplo. Conecte sua planilha em Ajustes.</Text>
          </View>
        )}
        {erro && (
          <View style={[st.aviso, { backgroundColor: '#FDECEC' }]}>
            <Text style={[st.avisoTexto, { color: cor.negativo }]}>{erro}</Text>
          </View>
        )}

        <View style={st.hero}>
          <Text style={st.heroRotulo}>VALOR ATUAL</Text>
          <Text style={st.heroValor} adjustsFontSizeToFit numberOfLines={1}>{dados ? brl(atual) : '—'}</Text>
          <View style={st.heroLinha}>
            <Variacao claro valor={resultado} texto={`${comSinal(brl(resultado), resultado)} (${porcentagem(investido ? resultado / investido : 0)})`} />
            <Text style={st.heroSec}> no total</Text>
          </View>
          {ontem !== null && (
            <View style={st.heroLinha}>
              <Variacao claro valor={atual - ontem} texto={comSinal(brl(atual - ontem), atual - ontem)} />
              <Text style={st.heroSec}> desde a última atualização</Text>
            </View>
          )}
          <View style={st.heroRodape}>
            <Text style={st.heroSec}>Investido: <Text style={{ color: cor.heroTexto }}>{brl(investido)}</Text></Text>
            {dados?.atualizadoEm && <Text style={st.heroSec}>Atualizado {dataHora(dados.atualizadoEm)}</Text>}
          </View>
        </View>

        {!dados && carregando && <Text style={st.carregando}>Buscando dados da planilha…</Text>}

        {dados && dados.ativos.length === 0 && (
          <Cartao style={{ gap: 12 }}>
            <Text style={st.vazioTitulo}>Sua carteira está vazia</Text>
            <Text style={st.vazioTexto}>Lance sua primeira compra aqui no app ou preencha as abas “Lançamentos” e “Renda Fixa” da planilha.</Text>
            <Botao titulo="Fazer primeiro lançamento" onPress={() => router.navigate('/lancar')} />
          </Cartao>
        )}

        {dados && dados.ativos.length > 0 && (
          <>
            <Titulo>Evolução</Titulo>
            <Cartao>
              <GraficoEvolucao pontos={historico} />
            </Cartao>

            <Titulo>Onde está seu dinheiro</Titulo>
            <Cartao>
              <BarrasClasse ativos={dados.ativos} />
            </Cartao>
          </>
        )}

        {dados && dados.lancamentos.length > 0 && (
          <>
            <Titulo>Últimos lançamentos</Titulo>
            <Cartao style={{ paddingVertical: 6 }}>
              {dados.lancamentos.slice(0, 5).map((l, i) => (
                <View key={`${l.data}${l.ativo}${i}`} style={[st.lanc, i > 0 && st.lancBorda]}>
                  <View style={[st.ponto, { backgroundColor: corDaClasse(l.classe) }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={st.lancAtivo}>{l.operacao} · {l.ativo}</Text>
                    <Text style={st.lancSub}>{dataBr(l.data)} · {quantidade(l.quantidade)} × {brl(l.preco)}</Text>
                  </View>
                  <Text style={[st.lancValor, l.operacao === 'Venda' && { color: cor.textoSecundario }]}>
                    {l.operacao === 'Venda' ? '−' : ''}{brl(l.quantidade * l.preco)}
                  </Text>
                </View>
              ))}
            </Cartao>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  conteudo: { padding: 20, gap: 14, paddingBottom: 40 },
  topo: { marginTop: 4, marginBottom: 2 },
  ola: { color: cor.textoSecundario, fontSize: 15 },
  tituloTopo: { color: cor.texto, fontSize: 26, fontWeight: '800', marginTop: 2 },
  hoje: { fontStyle: 'italic', fontWeight: '400' },
  aviso: { backgroundColor: '#E8F7EF', borderRadius: 12, padding: 12 },
  avisoTexto: { color: cor.destaqueEscuro, fontSize: 14, lineHeight: 20 },
  hero: { backgroundColor: cor.hero, borderRadius: raio.card + 4, padding: 22, gap: 6 },
  heroRotulo: { color: cor.destaque, fontWeight: '800', fontSize: 12, letterSpacing: 1.2 },
  heroValor: { color: cor.heroTexto, fontSize: 40, fontWeight: '800', fontVariant: ['tabular-nums'] },
  heroLinha: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  heroSec: { color: cor.heroSecundario, fontSize: 13 },
  heroRodape: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, marginTop: 10, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#2A3A52' },
  carregando: { color: cor.textoSecundario, textAlign: 'center', marginTop: 20 },
  vazioTitulo: { fontSize: 17, fontWeight: '700', color: cor.texto },
  vazioTexto: { fontSize: 14, color: cor.textoSecundario, lineHeight: 20 },
  lanc: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  lancBorda: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: cor.borda },
  ponto: { width: 10, height: 10, borderRadius: 5 },
  lancAtivo: { fontSize: 15, fontWeight: '600', color: cor.texto },
  lancSub: { fontSize: 13, color: cor.textoSecundario, marginTop: 2 },
  lancValor: { fontSize: 15, fontWeight: '600', color: cor.texto, fontVariant: ['tabular-nums'] },
});
