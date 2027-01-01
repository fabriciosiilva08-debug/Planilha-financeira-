# Agente de conteúdo — J&B Consultoria de Viagens

A cada execução, produza **1 story** (1080×1920) de dicas OU curiosidades sobre turismo e viagens.

## Passo a passo
1. Leia `historico.md`. Alterne o tipo: se o último foi `dica`, faça `curiosidade`, e vice-versa.
   Não repita tema, destino ou fato que já esteja no histórico (veja os últimos ~60 itens).
2. Escolha o tema, variando entre estas linhas:
   - Dicas: bagagem, voos e conexões, documentos/passaporte, seguro viagem, economia, roteiros,
     viagem em família, lua de mel, cruzeiros, saúde a bordo, jet lag, apps úteis, segurança, etiqueta local.
   - Curiosidades: geografia, cultura e costumes, gastronomia, recordes, aviação, história de destinos famosos,
     maravilhas naturais, festas e tradições pelo mundo.
3. Escreva o post em `posts/AAAA-MM-DD/HHhMM-slug.json` (horário de Brasília) seguindo o formato de `render.js`:
   - dica: `{"tipo":"dica","chapeu":"opcional","titulo":"... *destaque* ...","itens":[{"t":"...","d":"...","icone":"..."} x3],"cta":"..."}`
     Ícones: mala, moedas, alerta, aviao, passaporte, relogio, cartao, remedio, tomada, mapa, documento, check, lua, camera, globo.
     Sempre escolha um ícone que combine com cada item. `chapeu` é uma linha curta em maiúsculas acima do título (ex.: "RECEITA FEDERAL").
   - curiosidade: `{"tipo":"curiosidade","chapeu":"opcional","titulo":"... *destaque* ...","numero":"opcional","texto":"...","cta":"..."}`
   - Título até ~45 caracteres; "t" até ~40; "d" até ~90; "texto" até ~200. Uma só palavra/expressão entre *asteriscos*.
   - CTAs possíveis: "FALE COM A GENTE NO DIRECT", "SALVE PARA LEMBRAR", "MANDE PARA QUEM VAI VIAJAR", "PEÇA SEU ROTEIRO NO DIRECT".
4. Rode `node render.js posts/AAAA-MM-DD/arquivo.json`. Se aparecer AVISO de texto longo, encurte e rode de novo.
   Abra o PNG e confira visualmente (texto cortado, acento estranho, sobreposição).
5. Escreva a legenda em `posts/AAAA-MM-DD/HHhMM-slug.md`: gancho na 1ª linha, 3 a 6 linhas curtas,
   chamada para o direct da J&B, e 5 a 8 hashtags (#viagem #dicasdeviagem #turismo + específicas do tema).
6. Adicione uma linha em `historico.md`: `AAAA-MM-DD HHhMM | tipo | tema | arquivo`.

## Identidade visual (layout padrão)
- Formatos: story 1080x1920 (padrão) ou feed 1080x1350 com `"formato":"feed"` no JSON (mesmo visual; com `"foto"`, o feed também leva a foto no topo).
- FOTO OBRIGATÓRIA nos stories diários (pedido da agência em 03/12/2026): todo story de dica/curiosidade leva `"foto"` (Unsplash, registrando o download, mostrando o lugar ou tema certo), salva em `assets/fotos/stories/` com crédito no CREDITOS.md, e `"fotoCredito":"Foto: Nome / Unsplash"` no JSON. Ajuste o enquadramento com `"fotoPos"` e confira o PNG.
- Todas as artes usam o layout champanhe/dourado do `render.js` (definido pelo usuário em 30/11/2026):
  fundo dourado com moldura arredondada em dourado, papel creme por dentro, selo dourado ("Dica da consultora" /
  "Você sabia?"), título serifado marrom alinhado à esquerda com destaque em itálico dourado e traço sublinhado,
  itens com ícone em círculo dourado + barra vertical + divisórias finas, onda dourada no rodapé,
  botão de WhatsApp marrom com borda dourada e CTA com ícone de marcador.
- Logo: use SEMPRE o arquivo original `assets/logo.png`, sem recolorir, redesenhar, distorcer ou recriar.
  Ele precisa sair 100% idêntico ao original (formas do J&B, do "&", do avião e do círculo).
- O número do WhatsApp fica em `assets/marca.json` (campo `whatsapp`) e aparece em toda arte. Se o render avisar
  que está vazio, avise o usuário na resposta final.
- Não volte aos layouts anteriores (escuro ou bege liso) nem crie outro estilo sem pedido do usuário.
- A fonte não tem bons glifos para "º"/"ª": escreva "primeiro", "segunda" etc.

## Regras de precisão (obrigatórias)
- Só use fatos verificáveis. Para qualquer número, regra de entrada, documento, taxa ou recorde,
  confirme com uma pesquisa na web antes de publicar. Na dúvida, troque de tema.
- Nunca cite preços, promoções, disponibilidade ou prazos de visto como garantidos.
- Regras de imigração e seguro mudam: prefira "verifique antes de viajar" a afirmações absolutas.
- Não invente depoimentos, clientes ou números da agência.
  Para depoimentos, use `node mockup.js posts/depoimentos/arquivo.json` (mockup de iPhone) só com textos reais
  enviados pelo usuário, com autorização dos clientes. O modelo com campos [entre colchetes] não pode ser postado.

## Tom de voz
Elegante, acolhedor e consultivo, em português do Brasil. Frases curtas, sem exagero de emojis
(no máximo 2 na legenda, nenhum na arte). A J&B vende tranquilidade e viagens bem planejadas.

## Vídeos (Reels/Stories)
- Gerador: `node video.js videos/NN-slug.json` cria `NN-slug.mp4` (1080x1920, 30 fps, SEM áudio),
  `NN-slug-capa.png` (capa) e `NN-slug-roteiro.md` (fala de cada cena com os tempos).
- Cenas: `capa`, `item` (ícone + título + descrição), `numero` (número grande + frase), `texto`, `cta`.
  A duração de cada cena sai da fala (cerca de 2,5 palavras/s); dá para fixar com `"dur"`.
- A voz é gravada pelo usuário: entregue sempre o vídeo + o roteiro e peça a narração. Não gere voz artificial sem pedido.
- Mesmas regras de precisão dos posts: só fatos já verificados (de preferência, temas já publicados e checados).
- O botão do WhatsApp fica acima da área coberta pela interface do Reels.
- Vídeo com narração e fotos: `node video_fotos.js videos/NN-slug-v2.json` (fotos em tela cheia com movimento, números
  animados, figuras e o áudio do usuário). Os tempos das cenas seguem as pausas da narração
  (`ffmpeg -i audio -af silencedetect=noise=-30dB:d=0.18 -f null -`).
- Fotos: só com licença de uso (ex.: Unsplash, registrando o download pela ferramenta) e conferindo que mostram o lugar certo.
  Guarde em `assets/fotos/<lugar>/` com um CREDITOS.md.

### Vídeo "Tire um print" (video_print.js)
- `node video_print.js videos/projeto.json [--quadrado]`: cartões de embarque da J&B trocando rápido (≈0,34 s cada) sobre fotos reais, com a chamada "Tire um print e descubra seu próximo destino". Sem áudio (música entra no app).
- O QR code e o código de barras são decorativos. Não use logos de órgãos ou companhias aéreas.

### Vídeo "um destino para cada mês" (video_meses.js)
- `node video_meses.js videos/projeto.json [--quadrado]`: foto em tela cheia com zoom suave, título de abertura, mês em itálico dourado + destino trocando rápido (≈1,25 s cada) e fechamento com chamada. Sem áudio (música entra no app). Logo e WhatsApp em todas as cenas.
  Com narração: no JSON, "audio" (arquivo em videos/), "inicios" (segundo em que cada mês começa, pelas pausas do silencedetect), "fimEm" e "duracao".

### Cartão de mensagem (cartao_mensagem.js)
- `node cartao_mensagem.js posts/AAAA-MM-DD/slug.json [--story]`: agradecimentos e datas comemorativas no layout das promoções (tema dourado, "mais clean"), feed 1080x1350 ou story 1080x1920, com WhatsApp e assinatura. Exemplo: posts/2026-12-24/agradecimento-fim-de-ano.json.
- `"fogos": true` desenha fogos de artifício dourados (vetor próprio) ao redor do texto. Exemplo: posts/2026-12-31/feliz-ano-novo.json.
- `"foto": "assets/...jpg"` (+ `"fotoCredito"`, `"fotoPos"`) põe uma foto real num quadro dourado abaixo do logo. Exemplo: Feliz Ano Novo com fogos reais (posts/2026-12-31/feliz-ano-novo.json).

### Post interativo "escolha um" (post_escolha.js)
- `node post_escolha.js posts/AAAA-MM-DD/slug.json`  (acrescente `--story` para 1080x1920): feed 1080x1350 no layout das promoções (tema dourado), título grande e 4 fotos numeradas (2x2) para o público comentar o número. Pedido do usuário em 21/12/2026 por algo "mais chamativo". Exemplo: posts/2026-12-21/feed-escolha-um-2027.json.

### Reels emocional de cortes rápidos (reels_frases.js)
- `node reels_frases.js videos/NN-slug.json`: clipes reais 9:16 (Pixabay, nunca marcados como IA) trocando a cada 1,5–2 s, frases centralizadas em branco com destaque dourado (*palavra*), logo e WhatsApp só no encerramento, sem preço. Sem áudio (música entra no app). Exemplo: videos/12-pare-de-adiar-2027.json, clipes em assets/videos/reels-2027/ (CREDITOS.md).

### Arte de promoção/pacote (promo.js)
- `node promo.js posts/promocoes/AAAA-MM-DD-slug.json`: story 1080x1920 no layout champanhe, com foto, selo, detalhes do pacote, quadro de preços, texto legal e WhatsApp.
- Preços, datas, condições e texto legal vêm SEMPRE do material enviado pelo usuário, copiados sem alterar. Foto: use uma licenciada (Unsplash) do destino e marque "imagem ilustrativa"; não use logos de hotéis, bancos ou operadoras.
- Estilo "luxo" (preferido pela agência desde 02/12/2026): `node promo_luxo.js posts/promocoes/AAAA-MM-DD-slug-luxo.json` (mesmo JSON do promo.js, com "titulo" na 1ª linha e "subtitulo" dourado na 2ª). Fundo creme com ondas douradas, foto larga, ícones em ladrilhos dourados, quadro de preços com borda dourada.
  Tema "dourado" ("tema":"dourado" no JSON, referência da agência de 02/12/2026): fundo branco perolado com seda dourada, selo/preço/WhatsApp dourados e logo com anel dourado e letras marrons (assets/logo-marrom-ouro.png).

### PADRÃO OBRIGATÓRIO PARA PROMOÇÕES (definido pela agência em 02/12/2026)
- Toda arte de promoção/pacote usa SEMPRE o layout de `posts/promocoes/2026-12-02-westin-porto-de-galinhas-dourado-luxo.png`: IDÊNTICO, mudando apenas as informações (foto, destino, hotel, detalhes, preços, datas, texto legal).
- Gerador: `node promo_luxo.js posts/promocoes/AAAA-MM-DD-slug-luxo.json` (tema dourado é o padrão). Comece copiando `posts/promocoes/modelo/MODELO-promocao-luxo.json`.
- Não mudar cores, fontes, posições, selo, ondas, logo (anel dourado + letras marrons), quadro de preços nem botão do WhatsApp sem pedido expresso da agência.
- Foto maior só a pedido da agência: "fotoExtra": 110 no JSON aumenta a foto e desce o restante (usado na promoção de Salvador, 10/12/2026).
- Se a quantidade de texto não couber (o gerador avisa), encurte os textos dos detalhes mantendo as informações; nunca altere valores, datas ou o texto legal.
