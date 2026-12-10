// Uso: node reels_frases.js videos/projeto.json
// Reels emocional de cortes rápidos: clipes reais (Pixabay, sem IA) em sequência, frases centralizadas em branco
// com destaque dourado (*palavra*), logo da J&B e WhatsApp só no encerramento. Sem áudio (música entra no app).
// projeto.json: {"saida":"videos/NN-slug","clipes":[{"src":"assets/videos/.../01.mp4","ini":3,"dur":1.5,"x":0.5}],
//   "frases":[{"de":0,"ate":3,"texto":"Você tem *365* novas oportunidades","sub":"..."}],
//   "fim":{"de":15,"textoDe":17 (opcional),"titulo":"2027 merece ser *vivido*.","texto":"Envie este vídeo..."},"creditos":"..."}
// Narração: "audio":"videos/x.mp3" (e "audioEm" s); frases podem ter "subDe" (2ª linha entra depois).
// "x" = posição do recorte vertical (0 = esquerda, 1 = direita). Clipes de origem em 16:9 ou 9:16.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');
const {WA,LOGO,MARCA,esc,hl}=require('./render.js');
const ROOT=__dirname;const p=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const OUT=path.resolve(ROOT,p.saida);const TMP=OUT+'-tmp';fs.mkdirSync(TMP,{recursive:true});
const ff=a=>execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y',...a]);
// 1) cortes
const segs=p.clipes.map((c,i)=>{const o=path.join(TMP,`c${String(i).padStart(2,'0')}.mp4`);
 ff(['-ss',String(c.ini||0),'-t',String(c.dur),'-i',path.resolve(ROOT,c.src),'-an','-vf',
  `scale=-2:1920,crop=1080:1920:(iw-1080)*${c.x??0.5}:0,fps=30,format=yuv420p`,'-c:v','libx264','-crf','18','-preset','veryfast',o]);return o});
fs.writeFileSync(path.join(TMP,'list.txt'),segs.map(s=>`file '${s}'`).join('\n'));
const BG=path.join(TMP,'bg.mp4');ff(['-f','concat','-safe','0','-i',path.join(TMP,'list.txt'),'-c','copy',BG]);
const TOT=p.clipes.reduce((a,c)=>a+c.dur,0);
// 2) camadas de texto (PNG transparente)
const css=`@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,600;6..12,700;6..12,800;6..12,900&family=Playfair+Display:ital,wght@0,700;0,800;1,600;1,700&display=swap');
*{margin:0;padding:0;box-sizing:border-box}html,body{background:transparent}
body{width:1080px;height:1920px;position:relative;overflow:hidden;font-family:'Nunito Sans',sans-serif;color:#fff}
.shade{position:absolute;inset:0;background:radial-gradient(ellipse 80% 38% at 50% 47%,rgba(15,9,4,.55),rgba(15,9,4,.18) 70%,rgba(15,9,4,0))}
.shade2{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,9,4,.35),rgba(15,9,4,.55) 40%,rgba(15,9,4,.7))}
.bx{position:absolute;left:90px;right:90px;top:50%;transform:translateY(-55%);text-align:center}
.t{font-family:'Playfair Display',serif;font-variant-numeric:lining-nums;font-weight:800;font-size:84px;line-height:1.12;text-shadow:0 4px 28px rgba(0,0,0,.6)}
.t .hi{font-style:italic;font-weight:700;color:#f3d9a4}
.ln{width:200px;height:3px;margin:34px auto;background:linear-gradient(90deg,transparent,#e8c98f,transparent)}
.s{font-size:46px;font-weight:700;line-height:1.25;text-shadow:0 2px 18px rgba(0,0,0,.7)}
.logo{width:250px;margin:0 auto 40px;display:block;filter:drop-shadow(0 3px 14px rgba(0,0,0,.6))}
.fim .t{font-size:96px}.fim .s{font-size:42px}
.foot{position:absolute;left:0;right:0;bottom:330px;display:flex;justify-content:center}
.wa{display:flex;align-items:center;gap:22px;border-radius:80px;padding:18px 46px 18px 32px;background:linear-gradient(180deg,#7a4c2c,#4b2b18);border:3px solid #d6b07c;box-shadow:0 12px 30px rgba(0,0,0,.4)}
.wa svg{width:62px;height:62px}.wa .sep{width:2px;height:58px;background:rgba(255,255,255,.45)}.wa .l{font-size:24px;font-weight:600}.wa .n{font-size:46px;font-weight:800;line-height:1.1}
.cred{position:absolute;left:80px;right:80px;bottom:250px;text-align:center;font-size:16px;color:rgba(255,255,255,.7)}`;
const pag=b=>`<!doctype html><html><head><meta charset=utf-8><style>${css}</style></head><body>${b}</body></html>`;
(async()=>{const br=await chromium.launch();const pg=await br.newPage({viewport:{width:1080,height:1920}});
 const camadas=[];const H='style="visibility:hidden"';
 const shot=async(html,nome,de,ate)=>{await pg.setContent(pag(html),{waitUntil:'networkidle'});const o=path.join(TMP,nome+'.png');await pg.screenshot({path:o,omitBackground:true});camadas.push({png:o,de,ate})};
 // "subDe" (frases) e "textoDe" (fim): a 2ª linha entra depois, no tempo da narração
 for(const [i,f] of p.frases.entries()){const bloco=(a,b,sh)=>`${sh?'<div class=shade></div>':''}<div class=bx><div class=t ${a}>${hl(f.texto)}</div>${f.sub?`<div class=ln ${a}></div><div class=s ${b}>${esc(f.sub)}</div>`:''}</div>`;
  if(f.sub&&f.subDe!=null){await shot(bloco('',H,1),`f${i}a`,f.de,f.ate);await shot(bloco(H,'',0),`f${i}b`,f.subDe,f.ate)}else await shot(bloco('','',1),`f${i}`,f.de,f.ate)}
 const F=p.fim;const fimH=(a,b,c)=>`${c?'<div class=shade2></div>':''}<div class="bx fim"><img class=logo src="${LOGO}" ${a}><div class=t ${a}>${hl(F.titulo)}</div><div class=ln ${a}></div><div class=s ${b}>${esc(F.texto)}</div></div>
  ${c?`<div class=foot><div class=wa>${WA}<div class=sep></div><div><div class=l>Planeje com a J&amp;B no WhatsApp</div><div class=n>${esc((MARCA.whatsapp||'').trim())}</div></div></div></div>${p.creditos?`<div class=cred>${esc(p.creditos)}</div>`:''}`:''}`;
 if(F.textoDe!=null){await shot(fimH('',H,1),'fima',F.de,TOT+1);await shot(fimH(H,'',0),'fimb',F.textoDe,TOT+1)}else await shot(fimH('','',1),'fim',F.de,TOT+1);
 await br.close();
 // 3) composição: cada camada entra com fade e sai antes do próximo trecho
 const inp=['-i',BG];camadas.forEach(c=>inp.push('-loop','1','-t',String(TOT),'-i',c.png));
 let fl='',last='[0:v]';camadas.forEach((c,k)=>{const a=c.de+0.12,b=Math.min(c.ate,TOT)-0.18;
  fl+=`[${k+1}:v]format=rgba,fade=t=in:st=${a}:d=0.3:alpha=1${c.ate<TOT?`,fade=t=out:st=${b}:d=0.18:alpha=1`:''}[o${k}];${last}[o${k}]overlay=0:0:enable='between(t,${c.de},${c.ate})'[v${k}];`;last=`[v${k}]`});
 ff([...inp,'-filter_complex',fl.replace(/;$/,''),'-map',last,'-t',String(TOT),'-r','30','-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart',(p.audio?TMP+'/sem-audio':OUT)+'.mp4']);
 if(p.audio)ff(['-i',TMP+'/sem-audio.mp4','-i',path.resolve(ROOT,p.audio),'-filter_complex',`[1:a]adelay=${Math.round((p.audioEm||0)*1000)}|${Math.round((p.audioEm||0)*1000)},apad,afade=t=out:st=${TOT-0.6}:d=0.6[a]`,'-map','0:v','-map','[a]','-t',String(TOT),'-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',OUT+'.mp4']);
 ff(['-ss',String(p.capaEm??0.8),'-i',OUT+'.mp4','-frames:v','1',OUT+'-capa.png']);
 fs.rmSync(TMP,{recursive:true,force:true});console.log(OUT+'.mp4 ('+TOT.toFixed(1)+' s)')})();
