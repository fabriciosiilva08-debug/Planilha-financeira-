// Uso: node promo.js caminho/promo.json  -> PNG 1080x1920 (story) ao lado do JSON
// Arte de PROMOÇÃO/PACOTE no layout champanhe/dourado da J&B (logo original + WhatsApp).
// promo.json: {"selo":"Super promoção","foto":"assets/...jpg","chapeu":"Porto de Galinhas • PE",
//   "titulo":"The Westin *Porto de Galinhas*","regime":"All Inclusive",
//   "detalhes":[{"icone":"aviao","t":"Aéreo","d":"..."}],   (ícones: aviao, calendario, cama, talheres, van + os do render.js)
//   "fotoPos":"50% 40%" (opcional: enquadramento da foto),
//   "aPartirDe":true,"parcelas":[{"n":"12x de","v":"R$ 832,91","obs":"no cartão"}],
//   "base":"Preço por pessoa em apto duplo","total":"R$ 9.995,00","totalObs":"por pessoa",
//   "legal":"Cotação realizada em ...","credito":"Foto ilustrativa: ... / Unsplash"}
// Valores e condições vêm SEMPRE do material enviado pelo usuário (não invente preços).
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const {ICONES,WA,LOGO,MARCA,esc,hl}=require('./render.js');
const S=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC={...ICONES,
 calendario:S('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2"/>'),
 cama:S('<path d="M3 18.5V6.5M3 14h18v4.5M21 14v-2.5a3 3 0 0 0-3-3h-7V14"/><circle cx="7" cy="11" r="1.8"/>'),
 talheres:S('<path d="M7 3v7.5M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 10.5V21M16.5 21V3c-2.2 1.2-3.2 3.6-3.2 6.5v4h3.2"/>'),
 van:S('<path d="M3 16.5V8a2 2 0 0 1 2-2h10l4.5 5H21v5.5h-2M3 16.5h2.2M9.8 16.5h4.4M15 6v5h6"/><circle cx="7.5" cy="17" r="2.2"/><circle cx="16.5" cy="17" r="2.2"/>')};
const img=p=>'data:image/jpeg;base64,'+fs.readFileSync(path.resolve(__dirname,p)).toString('base64');
const css=`@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800;6..12,900&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600;1,700&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
:root{--ink:#3b2314;--brown:#5a3620;--soft:#5e4636;--line:rgba(176,132,79,.45)}
body{width:1080px;height:1920px;font-family:'Nunito Sans',sans-serif;color:var(--ink);position:relative;overflow:hidden;
 background:radial-gradient(ellipse at 50% 0%,#f3e2cc 0,transparent 60%),linear-gradient(160deg,#e9cfae 0%,#c99f74 45%,#e7cba8 75%,#b98d62 100%)}
.frame{position:absolute;inset:34px;border-radius:46px;padding:4px;background:linear-gradient(135deg,#f6e6c8,#c39760 30%,#f3ddb4 55%,#b5844f 80%,#ecd3a6)}
.paper{position:absolute;inset:4px;border-radius:42px;overflow:hidden;background:radial-gradient(ellipse at 50% 18%,#fffcf7 0,#fbf3e8 40%,transparent 75%),linear-gradient(180deg,#fbf4ea 0%,#f6e9d8 60%,#eedcc3 100%)}
.logo{position:absolute;top:62px;left:50%;width:190px;transform:translateX(-50%)}
.ph{position:absolute;left:78px;right:78px;top:262px;height:380px;border-radius:34px;overflow:hidden;border:4px solid #e2c393;box-shadow:0 18px 40px rgba(110,70,35,.28)}
.ph img{width:100%;height:100%;object-fit:cover}
.ph .fade{position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,rgba(40,24,12,.45))}
.ph .cred{position:absolute;right:18px;bottom:12px;font-size:15px;color:rgba(255,255,255,.85)}
.selo{position:absolute;right:50px;top:206px;width:224px;height:224px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;
 background:radial-gradient(circle at 35% 30%,#8a5b2e 0,#5a3620 70%);border:5px solid #e8c992;box-shadow:0 14px 30px rgba(60,35,15,.4);color:#f6e3bf;transform:rotate(8deg)}
.selo small{font-size:20px;font-weight:900;letter-spacing:.2em}.selo b{font-family:'Playfair Display';font-style:italic;font-size:38px;line-height:1;font-weight:700}
.selo .st{font-size:18px;letter-spacing:.3em;color:#e8c992;margin-top:4px}
.head{position:absolute;left:90px;right:90px;top:672px;text-align:center}
.kick{font-size:24px;font-weight:800;letter-spacing:.22em;text-transform:uppercase;color:var(--brown)}
h1{font-family:'Playfair Display',serif;font-weight:800;font-size:70px;line-height:1.02;margin-top:10px}
.hi{font-style:italic;font-weight:700;background:linear-gradient(180deg,#c39456,#8a5b2e);-webkit-background-clip:text;background-clip:text;color:transparent}
.reg{display:inline-block;margin-top:18px;padding:10px 40px;border-radius:50px;font-weight:900;font-size:28px;letter-spacing:.08em;color:var(--ink);
 background:linear-gradient(180deg,#f7e6cb,#ddbb8d);border:2.5px solid #c49a66}
.cols{position:absolute;left:78px;right:78px;top:968px;display:flex;gap:26px}
.det{flex:1.12;border-top:2px solid var(--line)}
.d{display:flex;align-items:center;gap:18px;padding:13px 0;border-bottom:2px solid var(--line)}
.d .ic{flex:none;width:72px;height:72px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#fbeedb 0,#e8cda6 55%,#d3ad7c 100%);box-shadow:0 5px 12px rgba(150,105,60,.22)}
.d .ic svg{width:40px;height:40px}
.d small{display:block;font-size:19px;font-weight:900;letter-spacing:.14em;color:#8a5b2e;text-transform:uppercase}
.d span{display:block;font-size:24px;font-weight:700;line-height:1.2;color:var(--ink)}
.preco{flex:1;border-radius:30px;padding:22px 24px;background:linear-gradient(180deg,#5a3620,#3b2314);color:#fff;border:3px solid #d6b07c;box-shadow:0 16px 34px rgba(60,35,15,.32);display:flex;flex-direction:column;gap:12px}
.preco .apd{font-size:22px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#e8c992}
.pc{background:rgba(255,255,255,.08);border:1.5px solid rgba(232,201,146,.5);border-radius:20px;padding:12px 16px}
.pc .n{font-size:22px;font-weight:800;color:#f1d9ad}.pc .v{font-family:'Playfair Display';font-weight:800;font-size:54px;line-height:1;white-space:nowrap;font-variant-numeric:lining-nums}
.pc .o{font-size:19px;font-weight:700;color:#e8d3b3}
.base{font-size:19px;font-weight:800;text-align:center;letter-spacing:.06em;text-transform:uppercase;color:#f1d9ad;line-height:1.25}
.tot{text-align:center;border-radius:18px;padding:10px;background:linear-gradient(180deg,#f7e6cb,#ddbb8d);color:var(--ink)}
.tot b{font-family:'Playfair Display';font-size:40px;font-weight:800;font-variant-numeric:lining-nums}.tot span{display:block;font-size:18px;font-weight:800}
.legal{position:absolute;left:96px;right:96px;bottom:318px;font-size:17px;line-height:1.4;color:#7a6250;text-align:center}
.foot{position:absolute;left:0;right:0;bottom:150px;display:flex;justify-content:center}
.wa{display:flex;align-items:center;gap:24px;color:#fff;border-radius:80px;padding:20px 52px 20px 38px;background:linear-gradient(180deg,#7a4c2c,#4b2b18);border:3px solid #d6b07c;box-shadow:0 12px 30px rgba(70,40,20,.35)}
.wa svg{width:54px;height:54px}.wa .sep{width:2px;height:64px;background:rgba(255,255,255,.45)}.wa .l{font-size:27px;font-weight:600}.wa .num{font-size:48px;font-weight:800;line-height:1.1}
.cta{position:absolute;left:0;right:0;bottom:84px;text-align:center;font-size:26px;font-weight:800;letter-spacing:.2em;color:var(--ink)}`;
function html(p){return `<!doctype html><html><head><meta charset=utf-8><style>${css}</style></head><body>
<div class=frame><div class=paper></div></div><img class=logo src="${LOGO}">
<div class=ph><img src="${img(p.foto)}" style="object-position:${p.fotoPos||'50% 50%'}"><div class=fade></div>${p.credito?`<div class=cred>${esc(p.credito)}</div>`:''}</div>
${p.selo?`<div class=selo><small>${esc(p.selo.split(' ')[0].toUpperCase())}</small><b>${esc(p.selo.split(' ').slice(1).join(' '))}</b><div class=st>★★★</div></div>`:''}
<div class=head>${p.chapeu?`<div class=kick>${esc(p.chapeu)}</div>`:''}<h1>${hl(p.titulo)}</h1>${p.regime?`<div class=reg>${esc(p.regime)}</div>`:''}</div>
<div class=cols><div class=det>${p.detalhes.map(d=>`<div class=d><div class=ic>${IC[d.icone]||''}</div><div><small>${esc(d.t)}</small><span>${esc(d.d)}</span></div></div>`).join('')}</div>
<div class=preco>${p.aPartirDe?`<div class=apd>A partir de</div>`:''}${p.parcelas.map(x=>`<div class=pc><div class=n>${esc(x.n)}</div><div class=v>${esc(x.v)}</div><div class=o>${esc(x.obs||'')}</div></div>`).join('')}
${p.base?`<div class=base>${esc(p.base)}</div>`:''}${p.total?`<div class=tot><b>${esc(p.total)}</b><span>${esc(p.totalObs||'')}</span></div>`:''}</div></div>
${p.legal?`<div class=legal>${esc(p.legal)}</div>`:''}
<div class=foot><div class=wa>${WA}<div class=sep></div><div><div class=l>Garanta a sua vaga no WhatsApp</div><div class=num>${esc((MARCA.whatsapp||'').trim())}</div></div></div></div>
<div class=cta>${esc(p.cta||'CHAME A J&B E RESERVE')}</div></body></html>`;}
(async()=>{const f=path.resolve(process.argv[2]);const p=JSON.parse(fs.readFileSync(f,'utf8'));
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});
 await pg.setContent(html(p),{waitUntil:'networkidle'});await pg.evaluate(()=>document.fonts.ready);
 const av=await pg.evaluate(()=>{const o=[];const r=s=>document.querySelector(s).getBoundingClientRect();
  if(r('.head').bottom>r('.cols').top-10)o.push('AVISO: título invade os detalhes');
  if(r('.cols').bottom>r('.legal').top-10)o.push('AVISO: detalhes/preço invadem o texto legal');
  if(r('.legal').bottom>r('.foot').top-10)o.push('AVISO: texto legal invade o WhatsApp');
  document.querySelectorAll('.pc .v').forEach(e=>{if(e.scrollWidth>e.clientWidth+1)o.push('AVISO: valor não cabe: '+e.textContent)});return o});
 const out=f.replace(/\.json$/,'.png');await pg.screenshot({path:out});await b.close();console.log(out,av.join(' | ')||'ok');})();
