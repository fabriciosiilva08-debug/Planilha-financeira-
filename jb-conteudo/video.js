// Uso: node video.js caminho/video.json  -> gera MP4 (1080x1920, 30 fps, sem áudio) + roteiro .md ao lado do JSON
// Reels/stories em vídeo no visual champanhe/dourado da J&B, com logo original e WhatsApp.
// O vídeo sai SEM áudio: o roteiro .md traz a fala de cada cena com os tempos, para o usuário gravar a voz e encaixar.
// video.json: {"titulo":"nome do vídeo", "cenas":[
//   {"tipo":"capa","tag":"Dica da consultora","chapeu":"opcional","titulo":"texto com *destaque*","fala":"..."},
//   {"tipo":"item","icone":"mala","t":"título do item","d":"descrição curta","fala":"..."},
//   {"tipo":"numero","numero":"21.196 km","texto":"frase curta","fala":"..."},
//   {"tipo":"texto","titulo":"frase com *destaque*","fala":"..."},
//   {"tipo":"cta","titulo":"Quer viajar sem preocupação?","cta":"SALVE E MANDE PARA QUEM VAI VIAJAR","fala":"..."} ]}
// Duração de cada cena: calculada pela fala (~2,5 palavras/s + respiro), mínimo 3 s; ou "dur" em segundos.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {spawn}=require('child_process');
const {ICONES,WA,LOGO,MARCA,esc,hl}=require('./render.js');
const FPS=30,W=1080,H=1920;
const durFala=c=>c.dur||Math.max(3,Math.round(((c.fala||'').trim().split(/\s+/).filter(Boolean).length/2.5+1.2)*10)/10);
const css=`@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
:root{--ink:#3b2314;--brown:#5a3620;--soft:#5e4636;--line:rgba(176,132,79,.45)}
body{width:${W}px;height:${H}px;font-family:'Nunito Sans',sans-serif;color:var(--ink);position:relative;overflow:hidden;
 background:radial-gradient(ellipse at 50% 0%,#f3e2cc 0,transparent 60%),linear-gradient(160deg,#e9cfae 0%,#c99f74 45%,#e7cba8 75%,#b98d62 100%)}
.frame{position:absolute;inset:34px;border-radius:46px;padding:4px;background:linear-gradient(135deg,#f6e6c8,#c39760 30%,#f3ddb4 55%,#b5844f 80%,#ecd3a6)}
.paper{position:absolute;inset:4px;border-radius:42px;overflow:hidden;background:radial-gradient(ellipse at 50% 18%,#fffcf7 0,#fbf3e8 40%,transparent 75%),linear-gradient(180deg,#fbf4ea 0%,#f6e9d8 60%,#eedcc3 100%)}
.wave{position:absolute;left:0;right:0;bottom:0;width:100%;height:300px}
.logo{position:absolute;top:70px;left:50%;width:220px;transform:translateX(-50%)}
.prog{position:absolute;left:110px;right:110px;top:330px;height:6px;border-radius:6px;background:rgba(176,132,79,.25);overflow:hidden}
.prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#c39456,#8a5b2e)}
.scene{position:absolute;left:110px;right:110px;top:390px;bottom:600px;display:flex;flex-direction:column;justify-content:center;opacity:0}
.tag{display:table;margin:0 auto 40px;padding:18px 60px;border-radius:60px;font-weight:800;letter-spacing:.12em;font-size:32px;text-transform:uppercase;
 background:linear-gradient(180deg,#f7e6cb,#ddbb8d);border:2.5px solid #c49a66;box-shadow:0 6px 18px rgba(150,105,60,.18)}
.kick{font-size:30px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--brown);margin-bottom:18px}
h1{font-family:'Playfair Display',serif;font-weight:700;font-size:104px;line-height:1.05;letter-spacing:-.01em;font-variant-numeric:lining-nums}
h1.c{text-align:center}
.hi{font-style:italic;font-weight:600;background:linear-gradient(180deg,#c39456,#8a5b2e);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.02em}
.sw{display:block;width:460px;height:36px;margin:14px 0 0 120px}
.ic{width:230px;height:230px;border-radius:50%;margin:0 auto 54px;display:flex;align-items:center;justify-content:center;
 background:radial-gradient(circle at 35% 30%,#fbeedb 0,#e8cda6 55%,#d3ad7c 100%);box-shadow:0 14px 34px rgba(150,105,60,.28),inset 0 2px 0 rgba(255,255,255,.7)}
.ic svg{width:120px;height:120px}.ic b{font-family:'Playfair Display';font-size:110px}
.cnt{text-align:center;font-size:30px;font-weight:800;letter-spacing:.2em;color:#a07345;margin-bottom:22px}
.it{text-align:center;font-size:70px;font-weight:800;line-height:1.12}
.id{text-align:center;font-size:46px;font-weight:600;line-height:1.38;color:var(--soft);margin-top:26px}
.big{font-family:'Playfair Display';font-weight:700;font-size:240px;line-height:1;text-align:center;white-space:nowrap;font-variant-numeric:lining-nums;
 background:linear-gradient(180deg,#c99a5c,#7e5128);-webkit-background-clip:text;background-clip:text;color:transparent}
.txt{text-align:center;font-size:52px;font-weight:600;line-height:1.4;margin-top:34px}
.foot{position:absolute;left:0;right:0;bottom:430px;display:flex;justify-content:center}
.wa{display:flex;align-items:center;gap:26px;color:#fff;border-radius:80px;padding:24px 56px 24px 40px;background:linear-gradient(180deg,#7a4c2c,#4b2b18);border:3px solid #d6b07c;box-shadow:0 12px 30px rgba(70,40,20,.35)}
.wa .sep{width:2px;height:70px;background:rgba(255,255,255,.45)}.wa .l{font-size:29px;font-weight:600}.wa .num{font-size:52px;font-weight:800;line-height:1.1}
.ctat{text-align:center;font-size:34px;letter-spacing:.16em;font-weight:800;margin-top:44px;line-height:1.5}`;
function sceneHTML(c,i,n){
 const sw=`<svg class=sw viewBox="0 0 460 36"><path d="M4 28 C130 6 330 4 456 22" fill="none" stroke="#5a3620" stroke-width="4" stroke-linecap="round"/></svg>`;
 if(c.tipo==='capa')return `<div class=tag>${esc(c.tag||'Dica da consultora')}</div>${c.chapeu?`<div class=kick>${esc(c.chapeu)}</div>`:''}<h1>${hl(c.titulo)}</h1>${sw}`;
 if(c.tipo==='item')return `<div class=ic>${ICONES[c.icone]||`<b>${c.n||''}</b>`}</div>${c.n?`<div class=cnt>${esc(c.n)}</div>`:''}<div class=it>${esc(c.t)}</div><div class=id>${esc(c.d)}</div>`;
 if(c.tipo==='numero')return `${c.chapeu?`<div class=kick style="text-align:center">${esc(c.chapeu)}</div>`:''}<div class=big data-big>${esc(c.numero)}</div><p class=txt>${hl(c.texto)}</p>`;
 if(c.tipo==='texto')return `<h1 class=c>${hl(c.titulo)}</h1>`;
 if(c.tipo==='cta')return `<h1 class=c style="font-size:88px">${hl(c.titulo)}</h1><div class=ctat>${esc(c.cta||'SALVE E MANDE PARA QUEM VAI VIAJAR').replace(/ PARA /,'<br>PARA ')}</div>`;
 throw new Error('tipo de cena desconhecido: '+c.tipo);}
function page(v){
 const num=(MARCA.whatsapp||'').trim();
 return `<!doctype html><html><head><meta charset=utf-8><style>${css}</style></head><body><div class=frame><div class=paper>
 <svg class=wave viewBox="0 0 1000 300" preserveAspectRatio="none"><defs><linearGradient id=g x1=0 x2=1><stop offset=0 stop-color="#c3955c"/><stop offset=.5 stop-color="#f1d9ad"/><stop offset=1 stop-color="#b9864f"/></linearGradient></defs>
 <path d="M0 60 C250 120 520 0 1000 50 L1000 300 L0 300z" fill="rgba(226,196,156,.38)"/><path d="M0 60 C250 120 520 0 1000 50" fill="none" stroke="url(#g)" stroke-width="5"/></svg></div></div>
 <img class=logo src="${LOGO}"><div class=prog><i></i></div>
 ${v.cenas.map((c,i)=>`<div class=scene id=s${i}>${sceneHTML(c,i,v.cenas.length)}</div>`).join('')}
 <div class=foot><div class=wa>${WA}<div class=sep></div><div><div class=l>Dúvidas? Chame no WhatsApp</div><div class=num>${esc(num)}</div></div></div></div>
 <script>
 const T=${JSON.stringify(v.cenas.map(durFala))};const TOT=T.reduce((a,b)=>a+b,0);
 const ease=x=>1-Math.pow(1-Math.min(Math.max(x,0),1),3);
 window.setT=function(t){let acc=0;document.querySelector('.prog i').style.width=(100*t/TOT)+'%';
  T.forEach((d,i)=>{const e=document.getElementById('s'+i);const lt=t-acc;acc+=d;
   if(lt<0||lt>d){e.style.opacity=0;return}
   const inn=ease(lt/0.6),out=i===T.length-1?1:1-ease((lt-(d-0.35))/0.35);
   e.style.opacity=Math.min(inn,out);e.style.transform='translateY('+((1-inn)*60)+'px)';
   e.querySelectorAll('.ic,.big').forEach(x=>{const k=ease((lt-0.15)/0.7);x.style.transform='scale('+(0.7+0.3*k)+')'});});};
 </script></body></html>`;}
(async()=>{const f=path.resolve(process.argv[2]);const v=JSON.parse(fs.readFileSync(f,'utf8'));
 const durs=v.cenas.map(durFala);const total=durs.reduce((a,b)=>a+b,0);const frames=Math.round(total*FPS);
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:W,height:H}});
 await pg.setContent(page(v),{waitUntil:'networkidle'});await pg.evaluate(()=>document.fonts.ready);
 // números grandes e títulos que não cabem: reduz a fonte
 const av=await pg.evaluate(()=>{const out=[];document.querySelectorAll('.big').forEach(e=>{let fs=parseFloat(getComputedStyle(e).fontSize);while(e.scrollWidth>e.clientWidth&&fs>90){fs-=6;e.style.fontSize=fs+'px'}});
  document.querySelectorAll('.scene').forEach((s,i)=>{s.style.opacity=1;if(s.scrollHeight>s.clientHeight+4)out.push('AVISO: cena '+(i+1)+' não cabe, encurte o texto');s.style.opacity=0});return out});
 const out=f.replace(/\.json$/,'.mp4');
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-preset','medium','-crf','20','-movflags','+faststart',out]);
 let ffErr='';ff.stderr.on('data',d=>ffErr+=d);
 for(let k=0;k<frames;k++){await pg.evaluate(t=>window.setT(t),k/FPS);const buf=await pg.screenshot({type:'jpeg',quality:92});
  if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
 ff.stdin.end();await new Promise((r,j)=>ff.on('close',c=>c===0?r():j(new Error('ffmpeg: '+ffErr))));
 // capa estática (primeiro quadro com a capa visível) para usar como thumbnail
 await pg.evaluate(t=>window.setT(t),Math.min(1.2,durs[0]-0.4));await pg.screenshot({path:f.replace(/\.json$/,'-capa.png')});await b.close();
 // roteiro de narração com tempos
 const fmt=s=>{const m=Math.floor(s/60),x=(s%60).toFixed(1).padStart(4,'0');return m+':'+x};let acc=0;
 const md=[`# Roteiro de narração: ${v.titulo||path.basename(f,'.json')}`,'',`Duração total: ${total.toFixed(1)} s · formato 1080x1920 (Reels/Stories) · vídeo sem áudio`,'',
  'Grave a voz seguindo os tempos abaixo (pode falar com calma: cada cena já tem um respiro no fim). Depois é só encaixar o áudio no vídeo (no app do Instagram ou no CapCut).','',
  ...v.cenas.map((c,i)=>{const a=acc;acc+=durs[i];return `**${i+1}. ${fmt(a)} – ${fmt(acc)}** (${c.tipo})\n> ${c.fala||'(sem fala)'}\n`}),
  '','Texto completo para ler de uma vez:','','> '+v.cenas.map(c=>c.fala).filter(Boolean).join(' ')].join('\n');
 fs.writeFileSync(f.replace(/\.json$/,'-roteiro.md'),md+'\n');
 console.log(out,`${total.toFixed(1)}s ${frames} quadros`,av.length?av.join(' | '):'ok');})();
