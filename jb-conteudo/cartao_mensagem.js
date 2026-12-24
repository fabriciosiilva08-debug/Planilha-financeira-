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
.ass{position:absolute;left:0;right:0;bottom:${ST?150:50}px;text-align:center}
.ass .a{font-size:${px(26)};font-weight:600;color:#4a2a16}
.ass .b{margin-top:6px;font-size:${px(24)};font-weight:800;letter-spacing:.2em;color:#3d200f;display:flex;align-items:center;justify-content:center;gap:18px}
.ass .b i{width:70px;height:2.5px;background:linear-gradient(90deg,rgba(176,124,48,0),#b07c30 30%,#b07c30 70%,rgba(176,124,48,0))}
.wa{position:absolute;left:0;right:0;bottom:${ST?250:142}px;display:flex;justify-content:center}
.wa>div{display:flex;align-items:center;gap:18px;color:#3d200f;border-radius:70px;padding:10px 40px 10px 28px;background:${OURO};border:3px solid #f3d790}
.wa svg{width:44px;height:44px}.wa .n{font-size:34px;font-weight:800}`;
// "tema":"azul": fundo azul-marinho com dourado (como o cartão de fim de ano enviado pela agência em 24/12/2026).
const AZUL=p.tema==='azul'?`body{background:radial-gradient(ellipse at 50% 30%,#1f3566 0,#152650 50%,#0d1a3a 100%);color:#f6efe2}
.abre,.ass .b{color:#fbf5ea}.texto,.ass .a{color:#ece3d2}.wv{opacity:.85}`:'';
const hlg=t=>esc(t).replace(/\*(.+?)\*/g,`<span style="${GRAD}">$1</span>`);
const corpo=p.blocos.map((b,i)=>`${b.tipo==='final'||b.linha?'<div class=ln></div>':''}<div class="${b.tipo}${b.tipo==='final'&&b.texto.length<20?' grande':''}">${hlg(b.texto)}</div>`).join('');
const html=`<!doctype html><html><head><meta charset=utf-8><style>${css}${AZUL}</style></head><body>${ONDAS_DOURADO}
<img class=logo src="${AZUL?LOGO:LOGO_MO}"><div class=box>${corpo}</div>
<div class=wa><div>${WA}<div class=n>${esc((MARCA.whatsapp||'').trim())}</div></div></div>
<div class=ass><div class=a>${esc(p.assinatura[0])}</div><div class=b><i></i>${esc(p.assinatura[1].toUpperCase())}<i></i></div></div></body></html>`;
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:H}});
 await pg.setContent(html,{waitUntil:'networkidle'});
 const av=await pg.evaluate(()=>{const x=document.querySelector('.box');return x.scrollHeight>x.clientHeight+2?'AVISO: texto não cabe':'ok'});
 const out=arq.replace(/\.json$/,ST?'-story.png':'.png');await pg.screenshot({path:out});await b.close();console.log(out,av)})();
