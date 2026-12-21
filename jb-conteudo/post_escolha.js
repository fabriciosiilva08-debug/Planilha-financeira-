// Uso: node post_escolha.js posts/AAAA-MM-DD/arquivo.json  -> PNG 1080x1350 (feed) ao lado do JSON
// Post interativo "escolha um": 4 fotos grandes numeradas em grade 2x2, chamada forte no topo e pedido de
// comentário. Mesmas cores da marca (marrom, creme e dourado), logo original e WhatsApp.
// JSON: {"chapeu":"...","titulo":"Só pode escolher *um*","sub":"...","opcoes":[{"nome":"Maldivas","lugar":"Oceano Índico",
//   "foto":"assets/...jpg","pos":"50% 50%"} x4],"pedido":"Comente o número do seu destino","creditos":"Fotos: ..."}
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const {WA,LOGO,MARCA,esc,hl}=require('./render.js');
const p=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const img=f=>'data:image/jpeg;base64,'+fs.readFileSync(path.resolve(__dirname,f)).toString('base64');
const GOLD='linear-gradient(135deg,#f6e6c8,#c39760 30%,#f3ddb4 55%,#b5844f 80%,#ecd3a6)';
const css=`@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,600;6..12,700;6..12,800;6..12,900&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:'Nunito Sans',sans-serif;
 background:radial-gradient(ellipse 90% 60% at 50% 0%,#5a3a22,#2e1c10 70%,#22140b)}
.frame{position:absolute;inset:22px;border-radius:40px;border:4px solid transparent;background:${GOLD} border-box;
 -webkit-mask:linear-gradient(#000 0 0) padding-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.logo{position:absolute;top:44px;left:64px;width:118px}
.kick{position:absolute;top:66px;right:64px;font-weight:900;font-size:21px;letter-spacing:.24em;color:#e8c98f;text-align:right;line-height:1.5}
h1{position:absolute;left:60px;right:60px;top:178px;text-align:center;font-family:'Playfair Display',serif;font-weight:900;font-size:84px;line-height:1.02;color:#fff6e6;font-variant-numeric:lining-nums}
h1 .hi{font-style:italic;font-weight:700;color:#f0cf8e}
.sub{position:absolute;left:80px;right:80px;top:280px;text-align:center;font-size:30px;font-weight:700;color:#f1dfc2}
.grid{position:absolute;left:56px;right:56px;top:344px;height:720px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:18px}
.op{position:relative;border-radius:28px;overflow:hidden;padding:4px;background:${GOLD};box-shadow:0 14px 30px rgba(0,0,0,.45)}
.op .in{position:relative;width:100%;height:100%;border-radius:24px;overflow:hidden}
.op img{width:100%;height:100%;object-fit:cover;display:block;filter:saturate(1.12) contrast(1.04)}
.op .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(20,12,6,.78) 100%)}
.op .n{position:absolute;top:16px;left:16px;width:74px;height:74px;border-radius:50%;background:${GOLD};display:flex;align-items:center;justify-content:center;
 font-family:'Playfair Display',serif;font-weight:900;font-size:44px;color:#3b2314;box-shadow:0 6px 16px rgba(0,0,0,.4);font-variant-numeric:lining-nums}
.op .tx{position:absolute;left:22px;right:18px;bottom:16px;color:#fff}
.op .tx b{display:block;font-family:'Playfair Display',serif;font-weight:800;font-size:42px;line-height:1.05;text-shadow:0 2px 12px rgba(0,0,0,.6)}
.op .tx span{display:block;margin-top:4px;font-size:21px;font-weight:800;letter-spacing:.14em;color:#f0d6a4;text-transform:uppercase}
.ped{position:absolute;left:0;right:0;top:1084px;text-align:center;font-family:'Playfair Display',serif;font-style:italic;font-weight:700;font-size:46px;color:#f0cf8e}
.foot{position:absolute;left:0;right:0;top:1158px;display:flex;justify-content:center}
.wa{display:flex;align-items:center;gap:18px;color:#3b2314;border-radius:70px;padding:12px 40px 12px 28px;background:${GOLD};box-shadow:0 10px 24px rgba(0,0,0,.4)}
.wa svg{width:46px;height:46px}.wa .sep{width:2px;height:50px;background:rgba(59,35,20,.35)}.wa .l{font-size:20px;font-weight:700}.wa .num{font-size:38px;font-weight:900;line-height:1.08}
.cred{position:absolute;left:60px;right:60px;bottom:44px;text-align:center;font-size:14px;color:rgba(241,223,194,.6)}`;
const html=`<!doctype html><html><head><meta charset=utf-8><style>${css}</style></head><body>
<img class=logo src="${LOGO}"><div class=kick>${esc(p.chapeu||'').replace(/\|/g,'<br>')}</div>
<h1>${hl(p.titulo)}</h1>${p.sub?`<div class=sub>${esc(p.sub)}</div>`:''}
<div class=grid>${p.opcoes.map((o,i)=>`<div class=op><div class=in><img src="${img(o.foto)}" style="object-position:${o.pos||'50% 50%'}"><div class=sh></div>
 <div class=n>${i+1}</div><div class=tx><b>${esc(o.nome)}</b>${o.lugar?`<span>${esc(o.lugar)}</span>`:''}</div></div></div>`).join('')}</div>
<div class=ped>${esc(p.pedido||'Comente o número do seu destino')}</div>
<div class=foot><div class=wa>${WA}<div class=sep></div><div><div class=l>Planeje com a J&amp;B no WhatsApp</div><div class=num>${esc((MARCA.whatsapp||'').trim())}</div></div></div></div>
${p.creditos?`<div class=cred>${esc(p.creditos)}</div>`:''}<div class=frame></div></body></html>`;
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1350}});
 await pg.setContent(html,{waitUntil:'networkidle'});
 const av=await pg.evaluate(()=>[...document.querySelectorAll('h1,.sub,.ped')].filter(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().height>(e.tagName==='H1'?100:70)).map(e=>'AVISO: texto grande: '+e.textContent));
 const out=process.argv[2].replace(/\.json$/,'.png');await pg.screenshot({path:out});await b.close();console.log(out,av.length?av.join(' | '):'ok')})();
