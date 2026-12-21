// Uso: node render.js caminho/post.json  -> gera PNG 1080x1920 ao lado do JSON
// post.json: {"tipo":"dica"|"curiosidade", "tag":"opcional", "chapeu":"opcional (linha pequena acima do título)",
//   "titulo":"texto com *destaque*",
//   dica: "itens":[{"t":"...","d":"...","icone":"opcional"}] (3 itens)
//   curiosidade: "numero":"opcional", "texto":"..."
//   "cta":"SALVE PARA LEMBRAR", "formato":"feed" (opcional: 1080x1350 para o feed; sem ele, story 1080x1920)
//   "foto":"assets/fotos/stories/x.jpg" (opcional, só story: foto com moldura dourada no topo), "fotoPos":"50% 50%",
//   "fotoCredito":"Foto: Nome / Unsplash"}
// Ícones disponíveis: mala, moedas, alerta, aviao, passaporte, relogio, cartao, remedio, tomada,
//   mapa, documento, check, lua, camera, globo. Sem ícone, o círculo mostra o número do item.
// Layout champanhe/dourado com moldura, logo ORIGINAL da J&B (assets/logo.png, sem alteração)
// e WhatsApp da agência (assets/marca.json) em todas as artes.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const d64=f=>fs.readFileSync(path.join(__dirname,'assets',f)).toString('base64');
const LOGO='data:image/png;base64,'+d64('logo.png');
const MARCA=JSON.parse(fs.readFileSync(path.join(__dirname,'assets','marca.json'),'utf8'));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const hl=s=>esc(s).replace(/\*(.+?)\*/g,'<span class="hi">$1</span>');
const S=(d)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICONES={
 mala:S('<rect x="3" y="7.5" width="18" height="12.5" rx="2.2"/><path d="M9 7.5V5.2A1.2 1.2 0 0 1 10.2 4h3.6A1.2 1.2 0 0 1 15 5.2v2.3M7.5 7.5V20M16.5 7.5V20"/>'),
 moedas:S('<ellipse cx="12" cy="6" rx="7" ry="2.6"/><path d="M5 6v4c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6M5 10v4c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-4M5 14v4c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-4"/>'),
 alerta:S('<path d="M12 3.5 2.8 19.5h18.4z"/><path d="M12 9.5v4.6"/><circle cx="12" cy="16.8" r=".6" fill="currentColor"/>'),
 aviao:S('<path d="M21 15.5v-1.8l-7.5-4.6V4.2a1.5 1.5 0 0 0-3 0v4.9L3 13.7v1.8l7.5-2.3v4.6l-2 1.5v1.4l3.5-1 3.5 1v-1.4l-2-1.5v-4.6z"/>'),
 passaporte:S('<rect x="5" y="3" width="14" height="18" rx="1.8"/><circle cx="12" cy="10.5" r="3.4"/><path d="M8.6 10.5h6.8M12 7.1c1 1 1.4 2.2 1.4 3.4s-.4 2.4-1.4 3.4c-1-1-1.4-2.2-1.4-3.4s.4-2.4 1.4-3.4M9 17h6"/>'),
 relogio:S('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
 cartao:S('<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M2.5 9.5h19M6 14.5h4"/>'),
 remedio:S('<rect x="3.2" y="8.6" width="17.6" height="6.8" rx="3.4" transform="rotate(-40 12 12)"/><path d="m9.8 9.4 4.8 5.2"/>'),
 tomada:S('<path d="M9 3v5M15 3v5M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0zM12 17v4"/>'),
 mapa:S('<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6zM9 4v14M15 6v14"/>'),
 documento:S('<path d="M14 3H7a1.8 1.8 0 0 0-1.8 1.8v14.4A1.8 1.8 0 0 0 7 21h10a1.8 1.8 0 0 0 1.8-1.8V7.8z"/><path d="M14 3v4.8h4.8M8.6 12.5h6.8M8.6 16h6.8"/>'),
 check:S('<circle cx="12" cy="12" r="8.5"/><path d="m8.2 12.3 2.5 2.5 5.1-5.3"/>'),
 lua:S('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
 camera:S('<path d="M4 7.5h3.2L8.8 5h6.4l1.6 2.5H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/>'),
 globo:S('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.3 2.3 3.4 5.2 3.4 8.5s-1.1 6.2-3.4 8.5c-2.3-2.3-3.4-5.2-3.4-8.5S9.7 5.8 12 3.5"/>'),
};
const WA=`<svg viewBox="0 0 32 32" width="58" height="58"><path fill="currentColor" d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.8-1.6l-.4-.2-3.8 1.2 1.2-3.7-.3-.4c-1.1-1.7-1.7-3.8-1.7-5.9C5.2 10 10 5.3 16 5.3S26.8 10 26.8 15.8 22 26.4 16 26.4zm5.9-7.8c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.9 8.9 0 0 1-4.4-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.5 1.1 2.9 1.2 3.1 2.1 3.2 5.1 4.5c1.9.8 2.6.9 3.6.7.6-.1 1.9-.8 2.1-1.5s.3-1.4.2-1.5-.3-.2-.6-.3z"/></svg>`;
const BOOK=`<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3.5h12v17l-6-4.5-6 4.5z"/></svg>`;
const css=`@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
:root{--ink:#3b2314;--brown:#5a3620;--gold:#b0844f;--gold2:#d9b98c;--soft:#5e4636;--line:rgba(176,132,79,.45)}
body{width:1080px;height:1920px;font-family:'Nunito Sans',sans-serif;color:var(--ink);position:relative;overflow:hidden;display:flow-root;
 background:radial-gradient(ellipse at 50% 0%,#f3e2cc 0,transparent 60%),linear-gradient(160deg,#e9cfae 0%,#c99f74 45%,#e7cba8 75%,#b98d62 100%)}
.frame{position:absolute;inset:34px;border-radius:46px;padding:4px;
 background:linear-gradient(135deg,#f6e6c8,#c39760 30%,#f3ddb4 55%,#b5844f 80%,#ecd3a6)}
.paper{position:absolute;inset:4px;border-radius:42px;overflow:hidden;
 background:radial-gradient(ellipse at 50% 18%,#fffcf7 0,#fbf3e8 40%,transparent 75%),linear-gradient(180deg,#fbf4ea 0%,#f6e9d8 60%,#eedcc3 100%)}
.glow{position:absolute;left:-200px;right:-200px;bottom:-160px;height:560px;
 background:radial-gradient(ellipse at 50% 100%,rgba(214,176,128,.55),transparent 65%)}
.logo{position:absolute;top:56px;left:50%;width:270px;transform:translateX(-50%)}
.wrap{position:absolute;left:86px;right:86px;top:385px}
.tag{display:table;margin:0 auto;padding:18px 60px;border-radius:60px;font-weight:800;letter-spacing:.12em;font-size:32px;color:var(--ink);
 text-transform:uppercase;background:linear-gradient(180deg,#f7e6cb,#ddbb8d);border:2.5px solid #c49a66;box-shadow:0 6px 18px rgba(150,105,60,.18),inset 0 2px 0 rgba(255,255,255,.6)}
.kick{margin:46px 0 -26px;font-size:28px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--brown)}
h1{font-family:'Playfair Display',serif;font-weight:700;line-height:1.06;margin:44px 0 8px;color:var(--ink);font-variant-numeric:lining-nums;letter-spacing:-.01em}
.hi{font-style:italic;font-weight:600;background:linear-gradient(180deg,#c39456,#8a5b2e);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.02em}
.swoosh{display:block;width:420px;height:34px;margin:4px 0 30px 150px}
.items{border-top:2px solid var(--line)}
.item{display:flex;align-items:center;gap:30px;padding:28px 0;border-bottom:2px solid var(--line)}
.ic{flex:none;width:132px;height:132px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--ink);
 background:radial-gradient(circle at 35% 30%,#fbeedb 0,#e8cda6 55%,#d3ad7c 100%);box-shadow:0 8px 20px rgba(150,105,60,.22),inset 0 2px 0 rgba(255,255,255,.7)}
.ic svg{width:70px;height:70px}.ic b{font-family:'Playfair Display';font-size:62px;font-weight:700;color:var(--ink);font-variant-numeric:lining-nums}
.bar{flex:none;width:3px;align-self:stretch;margin:8px 0;background:linear-gradient(180deg,transparent,#c39a66 20%,#c39a66 80%,transparent)}
.t{font-size:41px;font-weight:800;line-height:1.12;color:var(--ink)}.d{font-size:31px;font-weight:600;line-height:1.32;margin-top:8px;color:var(--soft)}
.cur{border-top:2px solid var(--line);border-bottom:2px solid var(--line);padding:40px 10px 46px;text-align:center}
.big{font-family:'Playfair Display';font-weight:700;font-size:230px;line-height:1;font-variant-numeric:lining-nums;
 background:linear-gradient(180deg,#c99a5c,#7e5128);-webkit-background-clip:text;background-clip:text;color:transparent}
.txt{font-size:45px;font-weight:600;line-height:1.42;color:var(--ink)}
.wave{position:absolute;left:0;right:0;bottom:0;width:100%;height:300px}
.foot{position:absolute;left:66px;right:66px;bottom:212px;display:flex;justify-content:center}
.wa{display:flex;align-items:center;gap:26px;color:#fff;border-radius:80px;padding:24px 56px 24px 40px;
 background:linear-gradient(180deg,#7a4c2c,#4b2b18);border:3px solid #d6b07c;box-shadow:0 12px 30px rgba(70,40,20,.35)}
.wa .sep{width:2px;height:70px;background:rgba(255,255,255,.45)}
.wa .l{font-size:29px;font-weight:600;opacity:.95}.wa .num{font-size:52px;font-weight:800;letter-spacing:.01em;line-height:1.1}
.cta{position:absolute;left:0;right:0;bottom:96px;display:flex;align-items:center;justify-content:center;gap:20px;
 font-size:32px;letter-spacing:.2em;color:var(--ink);font-weight:800}
/* formato feed (4:5, 1080x1350) */
body.feed{height:1350px}
.feed .frame{inset:26px;border-radius:40px}.feed .paper{border-radius:36px}
.feed .logo{top:30px;width:172px}
.feed .wrap{left:74px;right:74px;top:222px}
.feed .tag{padding:12px 44px;font-size:25px}
.feed .kick{margin:28px 0 -18px;font-size:22px}
.feed h1{margin:30px 0 6px}
.feed .swoosh{width:330px;height:26px;margin:2px 0 18px 110px}
.feed .item{gap:26px;padding:30px 0}
.feed .ic{width:112px;height:112px}.feed .ic svg{width:60px;height:60px}.feed .ic b{font-size:46px}
.feed .t{font-size:37px}.feed .d{font-size:29px;margin-top:6px}
.feed .cur{padding:24px 10px 30px}.feed .big{font-size:170px}.feed .txt{font-size:36px}
.feed .wave{height:220px}
.feed .foot{bottom:128px}
.feed .wa{gap:20px;padding:14px 44px 14px 30px;border-width:2.5px}.feed .wa svg{width:44px;height:44px}
.feed .wa .sep{height:54px}.feed .wa .l{font-size:22px}.feed .wa .num{font-size:40px}
.feed .cta{bottom:58px;font-size:25px;gap:14px}.feed .cta svg{width:27px;height:27px}
/* variante com foto (story 1080x1920): "foto" no JSON */
.ph{position:absolute;left:86px;right:86px;top:222px;height:440px;border-radius:34px;overflow:hidden;padding:5px;
 background:linear-gradient(135deg,#f6e6c8,#c39760 30%,#f3ddb4 55%,#b5844f 80%,#ecd3a6);box-shadow:0 14px 34px rgba(110,70,35,.28)}
.ph img{width:100%;height:100%;object-fit:cover;border-radius:30px;display:block}
.comfoto .logo{top:34px;width:178px}
.comfoto .wrap{top:624px}
.comfoto .tag{padding:14px 52px;font-size:28px}
.comfoto .kick{margin:30px 0 -22px;font-size:25px}
.comfoto h1{margin:34px 0 4px}
.comfoto .swoosh{width:360px;height:28px;margin:0 0 18px 140px}
.comfoto .item{gap:26px;padding:18px 0}
.comfoto .ic{width:104px;height:104px}.comfoto .ic svg{width:56px;height:56px}.comfoto .ic b{font-size:48px}
.comfoto .t{font-size:37px}.comfoto .d{font-size:28px;margin-top:4px}
.comfoto .cur{padding:22px 10px 28px}.comfoto .big{font-size:170px}.comfoto .txt{font-size:39px;line-height:1.38}
.ph .cred{position:absolute;right:24px;top:18px;font-size:16px;color:rgba(255,255,255,.85);text-shadow:0 1px 4px rgba(0,0,0,.6)}
/* feed (1080x1350) com foto: "formato":"feed" + "foto" */
.feedfoto .logo{top:26px;width:150px}
.feedfoto .ph{left:74px;right:74px;top:176px;height:330px}
.feedfoto .wrap{top:470px}
.feedfoto .tag{padding:12px 44px;font-size:25px}
.feedfoto .kick{margin:24px 0 -20px;font-size:21px}
.feedfoto h1{margin:26px 0 4px}
.feedfoto .swoosh{width:300px;height:24px;margin:0 0 12px 110px}
.feedfoto .item{gap:22px;padding:14px 0}
.feedfoto .ic{width:84px;height:84px}.feedfoto .ic svg{width:46px;height:46px}.feedfoto .ic b{font-size:38px}
.feedfoto .t{font-size:31px}.feedfoto .d{font-size:24px;margin-top:2px}
.feedfoto .cur{padding:14px 10px 18px}.feedfoto .big{font-size:120px}.feedfoto .txt{font-size:31px;line-height:1.35}`;
function html(p){let body;const F=p.formato==='feed';const FO=!!p.foto;const fs1=F?(FO?(p.titulo.length>40?56:64):(p.titulo.length>40?64:74)):FO?(p.titulo.length>40?70:80):(p.titulo.length>40?80:92);
 const ph=FO?`<div class=ph><img src="data:image/jpeg;base64,${fs.readFileSync(path.resolve(__dirname,p.foto)).toString('base64')}" style="object-position:${p.fotoPos||'50% 50%'}">${p.fotoCredito?`<div class=cred>${esc(p.fotoCredito)}</div>`:''}</div>`:'';
 const kick=p.chapeu?`<div class=kick>${esc(p.chapeu)}</div>`:'';
 const sw=`<svg class=swoosh viewBox="0 0 420 34"><path d="M4 26 C120 6 300 4 416 20" fill="none" stroke="#5a3620" stroke-width="4" stroke-linecap="round"/></svg>`;
 if(p.tipo==='dica'){body=`${kick}<h1 style="font-size:${fs1}px">${hl(p.titulo)}</h1>${sw}<div class=items>`+
  p.itens.map((x,i)=>`<div class=item><div class=ic>${ICONES[x.icone]||`<b>${i+1}</b>`}</div><div class=bar></div><div><div class=t>${esc(x.t)}</div><div class=d>${esc(x.d)}</div></div></div>`).join('')+`</div>`;}
 else{body=`${kick}<h1 style="font-size:${fs1}px">${hl(p.titulo)}</h1>${sw}<div class=cur>`+
  (p.numero?`<div class=big>${esc(p.numero)}</div>`:'')+`<p class=txt style="margin-top:${p.numero?24:0}px">${hl(p.texto)}</p></div>`;}
 const num=(MARCA.whatsapp||'').trim();
 const wa=`<div class=wa>${WA}<div class=sep></div><div>`+(num?`<div class=l>Dúvidas? Chame no WhatsApp</div><div class=num>${esc(num)}</div>`
  :`<div class=num style="font-size:40px">${esc(MARCA.whatsapp_rotulo||'Fale com a J&B no WhatsApp')}</div>`)+`</div></div>`;
 return `<!doctype html><html><head><meta charset=utf-8><style>${css}</style></head><body class="${F?(FO?'feed feedfoto':'feed'):FO?'comfoto':''}"><div class=frame><div class=paper><div class=glow></div>
 <img class=logo src="${LOGO}">${ph}
 <div class=wrap><div class=tag>${esc(p.tag||(p.tipo==='dica'?'Dica da consultora':'Você sabia?'))}</div>${body}</div>
 <svg class=wave viewBox="0 0 1000 300" preserveAspectRatio="none"><defs><linearGradient id=g x1=0 x2=1><stop offset=0 stop-color="#c3955c"/><stop offset=.5 stop-color="#f1d9ad"/><stop offset=1 stop-color="#b9864f"/></linearGradient></defs>
 <path d="M0 60 C250 120 520 0 1000 50 L1000 300 L0 300z" fill="rgba(226,196,156,.38)"/><path d="M0 60 C250 120 520 0 1000 50" fill="none" stroke="url(#g)" stroke-width="5"/></svg>
 </div></div>
 <div class=foot>${wa}</div><div class=cta>${esc(p.cta||'SALVE PARA LEMBRAR')}${BOOK}</div></body></html>`;}
module.exports={ICONES,WA,BOOK,LOGO,MARCA,esc,hl};
if(require.main===module)(async()=>{const f=path.resolve(process.argv[2]);const p=JSON.parse(fs.readFileSync(f,'utf8'));
 const H=p.formato==='feed'?1350:1920;
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:H}});
 await pg.setContent(html(p),{waitUntil:'networkidle'});await pg.evaluate(()=>document.fonts.ready);
 // reduz o número grande (curiosidade) até caber na largura
 await pg.evaluate(()=>{const e=document.querySelector('.big');if(!e)return;e.style.whiteSpace='nowrap';let fs=parseFloat(getComputedStyle(e).fontSize);while(e.scrollWidth>e.clientWidth&&fs>80){fs-=6;e.style.fontSize=fs+'px';}});
 // checa se o conteúdo invade o rodapé (WhatsApp + CTA)
 const r=await pg.evaluate(()=>[document.querySelector('.wrap').getBoundingClientRect().bottom,document.querySelector('.foot').getBoundingClientRect().top]);
 const out=f.replace(/\.json$/,'.png');await pg.screenshot({path:out});await b.close();
 const avisos=[];if(r[0]>r[1]-30)avisos.push('AVISO: texto longo demais, encurte (bottom='+Math.round(r[0])+', limite='+Math.round(r[1]-30)+')');
 if(!(MARCA.whatsapp||'').trim())avisos.push('AVISO: número de WhatsApp vazio em assets/marca.json');
 if(p.tipo==='dica')p.itens.forEach((x,i)=>{if(x.icone&&!ICONES[x.icone])avisos.push('AVISO: ícone desconhecido no item '+(i+1)+': '+x.icone)});
 console.log(out,avisos.length?avisos.join(' | '):'ok');})();
