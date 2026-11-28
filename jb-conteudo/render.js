// Uso: node render.js caminho/post.json  -> gera PNG 1080x1920 ao lado do JSON
// post.json: {"tipo":"dica"|"curiosidade", "tag":"opcional", "titulo":"texto com *destaque*",
//   dica: "itens":[{"t":"...","d":"..."}] (3 itens)   curiosidade: "numero":"opcional", "texto":"..."
//   "cta":"SALVE PARA LEMBRAR"}
// Layout claro (bege/areia + marrom), com logo e WhatsApp da agência (assets/marca.json) em todas as artes.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const d64=f=>fs.readFileSync(path.join(__dirname,'assets',f)).toString('base64');
const LOGO='data:image/png;base64,'+d64('logo-marrom.png');
const MARCA=JSON.parse(fs.readFileSync(path.join(__dirname,'assets','marca.json'),'utf8'));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const hl=s=>esc(s).replace(/\*(.+?)\*/g,'<span class="hi">$1</span>');
const WA=`<svg viewBox="0 0 32 32" width="46" height="46"><path fill="currentColor" d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.8-1.6l-.4-.2-3.8 1.2 1.2-3.7-.3-.4c-1.1-1.7-1.7-3.8-1.7-5.9C5.2 10 10 5.3 16 5.3S26.8 10 26.8 15.8 22 26.4 16 26.4zm5.9-7.8c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.9 8.9 0 0 1-4.4-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.5 1.1 2.9 1.2 3.1 2.1 3.2 5.1 4.5c1.9.8 2.6.9 3.6.7.6-.1 1.9-.8 2.1-1.5s.3-1.4.2-1.5-.3-.2-.6-.3z"/></svg>`;
const css=`@import url('https://fonts.googleapis.com/css2?family=Urbanist:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;1,600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
:root{--bg1:#f8ebe0;--bg2:#f1dccb;--ink:#3f2416;--brown:#7a4a2b;--soft:#8d6a55;--line:#b08a72;--card:#fbf3ec}
body{width:1080px;height:1920px;font-family:Urbanist,sans-serif;color:var(--ink);position:relative;overflow:hidden;display:flow-root;
 background:radial-gradient(ellipse at 15% 0%,#fdf5ee 0,transparent 55%),linear-gradient(180deg,var(--bg1),var(--bg2))}
.leaf{position:absolute;top:-80px;left:-120px;width:520px;height:520px;border-radius:50%;
 background:radial-gradient(circle,rgba(122,74,43,.10),transparent 65%);filter:blur(10px)}
.logo{display:block;margin:120px auto 0;width:240px;position:relative}
.wrap{position:absolute;left:90px;right:90px;top:440px}
.tag{display:table;margin:0 auto;padding:16px 48px;border:2px solid var(--line);border-radius:60px;
 font-weight:700;letter-spacing:.16em;font-size:30px;color:var(--ink);text-transform:uppercase}
h1{font-family:'Playfair Display',serif;font-weight:600;line-height:1.08;text-align:center;margin:44px 0 26px;color:var(--ink);font-variant-numeric:lining-nums}
.hi{font-style:italic;color:var(--brown)}
.rule{display:flex;align-items:center;justify-content:center;gap:18px;margin:0 auto 54px}
.rule i{width:70px;height:2px;background:var(--line)}.rule b{width:10px;height:10px;border-radius:50%;background:var(--brown)}
.card{background:var(--card);border:2px solid #e3cdbd;border-radius:44px;padding:46px 46px 10px}
.item{display:flex;gap:30px;margin-bottom:40px;align-items:flex-start}
.n{flex:none;width:76px;height:76px;border-radius:50%;background:var(--brown);color:#fff;font-family:'Playfair Display';
 font-size:42px;display:flex;align-items:center;justify-content:center;font-variant-numeric:lining-nums}
.t{font-size:42px;font-weight:700;line-height:1.15;color:var(--ink)}.d{font-size:32px;font-weight:500;line-height:1.35;margin-top:10px;color:var(--soft)}
.big{font-family:'Playfair Display';font-size:240px;line-height:1;color:var(--brown);text-align:center;font-variant-numeric:lining-nums}
.txt{font-size:44px;font-weight:500;line-height:1.45;text-align:center;color:var(--ink)}
.foot{position:absolute;left:90px;right:90px;bottom:150px;text-align:center}
.wa{display:flex;align-items:center;justify-content:center;gap:20px;background:var(--brown);color:#fff;border-radius:70px;padding:26px 40px}
.wa .l{font-size:26px;font-weight:500;letter-spacing:.04em;opacity:.9;text-align:left}.wa .num{font-size:44px;font-weight:700;letter-spacing:.02em;text-align:left}
.cta{margin-top:30px;font-size:28px;letter-spacing:.14em;color:var(--brown);font-weight:700}`;
function html(p){let body;
 if(p.tipo==='dica'){body=`<h1 style="font-size:${p.titulo.length>45?76:88}px">${hl(p.titulo)}</h1><div class=rule><i></i><b></b><i></i></div><div class=card>`+
  p.itens.map((x,i)=>`<div class=item><div class=n>${i+1}</div><div><div class=t>${esc(x.t)}</div><div class=d>${esc(x.d)}</div></div></div>`).join('')+`</div>`;}
 else{body=`<h1 style="font-size:${p.titulo.length>50?76:88}px">${hl(p.titulo)}</h1><div class=rule><i></i><b></b><i></i></div><div class=card style="padding:50px 54px 56px">`+
  (p.numero?`<div class=big>${esc(p.numero)}</div>`:'')+`<p class=txt style="margin-top:${p.numero?30:0}px">${hl(p.texto)}</p></div>`;}
 const num=(MARCA.whatsapp||'').trim();
 const wa=num?`<div class=wa>${WA}<div><div class=l>WhatsApp</div><div class=num>${esc(num)}</div></div></div>`
  :`<div class=wa>${WA}<div class=num style="font-size:38px">${esc(MARCA.whatsapp_rotulo||'Fale com a J&B no WhatsApp')}</div></div>`;
 return `<!doctype html><html><head><meta charset=utf-8><style>${css}</style></head><body><img class=logo src="${LOGO}">
 <div class=wrap><div class=tag>${esc(p.tag||(p.tipo==='dica'?'Dica da consultora':'Você sabia?'))}</div>${body}</div>
 <div class=foot>${wa}<div class=cta>${esc(p.cta||'SALVE PARA LEMBRAR')}</div></div></body></html>`;}
(async()=>{const f=path.resolve(process.argv[2]);const p=JSON.parse(fs.readFileSync(f,'utf8'));
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});
 await pg.setContent(html(p),{waitUntil:'networkidle'});await pg.evaluate(()=>document.fonts.ready);
 // checa se o conteúdo invade o rodapé (WhatsApp + CTA)
 const r=await pg.evaluate(()=>[document.querySelector('.wrap').getBoundingClientRect().bottom,document.querySelector('.foot').getBoundingClientRect().top]);
 const out=f.replace(/\.json$/,'.png');await pg.screenshot({path:out});await b.close();
 const avisos=[];if(r[0]>r[1]-50)avisos.push('AVISO: texto longo demais, encurte (bottom='+Math.round(r[0])+', limite='+Math.round(r[1]-50)+')');
 if(!(MARCA.whatsapp||'').trim())avisos.push('AVISO: número de WhatsApp vazio em assets/marca.json');
 console.log(out,avisos.length?avisos.join(' | '):'ok');})();
