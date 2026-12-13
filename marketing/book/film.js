// A 26-second silent film. Every scene can be sampled at an exact time for offline rendering.
const ctx = document.querySelector("canvas").getContext("2d", {alpha:false});
const product = document.querySelector("#product"), book = document.querySelector("#book");
const params = new URLSearchParams(location.search);
const lang = params.get("lang") || "en";
document.documentElement.lang = lang;
const W = 1920, H = 1080;
const navy = "#0e192c", sky = "#accfff", cream = "#fff9ec", gold = "#ddc496";
const serif = 'Baskerville, "Times New Roman", serif';
const clamp = x => Math.max(0, Math.min(1, x));
function ease(t, a, b) { const x = clamp((t-a)/(b-a)); return x*x*(3-2*x); }
const stops = (g,colors) => { colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v)); return g; };
const linear = (x,y,u,v,...colors) => stops(ctx.createLinearGradient(x,y,u,v),colors);
const light = (x,y,r,...colors) => stops(ctx.createRadialGradient(x,y,0,x,y,r),colors);
function fill(color,x=0,y=0,w=W,h=H) { ctx.fillStyle=color; ctx.fillRect(x,y,w,h); }
function poly(points,color,stroke,w=1) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  if(color){ctx.closePath();ctx.fillStyle=color;ctx.fill();}
  if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke();}
}
function ink(fn,alpha=1) {
  if(alpha<=0) return;
  ctx.save();ctx.globalAlpha*=clamp(alpha);fn();ctx.restore();
}
let seed=47;
function random() { seed=seed*16807%2147483647; return seed/2147483647; }
const dust=Array.from({length:165},()=>[random()*1140+780,random()*975,random()*2+.7,random()*8]);
const texture=document.createElement("canvas");
texture.width=texture.height=300;
const grain=texture.getContext("2d"), patch=grain.createImageData(300,300);
for(let i=0;i<patch.data.length;i+=4){
  const n=random()*255;
  patch.data.set([n,n,n,13],i);
}
grain.putImageData(patch,0,0);
const paper=ctx.createPattern(texture,"repeat");

// A door turning away from the viewer on a right-hand hinge, projected into the hallway.
function hallway(t) {
  const opening=ease(t,-2,7);
  const x=1260, y=180, w=355, h=685, base=y+h;
  const angle=.29+1.04*opening, depth=w*Math.sin(angle);
  const scale=1700/(1700+depth), left=x+w-w*Math.cos(angle)*scale;
  const top=500+(y-500)*scale, foot=500+(base-500)*scale;
  const sun=(left+x)*.5;
  ctx.translate(1360,515);
  const push=.98+.085*ease(t,-1,6.6)+.52*ease(t,5.6,7.2);
  ctx.scale(push,push);
  ctx.translate(-1360,-515);
  fill(linear(0,0,0,base,"#0a1429","#2d4669","#162a49"),-200,-70,2400,1250);
  fill(light(sun,510,835,"#cedffc87","#779cce44","#4575ae00"),-200,-80,2500,1120);
  // Raised wall panels and ebonised skirting.
  function mould(a,b,c,d,thickness) {
    for(const [off,color,width] of [[0,"#040e20bb",4],[2,"#b6d2fb44",2],[6,"#132640aa",5],[10,"#c0dafa33",1]]){
      const inset=off*thickness;
      ctx.strokeStyle=color;ctx.lineWidth=width*thickness;
      ctx.strokeRect(a+inset,b+inset,c-2*inset,d-2*inset);
    }
  }
  for(const a of [-138,198,534,870,1684,2020]){
    mould(a,-70,306,670,.85); mould(a,656,306,151,.8);
  }
  for (const [a,b] of [[615,21],[821,46]]) {
    fill(linear(0,a,0,a+b,"#0a132a","#344e72","#172b46","#091225"),-130,a,2300,b);
    fill("#c7dbfa50",-130,a+4,2300,1.5);
  }
  fill(linear(0,base,0,1230,"#162238","#314362","#101e32"),-200,base,2450,530);
  const floorX=a=>1410+(a-1410)*2.65;
  for(let i=-22;i<16;i++){
    const a=1440+94*i;
    poly([[a,base],[a+94,base],[floorX(a+94),1320],[floorX(a),1320]],
      i%3===0?"#0000001a":"#ffffff04","#050f2566",1.3);
  }
  for(let j=0;j<7;j++){
    const v=base+5+j*j*8;
    fill("#10172d66",-100,v,2300,1);
  }
  // Light through the opening, including reflected window bars on the floor.
  const beam=[[x-5,base],[left-2,base],[left-470,1300],[x-1220,1300]];
  ink(()=>{
    ctx.shadowColor="#e3eeff";ctx.shadowBlur=42;
    poly(beam,linear(x,base,x-95,1185,"#fcf9e9","#c2defd84","#9cc5ff08"));
    ctx.clip();
    for(let i=0;i<4;i++)fill("#25395a80",10,899+i*61,1850,3+i*2);
  });
  const doorlight=linear(x,200,x+w,780,"#bad5ef","#fffef4","#fff0d6");
  fill(doorlight,x,y,w,h);
  // The next room is just visible beyond the opening.
  for(let i=0;i<4;i++)fill("#93add043",x,270+i*134,w,8);
  for(let i=0;i<3;i++)fill("#718dac45",x+50+112*i,y,7,h);
  fill(linear(x,580,x,base,"#fffeef00","#f0f3ff","#fffcf4"),x,490,w,375);
  for(let i=0;i<5;i++){
    const d=42-i*8;
    const c=["#06152c","#527399","#1f375a","#7691b3","#11223b"][i];
    poly([[x-d,base],[x-d,y-d],[x+w+d,y-d],[x+w+d,base]],null,c,8);
  }
  // Project the four inset panels as the oak door swings.
  const point=(u,v)=>[left+(x+w-left)*u,top+(y-top)*u+v*(h*scale+(h-h*scale)*u)];
  const panel=(a,b,c,d,color,edge,l)=>poly([point(a,b),point(c,b),point(c,d),point(a,d)],color,edge,l);
  panel(0,0,1,1,linear(left,0,x+w,0,"#304d70","#192f50","#0a1730"),"#091423",3);
  poly([[left-8,top+3],[left,top],[left,foot],[left-8,foot-2]],"#f9ebce");
  for (const a of [.095,.535]) for(const [b,d] of [[.055,.565],[.632,.94]]){
    panel(a,b,a+.37,d,"#203b5a44","#040c1d99",5);
    panel(a+.013,b+.009,a+.357,d-.009,null,"#d1e4ff55",2);
    panel(a+.05,b+.024,a+.32,d-.024,"#0c182b55","#0b1628",2);
  }
  const [kx,ky]=point(.083,.59);
  fill("#1c2431",kx-7,ky-21,14,55);
  const brass=light(kx-5,ky-4,17,"#ffffed","#d3b88a","#41332b","#152238");
  ctx.beginPath();ctx.arc(kx,ky,11,0,Math.PI*2);ctx.fillStyle=brass;ctx.fill();
  fill(light(sun,550,480,"#fff9e42e","#bedcff18","#cedbff00"),650,0,1500,1100);
  fill(linear(465,0,1350,0,"#061023fa","#07152bd9","#07152b88","#07152b00"),-200,-120,2500,1510);
  for (const [u,v,r,p] of dust) {
    const a=Math.max(0,1-Math.abs(u-sun)/520)*(.3+.23*Math.sin(p+t));
    ink(()=>{ctx.beginPath();ctx.arc(u+Math.cos(t*.8+p)*24,v-t*(5+r),r,0,7);ctx.fillStyle=cream;ctx.fill();},a);
  }
}

// Ink follows the geometry of the jacket. The profile is drawn as a single unbroken stroke.
const profile="M 202 51 C 250 42 288 72 292 122 C 295 155 268 189 269 217 C 269 239 294 248 290 260 C 287 270 270 272 263 272 L 259 299 C 255 340 234 358 201 358 C 140 358 118 308 127 242 C 132 206 148 164 161 123 C 171 90 177 59 202 51 Z";
const walls=["M12 71H110V137H219V71H340V297H219V228H110V297H12Z","M12 183H110 M219 183H340"];
function draft(t, dark) {
  const line=dark?"#abbfe3":"#183a76", edge=dark?"#edd4a1":"#204fc3";
  const progress=ease(t,6.2,11.8);
  ctx.translate(1450,536);ctx.rotate((1-progress)*-.29-.012*(t-12));
  const size=2.28-.17*progress+.08*Math.sin(t*.25);ctx.scale(size,size);ctx.translate(-178,-204);
  function stroke(path,color,weight,amount=1){
    const s=new Path2D(path);
    ctx.strokeStyle=color;ctx.lineWidth=weight;
    if(amount<1) {
      const curve=document.createElementNS("http://www.w3.org/2000/svg","path");
      curve.setAttribute("d",path);
      const n=curve.getTotalLength();
      ctx.setLineDash([n,n]);ctx.lineDashOffset=n*(1-amount);
    }
    ctx.stroke(s);ctx.setLineDash([]);
  }
  ink(()=>{
    for(const x of [12,110,164,219,292,340])stroke("M"+x+" -230v900",line,.47);
    for(const y of [51,71,137,183,228,297,358])stroke("M-115 "+y+"h665",line,.47);
    for(let d=0;d<3;d++){
      ctx.beginPath();ctx.arc(190,196,129+d*41,-2.1+d,-2.1+d+Math.PI*2*progress);
      ctx.lineWidth=.45;ctx.strokeStyle=line;ctx.stroke();
    }
    for (let j=0;j<120;j++){
      const a=j*Math.PI/60, r=j%5===0?203:208;
      poly([[190+211*Math.cos(a),196+211*Math.sin(a)],[190+r*Math.cos(a),196+r*Math.sin(a)]],null,line,.5);
    }
  },.30);
  ink(()=>{
    for(const x of [12,110,219,340])stroke("M"+x+" 31v21m-4-5l8-8",line,.64);
    stroke("M1 43H356 M-10 43V312 M-16 71h20M-16 297h20",line,.7);
    stroke("M108 183A37 37 0 0 1 145 220V183Z M219 183a37 37 0 0 0-37 37V183Z",line,.7);
  },.62*progress);
  walls.forEach((p,i)=>stroke(p,edge,2.1,ease(t,6.35+i,10+i)));
  const trace=ease(t,9.2,15);
  ink(()=>stroke(profile,line,1.5,trace),.97);
  if(trace>0 && trace<1) {
    const curve=document.createElementNS("http://www.w3.org/2000/svg","path");
    curve.setAttribute("d",profile);
    const pt=curve.getPointAtLength(curve.getTotalLength()*trace);
    ctx.beginPath();ctx.arc(pt.x,pt.y,3.8,0,7);ctx.fillStyle=edge;ctx.fill();
  }
}

function copy(value,x,y,w,size,face,color,amount,leading=1.08){
  const lines=[];
  ctx.font=face.replace("@",size+"px");ctx.fillStyle=color;
  for (const phrase of value.split("\n")) {
    let row="";
    for(const word of phrase.split(" ")){
      const tryRow=row ? row+" "+word:word;
      if(row && ctx.measureText(tryRow).width>w){lines.push(row);row=word;}else row=tryRow;
    }
    lines.push(row);
  }
  lines.forEach((s,i)=>{
    const a=clamp(amount*1.24-i*.1);
    ink(()=>ctx.fillText(s,x,y+i*size*leading+(1-a)*22),a);
  });
  return y+lines.length*size*leading;
}
const roman="@ "+serif, italic="italic @ "+serif, sans='500 @ "Space Grotesk", Arial, sans-serif';
function rule(x,y,w,alpha){ink(()=>fill(gold,x,y,w,2),alpha);}
function render(t){
  const c=window.film;
  const a=ease(t,5.8,6.75),b=ease(t,11.15,12.25),d=ease(t,18.55,20.05);
  fill(navy);
  if(a<1){
    ink(()=>hallway(t));
    ink(()=>{
      copy(c.opening,132,403,985,lang==="en"?130:111,roman,cream,ease(t,-.6,.68));
      copy(c.home,137,738,925,84,italic,sky,ease(t,2.4,3.55));
    },1-ease(t,5.4,6.3));
  }
  if(a>0 && b<1)ink(()=>{
    fill(linear(120,0,1720,1080,"#fbf8f2","#f1eee8","#d2dff2"));
    ink(()=>draft(t,false));
    ink(()=>{
      fill("#365ea8",145,208,112,3);
      copy(c.question,138,378,845,lang==="en"?94:87,roman,"#132946",ease(t,6.42,7.44),1.1);
    },1-ease(t,10.94,11.7));
  },a);
  if(b>0)ink(()=>{
    fill(light(1440,390,1470,"#233e61","#102442","#081528"));
    ink(()=>draft(t,true),1-d*.86);
    ink(()=>{
      const end=copy(c.first,127,275,870,lang==="de"?84:92,roman,cream,ease(t,11.6,12.55));
      const after=copy(c.last,133,end+30,854,lang==="de"?80:85,italic,sky,ease(t,13.43,14.54));
      copy(c.credit,140,after+34,875,35,sans,cream,ease(t,15.2,16.05));
    },1-ease(t,18.45,19.5));
  },b);
  if(d>0){
    const entry=ease(t,18.65,20.9),u=(t-19)/7;
    book.style.transform="translate3d("+((1-entry)*112)+"px,"+(36-55*entry+12*u)+"px,0) rotateY("+(-50+20*entry+9*u)+"deg) rotateX("+(7-4*u)+"deg) rotateZ("+(-5+3*u)+"deg)";
    book.style.setProperty("--sheen", (127-153*ease(t,19.1,25.9))+"%");
    ink(()=>{
      copy("Sinda Khenine",139,230,940,55,sans,cream,ease(t,19.35,20.38));
      rule(140,292,124*entry,d);
      copy("The Subconscious",126,478,948,119,roman,cream,ease(t,19.4,20.5));
      copy("Architect",129,639,900,165,italic,sky,ease(t,19.8,20.85));
      copy(c.release,139,803,895,53,sans,cream,ease(t,20.32,21.36));
      copy("sindakhenine.com"+(lang==="en"?"":"/"+lang)+"/book",140,883,900,36,sans,sky,ease(t,20.76,21.73));
    },d);
  }
  fill(paper);
  const end=ease(t,25.35,26);
  ink(()=>fill(navy),end);
  product.style.opacity=d*(1-end);
}
window.ready=Promise.all([
  fetch("../../content/book/film.json").then(res=>res.json()).then(data=>{window.film=data[lang];}),
  document.querySelector("img").decode()
]).then(()=>render(Number(params.get("t")||0)));
