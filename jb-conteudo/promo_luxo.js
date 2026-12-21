// Uso: node promo_luxo.js caminho/promo-luxo.json  -> PNG 1080x1920 (story) terminado em -luxo.png, ao lado do JSON
// Arte de PROMOÇÃO/PACOTE da J&B no estilo "luxo" (fundo creme com ondas douradas, foto larga com selo,
// detalhes com ícones em ladrilhos dourados, quadro de preços marrom com borda dourada, WhatsApp grande).
// Usa o mesmo JSON do promo.js, mais: "subtitulo":"Porto de Galinhas" (2ª linha dourada do título; sem ele,
// o título inteiro fica numa linha escura).
// Padrão oficial das promoções: tema dourado (usado quando o JSON não tem "tema").
// Valores, datas e texto legal vêm SEMPRE do material enviado pelo usuário (não invente nem altere preços).
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const {ICONES,WA,LOGO,MARCA,esc}=require('./render.js');
// Logo em marrom (pedido da agência para o estilo luxo): mesma forma do logo original, só a cor muda. "logo":"original" no JSON volta ao dourado.
const LOGO_MO='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'assets','logo-marrom-ouro.png')).toString('base64');
const LOGO_MARROM='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'assets','logo-marrom.png')).toString('base64');
const S=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC={...ICONES,
 calendario:S('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2"/>'),
 cama:S('<path d="M3 18.5V6.5M3 14h18v4.5M21 14v-2.5a3 3 0 0 0-3-3h-7V14"/><circle cx="7" cy="11" r="1.8"/>'),
 talheres:S('<path d="M7 3v7.5M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 10.5V21M16.5 21V3c-2.2 1.2-3.2 3.6-3.2 6.5v4h3.2"/>'),
 van:S('<path d="M3 16.5V8a2 2 0 0 1 2-2h10l4.5 5H21v5.5h-2M3 16.5h2.2M9.8 16.5h4.4M15 6v5h6"/><circle cx="7.5" cy="17" r="2.2"/><circle cx="16.5" cy="17" r="2.2"/>')};
const img=p=>'data:image/jpeg;base64,'+fs.readFileSync(path.resolve(__dirname,p)).toString('base64');
const GOLD='linear-gradient(180deg,#fbe7c2 0%,#e9c58c 45%,#c99a5b 100%)';
const css=`@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800;6..12,900&family=Playfair+Display:ital,wght@0,600;0,700;0,800;0,900;1,600;1,700&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;font-family:'Nunito Sans',sans-serif;color:#3b2314;position:relative;overflow:hidden;
 background:radial-gradient(ellipse at 50% 30%,#fffdf9 0,#fbf4ea 45%,#f3e4cf 100%)}
.wv{position:absolute;pointer-events:none}
.logo{position:absolute;top:26px;left:50%;width:250px;transform:translateX(-50%)}
.ln{position:absolute;height:2.5px;background:linear-gradient(90deg,rgba(185,138,80,0),#b98a50 30%,#b98a50 70%,rgba(185,138,80,0))}
.ph{position:absolute;left:36px;right:36px;top:278px;height:384px;border-radius:34px;overflow:hidden;border:5px solid #e3c08a;box-shadow:0 18px 40px rgba(110,70,35,.30)}
.ph img{width:100%;height:100%;object-fit:cover;filter:saturate(1.18) contrast(1.06) brightness(1.03)}
.ph .cred{position:absolute;left:22px;bottom:12px;font-size:15px;color:rgba(255,255,255,.92);text-shadow:0 1px 4px rgba(0,0,0,.6)}
.selo{position:absolute;right:42px;top:210px;width:252px;height:252px;border-radius:50%;padding:7px;background:${GOLD};box-shadow:0 16px 34px rgba(60,35,15,.42)}
.selo>div{width:100%;height:100%;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;
 background:radial-gradient(circle at 35% 30%,#7d4f2a 0,#4b2b17 75%);border:2px solid rgba(255,235,200,.55);color:#f6e3bf}
.selo small{font-size:25px;font-weight:800;letter-spacing:.22em;margin-left:.22em}
.selo b{font-family:'Playfair Display';font-style:italic;font-size:50px;line-height:1.05;font-weight:700;color:#f8e6c4}
.selo .st{font-size:24px;letter-spacing:.32em;margin-left:.32em;color:#e8c992;margin-top:6px}
.kick{position:absolute;left:0;right:0;top:674px;text-align:center;font-size:27px;font-weight:800;letter-spacing:.2em;color:#5a3620}
.t1{position:absolute;left:40px;right:40px;top:712px;text-align:center;font-family:'Playfair Display',serif;font-weight:900;font-size:96px;line-height:1.05;letter-spacing:-.01em}
.t2{position:absolute;left:40px;right:40px;top:818px;text-align:center;font-family:'Playfair Display',serif;font-style:italic;font-weight:700;font-size:84px;line-height:1.08;
 background:linear-gradient(180deg,#d2a464 0%,#a6743c 60%,#8a5b2e 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.reg{position:absolute;left:50%;top:922px;transform:translateX(-50%);padding:8px 64px;border-radius:50px;font-weight:800;font-size:38px;white-space:nowrap;
 background:${GOLD};border:2.5px solid #c49a66;box-shadow:0 8px 20px rgba(150,105,60,.28),inset 0 2px 0 rgba(255,255,255,.7)}
.det{position:absolute;left:54px;top:1010px;width:446px}
.d{display:flex;align-items:center;gap:22px;padding:11px 0;border-bottom:2px solid rgba(176,132,79,.4)}
.d .ic{flex:none;width:80px;height:72px;border-radius:20px;display:flex;align-items:center;justify-content:center;
 background:${GOLD};box-shadow:0 6px 14px rgba(150,105,60,.3),inset 0 2px 0 rgba(255,255,255,.7)}
.d .ic svg{width:42px;height:42px}
.d small{display:block;font-size:23px;font-weight:900;letter-spacing:.08em;text-transform:uppercase}
.d span{display:block;font-size:24px;font-weight:600;line-height:1.18}
.preco{position:absolute;left:524px;right:50px;top:1014px;border-radius:30px;padding:20px 24px 22px;
 background:linear-gradient(180deg,#5a3620,#3a2112);border:4px solid #d9b277;color:#fff;
 box-shadow:0 0 0 2px rgba(255,236,200,.45) inset,0 20px 40px rgba(60,35,15,.35),0 0 26px rgba(217,178,119,.45)}
.preco .apd{font-size:25px;font-weight:800;letter-spacing:.16em;color:#e8c992;margin-bottom:10px}
.pc{border:2px solid rgba(232,201,146,.7);border-radius:22px;padding:6px 22px 8px;margin-bottom:12px;background:rgba(255,255,255,.05)}
.pc .n{font-size:25px;font-weight:700;color:#f1e2c8}.pc .v{font-family:'Playfair Display';font-weight:800;font-size:56px;line-height:1.02;white-space:nowrap;font-variant-numeric:lining-nums}
.pc .o{font-size:22px;font-weight:700;color:#f1e2c8}
.base{font-size:21px;font-weight:900;text-align:center;letter-spacing:.05em;text-transform:uppercase;margin:4px 0 12px;white-space:nowrap}
.tot{text-align:center;border-radius:22px;padding:10px;background:${GOLD};color:#3b2314;box-shadow:inset 0 2px 0 rgba(255,255,255,.7)}
.tot b{display:block;font-family:'Playfair Display';font-size:52px;font-weight:900;line-height:1.05;font-variant-numeric:lining-nums;white-space:nowrap}.tot span{font-size:24px;font-weight:700}
.legal{position:absolute;left:60px;right:60px;top:1594px;font-size:18px;line-height:1.45;color:#4a3526;text-align:center}
.foot{position:absolute;left:0;right:0;top:1660px;display:flex;justify-content:center}
.wa{display:flex;align-items:center;gap:30px;color:#fff;border-radius:90px;padding:20px 76px 20px 60px;
 background:linear-gradient(180deg,#6b4124,#3e2312);border:4px solid #d9b277;box-shadow:0 0 0 2px rgba(255,236,200,.4) inset,0 16px 34px rgba(70,40,20,.38)}
.wa svg{width:76px;height:76px}.wa .sep{width:2.5px;height:84px;background:rgba(255,255,255,.45)}
.wa .l{font-size:31px;font-weight:600}.wa .num{font-size:62px;font-weight:800;line-height:1.08}
.cta{position:absolute;left:0;right:0;top:1838px;text-align:center;font-size:29px;font-weight:800;letter-spacing:.24em}`;
const ONDAS=`<svg class=wv style="left:0;top:0;width:560px;height:330px" viewBox="0 0 560 330"><defs><linearGradient id=g1 x1=0 y1=0 x2=1 y2=1><stop offset=0 stop-color="#f6dfb5"/><stop offset=.5 stop-color="#c8975a"/><stop offset=1 stop-color="#f3dcb2" stop-opacity="0"/></linearGradient></defs>
 <path d="M0 0H300C200 40 100 110 0 210Z" fill="rgba(233,205,160,.35)"/><path d="M0 210C120 110 250 40 420 0" fill="none" stroke="url(#g1)" stroke-width="4" opacity=".75"/><path d="M0 250C140 140 280 60 470 0" fill="none" stroke="url(#g1)" stroke-width="2.5" opacity=".7"/></svg>
<svg class=wv style="right:0;bottom:0;width:1080px;height:190px" viewBox="0 0 1080 300" preserveAspectRatio="none"><defs><linearGradient id=g2 x1=0 x2=1><stop offset=0 stop-color="#c39456" stop-opacity="0"/><stop offset=.45 stop-color="#c8975a"/><stop offset=1 stop-color="#f3dcb2"/></linearGradient></defs>
 <path d="M0 300C300 300 700 260 1080 140V300Z" fill="rgba(222,188,138,.45)"/><path d="M0 300C320 296 720 255 1080 120" fill="none" stroke="url(#g2)" stroke-width="6"/><path d="M160 300C440 290 800 260 1080 175" fill="none" stroke="url(#g2)" stroke-width="3" opacity=".7"/></svg>
<svg class=wv style="left:0;bottom:0;width:230px;height:200px" viewBox="0 0 300 260"><path d="M0 60C90 120 170 200 220 260H0Z" fill="rgba(222,188,138,.4)"/><path d="M0 40C100 110 180 190 235 260" fill="none" stroke="#c8975a" stroke-width="4" opacity=".8"/></svg>`;

// Tema "dourado" ("tema":"dourado" no JSON): fundo branco perolado com seda dourada, selo e quadro de preços dourados,
// cartões de preço claros e WhatsApp dourado com texto marrom. Logo com anel dourado e letras marrons.
const OURO='linear-gradient(180deg,#f7dc9a 0%,#e2b65e 35%,#c48a2c 70%,#e9c57a 100%)';
const CSS_DOURADO=`body{background:radial-gradient(ellipse at 50% 35%,#ffffff 0,#fbf8f3 50%,#f2ebe0 100%)}
.ln{background:linear-gradient(90deg,rgba(176,124,48,0),#b07c30 30%,#b07c30 70%,rgba(176,124,48,0))}
.ph{border-color:#d9a94e;box-shadow:0 18px 40px rgba(120,80,20,.28),0 0 0 3px #f6e0a8}
.selo{background:${OURO}}
.selo>div{background:radial-gradient(circle at 35% 25%,#f0c977 0,#c98f33 55%,#9a6420 100%);border:3px solid rgba(255,244,214,.85);color:#fffaf0}
.selo small{color:#fffaf0;text-shadow:0 2px 4px rgba(90,50,10,.4)}.selo b{color:#fffdf7;text-shadow:0 2px 6px rgba(90,50,10,.45)}.selo .st{color:#fffaf0}
.kick{color:#4a2a16}.t1{color:#3d200f}
.t2{background:linear-gradient(180deg,#e9bd5a 0%,#c58a2a 55%,#9b6418 100%);-webkit-background-clip:text;background-clip:text}
.reg{background:${OURO};border-color:#c79438;color:#3d200f}
.d{border-bottom-color:rgba(190,140,60,.45)}.d .ic{background:${OURO};color:#3d200f}
.preco{background:linear-gradient(180deg,#cf9a3e 0%,#c48a2c 40%,#dcae58 100%);border:4px solid #f3d790;color:#3d200f;box-shadow:0 0 0 2px rgba(255,248,225,.7) inset,0 20px 40px rgba(120,80,20,.3)}
.preco .apd{color:#fffaf0;text-shadow:0 1px 3px rgba(90,50,10,.4)}
.pc{background:linear-gradient(180deg,#fffdf8,#f7efe0);border:2px solid #f6e2b0;box-shadow:0 6px 14px rgba(120,80,20,.18)}
.pc .n,.pc .o{color:#3d200f}.pc .v{color:#3d200f}
.base{color:#fffaf0;text-shadow:0 1px 3px rgba(90,50,10,.45)}
.tot{background:linear-gradient(180deg,#fff9ec,#f3dfb2);border:2px solid #f6e2b0;box-shadow:0 6px 14px rgba(120,80,20,.2)}
.legal{color:#3d2a1c}
.wa{background:${OURO};border:4px solid #f3d790;color:#3d200f;box-shadow:0 0 0 2px rgba(255,248,225,.7) inset,0 16px 34px rgba(120,80,20,.32)}
.wa .sep{background:rgba(61,32,15,.45)}.wa .l{font-weight:800}
.cta{color:#3d200f}`;
const ONDAS_DOURADO=`<svg class=wv style="left:0;top:0;width:620px;height:330px" viewBox="0 0 620 330"><defs><linearGradient id=d1 x1=0 y1=0 x2=1 y2=1><stop offset=0 stop-color="#fff3cf"/><stop offset=.35 stop-color="#e2b65e"/><stop offset=.7 stop-color="#b9802a"/><stop offset=1 stop-color="#f7e3b0" stop-opacity="0"/></linearGradient></defs>
 <path d="M0 0H360C250 50 120 140 0 190Z" fill="url(#d1)" opacity=".85"/><path d="M0 230C140 120 290 40 480 0" fill="none" stroke="url(#d1)" stroke-width="5"/><path d="M0 270C160 150 320 60 560 0" fill="none" stroke="#e8c57c" stroke-width="2" opacity=".7"/></svg>
<svg class=wv style="right:0;bottom:0;width:400px;height:230px" viewBox="0 0 520 330"><defs><linearGradient id=d2 x1=0 y1=1 x2=1 y2=0><stop offset=0 stop-color="#f7e3b0" stop-opacity="0"/><stop offset=.3 stop-color="#b9802a"/><stop offset=.65 stop-color="#e2b65e"/><stop offset=1 stop-color="#fff3cf"/></linearGradient></defs>
 <path d="M520 330H150C290 290 420 200 520 110Z" fill="url(#d2)" opacity=".9"/><path d="M60 330C230 290 400 190 520 70" fill="none" stroke="url(#d2)" stroke-width="5"/><path d="M0 330C200 300 380 220 520 30" fill="none" stroke="#e8c57c" stroke-width="2" opacity=".7"/></svg>
<svg class=wv style="left:0;bottom:0;width:260px;height:180px" viewBox="0 0 260 180"><path d="M0 40C80 90 150 140 200 180H0Z" fill="#e9c57a" opacity=".55"/><path d="M0 20C90 80 160 130 215 180" fill="none" stroke="#c48a2c" stroke-width="3" opacity=".8"/></svg>`;
// "fotoExtra": N (px, opcional, a pedido da agência) aumenta a altura da foto e desce título, detalhes e preços na mesma medida.
const extra=n=>{n=+n||0;if(!n)return '';return `.ph{height:${384+n}px}.kick{top:${674+n}px}.t1{top:${712+n}px}.t2{top:${818+n}px}.reg{top:${922+n}px}.det{top:${1010+n}px}.preco{top:${1014+n}px}`};
function html(p){const D=(p.tema||'dourado')==='dourado';const sel=(p.selo||'').split(' ');return `<!doctype html><html><head><meta charset=utf-8><style>${css}${D?CSS_DOURADO:''}${extra(p.fotoExtra)}</style></head><body>${D?ONDAS_DOURADO:ONDAS}
<img class=logo src="${p.logo==='original'?LOGO:(D?LOGO_MO:LOGO_MARROM)}">
<div class=ph><img src="${img(p.foto)}" style="object-position:${p.fotoPos||'50% 50%'}">${p.credito?`<div class=cred>${esc(p.credito)}</div>`:''}</div>
${p.selo?`<div class=selo><div><small>${esc(sel[0].toUpperCase())}</small><b>${esc(sel.slice(1).join(' ').replace(/^./,c=>c.toUpperCase()))}</b><div class=st>★★★</div></div></div>`:''}
${p.chapeu?`<div class=kick><span>${esc(p.chapeu.toUpperCase())}</span></div>`:''}
<div class=t1>${esc(p.titulo)}</div>${p.subtitulo?`<div class=t2>${esc(p.subtitulo)}</div>`:''}${p.regime?`<div class=reg>${esc(p.regime)}</div>`:''}
<div class=det>${p.detalhes.map(d=>`<div class=d><div class=ic>${IC[d.icone]||''}</div><div><small>${esc(d.t)}</small><span>${esc(d.d)}</span></div></div>`).join('')}</div>
<div class=preco>${p.aPartirDe?`<div class=apd>A PARTIR DE</div>`:''}${p.parcelas.map(x=>`<div class=pc><div class=n>${esc(x.n)}</div><div class=v>${esc(x.v)}</div><div class=o>${esc(x.obs||'')}</div></div>`).join('')}
${p.base?`<div class=base>${esc(p.base)}</div>`:''}${p.total?`<div class=tot><b>${esc(p.total)}</b><span>${esc(p.totalObs||'')}</span></div>`:''}</div>
${p.legal?`<div class=legal>${esc(p.legal)}</div>`:''}
<div class=foot><div class=wa>${WA}<div class=sep></div><div><div class=l>Garanta a sua vaga no WhatsApp</div><div class=num>${esc((MARCA.whatsapp||'').trim())}</div></div></div></div>
<div class=cta><span>${esc(p.cta||'CHAME A J&B E RESERVE')}</span></div></body></html>`;}
module.exports={OURO,ONDAS_DOURADO,LOGO_MO};
if(require.main===module)(async()=>{const f=path.resolve(process.argv[2]);const p=JSON.parse(fs.readFileSync(f,'utf8'));
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});
 await pg.setContent(html(p),{waitUntil:'networkidle'});await pg.evaluate(()=>document.fonts.ready);
 const av=await pg.evaluate(()=>{const q=s=>document.querySelector(s),r=s=>q(s).getBoundingClientRect();
  const linha=(x,y,w)=>{const e=document.createElement('div');e.className='ln';e.style.left=x+'px';e.style.top=y+'px';e.style.width=w+'px';document.body.appendChild(e)};
  // linhas douradas ao lado do texto "CONSULTORIA" do logo (~73% da altura do logo), do chapéu e do CTA
  const lg=r('.logo'),yl=lg.top+lg.height*0.735;linha(lg.left-104,yl,88);linha(lg.right+16,yl,88);
  [['.kick span',24,110],['.cta span',26,90]].forEach(([s,g,w])=>{const e=q(s);if(!e)return;const c=e.getBoundingClientRect(),y=c.top+c.height/2-1;linha(c.left-g-w,y,w);linha(c.right+g,y,w)});
  const o=[];const bt=Math.max(r('.det').bottom,r('.preco').bottom);
  if(q('.reg')&&r('.reg').bottom>r('.det').top-6)o.push('AVISO: título/regime invadem os detalhes');
  if(q('.legal')&&bt>r('.legal').top-8)o.push('AVISO: detalhes/preço invadem o texto legal');
  if(q('.legal')&&r('.legal').bottom>r('.foot').top-8)o.push('AVISO: texto legal invade o WhatsApp');
  document.querySelectorAll('.t1,.t2,.pc .v,.tot b,.base').forEach(e=>{if(e.scrollWidth>e.clientWidth+1)o.push('AVISO: não cabe: '+e.textContent)});return o});
 const out=f.replace(/(-luxo)?\.json$/,'-luxo.png');await pg.screenshot({path:out});await b.close();console.log(out,av.join(' | ')||'ok');})();
