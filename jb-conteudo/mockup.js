// Uso: node mockup.js caminho/depoimentos.json  -> gera PNG ao lado do JSON
// Mockup de iPhone com depoimentos REAIS de clientes, no visual champanhe/dourado da J&B.
// depoimentos.json: {"formato":"feed"|"story", "chapeu":"opcional", "titulo":"texto com *destaque*",
//   "depoimentos":[{"nome":"...","info":"destino/data (opcional)","texto":"...","estrelas":5}] (2 ou 3),
//   "cta":"SALVE PARA LEMBRAR"}
// NUNCA invente depoimentos: use só textos enviados pelo usuário, com autorização do cliente.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const d64=f=>fs.readFileSync(path.join(__dirname,'assets',f)).toString('base64');
const LOGO='data:image/png;base64,'+d64('logo.png');
const MARCA=JSON.parse(fs.readFileSync(path.join(__dirname,'assets','marca.json'),'utf8'));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const hl=s=>esc(s).replace(/\*(.+?)\*/g,'<span class="hi">$1</span>');
const WA=`<svg viewBox="0 0 32 32" width="44" height="44"><path fill="currentColor" d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.8-1.6l-.4-.2-3.8 1.2 1.2-3.7-.3-.4c-1.1-1.7-1.7-3.8-1.7-5.9C5.2 10 10 5.3 16 5.3S26.8 10 26.8 15.8 22 26.4 16 26.4zm5.9-7.8c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.9 8.9 0 0 1-4.4-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.5 1.1 2.9 1.2 3.1 2.1 3.2 5.1 4.5c1.9.8 2.6.9 3.6.7.6-.1 1.9-.8 2.1-1.5s.3-1.4.2-1.5-.3-.2-.6-.3z"/></svg>`;
const STAR=`<svg viewBox="0 0 24 24"><path fill="currentColor" d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>`;
const css=`@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
:root{--ink:#3b2314;--brown:#5a3620;--soft:#5e4636}
body{width:1080px;font-family:'Nunito Sans',sans-serif;color:var(--ink);position:relative;overflow:hidden;
 background:radial-gradient(ellipse at 50% 0%,#f3e2cc 0,transparent 60%),linear-gradient(160deg,#e9cfae 0%,#c99f74 45%,#e7cba8 75%,#b98d62 100%)}
.frame{position:absolute;inset:26px;border-radius:40px;padding:4px;background:linear-gradient(135deg,#f6e6c8,#c39760 30%,#f3ddb4 55%,#b5844f 80%,#ecd3a6)}
.paper{position:absolute;inset:4px;border-radius:36px;overflow:hidden;
 background:radial-gradient(ellipse at 50% 18%,#fffcf7 0,#fbf3e8 40%,transparent 75%),linear-gradient(180deg,#fbf4ea 0%,#f6e9d8 60%,#eedcc3 100%)}
.wave{position:absolute;left:0;right:0;bottom:0;width:100%;height:220px}
.head{position:absolute;left:74px;top:60px;width:430px}
.logo{width:150px;display:block;margin-bottom:34px}
.kick{font-size:22px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--brown);margin-bottom:12px}
h1{font-family:'Playfair Display',serif;font-weight:700;font-size:68px;line-height:1.05;color:var(--ink)}
.hi{font-style:italic;font-weight:600;background:linear-gradient(180deg,#c39456,#8a5b2e);-webkit-background-clip:text;background-clip:text;color:transparent}
.sw{display:block;width:300px;height:24px;margin:10px 0 26px}
.lead{font-size:28px;font-weight:600;line-height:1.4;color:var(--soft)}
.stars5{display:flex;gap:6px;color:#c8974f;margin-top:26px}.stars5 svg{width:40px;height:40px}
/* iPhone */
.phone{position:absolute;right:66px;top:56px;width:470px;height:960px;border-radius:78px;padding:14px;
 background:linear-gradient(145deg,#d9c3a3,#8f6a45 40%,#e9d6b8 60%,#7b5838);box-shadow:0 40px 70px rgba(70,40,20,.35),0 10px 20px rgba(70,40,20,.25)}
.bezel{width:100%;height:100%;border-radius:66px;background:#141010;padding:12px}
.screen{position:relative;width:100%;height:100%;border-radius:56px;overflow:hidden;background:linear-gradient(180deg,#fdf8f1,#f4e8d8)}
.island{position:absolute;top:16px;left:50%;transform:translateX(-50%);width:120px;height:34px;border-radius:20px;background:#0d0b0b;z-index:3}
.status{display:flex;justify-content:space-between;padding:20px 34px 0;font-size:19px;font-weight:800;color:var(--ink)}
.apphead{display:flex;align-items:center;gap:14px;padding:30px 26px 18px;border-bottom:1.5px solid rgba(176,132,79,.35)}
.apphead .av{width:58px;height:58px;border-radius:50%;background:#fff;border:2px solid #d6b07c;display:flex;align-items:center;justify-content:center;overflow:hidden}
.apphead .av img{width:46px}
.apphead b{display:block;font-size:22px}.apphead span{font-size:16px;color:var(--soft);font-weight:600}
.list{padding:18px 18px 0;display:flex;flex-direction:column;gap:16px}
.card{background:#fff;border-radius:26px;padding:20px 22px;box-shadow:0 6px 16px rgba(120,80,40,.12);border:1.5px solid #efe0cb}
.top{display:flex;align-items:center;gap:12px}
.ini{width:48px;height:48px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px;color:#fff;
 background:linear-gradient(180deg,#c39456,#8a5b2e)}
.nm{font-size:20px;font-weight:800;line-height:1.1}.inf{font-size:15px;color:var(--soft);font-weight:600}
.st{display:flex;gap:2px;color:#c8974f;margin:12px 0 8px}.st svg{width:22px;height:22px}
.tx{font-size:19px;line-height:1.38;font-weight:600;color:#3f2a1c}
.ph .tx,.ph .nm{color:#a88a6e;font-style:italic}
.foot{position:absolute;left:74px;bottom:96px;display:flex}
.wa{display:flex;align-items:center;gap:18px;color:#fff;border-radius:70px;padding:14px 40px 14px 28px;
 background:linear-gradient(180deg,#7a4c2c,#4b2b18);border:2.5px solid #d6b07c;box-shadow:0 12px 30px rgba(70,40,20,.35)}
.wa .sep{width:2px;height:52px;background:rgba(255,255,255,.45)}.wa .l{font-size:21px;font-weight:600}.wa .num{font-size:38px;font-weight:800;line-height:1.1}
.cta{position:absolute;left:74px;bottom:48px;font-size:22px;letter-spacing:.2em;color:var(--ink);font-weight:800}`;
function html(p){
 const ini=n=>n.replace(/[\[\]]/g,'').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase()||'?';
 const cards=p.depoimentos.map(d=>{const ph=/^\[.*\]$/.test(d.texto.trim());return `<div class="card${ph?' ph':''}"><div class=top><div class=ini>${ph?'?':esc(ini(d.nome))}</div><div><div class=nm>${esc(d.nome)}</div>${d.info?`<div class=inf>${esc(d.info)}</div>`:''}</div></div>
  <div class=st>${STAR.repeat(Math.max(0,Math.min(5,d.estrelas||5)))}</div><div class=tx>${esc(d.texto)}</div></div>`}).join('');
 const num=(MARCA.whatsapp||'').trim();
 return `<!doctype html><html><head><meta charset=utf-8><style>${css}</style></head><body style="height:${p.H}px"><div class=frame><div class=paper>
 <svg class=wave viewBox="0 0 1000 300" preserveAspectRatio="none"><defs><linearGradient id=g x1=0 x2=1><stop offset=0 stop-color="#c3955c"/><stop offset=.5 stop-color="#f1d9ad"/><stop offset=1 stop-color="#b9864f"/></linearGradient></defs>
 <path d="M0 60 C250 120 520 0 1000 50 L1000 300 L0 300z" fill="rgba(226,196,156,.38)"/><path d="M0 60 C250 120 520 0 1000 50" fill="none" stroke="url(#g)" stroke-width="5"/></svg></div></div>
 <div class=head><img class=logo src="${LOGO}">${p.chapeu?`<div class=kick>${esc(p.chapeu)}</div>`:''}<h1>${hl(p.titulo)}</h1>
 <svg class=sw viewBox="0 0 300 24"><path d="M4 18 C90 4 210 2 296 14" fill="none" stroke="#5a3620" stroke-width="4" stroke-linecap="round"/></svg>
 ${p.subtitulo?`<p class=lead>${esc(p.subtitulo)}</p>`:''}<div class=stars5>${STAR.repeat(5)}</div></div>
 <div class=phone><div class=bezel><div class=screen><div class=island></div><div class=status><span>9:41</span><span>●●● ▮</span></div>
 <div class=apphead><div class=av><img src="${LOGO}"></div><div><b>J&amp;B Consultoria</b><span>Avaliações de clientes</span></div></div>
 <div class=list>${cards}</div></div></div></div>
 <div class=foot><div class=wa>${WA}<div class=sep></div><div><div class=l>Fale com a gente no WhatsApp</div><div class=num>${esc(num)}</div></div></div></div>
 <div class=cta>${esc(p.cta||'SALVE PARA LEMBRAR')}</div></body></html>`;}
(async()=>{const f=path.resolve(process.argv[2]);const p=JSON.parse(fs.readFileSync(f,'utf8'));p.H=p.formato==='story'?1920:1350;
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:p.H}});
 await pg.setContent(html(p),{waitUntil:'networkidle'});await pg.evaluate(()=>document.fonts.ready);
 const r=await pg.evaluate(()=>{const s=document.querySelector('.screen').getBoundingClientRect(),l=document.querySelector('.list').getBoundingClientRect(),
  h=document.querySelector('.head').getBoundingClientRect(),w=document.querySelector('.foot').getBoundingClientRect();return [l.bottom,s.bottom,h.bottom,w.top]});
 const out=f.replace(/\.json$/,'.png');await pg.screenshot({path:out});await b.close();
 const av=[];if(r[0]>r[1]-20)av.push('AVISO: depoimentos não cabem na tela do iPhone, encurte');if(r[2]>r[3]-30)av.push('AVISO: título/subtítulo invadem o rodapé');
 if(p.depoimentos.some(d=>/^\[.*\]$/.test(d.texto.trim())))av.push('MODELO: há depoimentos de exemplo; troque pelos reais antes de postar');
 console.log(out,av.length?av.join(' | '):'ok');})();
