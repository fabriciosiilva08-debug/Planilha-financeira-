import { useMemo, useState } from 'react';
import { StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { brl, brlCompacto, dataBr } from '../lib/formato';
import { cor, SERIE_ATUAL, SERIE_INVESTIDO } from '../lib/tema';
import type { PontoHistorico } from '../lib/tipos';

const ALTURA = 190;
const PAD = { topo: 10, base: 22, esq: 58, dir: 4 };

/** Evolução do patrimônio. Arraste o dedo sobre o gráfico para ver o valor de cada dia. */
export function GraficoEvolucao({ pontos }: { pontos: PontoHistorico[] }) {
  const [largura, setLargura] = useState(0);
  const [sel, setSel] = useState<number | null>(null);

  const geo = useMemo(() => {
    if (pontos.length < 2 || !largura) return null;
    const vals = pontos.flatMap(p => [p.atual, p.investido]);
    let min = Math.min(...vals);
    let max = Math.max(...vals);
    const folga = (max - min) * 0.08 || max * 0.05 || 1;
    min -= folga;
    max += folga;
    const w = largura - PAD.esq - PAD.dir;
    const h = ALTURA - PAD.topo - PAD.base;
    const x = (i: number) => PAD.esq + (i / (pontos.length - 1)) * w;
    const y = (v: number) => PAD.topo + (1 - (v - min) / (max - min)) * h;
    const caminho = (k: 'atual' | 'investido') =>
      pontos.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[k]).toFixed(1)}`).join(' ');
    const marcas = [0, 0.5, 1].map(f => min + folga + f * (max - min - 2 * folga));
    return { x, y, atual: caminho('atual'), investido: caminho('investido'), marcas };
  }, [pontos, largura]);

  if (pontos.length < 2) {
    return <Text style={st.vazio}>O gráfico aparece depois de dois dias de histórico. A planilha grava um ponto por dia quando atualiza.</Text>;
  }

  const tocar = (e: GestureResponderEvent) => {
    if (!largura) return;
    const w = largura - PAD.esq - PAD.dir;
    const f = Math.min(1, Math.max(0, (e.nativeEvent.locationX - PAD.esq) / w));
    setSel(Math.round(f * (pontos.length - 1)));
  };

  const p = sel !== null ? pontos[sel] : pontos[pontos.length - 1];

  return (
    <View>
      <View style={st.legenda}>
        <Item cor={SERIE_ATUAL} texto="Valor atual" valor={brl(p.atual)} />
        <Item cor={SERIE_INVESTIDO} texto="Investido" valor={brl(p.investido)} tracejado />
        <Text style={st.dataSel}>{dataBr(p.data)}</Text>
      </View>
      <View
        onLayout={(e: LayoutChangeEvent) => setLargura(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={tocar}
        onResponderMove={tocar}
        onResponderRelease={() => setSel(null)}
        onResponderTerminate={() => setSel(null)}
        accessible
        accessibilityLabel={`Evolução do patrimônio de ${dataBr(pontos[0].data)} a ${dataBr(pontos[pontos.length - 1].data)}: de ${brl(pontos[0].atual)} para ${brl(pontos[pontos.length - 1].atual)}`}
        style={{ height: ALTURA }}>
        {geo && (
          <Svg width={largura} height={ALTURA}>
            {geo.marcas.map(v => (
              <Line key={v} x1={PAD.esq} x2={largura - PAD.dir} y1={geo.y(v)} y2={geo.y(v)} stroke={cor.grade} strokeWidth={1} />
            ))}
            <Path d={geo.investido} stroke={SERIE_INVESTIDO} strokeWidth={2} strokeDasharray="5 4" fill="none" strokeLinejoin="round" />
            <Path d={geo.atual} stroke={SERIE_ATUAL} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            {sel !== null && (
              <>
                <Line x1={geo.x(sel)} x2={geo.x(sel)} y1={PAD.topo} y2={ALTURA - PAD.base} stroke={cor.textoSecundario} strokeWidth={1} />
                <Circle cx={geo.x(sel)} cy={geo.y(p.investido)} r={5} fill={SERIE_INVESTIDO} stroke={cor.superficie} strokeWidth={2} />
                <Circle cx={geo.x(sel)} cy={geo.y(p.atual)} r={5} fill={SERIE_ATUAL} stroke={cor.superficie} strokeWidth={2} />
              </>
            )}
          </Svg>
        )}
        {geo && geo.marcas.map(v => (
          <Text key={`r${v}`} style={[st.eixo, { top: geo.y(v) - 8 }]}>{brlCompacto(v)}</Text>
        ))}
        <View style={st.datas}>
          <Text style={st.eixoData}>{dataBr(pontos[0].data)}</Text>
          <Text style={st.eixoData}>{dataBr(pontos[pontos.length - 1].data)}</Text>
        </View>
      </View>
    </View>
  );
}

function Item({ cor: c, texto, valor, tracejado }: { cor: string; texto: string; valor: string; tracejado?: boolean }) {
  return (
    <View style={{ marginRight: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ width: 14, height: 0, borderTopWidth: 2, borderColor: c, borderStyle: tracejado ? 'dashed' : 'solid' }} />
        <Text style={st.legTexto}>{texto}</Text>
      </View>
      <Text style={st.legValor}>{valor}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  vazio: { color: cor.textoSecundario, fontSize: 14, lineHeight: 20 },
  legenda: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  legTexto: { color: cor.textoSecundario, fontSize: 12 },
  legValor: { color: cor.texto, fontSize: 15, fontWeight: '700', marginTop: 2, fontVariant: ['tabular-nums'] },
  dataSel: { marginLeft: 'auto', color: cor.textoSecundario, fontSize: 12 },
  eixo: { position: 'absolute', left: 0, width: PAD.esq - 8, textAlign: 'right', fontSize: 11, color: cor.textoSecundario },
  datas: { position: 'absolute', bottom: 0, left: PAD.esq, right: PAD.dir, flexDirection: 'row', justifyContent: 'space-between' },
  eixoData: { fontSize: 11, color: cor.textoSecundario },
});
