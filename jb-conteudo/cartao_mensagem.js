// Uso: node cartao_mensagem.js posts/AAAA-MM-DD/arquivo.json [--story]  -> PNG 1080x1350 (feed) ou 1080x1920 (story)
// Cartão de mensagem (agradecimento, datas comemorativas) no layout padrão das promoções, tema dourado:
// fundo branco perolado com seda dourada, logo de anel dourado e letras marrons, texto marrom e destaques em itálico dourado.
// JSON: {"blocos":[{"tipo":"abre","texto":"..."},{"tipo":"destaque","texto":"..."},{"tipo":"texto","texto":"..."},
//   {"tipo":"final","texto":"..."}],"assinatura":["Com carinho,","J&B Consultoria de Viagens"]}
const {chromium}=require('playwright');const fs=require('fs');
const {WA,MARCA,esc,LOGO}=require('./render.js');const {OURO,ONDAS_DOURADO,LOGO_MO}=require('./promo_luxo.js');
const arq=process.argv[2];const ST=process.argv.includes('--story');const H=ST?1920:1350;
const p=JSON.parse(fs.readFileSync(arq,'utf8'));
const GRAD='background:linear-gradient(180deg,#e9bd5a 0%,#c58a2a 55%,#9b6418 100%);-webkit-background-clip:text;background-clip:text;color:transparent';
const k=ST?1.18:1;const px=v=>Math.round(v*k)+'px';
const css=`@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,500;6..12,600;6..12,700;6..12,800&family=Playfair+Display:ital,wght@0,700;0,800;1,600;1,700&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:${H}px;position:relative;overflow:hidden;font-family:'Nunito Sans',sans-serif;color:#3d200f;
 background:radial-gradient(ellipse at 50% 35%,#ffffff 0,#fbf8f3 50%,#f2ebe0 100%)}
.wv{position:absolute;pointer-events:none}
.logo{position:absolute;top:${ST?40:22}px;left:50%;width:${ST?250:200}px;transform:translateX(-50%)}
.box{position:absolute;left:100px;right:100px;top:${ST?400:282}px;bottom:${ST?340:230}px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:${px(26)}}
.ln{width:190px;height:2.5px;background:linear-gradient(90deg,rgba(176,124,48,0),#b07c30 30%,#b07c30 70%,rgba(176,124,48,0))}
.abre{font-family:'Playfair Display',serif;font-weight:700;font-size:${px(46)};line-height:1.15;color:#3d200f}
.destaque{font-family:'Playfair Display',serif;font-style:italic;font-weight:700;font-size:${px(54)};line-height:1.12;${GRAD};padding:0 6px}
.texto{font-size:${px(30)};font-weight:600;line-height:1.42;color:#4a2a16}
.final{font-family:'Playfair Display',serif;font-style:italic;font-weight:700;font-size:${px(64)};line-height:1.1;${GRAD};padding:0 6px}
.final.grande{font-size:${px(104)};line-height:1.05}
.noel{position:absolute;right:${ST?30:22}px;top:${ST?240:190}px;width:${ST?280:225}px;filter:drop-shadow(0 10px 18px rgba(60,35,15,.28));transform:rotate(8deg)}
.noelimg{position:absolute;right:${ST?44:34}px;top:${ST?250:196}px;width:${ST?200:165}px;height:${ST?200:165}px;border-radius:50%;padding:5px;background:${OURO};box-shadow:0 10px 22px rgba(60,35,15,.32)}
.noelimg img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}
.noelimg.inteiro{width:${ST?230:180}px;height:auto;border-radius:22px}
.noelimg.inteiro img{height:auto;border-radius:18px}
.noelint{position:absolute;right:${ST?-40:-34}px;bottom:${ST?-20:-14}px;height:${ST?560:470}px;filter:drop-shadow(0 18px 30px rgba(40,20,8,.35))}
body.int .box{left:60px;right:${ST?470:450}px}
body.int .wa,body.int .ass{right:${ST?470:450}px}
body.int .final.grande{font-size:${px(84)}}body.int .ass .b{letter-spacing:.12em}body.int .ass .b i{display:none}
.ass{position:absolute;left:0;right:0;bottom:${ST?150:50}px;text-align:center}
.ass .a{font-size:${px(26)};font-weight:600;color:#4a2a16}
.ass .b{margin-top:6px;font-size:${px(24)};font-weight:800;letter-spacing:.2em;color:#3d200f;display:flex;align-items:center;justify-content:center;gap:18px}
.ass .b i{width:70px;height:2.5px;background:linear-gradient(90deg,rgba(176,124,48,0),#b07c30 30%,#b07c30 70%,rgba(176,124,48,0))}
.wa{position:absolute;left:0;right:0;bottom:${ST?250:142}px;display:flex;justify-content:center}
.wa>div{display:flex;align-items:center;gap:18px;color:#3d200f;border-radius:70px;padding:10px 40px 10px 28px;background:${OURO};border:3px solid #f3d790}
.wa svg{width:44px;height:44px}.wa .n{font-size:34px;font-weight:800}`;
// "papaiNoelIntegrado": "assets/...png" (sem fundo) põe o Papai Noel grande no canto inferior direito, integrado à arte; o texto vai para a esquerda.
// "papaiNoelImg": "assets/...jpg" põe a foto enviada num círculo dourado pequeno no canto (no lugar do desenho).
// "papaiNoel": true desenha um Papai Noel (ilustração vetorial própria) no canto superior direito.
const NOEL=`<svg class=noel viewBox="0 0 240 260" xmlns="http://www.w3.org/2000/svg"><defs>
<linearGradient id=nr x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="#e2453c"/><stop offset=1 stop-color="#a81f24"/></linearGradient>
<linearGradient id=ng x1=0 y1=0 x2=1 y2=1><stop offset=0 stop-color="#f7dc9a"/><stop offset=.5 stop-color="#d9a94e"/><stop offset=1 stop-color="#b07c30"/></linearGradient>
<radialGradient id=nf cx=.5 cy=.4 r=.6><stop offset=0 stop-color="#ffe2cc"/><stop offset=1 stop-color="#f3bd98"/></radialGradient></defs>
<path d="M58 104C66 52 112 22 160 30c30 5 52 26 62 56l-20 6C190 64 172 52 150 52c-30 0-58 22-66 56Z" fill="url(#nr)"/>
<path d="M200 84c8 14 14 32 14 50" fill="none" stroke="url(#nr)" stroke-width="22" stroke-linecap="round"/>
<circle cx="214" cy="146" r="17" fill="#fffaf2" stroke="url(#ng)" stroke-width="3"/>
<ellipse cx="120" cy="140" rx="56" ry="50" fill="url(#nf)"/>
<path d="M54 112c0-14 30-24 66-24s66 10 66 24-30 20-66 20-66-6-66-20Z" fill="#fffaf2" stroke="url(#ng)" stroke-width="3"/>
<path d="M62 150c-6 30 6 64 28 82 10 8 20 14 30 16 10-2 20-8 30-16 22-18 34-52 28-82-8 12-20 18-34 18-8-8-16-12-24-12s-16 4-24 12c-14 0-26-6-34-18Z" fill="#fffaf2" stroke="url(#ng)" stroke-width="3"/>
<path d="M120 164c-10-8-28-10-40-2 8 10 26 12 40 4 14 8 32 6 40-4-12-8-30-6-40 2Z" fill="#fffaf2" stroke="url(#ng)" stroke-width="2.5"/>
<circle cx="100" cy="138" r="5.5" fill="#3d200f"/><circle cx="140" cy="138" r="5.5" fill="#3d200f"/>
<circle cx="102" cy="136" r="1.6" fill="#fff"/><circle cx="142" cy="136" r="1.6" fill="#fff"/>
<path d="M92 126q8-6 16 0M132 126q8-6 16 0" fill="none" stroke="#fffaf2" stroke-width="4" stroke-linecap="round"/>
<circle cx="86" cy="152" r="9" fill="#f08a7a" opacity=".55"/><circle cx="154" cy="152" r="9" fill="#f08a7a" opacity=".55"/>
<ellipse cx="120" cy="154" rx="9" ry="7.5" fill="#ea8f7c"/>
<path d="M112 186q8 6 16 0" fill="none" stroke="#c8553f" stroke-width="3" stroke-linecap="round"/>
</svg>`;
// "fogos": true desenha fogos de artifício dourados (vetor próprio) no espaço livre acima e ao redor do texto.
function burst(cx,cy,r,n,rot,op){let o='';for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2+rot,r1=r*.28,r2=r*(i%2?.78:1);
 const x1=cx+Math.cos(a)*r1,y1=cy+Math.sin(a)*r1,x2=cx+Math.cos(a)*r2,y2=cy+Math.sin(a)*r2;
 o+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="url(#fg)" stroke-width="${(r/38).toFixed(1)}" stroke-linecap="round"/>`+
 `<circle cx="${(cx+Math.cos(a)*(r2+r*.1)).toFixed(1)}" cy="${(cy+Math.sin(a)*(r2+r*.1)).toFixed(1)}" r="${(r/30).toFixed(1)}" fill="url(#fg)"/>`;}
 for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2+rot+Math.PI/n,rr=r*.55;o+=`<circle cx="${(cx+Math.cos(a)*rr).toFixed(1)}" cy="${(cy+Math.sin(a)*rr).toFixed(1)}" r="${(r/55).toFixed(1)}" fill="#e9c77a"/>`;}
 return `<g opacity="${op}">${o}<circle cx="${cx}" cy="${cy}" r="${(r/16).toFixed(1)}" fill="url(#fg)"/></g>`;}
function rastro(x,y1,y2,op){return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="url(#ft)" stroke-width="3" stroke-linecap="round" opacity="${op}"/>`;}
function brilho(x,y,s,op){return `<path d="M${x} ${y-s}Q${x} ${y} ${x+s} ${y}Q${x} ${y} ${x} ${y+s}Q${x} ${y} ${x-s} ${y}Q${x} ${y} ${x} ${y-s}Z" fill="url(#fg)" opacity="${op}"/>`;}
const FOGOS=p.fogos?(()=>{const L=ST?
 {b:[[200,420,130,16,0,.9],[880,360,105,14,.2,.85],[290,150,46,12,.1,.55],[720,560,55,12,.3,.5],[140,1500,62,12,.15,.5],[940,1500,68,14,.05,.55]],
  r:[[200,680,570],[880,580,490]],s:[[560,430,16],[480,520,10],[640,320,11],[1000,640,13],[80,760,12],[320,1560,12],[780,1550,14]]}:
 {b:[[190,330,120,16,0,.9],[900,280,95,14,.2,.85],[330,150,48,12,.1,.55],[760,420,52,12,.3,.5],[120,1010,52,12,.15,.45],[960,1000,58,14,.05,.5]],
  r:[[190,560,470],[900,480,400]],s:[[560,330,16],[470,400,10],[640,250,11],[1010,560,12],[70,620,12],[260,1060,11],[820,1070,12]]};
 return `<svg class=fogos viewBox="0 0 1080 ${H}" xmlns="http://www.w3.org/2000/svg"><defs>
<linearGradient id=fg x1=0 y1=0 x2=1 y2=1><stop offset=0 stop-color="#f3d590"/><stop offset=.5 stop-color="#c9963f"/><stop offset=1 stop-color="#9c6b26"/></linearGradient>
<linearGradient id=ft x1=0 y1=1 x2=0 y2=0><stop offset=0 stop-color="#c9963f" stop-opacity="0"/><stop offset=1 stop-color="#c9963f" stop-opacity=".8"/></linearGradient></defs>
${L.b.map(x=>burst(...x)).join('')}${L.r.map(x=>rastro(...x,.65)).join('')}${L.s.map(x=>brilho(...x,.7)).join('')}</svg>`;})():'';
// "foto": "assets/...jpg" põe uma foto real num quadro com moldura dourada abaixo do logo; o texto desce. "fotoCredito": "Foto: Nome / Pixabay".
const FT=ST?{t:300,h:470}:{t:224,h:262};
const FOTO=p.foto?`<div class=foto><img src="data:image/jpeg;base64,${fs.readFileSync(require('path').resolve(__dirname,p.foto)).toString('base64')}">${p.fotoCredito?`<span>${esc(p.fotoCredito)}</span>`:''}</div>`:'';
const FOTOCSS=p.foto?`.foto{position:absolute;left:${ST?90:100}px;right:${ST?90:100}px;top:${FT.t}px;height:${FT.h}px;border-radius:28px;padding:5px;background:${OURO};box-shadow:0 14px 30px rgba(60,35,15,.25);z-index:1}
.foto img{width:100%;height:100%;object-fit:cover;object-position:${p.fotoPos||'50% 50%'};border-radius:24px;display:block}
.foto span{position:absolute;right:22px;top:14px;font-size:15px;color:rgba(255,255,255,.75)}
.box{top:${FT.t+FT.h+(ST?40:24)}px!important}`:'';
// "tema":"azul": fundo azul-marinho com dourado (como o cartão de fim de ano enviado pela agência em 24/12/2026).
const AZUL=p.tema==='azul'?`body{background:radial-gradient(ellipse at 50% 30%,#1f3566 0,#152650 50%,#0d1a3a 100%);color:#f6efe2}
.abre,.ass .b{color:#fbf5ea}.texto,.ass .a{color:#ece3d2}.wv{opacity:.85}`:'';
const hlg=t=>esc(t).replace(/\*(.+?)\*/g,`<span style="${GRAD}">$1</span>`);
const corpo=p.blocos.map((b,i)=>`${b.tipo==='final'||b.linha?'<div class=ln></div>':''}<div class="${b.tipo}${b.tipo==='final'&&b.texto.length<20?' grande':''}">${hlg(b.texto)}</div>`).join('');
const html=`<!doctype html><html><head><meta charset=utf-8><style>${css}${AZUL}${FOTOCSS}.fogos{position:absolute;left:0;top:0;width:1080px;height:${H}px;z-index:0;pointer-events:none}.box,.logo,.wa,.ass{z-index:1}</style></head><body class="${p.papaiNoelIntegrado?'int':''}">${ONDAS_DOURADO}${FOGOS}
<img class=logo src="${AZUL?LOGO:LOGO_MO}">${FOTO}${!p.papaiNoelIntegrado&&p.papaiNoelImg?`<div class="noelimg${p.papaiNoelInteiro?' inteiro':''}"><img src="data:image/${p.papaiNoelImg.endsWith('.png')?'png':'jpeg'};base64,${fs.readFileSync(require('path').resolve(__dirname,p.papaiNoelImg)).toString('base64')}"></div>`:p.papaiNoel?NOEL:''}<div class=box>${corpo}</div>
<div class=wa><div>${WA}<div class=n>${esc((MARCA.whatsapp||'').trim())}</div></div></div>
${p.papaiNoelIntegrado?`<img class=noelint src="data:image/png;base64,${fs.readFileSync(require('path').resolve(__dirname,p.papaiNoelIntegrado)).toString('base64')}">`:''}<div class=ass><div class=a>${esc(p.assinatura[0])}</div><div class=b><i></i>${esc(p.assinatura[1].toUpperCase())}<i></i></div></div></body></html>`;
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:H}});
 await pg.setContent(html,{waitUntil:'networkidle'});
 const av=await pg.evaluate(()=>{const x=document.querySelector('.box');return x.scrollHeight>x.clientHeight+2?'AVISO: texto não cabe':'ok'});
 const out=arq.replace(/\.json$/,ST?'-story.png':'.png');await pg.screenshot({path:out});await b.close();console.log(out,av)})();
