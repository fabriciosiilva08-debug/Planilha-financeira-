import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useDados } from '../../lib/DadosContext';
import { brl, dataIso, hojeBr, lerNumero } from '../../lib/formato';
import { cor } from '../../lib/tema';
import { CLASSES } from '../../lib/tipos';
import { Botao, Cartao } from '../../components/ui';

const DICAS: Record<string, string> = {
  Ação: 'Use o código da B3, ex.: PETR4',
  FII: 'Ex.: HGLG11',
  ETF: 'Ex.: IVVB11',
  BDR: 'Ex.: AAPL34',
  'Tesouro Direto': 'Nome igual ao do site + ano, ex.: Tesouro IPCA+ 2035',
  Cripto: 'Símbolo, ex.: BTC',
  Outro: 'Nome livre. O preço atual você ajusta na aba Cotações',
};

export default function Lancar() {
  const { lancar, demo } = useDados();
  const [operacao, setOperacao] = useState<'Compra' | 'Venda'>('Compra');
  const [classe, setClasse] = useState<string>('Ação');
  const [ativo, setAtivo] = useState('');
  const [data, setData] = useState(hojeBr());
  const [qtd, setQtd] = useState('');
  const [preco, setPreco] = useState('');
  const [taxas, setTaxas] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null);

  const q = lerNumero(qtd);
  const p = lerNumero(preco);
  const t = taxas ? lerNumero(taxas) : 0;
  const total = isFinite(q) && isFinite(p) ? q * p + (operacao === 'Compra' ? t || 0 : -(t || 0)) : 0;

  const salvar = async () => {
    setMsg(null);
    const iso = dataIso(data);
    if (!ativo.trim()) return setMsg({ tipo: 'erro', texto: 'Informe o ativo.' });
    if (!iso) return setMsg({ tipo: 'erro', texto: 'Data inválida. Use dd/mm/aaaa.' });
    if (!(q > 0)) return setMsg({ tipo: 'erro', texto: 'Quantidade precisa ser maior que zero.' });
    if (!(p >= 0)) return setMsg({ tipo: 'erro', texto: 'Preço inválido.' });
    if (taxas && !(t >= 0)) return setMsg({ tipo: 'erro', texto: 'Taxas inválidas.' });
    setEnviando(true);
    try {
      await lancar({ data: iso, operacao, classe, ativo: ativo.trim(), quantidade: q, preco: p, taxas: t || 0 });
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setMsg({ tipo: 'ok', texto: `${operacao} de ${ativo.trim().toUpperCase()} gravada na planilha. A cotação entra na próxima atualização.` });
      setAtivo('');
      setQtd('');
      setPreco('');
      setTaxas('');
    } catch (e: any) {
      setMsg({ tipo: 'erro', texto: e.message });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: cor.fundo }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={st.conteudo} keyboardShouldPersistTaps="handled">
          <Text style={st.titulo}>Novo lançamento</Text>
          <Text style={st.sub}>Vai direto para a aba “Lançamentos” da sua planilha. CDB, LCI e LCA continuam na aba “Renda Fixa”.</Text>

          <View style={st.segmento}>
            {(['Compra', 'Venda'] as const).map(o => (
              <Pressable key={o} onPress={() => setOperacao(o)} accessibilityRole="button" accessibilityState={{ selected: operacao === o }}
                style={[st.segItem, operacao === o && st.segAtivo]}>
                <Text style={[st.segTexto, operacao === o && { color: cor.heroTexto }]}>{o}</Text>
              </Pressable>
            ))}
          </View>

          <Cartao style={{ gap: 16 }}>
            <View>
              <Text style={st.rotulo}>Classe</Text>
              <View style={st.chips}>
                {CLASSES.map(c => (
                  <Pressable key={c} onPress={() => setClasse(c)} accessibilityRole="button" accessibilityState={{ selected: classe === c }}
                    style={[st.chip, classe === c && st.chipAtivo]}>
                    <Text style={[st.chipTexto, classe === c && { color: cor.heroTexto }]}>{c}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <Campo rotulo="Ativo" valor={ativo} aoMudar={setAtivo} dica={DICAS[classe]}
              autoCapitalize={['Tesouro Direto', 'Outro'].includes(classe) ? 'sentences' : 'characters'} />
            <View style={st.linha}>
              <View style={{ flex: 1 }}><Campo rotulo="Data" valor={data} aoMudar={setData} keyboardType="numbers-and-punctuation" placeholder="dd/mm/aaaa" /></View>
              <View style={{ flex: 1 }}><Campo rotulo="Quantidade" valor={qtd} aoMudar={setQtd} keyboardType="decimal-pad" placeholder="0" /></View>
            </View>
            <View style={st.linha}>
              <View style={{ flex: 1 }}><Campo rotulo="Preço unitário (R$)" valor={preco} aoMudar={setPreco} keyboardType="decimal-pad" placeholder="0,00" /></View>
              <View style={{ flex: 1 }}><Campo rotulo="Taxas (R$)" valor={taxas} aoMudar={setTaxas} keyboardType="decimal-pad" placeholder="0,00" /></View>
            </View>

            <View style={st.total}>
              <Text style={st.totalRotulo}>Total da operação</Text>
              <Text style={st.totalValor}>{brl(total)}</Text>
            </View>

            {msg && (
              <Text accessibilityLiveRegion="polite" style={[st.msg, { color: msg.tipo === 'ok' ? cor.positivo : cor.negativo }]}>{msg.texto}</Text>
            )}
            {demo && <Text style={st.msgDemo}>Modo demonstração: nada será gravado.</Text>}
            <Botao titulo={`Salvar ${operacao.toLowerCase()}`} onPress={salvar} carregando={enviando} />
          </Cartao>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Campo({ rotulo, valor, aoMudar, dica, ...props }: { rotulo: string; valor: string; aoMudar: (v: string) => void; dica?: string } & Omit<TextInputProps, 'onChange'>) {
  return (
    <View>
      <Text style={st.rotulo}>{rotulo}</Text>
      <TextInput style={st.campo} value={valor} onChangeText={aoMudar} placeholderTextColor="#9AA0A6" autoCorrect={false} accessibilityLabel={rotulo} {...props} />
      {dica && <Text style={st.dica}>{dica}</Text>}
    </View>
  );
}

const st = StyleSheet.create({
  conteudo: { padding: 20, gap: 16, paddingBottom: 40 },
  titulo: { fontSize: 26, fontWeight: '800', color: cor.texto, marginTop: 4 },
  sub: { fontSize: 14, color: cor.textoSecundario, lineHeight: 20 },
  segmento: { flexDirection: 'row', backgroundColor: cor.superficie, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: cor.borda },
  segItem: { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  segAtivo: { backgroundColor: cor.hero },
  segTexto: { fontSize: 15, fontWeight: '700', color: cor.texto },
  rotulo: { fontSize: 13, fontWeight: '600', color: cor.textoSecundario, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: cor.borda, backgroundColor: '#FAFBFC' },
  chipAtivo: { backgroundColor: cor.hero, borderColor: cor.hero },
  chipTexto: { fontSize: 13, fontWeight: '600', color: cor.texto },
  campo: { borderWidth: 1, borderColor: cor.borda, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: cor.texto, backgroundColor: '#FAFBFC' },
  dica: { fontSize: 12, color: cor.textoSecundario, marginTop: 5 },
  linha: { flexDirection: 'row', gap: 12 },
  total: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: cor.borda },
  totalRotulo: { fontSize: 14, color: cor.textoSecundario },
  totalValor: { fontSize: 20, fontWeight: '800', color: cor.texto, fontVariant: ['tabular-nums'] },
  msg: { fontSize: 14, lineHeight: 20 },
  msgDemo: { fontSize: 13, color: cor.textoSecundario },
});
