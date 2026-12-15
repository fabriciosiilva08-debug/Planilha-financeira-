import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { useDados } from '../../lib/DadosContext';
import { dataHora } from '../../lib/formato';
import { cor } from '../../lib/tema';
import { Botao, Cartao } from '../../components/ui';

function confirmar(titulo: string, texto: string, acao: () => void) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(`${titulo}\n\n${texto}`)) acao();
    return;
  }
  Alert.alert(titulo, texto, [{ text: 'Cancelar', style: 'cancel' }, { text: 'Confirmar', style: 'destructive', onPress: acao }]);
}

export default function Ajustes() {
  const { conexao, demo, dados, atualizarCotacoes, desconectar } = useDados();
  const [atualizando, setAtualizando] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const atualizar = async () => {
    setMsg(null);
    setAtualizando(true);
    try {
      await atualizarCotacoes();
      setMsg('Cotações atualizadas na planilha.');
    } catch (e: any) {
      setMsg(e.message);
    } finally {
      setAtualizando(false);
    }
  };

  const url = conexao && 'url' in conexao ? conexao.url : '';

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: cor.fundo }}>
      <ScrollView contentContainerStyle={st.conteudo}>
        <Text style={st.titulo}>Ajustes</Text>

        <Cartao style={{ gap: 6 }}>
          <Text style={st.rotulo}>Planilha conectada</Text>
          <Text style={st.valor}>{demo ? 'Modo demonstração (dados de exemplo)' : `…${url.slice(-38)}`}</Text>
          {dados?.atualizadoEm && <Text style={st.sub}>Última atualização da planilha: {dataHora(dados.atualizadoEm)}</Text>}
        </Cartao>

        {!demo && (
          <Cartao style={{ gap: 12 }}>
            <Text style={st.texto}>A planilha já se atualiza sozinha 3 vezes por dia. Se quiser os preços de agora, peça uma atualização (pode levar até 2 minutos).</Text>
            <Botao titulo="Atualizar cotações agora" onPress={atualizar} carregando={atualizando} />
            {msg && <Text style={st.sub} accessibilityLiveRegion="polite">{msg}</Text>}
          </Cartao>
        )}

        <Botao
          titulo={demo ? 'Conectar minha planilha' : 'Desconectar planilha'}
          variante={demo ? 'primario' : 'perigo'}
          onPress={() =>
            demo
              ? desconectar()
              : confirmar('Desconectar planilha?', 'A URL e a chave serão apagadas deste aparelho. Sua planilha não é alterada.', desconectar)
          }
        />

        <View style={{ marginTop: 10, gap: 6 }}>
          <Text style={st.rodape}>Os dados vêm da sua planilha no Google. Este app não tem servidor próprio e não envia suas informações para terceiros.</Text>
          <Text style={st.rodape}>Versão {Constants.expoConfig?.version ?? '1.0.0'}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  conteudo: { padding: 20, gap: 14, paddingBottom: 40 },
  titulo: { fontSize: 26, fontWeight: '800', color: cor.texto, marginTop: 4, marginBottom: 4 },
  rotulo: { fontSize: 13, fontWeight: '600', color: cor.textoSecundario },
  valor: { fontSize: 15, fontWeight: '600', color: cor.texto },
  sub: { fontSize: 13, color: cor.textoSecundario, lineHeight: 19 },
  texto: { fontSize: 14, color: cor.texto, lineHeight: 20 },
  rodape: { fontSize: 12, color: cor.textoSecundario, textAlign: 'center', lineHeight: 18 },
});
