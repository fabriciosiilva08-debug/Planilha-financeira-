// Uso: node post_escolha.js posts/AAAA-MM-DD/arquivo.json  -> PNG 1080x1350 (feed) ao lado do JSON
// Post interativo "escolha um": 4 fotos grandes numeradas em grade 2x2, chamada forte no topo e pedido de
// comentário, no layout padrão das promoções (tema dourado), com WhatsApp.
// JSON: {"chapeu":"...","titulo":"Só pode escolher *um*","sub":"...","opcoes":[{"nome":"Maldivas","lugar":"Oceano Índico",
//   "foto":"assets/...jpg","pos":"50% 50%"} x4],"pedido":"Comente o número do seu destino","creditos":"Fotos: ..."}
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const {WA,LOGO,MARCA,esc,hl}=require('./render.js');
const p=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const ST=process.argv.includes('--story');const H=ST?1920:1350;
const img=f=>'data:image/jpeg;base64,'+fs.readFileSync(path.resolve(__dirname,f)).toString('base64');
const {OURO,ONDAS_DOURADO,LOGO_MO}=require('./promo_luxo.js');
// Visual = layout padrão das promoções (tema dourado): fundo branco perolado com seda dourada, logo de anel dourado e
// letras marrons, título marrom com destaque dourado, molduras douradas, botão de WhatsApp dourado e CTA espaçado.
const css=`@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,600;6..12,700;6..12,800;6..12,900&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:${H}px;position:relative;overflow:hidden;font-family:'Nunito Sans',sans-serif;color:#3d200f;
 background:radial-gradient(ellipse at 50% 35%,#ffffff 0,#fbf8f3 50%,#f2ebe0 100%)}
.wv{position:absolute;pointer-events:none}
.logo{position:absolute;top:20px;left:50%;width:196px;transform:translateX(-50%)}
.kick{position:absolute;left:0;right:0;top:232px;display:flex;align-items:center;justify-content:center;gap:22px;font-weight:800;font-size:24px;letter-spacing:.24em;color:#4a2a16}
.kick i{width:110px;height:2.5px;background:linear-gradient(90deg,rgba(176,124,48,0),#b07c30 30%,#b07c30 70%,rgba(176,124,48,0))}
h1{position:absolute;left:40px;right:40px;top:270px;text-align:center;font-family:'Playfair Display',serif;font-weight:900;font-size:82px;line-height:1.05;color:#3d200f;font-variant-numeric:lining-nums}
h1 .hi{font-style:italic;font-weight:700;background:linear-gradient(180deg,#e9bd5a 0%,#c58a2a 55%,#9b6418 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:6px}
.sub{position:absolute;left:80px;right:80px;top:366px;text-align:center;font-size:29px;font-weight:700;color:#4a2a16}
.grid{position:absolute;left:52px;right:52px;top:420px;height:636px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:20px}
.op{position:relative;border-radius:30px;overflow:hidden;border:5px solid #d9a94e;box-shadow:0 14px 30px rgba(120,80,20,.28),0 0 0 3px #f6e0a8}
.op img{width:100%;height:100%;object-fit:cover;display:block;filter:saturate(1.15) contrast(1.05) brightness(1.03)}
.op .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 50%,rgba(40,22,8,.72) 100%)}
.op .n{position:absolute;top:14px;left:14px;width:76px;height:76px;border-radius:50%;padding:4px;background:${OURO};box-shadow:0 8px 18px rgba(60,35,15,.42)}
.op .n div{width:100%;height:100%;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2.5px solid rgba(255,244,214,.85);
 background:radial-gradient(circle at 35% 25%,#f0c977 0,#c98f33 55%,#9a6420 100%);font-family:'Playfair Display',serif;font-weight:900;font-size:40px;color:#fffdf7;text-shadow:0 2px 6px rgba(90,50,10,.45);font-variant-numeric:lining-nums}
.op .tx{position:absolute;left:22px;right:18px;bottom:14px;color:#fff}
.op .tx b{display:block;font-family:'Playfair Display',serif;font-weight:800;font-size:42px;line-height:1.05;text-shadow:0 2px 12px rgba(0,0,0,.55)}
.op .tx span{display:block;margin-top:3px;font-size:20px;font-weight:800;letter-spacing:.16em;color:#f6deaa;text-transform:uppercase;text-shadow:0 1px 6px rgba(0,0,0,.6)}
.ped{position:absolute;left:0;right:0;top:1070px;text-align:center;font-family:'Playfair Display',serif;font-style:italic;font-weight:700;font-size:44px;color:#3d200f}
.ped .hi{background:linear-gradient(180deg,#e9bd5a 0%,#c58a2a 55%,#9b6418 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.foot{position:absolute;left:0;right:0;top:1140px;display:flex;justify-content:center}
.wa{display:flex;align-items:center;gap:20px;color:#3d200f;border-radius:80px;padding:12px 50px 12px 36px;background:${OURO};border:4px solid #f3d790;box-shadow:0 0 0 2px rgba(255,248,225,.7) inset,0 14px 30px rgba(120,80,20,.32)}
.wa svg{width:54px;height:54px}.wa .sep{width:2px;height:58px;background:rgba(61,32,15,.45)}.wa .l{font-size:22px;font-weight:800}.wa .num{font-size:44px;font-weight:800;line-height:1.08}
.cta{position:absolute;left:0;right:0;top:1264px;display:flex;align-items:center;justify-content:center;gap:20px;font-size:23px;font-weight:800;letter-spacing:.24em;color:#3d200f}
.cta i{width:80px;height:2.5px;background:linear-gradient(90deg,rgba(176,124,48,0),#b07c30 30%,#b07c30 70%,rgba(176,124,48,0))}
.cred{position:absolute;left:60px;right:60px;top:1312px;text-align:center;font-size:13px;color:rgba(61,32,15,.55)}`;
// --story: 1080x1920, mesma identidade, cartões mais altos e tudo dentro da área segura do Instagram.
const STCSS=ST?`.logo{top:60px;width:230px}.kick{top:330px}
h1{top:${p.chapeu?372:340}px;font-size:96px}.sub{top:${p.chapeu?490:462}px;left:90px;right:90px;font-size:34px;line-height:1.3}
.grid{top:${p.chapeu?620:600}px;height:960px;left:56px;right:56px;gap:24px}.op .n{width:84px;height:84px}.op .n div{font-size:44px}
.op .tx b{font-size:40px}.op .tx span{font-size:19px;letter-spacing:.12em}
.ped{top:1612px;font-size:48px}.foot{top:1690px}.cta{top:1808px}.cred{top:1858px;font-size:14px}`:'';
const html=`<!doctype html><html><head><meta charset=utf-8><style>${css}${STCSS}</style></head><body>${ONDAS_DOURADO}
<img class=logo src="${LOGO_MO}">${p.chapeu?`<div class=kick><i></i>${esc(p.chapeu.replace(/\|/g,' ').toUpperCase())}<i></i></div>`:''}
<h1>${hl(p.titulo)}</h1>${p.sub?`<div class=sub>${esc(p.sub)}</div>`:''}
<div class=grid>${p.opcoes.map((o,i)=>`<div class=op><img src="${img(o.foto)}" style="object-position:${o.pos||'50% 50%'}"><div class=sh></div>
 <div class=n><div>${i+1}</div></div><div class=tx><b>${esc(o.nome)}</b>${o.lugar?`<span>${esc(o.lugar)}</span>`:''}</div></div>`).join('')}</div>
<div class=ped>${hl(p.pedido||'Comente o *número* do seu destino')}</div>
<div class=foot><div class=wa>${WA}<div class=sep></div><div><div class=l>Planeje com a J&amp;B no WhatsApp</div><div class=num>${esc((MARCA.whatsapp||'').trim())}</div></div></div></div>
<div class=cta><i></i>${esc(p.cta||'CHAME A J&B E PLANEJE')}<i></i></div>
${p.creditos?`<div class=cred>${esc(p.creditos)}</div>`:''}</body></html>`;
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:H}});
 await pg.setContent(html,{waitUntil:'networkidle'});
 const av=await pg.evaluate((ST)=>[...document.querySelectorAll('h1,.sub,.ped')].filter(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().height>(e.tagName==='H1'?(ST?115:100):(ST?95:70))).map(e=>'AVISO: texto grande: '+e.textContent),ST);
 const out=process.argv[2].replace(/\.json$/,ST?'-story.png':'.png');await pg.screenshot({path:out});await b.close();console.log(out,av.length?av.join(' | '):'ok')})();
