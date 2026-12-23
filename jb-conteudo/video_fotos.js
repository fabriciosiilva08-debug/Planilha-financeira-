// Uso: node video_fotos.js caminho/projeto.json [--quadrado]  -> MP4 1080x1920 (ou 1080x1080 para o feed, com sufixo -quadrado) 30fps COM a narração do usuário, fotos em tela cheia
// (movimento "Ken Burns"), figuras animadas e o visual dourado da J&B (logo original + WhatsApp).
// projeto.json: {"titulo","audio":"caminho do mp3/m4a","creditos":"texto curto opcional","cenas":[
//   {"ini":0,"fim":4.3,"foto":"assets/...jpg","mov":"in|out|esq|dir","tipo":"capa","tag":"Você sabia?","chapeu":"...","titulo":"*destaque*"},
//   {"tipo":"numero","numero":"720","unidade":"m","texto":"...","figura":"profundidade|distancia","ano":true (ano: sem ponto de milhar)},
//   {"tipo":"itens","titulo":"...","itens":[{"icone":"mapa","t":"..."}]},
//   {"tipo":"cta","titulo":"...","cta":"...","fotos":["a.jpg","b.jpg","c.jpg"]} ]}
// Os tempos (ini/fim) devem seguir as pausas da narração (use ffmpeg silencedetect para achá-las).
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {spawn,execFileSync}=require('child_process');
const {ICONES,WA,LOGO,MARCA,esc,hl}=require('./render.js');
const Q=process.argv.includes('--quadrado'); // formato 1:1 para o feed
const FPS=30,W=1080,H=Q?1080:1920,ROOT=__dirname;
const img=p=>'data:image/jpeg;base64,'+fs.readFileSync(path.resolve(ROOT,p)).toString('base64');
const css=`@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#1b120c;font-family:'Nunito Sans',sans-serif;color:#fff}
.ph{position:absolute;inset:0;overflow:hidden;opacity:0}.ph img{position:absolute;left:50%;top:50%;height:100%;min-width:100%;object-fit:cover;transform-origin:center}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,12,6,.55) 0%,rgba(20,12,6,.08) 20%,rgba(20,12,6,.12) 32%,rgba(20,12,6,.72) 48%,rgba(20,12,6,.86) 70%,rgba(20,12,6,.92) 100%)}
.paper{position:absolute;inset:0;opacity:0;background:radial-gradient(ellipse at 50% 18%,#fffcf7 0,#fbf3e8 40%,transparent 75%),linear-gradient(180deg,#fbf4ea 0%,#f6e9d8 60%,#eedcc3 100%)}
.frame{position:absolute;inset:26px;border-radius:44px;border:5px solid transparent;pointer-events:none;
 background:linear-gradient(135deg,#f6e6c8,#c39760 30%,#f3ddb4 55%,#b5844f 80%,#ecd3a6) border-box;-webkit-mask:linear-gradient(#000 0 0) padding-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.logo{position:absolute;top:70px;left:50%;width:210px;transform:translateX(-50%);filter:drop-shadow(0 2px 10px rgba(0,0,0,.45))}
.prog{position:absolute;left:110px;right:110px;top:320px;height:5px;border-radius:5px;background:rgba(255,255,255,.25);overflow:hidden}
.prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#f1d9ad,#c39456)}
.sc{position:absolute;left:96px;right:96px;bottom:640px;opacity:0}
.tag{display:inline-block;padding:16px 46px;border-radius:60px;font-weight:800;letter-spacing:.14em;font-size:30px;text-transform:uppercase;color:#3b2314;
 background:linear-gradient(180deg,#f7e6cb,#ddbb8d);border:2.5px solid #c49a66;margin-bottom:30px}
.kick{display:inline-block;padding:6px 14px;margin-left:-14px;border-radius:12px;background:rgba(20,12,6,.55);font-size:30px;font-weight:800;letter-spacing:.22em;text-transform:uppercase;color:#f1d9ad;margin-bottom:14px;text-shadow:0 2px 6px rgba(0,0,0,.9),0 0 20px rgba(0,0,0,.6)}
h1{font-family:'Playfair Display',serif;font-weight:700;font-size:108px;line-height:1.04;text-shadow:0 4px 24px rgba(0,0,0,.45);font-variant-numeric:lining-nums}
.hi{font-style:italic;font-weight:600;color:#f1d9ad}
.sw{display:block;width:430px;height:34px;margin-top:12px}
.num{font-family:'Playfair Display';font-weight:700;font-size:250px;line-height:.95;color:#f6e3bf;text-shadow:0 6px 30px rgba(0,0,0,.5);font-variant-numeric:lining-nums tabular-nums;white-space:nowrap}
.num small{font-size:120px;margin-left:16px;color:#e3c08b}
.ntx{font-size:50px;font-weight:700;line-height:1.3;margin-top:20px;max-width:800px;text-shadow:0 2px 14px rgba(0,0,0,.6)}.ntx .hi{font-family:'Playfair Display'}
.fig{position:absolute;pointer-events:none}
.its{display:flex;flex-direction:column;gap:26px;margin-top:34px}
.it{display:flex;align-items:center;gap:28px;padding:22px 30px;border-radius:34px;background:rgba(251,243,232,.92);color:#3b2314;border:2px solid #d6b07c;box-shadow:0 12px 30px rgba(0,0,0,.3)}
.it .ic{flex:none;width:100px;height:100px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#fbeedb 0,#e8cda6 55%,#d3ad7c 100%);color:#3b2314}
.it .ic svg{width:58px;height:58px}.it .ic.no{background:radial-gradient(circle at 35% 30%,#f6d6cc 0,#e0a594 60%,#c9806d 100%);color:#5a1d10}.it span{font-size:44px;font-weight:800;line-height:1.15}
.ctaw{position:absolute;left:96px;right:96px;top:380px;text-align:center;opacity:0;color:#3b2314}
.ctaw h1{color:#3b2314;text-shadow:none;font-size:96px}.ctaw .hi{background:linear-gradient(180deg,#c39456,#8a5b2e);-webkit-background-clip:text;background-clip:text;color:transparent}
.pol{display:flex;justify-content:center;gap:0;margin-top:60px;height:420px}
.pol div{width:300px;height:380px;padding:14px 14px 50px;background:#fff;box-shadow:0 14px 30px rgba(70,40,20,.3);margin:0 -24px}
.pol img{width:100%;height:100%;object-fit:cover}
.ctat{font-size:32px;letter-spacing:.16em;font-weight:800;margin-top:40px;line-height:1.5;color:#3b2314}
.cred{position:absolute;left:0;right:0;bottom:70px;text-align:center;font-size:20px;color:rgba(59,35,20,.6);opacity:0}
.foot{position:absolute;left:0;right:0;bottom:430px;display:flex;justify-content:center}
.wa{display:flex;align-items:center;gap:24px;color:#fff;border-radius:80px;padding:22px 52px 22px 38px;background:linear-gradient(180deg,#7a4c2c,#4b2b18);border:3px solid #d6b07c;box-shadow:0 12px 30px rgba(0,0,0,.4)}
.wa .sep{width:2px;height:66px;background:rgba(255,255,255,.45)}.wa .l{font-size:27px;font-weight:600}.wa .num2{font-size:50px;font-weight:800;line-height:1.1}
.dot{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(246,227,191,.9),rgba(246,227,191,0) 70%)}`+(Q?`
.shade{background:linear-gradient(180deg,rgba(20,12,6,.72) 0%,rgba(20,12,6,.45) 14%,rgba(20,12,6,.18) 25%,rgba(20,12,6,.38) 38%,rgba(20,12,6,.8) 56%,rgba(20,12,6,.92) 100%)}
.frame{inset:22px;border-radius:36px}
.logo{top:40px;width:130px}.prog{top:200px;left:90px;right:90px}
.sc{left:84px;right:84px;bottom:205px}
.tag{font-size:22px;padding:10px 30px;margin-bottom:16px}.kick{font-size:22px;margin-bottom:10px}
h1{font-size:74px}.sw{width:320px;height:26px;margin-top:6px}
.num{font-size:170px}.num small{font-size:80px;margin-left:12px}.ntx{font-size:36px;margin-top:12px;max-width:760px}
.sc h1[style]{font-size:60px!important}.its{gap:14px;margin-top:20px}
.it{gap:20px;padding:12px 22px;border-radius:26px}.it .ic{width:70px;height:70px}.it .ic svg{width:40px;height:40px}.it span{font-size:32px}
.ctaw{top:228px;left:84px;right:84px}.ctaw h1{font-size:68px}
.pol{margin-top:28px;height:310px}.pol div{width:210px;height:270px;padding:10px 10px 34px;margin:0 -16px}
.ctat{font-size:24px;margin-top:10px}.cred{bottom:34px;font-size:16px}
.foot{bottom:44px;transform:scale(.78)}
.f-prof{top:230px!important;height:600px!important;width:80px!important;right:34px!important}
.f-dist{top:300px!important;height:110px!important;left:84px!important;width:912px!important}`:'');
const SW=`<svg class=sw viewBox="0 0 430 34"><path d="M4 26 C120 6 310 4 426 20" fill="none" stroke="#f1d9ad" stroke-width="4" stroke-linecap="round"/></svg>`;
const ICX={...ICONES,
 nao:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="m8.5 8.5 7 7M15.5 8.5l-7 7"/></svg>`,
 bateria:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10.5v3"/><path d="m11.5 9-2 3.2h3l-2 3.3" stroke-linecap="round"/></svg>`};
const FIG={
 profundidade:`<svg class="fig f-prof" style="right:40px;top:380px;width:110px;height:860px" viewBox="0 0 130 860"><line x1="65" y1="20" x2="65" y2="840" stroke="#f1d9ad" stroke-width="5" stroke-dasharray="820" stroke-dashoffset="820" class=draw /><line x1="25" y1="20" x2="105" y2="20" stroke="#f1d9ad" stroke-width="5"/><path d="M35 800 L65 845 L95 800" fill="none" stroke="#f1d9ad" stroke-width="5" class=tip opacity="0"/></svg>`,
 distancia:`<svg class="fig f-dist" style="left:96px;right:96px;top:560px;height:140px;width:888px" viewBox="0 0 888 140"><path d="M20 100 C220 20 520 140 868 60" fill="none" stroke="#f1d9ad" stroke-width="5" stroke-dasharray="1000" stroke-dashoffset="1000" class=draw /><circle cx="20" cy="100" r="14" fill="#f1d9ad"/><g class=tip opacity="0"><path d="M868 18 a22 22 0 0 1 22 22 c0 18 -22 44 -22 44 s-22 -26 -22 -44 a22 22 0 0 1 22 -22z" fill="#c39456" stroke="#f6e3bf" stroke-width="3"/><circle cx="868" cy="40" r="8" fill="#f6e3bf"/></g></svg>`};
function sceneHTML(c,i){
 if(c.tipo==='capa')return `<div class=sc id=s${i}><div class=tag>${esc(c.tag||'Você sabia?')}</div><br>${c.chapeu?`<div class=kick>${esc(c.chapeu)}</div>`:''}<h1>${hl(c.titulo)}</h1>${SW}</div>`;
 if(c.tipo==='numero')return `${c.figura?FIG[c.figura].replace('class="fig','data-s="'+i+'" class="fig'):''}<div class=sc id=s${i}>${c.chapeu?`<div class=kick>${esc(c.chapeu)}</div>`:''}<div class=num><span data-count="${esc(c.numero)}"${c.ano?' data-ano="1"':''}>${esc(c.numero)}</span><small>${esc(c.unidade||'')}</small></div><div class=ntx>${hl(c.texto)}</div></div>`;
 if(c.tipo==='itens')return `<div class=sc id=s${i}>${c.chapeu?`<div class=kick>${esc(c.chapeu)}</div>`:''}<h1 style="font-size:84px">${hl(c.titulo)}</h1><div class=its>${c.itens.map(x=>`<div class=it${x.em!=null?` data-em="${x.em}"`:''}><div class="ic${x.icone==='nao'?' no':''}">${ICX[x.icone]||''}</div><span>${esc(x.t)}</span></div>`).join('')}</div></div>`;
 if(c.tipo==='cta')return `<div class=ctaw id=s${i}><h1>${hl(c.titulo)}</h1><div class=pol>${(c.fotos||[]).map((f,k)=>`<div style="transform:rotate(${[-7,3,8][k%3]}deg)"><img src="${img(f)}"></div>`).join('')}</div><div class=ctat>${esc(c.cta||'').replace(/ PARA /,'<br>PARA ')}</div></div>`;
 throw new Error('tipo desconhecido '+c.tipo);}
function page(p){
 const fotos=p.cenas.map((c,i)=>c.foto?`<div class=ph id=p${i}><img src="${img(c.foto)}"></div>`:'').join('');
 const dots=Array.from({length:14},(_,k)=>{const s=18+((k*37)%40);return `<div class=dot style="width:${s}px;height:${s}px;left:${(k*173)%1000+40}px;top:${(k*311)%1500+200}px" data-k=${k}></div>`}).join('');
 return `<!doctype html><html><head><meta charset=utf-8><style>${css}</style></head><body>${fotos}<div class=shade id=shade></div><div class=paper id=paper></div><div id=dots>${dots}</div>
 ${p.cenas.map(sceneHTML).join('')}<img class=logo src="${LOGO}"><div class=prog><i></i></div>
 <div class=foot><div class=wa>${WA}<div class=sep></div><div><div class=l>Dúvidas? Chame no WhatsApp</div><div class=num2>${esc((MARCA.whatsapp||'').trim())}</div></div></div></div>
 <div class=cred id=cred>${esc(p.creditos||'')}</div><div class=frame></div>
 <script>
 const C=${JSON.stringify(p.cenas.map(c=>({ini:c.ini,fim:c.fim,tipo:c.tipo,mov:c.mov||'in',foto:!!c.foto,figura:c.figura||null})))};const TOT=${p.total};
 const cl=x=>Math.min(Math.max(x,0),1),ease=x=>1-Math.pow(1-cl(x),3),eio=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
 const counts=[...document.querySelectorAll('[data-count]')].map(e=>{const raw=e.dataset.count;const dec=(raw.split(',')[1]||'').length;return {e,v:parseFloat(raw.replace(/\\./g,'').replace(',','.')),dec,ano:!!e.dataset.ano}});
 window.setT=function(t){document.querySelector('.prog i').style.width=(100*t/TOT)+'%';
  let ctaOn=0;
  C.forEach((c,i)=>{const d=c.fim-c.ini,lt=t-c.ini,last=i===C.length-1;
   const vis=lt>=-0.4&&lt<=d+0.4;
   // foto: crossfade e Ken Burns
   const ph=document.getElementById('p'+i);
   if(ph){const a=last?cl((lt+0.4)/0.4):Math.min(cl((lt+0.4)/0.4),cl((d+0.4-lt)/0.4));ph.style.opacity=vis?a:0;
    const k=cl((lt+0.4)/(d+0.8));const im=ph.querySelector('img');let s=1.06+0.10*k,x=0;
    if(c.mov==='out')s=1.18-0.10*k; if(c.mov==='esq')x=-6*k+3; if(c.mov==='dir')x=6*k-3;
    im.style.transform='translate(calc(-50% + '+x+'%),-50%) scale('+s+')';}
   // texto/conteúdo
   const s=document.getElementById('s'+i);const inn=ease(lt/0.55),out=last?1:1-ease((lt-(d-0.3))/0.3);
   s.style.opacity=(lt<0||lt>d)?0:Math.min(inn,out);s.style.transform='translateY('+((1-inn)*70)+'px)';
   s.querySelectorAll('.it').forEach((e,j)=>{const q=e.dataset.em!=null?ease((t-parseFloat(e.dataset.em))/0.5):ease((lt-0.35-j*0.45)/0.5);e.style.opacity=q;e.style.transform='translateX('+((1-q)*-80)+'px)'});
   s.querySelectorAll('.pol div').forEach((e,j)=>{const q=ease((lt-0.4-j*0.25)/0.5);e.style.opacity=q;e.style.translate='0 '+((1-q)*120)+'px'});
   if(c.tipo==='cta')ctaOn=Math.max(ctaOn,cl((lt+0.2)/0.6)*(lt<=d+1?1:1));
   // figuras
   document.querySelectorAll('.fig[data-s="'+i+'"]').forEach(f=>{f.style.opacity=(lt<0||lt>d)?0:Math.min(ease(lt/0.4),out);const q=eio((lt-0.3)/1.6);
    f.querySelectorAll('.draw').forEach(l=>{const L=parseFloat(l.getAttribute('stroke-dasharray'));l.style.strokeDashoffset=L*(1-q)});
    f.querySelectorAll('.tip').forEach(g=>g.setAttribute('opacity',cl((lt-1.7)/0.3)));});
  });
  counts.forEach(o=>{const sc=o.e.closest('.sc');const i=+sc.id.slice(1);const q=eio((t-C[i].ini-0.2)/1.6);
   o.e.textContent=(o.v*q).toLocaleString('pt-BR',{minimumFractionDigits:o.dec,maximumFractionDigits:o.dec,useGrouping:!o.ano})});
  document.getElementById('paper').style.opacity=ctaOn;document.getElementById('shade').style.opacity=1-ctaOn;document.getElementById('cred').style.opacity=ctaOn;
  document.querySelectorAll('.logo').forEach(e=>e.style.filter=ctaOn>0.5?'none':'drop-shadow(0 2px 10px rgba(0,0,0,.45))');
  document.querySelector('.prog').style.background=ctaOn>0.5?'rgba(176,132,79,.25)':'rgba(255,255,255,.25)';
  document.querySelectorAll('.dot').forEach(e=>{const k=+e.dataset.k;e.style.opacity=(0.25+0.35*Math.sin(t*1.3+k))*(1-ctaOn*0.6);e.style.transform='translateY('+(-((t*22+k*40)%260))+'px)'});
 };</script></body></html>`;}
(async()=>{const f=path.resolve(process.argv[2]);const p=JSON.parse(fs.readFileSync(f,'utf8'));
 const audio=p.audio?path.resolve(path.dirname(f),p.audio):null;
 p.total=audio?parseFloat(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',audio]).toString()):p.cenas[p.cenas.length-1].fim;
 const frames=Math.round(p.total*FPS);
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:W,height:H}});
 await pg.setContent(page(p),{waitUntil:'networkidle'});await pg.evaluate(()=>document.fonts.ready);
 const av=await pg.evaluate(()=>{const o=[];document.querySelectorAll('.num').forEach(e=>{e.closest('.sc').style.opacity=1;let fs=parseFloat(getComputedStyle(e).fontSize);while(e.scrollWidth>e.clientWidth&&fs>100){fs-=6;e.style.fontSize=fs+'px'}});document.querySelectorAll('.sc,.ctaw').forEach(e=>{const pv=e.style.opacity;e.style.opacity=1;const r=e.getBoundingClientRect(),pr=document.querySelector('.prog').getBoundingClientRect(),w=document.querySelector('.foot .wa').getBoundingClientRect();if(r.top<pr.bottom+10)o.push('AVISO: '+e.id+' invade o topo');if(e.classList.contains('ctaw')&&r.bottom>w.top-10)o.push('AVISO: '+e.id+' invade o WhatsApp');e.style.opacity=pv});return o});
 const SUF=Q?'-quadrado':'';const out=f.replace(/\.json$/,SUF+'.mp4');
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-',...(audio?['-i',audio,'-map','0:v','-map','1:a','-c:a','aac','-b:a','192k','-shortest']:[]),
  '-c:v','libx264','-pix_fmt','yuv420p','-preset','medium','-crf','19','-movflags','+faststart',out]);
 let er='';ff.stderr.on('data',d=>er+=d);
 for(let k=0;k<frames;k++){await pg.evaluate(t=>window.setT(t),k/FPS);const buf=await pg.screenshot({type:'jpeg',quality:90});
  if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
 ff.stdin.end();await new Promise((r,j)=>ff.on('close',c=>c===0?r():j(new Error(er))));
 await pg.evaluate(t=>window.setT(t),2.2);await pg.screenshot({path:f.replace(/\.json$/,SUF+'-capa.png')});await b.close();
 console.log(out,p.total.toFixed(1)+'s',frames+' quadros',av.join(' | ')||'ok');})();
