import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { urlValida } from '../lib/api';
import { useDados } from '../lib/DadosContext';
import { cor } from '../lib/tema';
import { Botao, Cartao } from '../components/ui';

export default function Conectar() {
  const { conectar } = useDados();
  const [url, setUrl] = useState('');
  const [token, setToken] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const entrar = async () => {
    setErro(null);
    if (!urlValida(url)) return setErro('A URL precisa ser a do App da Web do Apps Script, terminando em /exec.');
    if (token.trim().length < 20) return setErro('Cole a chave completa gerada na planilha.');
    setEnviando(true);
    try {
      await conectar({ url: url.trim(), token: token.trim() });
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: cor.fundo }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={st.conteudo} keyboardShouldPersistTaps="handled">
          <Text style={st.marca}>Minha Carteira</Text>
          <Text style={st.titulo}>Seus investimentos,{'\n'}direto da sua planilha</Text>
          <Text style={st.sub}>O app lê a planilha do Google que você já usa. Nada sai da sua conta: os dados ficam na planilha e neste aparelho.</Text>

          <Cartao style={{ gap: 14 }}>
            <Text style={st.passo}>1. Na planilha, abra <Text style={st.b}>📈 Investimentos → 📱 Configurar acesso do app no celular</Text> e siga as instruções.</Text>
            <Text style={st.passo}>2. Cole aqui a URL do App da Web e a chave.</Text>

            <View>
              <Text style={st.rotulo}>URL do App da Web</Text>
              <TextInput
                style={st.campo}
                value={url}
                onChangeText={setUrl}
                placeholder="https://script.google.com/macros/s/…/exec"
                placeholderTextColor="#9AA0A6"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
              />
            </View>
            <View>
              <Text style={st.rotulo}>Chave de acesso</Text>
              <TextInput
                style={st.campo}
                value={token}
                onChangeText={setToken}
                placeholder="Cole a chave gerada na planilha"
                placeholderTextColor="#9AA0A6"
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry
              />
            </View>
            {erro && <Text style={st.erro} accessibilityLiveRegion="polite">{erro}</Text>}
            <Botao titulo="Conectar planilha" onPress={entrar} carregando={enviando} />
          </Cartao>

          <Botao titulo="Ver com dados de exemplo" variante="secundario" onPress={() => conectar({ demo: true })} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  conteudo: { padding: 20, gap: 18, paddingBottom: 40 },
  marca: { color: cor.destaqueEscuro, fontWeight: '800', fontSize: 14, letterSpacing: 1, textTransform: 'uppercase', marginTop: 12 },
  titulo: { fontSize: 30, fontWeight: '800', color: cor.texto, lineHeight: 36 },
  sub: { fontSize: 15, color: cor.textoSecundario, lineHeight: 22 },
  passo: { fontSize: 14, color: cor.texto, lineHeight: 20 },
  b: { fontWeight: '700' },
  rotulo: { fontSize: 13, fontWeight: '600', color: cor.textoSecundario, marginBottom: 6 },
  campo: { borderWidth: 1, borderColor: cor.borda, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15, color: cor.texto, backgroundColor: '#FAFBFC' },
  erro: { color: cor.negativo, fontSize: 14, lineHeight: 20 },
});
