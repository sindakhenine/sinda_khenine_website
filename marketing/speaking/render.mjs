// Offline renderer. Run after next build with @napi-rs/canvas (0.1.100) and FFmpeg.
// node marketing/speaking/render.mjs [--preview] [en de fr]
import {createRequire} from "node:module";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {mkdirSync, readFileSync, readdirSync, writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {join} from "node:path";

const {createCanvas, loadImage, GlobalFonts} = createRequire(import.meta.url)("@napi-rs/canvas");
const root = fileURLToPath(new URL("../../", import.meta.url));
const copy = JSON.parse(readFileSync(join(root, "content/speaking/film.json")));
const assets = join(root, "public/media/speaking");
const preview = process.argv.includes("--preview");
const output = preview ? join(root,"audit/speaking-preview") : join(root,"public/media");
mkdirSync(output,{recursive:true});
const fonts = join(root,".next/static/media");
// Next preloads the Latin font subsets. Registering every subset masks the Latin glyphs.
for (const font of readdirSync(fonts).filter(f => f.includes("-s.p.") && f.endsWith(".woff2"))) GlobalFonts.registerFromPath(join(fonts,font));
for (const face of ["Inter","JetBrains Mono","Space Grotesk Light"]) {
  if (!GlobalFonts.has(face)) throw Error("Missing Latin font: "+face);
}
const [stage, crowd, room] = await Promise.all(["presenting","audience","session"].map(key=>loadImage(join(assets,"berlin-2026-"+key+".jpeg"))));
const W=1920, H=1080, fps=30, seconds=28;
const canvas=createCanvas(W,H), c=canvas.getContext("2d");
const ink="#0e192c", sky="#a7ceff", blue="#204fc3", paper="#f8f9fc", mint="#8adace";
const display='600 SIZEpx "Space Grotesk Light", Inter', serif='italic SIZEpx Georgia', body='500 SIZEpx Inter', mono='SIZEpx "JetBrains Mono"';
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const fade=(t,a,b)=>ease((t-a)/(b-a));
function rect(x,y,w,h,fill) {c.fillStyle=fill;c.fillRect(x,y,w,h)}
function dot(x,y,r,fill){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()}
function gradient(a,b,stops) {
  const g=c.createLinearGradient(a,0,b,0);
  for(const [at,color] of stops)g.addColorStop(at,color);
  rect(0,0,W,H,g);
}
function shot(img,x,width,zoom,fx=.5,fy=.5){
  const k=Math.max(width/img.width,H/img.height)*zoom;
  const w=width/k,h=H/k;
  c.drawImage(img,(img.width-w)*fx,(img.height-h)*fy,w,h,x,0,width,H);
}
function type(s,x,y,size,style,color,max=1690,align="left"){
  const lines=s.split("\n");
  c.font=style.replace("SIZE",size);
  const measure=Math.max(...lines.map(line=>c.measureText(line).width));
  const fitted=Math.min(size,size*max/measure);
  c.font=style.replace("SIZE",fitted);
  c.textAlign=align;c.fillStyle=color;
  lines.forEach((line,i)=>c.fillText(line,x,y+i*size*1.12));
}
function rise(t,draw){
  const f=1-Math.pow(1-Math.min(1,Math.max(0,t/.55)),3);
  c.save(); c.globalAlpha*=f; c.translate(0,42*(1-f)); draw(); c.restore();
}
function tag(text,x,y,color,t){
  rect(x,y-14,84*fade(t,-.3,.55),3,color);
  type(text.toUpperCase(),x+110,y,33,mono,color);
}
function opening(t){
  shot(stage,0,W,1.015+.015*t,.46,.58);
  gradient(0,W,[[0,"#06142bf7"],[.28,"#091930d9"],[.57,"#0a1c3720"],[1,"#081e3a06"]]);
  const g=c.createLinearGradient(0,400,0,H);
  g.addColorStop(0,"#07152b00");g.addColorStop(1,"#06132ad1");rect(0,0,W,H,g);
  tag("MLCon Berlin   /   19.11.2026",116,440,sky,t);
  type("Sinda",102,643,198,display,paper,815);
  type("Khenine.",94,838-28*fade(t,0,1.4),186,serif,sky,842);
}
function question(t,s){
  rect(0,0,W,H,ink);
  const division=1090-32*fade(t,0,5);
  shot(crowd,division,W-division,1.04+.013*t,.54,.52);
  rect(division,0,8,H,sky);
  tag(s.customer,114,260,mint,t);
  rise(t,()=>type(s.question,108,464,101,display,paper,884));
  rise(t-.5,()=>type(s.days,101,753,152,serif,sky,887));
}
function scale(t,s){
  const light=t>=5, change=fade(t,5,6.2), primary=light?ink:paper, accent=light?blue:sky;
  rect(0,0,W,H,light?paper:ink);
  const x0=152,dx=(W-2*x0)/60, marker=x0+dx*45, end=x0+dx*60*fade(t,0,1.25)-30*dx*change;
  const local=t%5;
  rise(local,()=>type(light?s.expired:s.reply,132,285,139,display,primary,1650));
  rise(local-.12,()=>type(light?s.limit:s.source,143,422,68,body,primary,1630));
  const y=736;
  rect(x0,y,W-2*x0,4,light?"#b7c8e3":"#41526d");
  for(let i=0;i<=60;i++){
    const major=i%15===0;
    rect(x0+dx*i-1.5,y+22,major?4:2,major?40:i%5===0?25:13,major?primary:light?"#91a9d2":"#607696");
    if(major) type(String(i),x0+dx*i,y+138,48,mono,primary,170,"center");
  }
  rect(x0,y-6,end-x0,14,accent);
  dot(end,y,17,accent);
  rect(marker-2,635,4,y-635,light?ink:mint);
  dot(marker,y,30,light?ink:mint);
  dot(marker,y,14,light?paper:ink);
  type(s.mark,marker,598,73,serif,light?blue:mint,440,"center");
}
function lesson(t,s){
  shot(room,0,W,1.07-.012*t,.5,.49);
  const g=c.createLinearGradient(0,110,0,H);
  g.addColorStop(0,"#0612260a");g.addColorStop(.4,"#081a33b0");g.addColorStop(.8,"#07162df2");
  rect(0,0,W,H,g);
  rise(t,()=>type(s.lesson,110,642,95,display,paper,1680));
  rise(t-.6,()=>type(s.fix,104,884,102,serif,sky,1690));
}
function close(t,s,lang){
  rect(0,0,W,H,ink);
  tag("MLCon    /    Sinda Khenine",124,210,sky,t);
  rise(t,()=>type(s.follow,113,418,119,display,paper,1670));
  rise(t-.34,()=>type(s.refund,104,728,151,serif,sky,1680));
  rise(t-.7,()=>type("sindakhenine.com"+(lang==="en"?"":"/"+lang)+"/speaking",122,924,43,mono,mint));
}
function render(t,lang){
  const s=copy[lang];
  c.imageSmoothingEnabled=true;
  const scenes=[[0,opening],[4,question],[9,scale],[19,lesson],[24,close]];
  const i=scenes.findLastIndex(([start])=>t>=start);
  const [start,draw]=scenes[i];
  const elapsed=t-start;
  // Reveal the next shot behind a moving cobalt edge, keeping the day marker fixed at the policy change.
  const wipe=elapsed<.5 && i>0;
  if(wipe){
    const [prev,before]=scenes[i-1];
    before(start-prev-.001,s,lang);
    const x=W*(1-fade(elapsed,0,.5));
    rect(x-24,0,24,H,blue);
    c.save();c.beginPath();c.rect(x,0,W-x,H);c.clip();
  }
  draw(elapsed,s,lang);
  if(wipe)c.restore();
  if(Math.abs(t-14)<.21)rect(0,0,W,H,"rgba(32,79,195,"+(1-ease(Math.abs(t-14)/.21))+")");
  if(t>27.65){c.save();c.globalAlpha=fade(t,27.65,28);opening(0);c.restore()}
}
const args=process.argv.slice(2).filter(k=>k!=="--preview");
for(const lang of args.length?args:Object.keys(copy)){
  if(!Object.hasOwn(copy,lang))throw Error("Unknown language");
  const prefix=join(output,preview?"mlcon-"+lang:"sinda_conference_reel"+(lang==="en"?"":"-"+lang));
  if(preview){
    for(const t of [2,6,11,16,21,26]){render(t,lang);writeFileSync(prefix+"-"+t+".jpg",canvas.toBuffer("image/jpeg",90))}
    continue;
  }
  const ff=spawn("ffmpeg",["-nostdin","-loglevel","error","-y","-f","rawvideo","-pix_fmt","rgba","-s","1920x1080","-r",String(fps),"-i","-","-an","-c:v","libx264","-crf","22","-preset","fast","-threads","5","-maxrate","3100k","-bufsize","4200k","-pix_fmt","yuv420p","-movflags","+faststart",prefix+".mp4"],{stdio:["pipe","ignore","inherit"]});
  const done=once(ff,"close");
  for(let frame=0;frame<seconds*fps;frame++){
    render(frame/fps,lang);
    if(frame===60 && lang==="en") writeFileSync(prefix+"_poster.jpg",canvas.toBuffer("image/jpeg",86));
    if(!ff.stdin.write(Buffer.from(canvas.data())))await once(ff.stdin,"drain");
  }
  ff.stdin.end();
  if((await done)[0]!==0) throw Error("Encoding failed for "+lang);
  console.log("Finished",lang);
}
