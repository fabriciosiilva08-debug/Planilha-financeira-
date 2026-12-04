// Uso: node video_meses.js caminho/projeto.json [--quadrado]
// Vídeo "um destino para cada mês": foto em tela cheia com movimento, mês em itálico dourado e destino embaixo,
// trocando rápido. Abre com um título e fecha com chamada + WhatsApp. Sem áudio (música entra no app).
// projeto.json: {"titulo":"...","chamada":"Melhores destinos do *Brasil*...","fotoAbertura":"assets/...jpg",
//   "porMes":1.25,"abertura":3.2,"final":4,"fim":{"titulo":"Qual mês é o *seu*?","cta":"SALVE E PLANEJE COM A J&B"},
//   "creditos":"...","meses":[{"mes":"Janeiro","local":"Florianópolis, SC","foto":"assets/...jpg","pos":"50% 50%",
//     "video":"assets/videos/...webm" (opcional: clipe WebM/VP9 9:16 no lugar da foto)}]}
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {spawn}=require('child_process');
const {WA,LOGO,MARCA,esc,hl}=require('./render.js');
const Q=process.argv.includes('--quadrado');
const FPS=30,W=1080,H=Q?1080:1920,ROOT=__dirname;
const img=p=>'data:image/jpeg;base64,'+fs.readFileSync(path.resolve(ROOT,p)).toString('base64');
const css=`@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800;6..12,900&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600;1,700&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#1b120c;font-family:'Nunito Sans',sans-serif;color:#fff}
.ph{position:absolute;inset:0;overflow:hidden;display:none}.ph img,.ph video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform-origin:50% 50%}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,12,6,.62) 0%,rgba(20,12,6,.28) 26%,rgba(20,12,6,.05) 46%,rgba(20,12,6,.05) 66%,rgba(20,12,6,.5) 86%,rgba(20,12,6,.75) 100%)}
.frame{position:absolute;inset:26px;border-radius:44px;border:5px solid transparent;pointer-events:none;
 background:linear-gradient(135deg,#f6e6c8,#c39760 30%,#f3ddb4 55%,#b5844f 80%,#ecd3a6) border-box;-webkit-mask:linear-gradient(#000 0 0) padding-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.logo{position:absolute;top:70px;left:50%;width:190px;transform:translateX(-50%);filter:drop-shadow(0 2px 10px rgba(0,0,0,.5))}
.intro,.mes,.fim{position:absolute;left:80px;right:80px;text-align:center;display:none}
.intro{top:430px}.intro .tag{display:inline-block;font-weight:900;letter-spacing:.22em;font-size:26px;color:#f1d9ad;margin-bottom:26px;text-shadow:0 2px 12px rgba(0,0,0,.6)}
.intro h1{font-family:'Playfair Display',serif;font-weight:800;font-size:86px;line-height:1.08;text-shadow:0 4px 26px rgba(0,0,0,.55)}
.intro h1 .hi,.fim h2 .hi{font-style:italic;font-weight:700;color:#f1d9ad}
.intro .ln{width:220px;height:3px;margin:34px auto 0;background:linear-gradient(90deg,transparent,#e8c98f,transparent)}
.mes{top:440px}.mes .m{font-family:'Playfair Display',serif;font-style:italic;font-weight:700;font-size:128px;line-height:1;color:#f6e2bb;text-shadow:0 4px 26px rgba(0,0,0,.55)}
.mes .l{margin-top:14px;font-size:46px;font-weight:700;letter-spacing:.01em;text-shadow:0 2px 16px rgba(0,0,0,.7)}
.mes .n{margin-top:18px;font-size:22px;font-weight:900;letter-spacing:.3em;color:rgba(255,255,255,.8);text-shadow:0 2px 10px rgba(0,0,0,.6)}
.fim{top:520px}.fim h2{font-family:'Playfair Display',serif;font-weight:800;font-size:104px;line-height:1.05;text-shadow:0 4px 26px rgba(0,0,0,.6)}
.fim .c{margin-top:34px;font-size:32px;font-weight:900;letter-spacing:.16em;text-shadow:0 2px 14px rgba(0,0,0,.7)}
.foot{position:absolute;left:0;right:0;bottom:150px;display:flex;justify-content:center}
.wa{display:flex;align-items:center;gap:24px;color:#fff;border-radius:80px;padding:20px 50px 20px 36px;background:linear-gradient(180deg,#7a4c2c,#4b2b18);border:3px solid #d6b07c;box-shadow:0 12px 30px rgba(0,0,0,.4);transform-origin:center bottom}
.wa .sep{width:2px;height:62px;background:rgba(255,255,255,.45)}.wa .l{font-size:26px;font-weight:600}.wa .num2{font-size:48px;font-weight:800;line-height:1.1}
.cred{position:absolute;left:80px;right:80px;bottom:62px;text-align:center;font-size:17px;color:rgba(255,255,255,.75);display:none}`+(Q?`
.frame{inset:22px;border-radius:36px}.logo{top:42px;width:118px}
.intro{top:250px}.intro .tag{font-size:20px;margin-bottom:16px}.intro h1{font-size:64px}.intro .ln{margin-top:22px}
.mes{top:300px}.mes .m{font-size:104px}.mes .l{font-size:38px;margin-top:10px}.mes .n{font-size:18px;margin-top:12px}
.fim{top:300px}.fim h2{font-size:80px}.fim .c{font-size:26px;margin-top:22px}
.foot{bottom:84px}.wa{transform:scale(.74)}.cred{bottom:38px;font-size:12px;left:70px;right:70px}`:'');
function page(p){const fotos=[p.fotoAbertura,...p.meses.map(m=>m.foto)];const vids=[null,...p.meses.map(m=>m.video?'file://'+path.resolve(ROOT,m.video):null)];const posi=[p.posAbertura||'50% 50%',...p.meses.map(m=>m.pos||'50% 50%')];
 return `<!doctype html><html><head><meta charset=utf-8><style>${css}</style></head><body>
 ${fotos.map((f,i)=>`<div class=ph id=p${i}>${vids[i]?`<video src="${vids[i]}" muted preload=auto playsinline style="object-position:${posi[i]}"></video>`:`<img src="${img(f)}" style="object-position:${posi[i]}">`}</div>`).join('')}<div class=shade></div>
 <img class=logo src="${LOGO}">
 <div class=intro id=intro><div class=tag>${esc(p.tag||'J&B INDICA')}</div><h1>${hl(p.chamada)}</h1><div class=ln></div></div>
 ${p.meses.map((m,i)=>`<div class=mes id=m${i}><div class=m>${esc(m.mes)}</div><div class=l>${esc(m.local)}</div><div class=n>${String(i+1).padStart(2,'0')} / ${p.meses.length}</div></div>`).join('')}
 <div class=fim id=fim><h2>${hl(p.fim.titulo)}</h2><div class=c>${esc(p.fim.cta)}</div></div>
 <div class=foot><div class=wa>${WA}<div class=sep></div><div><div class=l>Dúvidas? Chame no WhatsApp</div><div class=num2>${esc((MARCA.whatsapp||'').trim())}</div></div></div></div>
 ${p.creditos?`<div class=cred id=cred>${esc(p.creditos)}</div>`:''}<div class=frame></div>
 <script>const N=${p.meses.length},A=${p.abertura},PM=${p.porMes},F=${p.final},S=${JSON.stringify(p.S)},TOT=${p.total};
 const ease=x=>1-Math.pow(1-Math.min(Math.max(x,0),1),3);
 function show(id,on){const e=document.getElementById(id);if(e)e.style.display=on?'block':'none';return e}
 window.setT=async function(t){let foto,lt,dur,k=-1,fase;
  if(t<S[0]){fase='intro';foto=0;lt=t;dur=S[0]}else if(t<S[N]){fase='mes';k=0;while(k<N-1&&t>=S[k+1])k++;foto=k+1;lt=t-S[k];dur=S[k+1]-S[k]}else{fase='fim';foto=0;lt=t-S[N];dur=TOT-S[N]}
  for(let j=0;j<=N;j++)document.getElementById('p'+j).style.display=j===foto?'block':'none';
  const im=document.querySelector('#p'+foto+' img,#p'+foto+' video');const z=fase==='fim'?1.16+0.04*lt/dur:(fase==='intro'?1.02+0.10*lt/dur:1.04+0.06*lt/dur);
  im.style.transform='scale('+z+')';im.style.filter=fase==='fim'?'brightness(.62)':'none';
  const it=show('intro',fase==='intro');if(fase==='intro'){const q=ease(lt/0.5);it.style.opacity=q;it.style.transform='translateY('+(30*(1-q))+'px)'}
  for(let j=0;j<N;j++){const e=show('m'+j,j===k);if(j===k){const q=ease(lt/0.18);e.style.opacity=q;e.style.transform='scale('+(0.94+0.06*q)+')'}}
  const fm=show('fim',fase==='fim');if(fase==='fim'){const q=ease(lt/0.5);fm.style.opacity=q;fm.style.transform='translateY('+(30*(1-q))+'px)'}
  show('cred',fase==='fim');
  if(im.tagName==='VIDEO'){const tt=Math.min(lt,im.duration-0.05);if(Math.abs(im.currentTime-tt)>0.001){await new Promise(r=>{const to=setTimeout(r,1500);im.addEventListener('seeked',()=>{clearTimeout(to);r()},{once:true});im.currentTime=tt;});}
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}};</script></body></html>`;}
(async()=>{const f=path.resolve(process.argv[2]);const p=JSON.parse(fs.readFileSync(f,'utf8'));
 p.porMes=p.porMes||1.25;p.abertura=p.abertura||3.2;p.final=p.final||4;
 // tempos: "inicios" (início de cada mês, s) + "fimEm" (início do fechamento) + "duracao"; senão, ritmo fixo porMes
 p.S=p.inicios?[...p.inicios,p.fimEm]:[...Array(p.meses.length+1).keys()].map(i=>p.abertura+i*p.porMes);
 const total=p.duracao||(p.S[p.meses.length]+p.final),frames=Math.round(total*FPS);p.total=total;
 const AUD=p.audio?path.resolve(path.dirname(f),p.audio):null;
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:W,height:H}});
 // página gravada em arquivo temporário para o Chromium poder abrir os vídeos locais (WebM/VP9)
 const tmp=path.join(require('os').tmpdir(),'jb-meses-'+process.pid+'.html');fs.writeFileSync(tmp,page(p));
 await pg.goto('file://'+tmp,{waitUntil:'networkidle'});await pg.evaluate(()=>document.fonts.ready);
 await pg.evaluate(()=>Promise.all([...document.querySelectorAll('video')].map(v=>v.readyState>=2?1:new Promise(r=>{v.addEventListener('loadeddata',r,{once:true});setTimeout(r,8000)}))));
 const semVideo=await pg.evaluate(()=>[...document.querySelectorAll('video')].filter(v=>!(v.duration>0)).map(v=>v.src));if(semVideo.length)console.log('AVISO: vídeo não carregou:',semVideo.join(', '));
 const SUF=Q?'-quadrado':'';const out=f.replace(/\.json$/,SUF+'.mp4');
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-',...(AUD?['-i',AUD,'-c:a','aac','-b:a','192k','-shortest']:[]),'-c:v','libx264','-pix_fmt','yuv420p','-preset','medium','-crf','19','-movflags','+faststart',out]);
 let er='';ff.stderr.on('data',d=>er+=d);
 for(let k=0;k<frames;k++){await pg.evaluate(t=>window.setT(t),k/FPS);const buf=await pg.screenshot({type:'jpeg',quality:90});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
 ff.stdin.end();await new Promise((r,j)=>ff.on('close',c=>c===0?r():j(new Error(er))));
 await pg.evaluate(t=>window.setT(t),1.5);await pg.screenshot({path:f.replace(/\.json$/,SUF+'-capa.png')});await b.close();
 console.log(out,total.toFixed(1)+'s',frames+' quadros');})();
