// Uso: node video_print.js caminho/projeto.json [--quadrado]
// Vídeo "Tire um print e descubra seu próximo destino": cartões de embarque da J&B trocando rápido sobre fotos
// reais. Sem áudio (a música entra no app do Instagram). Saída: MP4 30fps + -capa.png
// projeto.json: {"titulo":"...","chamada":"Tire um *print* e descubra...","rodape":"Comente o destino...",
//   "porCartao":0.34,"voltas":4,"creditos":"...",
//   "destinos":[{"nome":"Lisboa","local":"Portugal","regiao":"Europa","foto":"assets/...jpg"}]}
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {spawn}=require('child_process');
const {ICONES,WA,LOGO,MARCA,esc,hl}=require('./render.js');
const Q=process.argv.includes('--quadrado');
const FPS=30,W=1080,H=Q?1080:1920,ROOT=__dirname;
const img=p=>'data:image/jpeg;base64,'+fs.readFileSync(path.resolve(ROOT,p)).toString('base64');
const CORES=['#7a4c2c','#b0844f','#5a3620','#a0623b','#8a5b2e','#c39456','#4b2b18','#9c6b3f'];
// QR "decorativo" determinístico (não aponta para nada)
function qr(seed){let s=seed*9301+49297,c='';const n=21,u=4;for(let y=0;y<n;y++)for(let x=0;x<n;x++){s=(s*9301+49297)%233280;
 const fin=(x<7&&y<7)||(x>13&&y<7)||(x<7&&y>13);const on=fin?((x%6===0||y%6===0||x===20||y===20||(x>1&&x<5&&y>1&&y<5)||(x>15&&x<19&&y>1&&y<5)||(x>1&&x<5&&y>15&&y<19))&&!((x===6||y===6)&&false)):s/233280>0.5;
 if(fin){const fx=x>13?x-14:x,fy=y>13?y-14:y;const ring=fx===0||fy===0||fx===6||fy===6,core=fx>1&&fx<5&&fy>1&&fy<5;if(ring||core)c+=`<rect x="${x*u}" y="${y*u}" width="${u}" height="${u}"/>`;}
 else if(on)c+=`<rect x="${x*u}" y="${y*u}" width="${u}" height="${u}"/>`;}
 return `<svg viewBox="0 0 84 84" class=qr><g fill="#3b2314">${c}</g></svg>`;}
function barras(seed){let s=seed*7+3,x=0,c='';while(x<300){s=(s*9301+49297)%233280;const w=1+Math.floor(s/233280*4);c+=`<rect x="${x}" y="0" width="${w}" height="40"/>`;x+=w+1+Math.floor((s%5));}
 return `<svg viewBox="0 0 300 40" preserveAspectRatio="none" class=bar><g fill="#3b2314">${c}</g></svg>`;}
const css=`@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800;6..12,900&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600;1,700&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#1b120c;font-family:'Nunito Sans',sans-serif;color:#fff}
.ph{position:absolute;inset:0;overflow:hidden;display:none}.ph img{position:absolute;left:50%;top:50%;height:100%;min-width:100%;object-fit:cover;transform:translate(-50%,-50%)}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,12,6,.72) 0%,rgba(20,12,6,.35) 22%,rgba(20,12,6,.12) 40%,rgba(20,12,6,.15) 62%,rgba(20,12,6,.55) 80%,rgba(20,12,6,.8) 100%)}
.frame{position:absolute;inset:26px;border-radius:44px;border:5px solid transparent;pointer-events:none;
 background:linear-gradient(135deg,#f6e6c8,#c39760 30%,#f3ddb4 55%,#b5844f 80%,#ecd3a6) border-box;-webkit-mask:linear-gradient(#000 0 0) padding-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.logo{position:absolute;top:70px;left:50%;width:200px;transform:translateX(-50%);filter:drop-shadow(0 2px 10px rgba(0,0,0,.5))}
.chamada{position:absolute;left:90px;right:90px;top:360px;text-align:center;font-family:'Playfair Display',serif;font-weight:800;font-size:76px;line-height:1.08;text-shadow:0 4px 22px rgba(0,0,0,.6)}
.chamada .hi{font-style:italic;font-weight:700;color:#f1d9ad}
.wrap{position:absolute;left:70px;right:70px;top:640px}
.card{display:flex;border-radius:28px;overflow:hidden;background:#fffaf2;box-shadow:0 24px 50px rgba(0,0,0,.45);color:#3b2314}
.main{flex:1;min-width:0}.stub{width:210px;border-left:3px dashed #d9c3a3;display:flex;flex-direction:column}
.hd{height:64px;display:flex;align-items:center;gap:12px;padding:0 28px;color:#fff;font-weight:900;letter-spacing:.16em;font-size:22px}
.hd svg{width:30px;height:30px}.stub .hd{justify-content:center;padding:0;font-size:15px;letter-spacing:.12em}
.bd{padding:22px 28px 22px}
.rg{font-weight:900;letter-spacing:.16em;font-size:19px;text-transform:uppercase}
.nm{font-family:'Playfair Display',serif;font-weight:800;font-size:66px;line-height:1.02;margin-top:6px;white-space:nowrap}
.lc{font-size:27px;font-weight:700;color:#6b4d37;margin-top:4px}
.fl{display:flex;gap:26px;margin-top:20px}.fl div{display:flex;flex-direction:column}.fl small{font-size:14px;font-weight:900;letter-spacing:.12em;color:#9a7a5c}.fl b{font-size:30px;font-weight:900}
.bt{display:flex;align-items:center;gap:16px;margin-top:16px}.bar{height:40px;width:300px}.bt span{font-size:15px;font-weight:800;letter-spacing:.14em;color:#9a7a5c}
.stub .bd{display:flex;flex-direction:column;align-items:center;gap:14px;padding:22px 16px}.qr{width:140px;height:140px}
.stub .pl{color:#b0844f}.stub .pl svg{width:42px;height:42px}.stub .ps{text-align:center}.stub .ps small{display:block;font-size:13px;font-weight:900;letter-spacing:.12em;color:#9a7a5c}.stub .ps b{font-size:24px;font-weight:900}
.rodape{margin-top:30px;text-align:center;font-size:32px;font-weight:800;text-shadow:0 2px 14px rgba(0,0,0,.7)}
.foot{position:absolute;left:0;right:0;bottom:430px;display:flex;justify-content:center}
.wa{display:flex;align-items:center;gap:24px;color:#fff;border-radius:80px;padding:22px 52px 22px 38px;background:linear-gradient(180deg,#7a4c2c,#4b2b18);border:3px solid #d6b07c;box-shadow:0 12px 30px rgba(0,0,0,.4)}
.wa .sep{width:2px;height:66px;background:rgba(255,255,255,.45)}.wa .l{font-size:27px;font-weight:600}.wa .num2{font-size:50px;font-weight:800;line-height:1.1}
.cred{position:absolute;left:0;right:0;bottom:56px;text-align:center;font-size:18px;color:rgba(255,255,255,.75)}`+(Q?`
.frame{inset:22px;border-radius:36px}.logo{top:40px;width:120px}
.chamada{top:196px;font-size:52px;left:70px;right:70px}
.wrap{top:356px;left:110px;right:110px;transform:scale(.86);transform-origin:top center}
.rodape{margin-top:22px;font-size:30px}
.foot{bottom:58px;transform:scale(.74)}.cred{bottom:30px;font-size:14px}
.shade{background:linear-gradient(180deg,rgba(20,12,6,.75) 0%,rgba(20,12,6,.4) 30%,rgba(20,12,6,.15) 50%,rgba(20,12,6,.45) 80%,rgba(20,12,6,.8) 100%)}`:'');
function cardHTML(d,i){const cor=CORES[i%CORES.length];
 return `<div class=card id=c${i} style="display:none"><div class=main><div class=hd style="background:${cor}">${ICONES.aviao}CARTÃO DE EMBARQUE</div>
 <div class=bd><div class=rg style="color:${cor}">${esc(d.regiao)}</div><div class=nm>${esc(d.nome)}</div><div class=lc>${esc(d.local)}</div>
 <div class=fl><div><small>VOO</small><b>JB ${2026}</b></div><div><small>PORTÃO</small><b>${(i%9)+1}</b></div><div><small>EMBARQUE</small><b>${['08:40','10:15','13:30','16:05','19:45','21:30','07:20','11:50','14:35','22:10'][i%10]}</b></div><div><small>ASSENTO</small><b>${(i*7)%30+1}${'ABCDEF'[i%6]}</b></div></div>
 <div class=bt>${barras(i+1)}<span>BOA VIAGEM!</span></div></div></div>
 <div class=stub><div class=hd style="background:${cor}">J&amp;B VIAGENS</div><div class=bd>${qr(i+3)}<div class=pl>${ICONES.aviao}</div><div class=ps><small>PASSAGEIRO</small><b>VOCÊ</b></div></div></div></div>`;}
function page(p){
 return `<!doctype html><html><head><meta charset=utf-8><style>${css}</style></head><body>
 ${p.destinos.map((d,i)=>`<div class=ph id=p${i}><img src="${img(d.foto)}"></div>`).join('')}<div class=shade></div>
 <img class=logo src="${LOGO}"><div class=chamada>${hl(p.chamada)}</div>
 <div class=wrap>${p.destinos.map(cardHTML).join('')}${p.rodape?`<div class=rodape>${esc(p.rodape)}</div>`:''}</div>
 <div class=foot><div class=wa>${WA}<div class=sep></div><div><div class=l>Dúvidas? Chame no WhatsApp</div><div class=num2>${esc((MARCA.whatsapp||'').trim())}</div></div></div></div>
 ${p.creditos?`<div class=cred>${esc(p.creditos)}</div>`:''}<div class=frame></div>
 <script>const N=${p.destinos.length},PC=${p.porCartao},ORD=${JSON.stringify(p.ordem)};
 window.setT=function(t){const k=Math.floor(t/PC),i=ORD[k%ORD.length],lt=t-k*PC;
  for(let j=0;j<N;j++){document.getElementById('p'+j).style.display=j===i?'block':'none';document.getElementById('c'+j).style.display=j===i?'flex':'none'}
  const im=document.querySelector('#p'+i+' img');im.style.transform='translate(-50%,-50%) scale('+(1.04+0.05*lt/PC)+')';
  const q=Math.min(lt/0.12,1),s=0.96+0.04*(1-Math.pow(1-q,3));document.getElementById('c'+i).style.transform='scale('+s+')';};</script></body></html>`;}
(async()=>{const f=path.resolve(process.argv[2]);const p=JSON.parse(fs.readFileSync(f,'utf8'));
 p.porCartao=p.porCartao||0.34;const voltas=p.voltas||4,n=p.destinos.length;
 // ordem: cada volta embaralhada de forma fixa, sem repetir o mesmo destino na virada de volta
 let s=7,ord=[];for(let v=0;v<voltas;v++){const a=[...Array(n).keys()];for(let k=n-1;k>0;k--){s=(s*9301+49297)%233280;const r=Math.floor(s/233280*(k+1));[a[k],a[r]]=[a[r],a[k]]}
  if(ord.length&&ord[ord.length-1]===a[0])a.push(a.shift());ord=ord.concat(a)}
 p.ordem=ord;const total=ord.length*p.porCartao,frames=Math.round(total*FPS);
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:W,height:H}});
 await pg.setContent(page(p),{waitUntil:'networkidle'});await pg.evaluate(()=>document.fonts.ready);
 // nomes longos: reduz a fonte até caber
 await pg.evaluate(()=>document.querySelectorAll('.card').forEach(c=>{c.style.display='flex';const e=c.querySelector('.nm');let fs=parseFloat(getComputedStyle(e).fontSize);while(e.scrollWidth>e.clientWidth&&fs>30){fs-=2;e.style.fontSize=fs+'px'}c.style.display='none'}));
 const SUF=Q?'-quadrado':'';const out=f.replace(/\.json$/,SUF+'.mp4');
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-preset','medium','-crf','19','-movflags','+faststart',out]);
 let er='';ff.stderr.on('data',d=>er+=d);
 for(let k=0;k<frames;k++){await pg.evaluate(t=>window.setT(t),k/FPS);const buf=await pg.screenshot({type:'jpeg',quality:90});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
 ff.stdin.end();await new Promise((r,j)=>ff.on('close',c=>c===0?r():j(new Error(er))));
 await pg.evaluate(t=>window.setT(t),0.2);await pg.screenshot({path:f.replace(/\.json$/,SUF+'-capa.png')});await b.close();
 console.log(out,total.toFixed(1)+'s',frames+' quadros');})();
