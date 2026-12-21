export default String.raw`
uniform vec2 size, drift;
uniform float time,pulse,iris;
varying vec2 coord;
const float PI=3.14159265359;
const vec3 gold=vec3(1.,.469,.079);
const vec3 ice=vec3(.084,.392,1.);
const vec3 purple=vec3(.457,.066,1.);
float turn,breath,morph,travel;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float peak(float f,float n){return pow(max(f,0.),n);}
float box(vec3 p,vec3 b,float r) {
  vec3 q=abs(p)-b;
  return length(max(q,0.))+min(0.,max(q.x,max(q.y,q.z)))-r;
}
vec2 closer(vec2 a,vec2 b){return a.x<b.x?a:b;}
// Eight dihedral sectors. Additional scaled plane folds in each sector form
// the repeating gem mounts inside the swept liquid-metal petals.
vec2 map(vec3 p) {
  float z=p.z+travel;
  float r=length(p.xy);
  float cell=floor(z/2.9+.5);
  float w=z-2.9*cell;
  float phase=cell*1.27+turn;
  float swell=sin(z*.95+turn);
  vec2 a=rot(turn+z*(.205+.064*morph)+.13*swell)*p.xy;
  a=abs(a);
  if(a.x<a.y) a=a.yx;
  a=rot(-PI/8.)*a;
  float ax=a.y;
  a.y=abs(a.y);
  float band=2.31+.183*swell+breath*.196;
  float fillet=.906+.09*cos(phase);
  vec3 q=vec3(a.x-band,a.y,w);
  q.x-=.33*cos(w*2.1666)*cos(phase)+.28*ax*ax;
  q.xz=rot(.4*sin(phase)+.56*morph)*q.xz;
  // Anisotropic capsule, pinched at its two poles.
  vec3 b=q;
  b.x+=.43*b.z*b.z-.29*b.y*b.y;
  b.y-=.073;
  float petal=(length(b*vec3(1.08,1.18,.665))-fillet*.853)*.78;
  float groove=abs(b.y-.175)-.015;
  vec2 result=vec2(petal,1.);
  result=closer(result,vec2(max(petal-.021,groove),2.));
  // Continuous winding ribs and a wire of incandescent gold.
  vec2 c=vec2(a.x-band+.09+.36*cos(ax*4.+swell),a.y-.734);
  result=closer(result,vec2(length(c)-.216,3.));
  result=closer(result,vec2(length(c+vec2(.153,.166))-.023,4.));
  vec3 gem=vec3(q.x-.09,q.y-.15,abs(q.z)-1.09)*1.57;
  float scale=1.57;
  for(int j=0;j<3;j++){
    gem=abs(gem);
    if(gem.z>gem.x) gem.xz=gem.zx;
    if(gem.y>gem.x) gem.xy=gem.yx;
    gem.xy=rot(.57+.17*morph)*gem.xy;
    gem=gem*1.84-vec3(.398,.328,.13);
    scale*=1.84;
    float facet=box(gem,vec3(.116,.097,.187),.144)/scale;
    result=closer(result,vec2(facet,j==1?2.:3.));
  }
  float orb=length(vec3(q.x+.688,q.y,abs(q.z)-.525))-.095;
  result=closer(result,vec2(orb,3.));
  float shell=3.65-r+.13*cos(ax*12.+w);
  return closer(result,vec2(shell,5.));
}
vec3 normalAt(vec3 p,float h) {
  vec2 e=vec2(1.,-1.)*h;
  return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+
                   e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);
}
vec3 studio(vec3 r,vec3 p,float f) {
  float lon=atan(r.x,r.y)+.41*sin(p.z+time*.72);
  float lat=r.z+.22*sin(lon*4.+time*.65);
  float u=sin(lon*5.+lat);
  vec3 glass=vec3(.011,.022,.042)*(.65+.35*r.y);
  vec3 bright=mix(vec3(.59,.763,1.),vec3(1.,.91,.73),smoothstep(-.4,.74,u));
  glass+=bright*(2.5*peak(1.-abs(lat-.43),12.)+4.4*peak(1.-abs(lat+.57),67.));
  glass+=bright*peak(abs(u),18.)*1.24*smoothstep(-.68,.03,lat);
  glass+=ice*peak(1.-abs(lat-.12),41.)*1.64;
  glass+=gold*(peak(abs(cos(lon*3.+.81)),24.)*1.88+peak(1.-abs(lat+.27),16.)*1.03);
  glass+=purple*peak(1.-abs(lat+.797),27.)*(1.3+f);
  glass+=.42*bright*smoothstep(.57,.84,-lat);
  return glass;
}
vec3 tunnel(vec2 uv) {
  vec3 rd=normalize(vec3(uv,1.16+.133*cos(time*1.79)));
  vec3 ro=vec3(.13*drift,0.);
  float z=0.,soft=0.,halo=0.;
  float hit=0.,eps=.0014;
  vec3 p;
  for(int i=0;i<88;i++){
    p=ro+z*rd;
    vec2 h=map(p);
    eps=max(.0013,z*.00049);
    if(h.x<eps) {hit=h.y;break;}
    if(z>32.) break;
    soft+=.016/(1.+120.*h.x*h.x);
    if(h.y==4.) halo+=.065/(1.+88.*h.x*h.x);
    z+=max(.0009,h.x*.72);
  }
  float radius=length(uv);
  vec3 sky=vec3(.004,.008,.024)+ice*.027*exp(-radius*3.);
  vec3 col=sky;
  if(hit>0.) {
    vec3 n=normalAt(p,eps*1.2);
    vec3 r=reflect(rd,n);
    float facing=clamp(-dot(n,rd),0.,1.);
    float f=pow(1.-facing,3.);
    vec3 lighting=studio(r,p,f);
    float film=.5+.5*cos(8.*facing+p.z*.89+time*.834);
    vec3 oxide=mix(vec3(.006,.313,.956),vec3(.38,.057,.96),film);
    vec3 alloy=mix(vec3(.97,.982,1.),oxide,.28+.26*film-f*.28);
    if(hit==2.) alloy=vec3(1.,.46,.079);
    if(hit==3.) alloy=mix(vec3(.044,.075,.22),vec3(.478,.629,.979),f);
    if(hit==5.) alloy=vec3(.021,.017,.041);
    float occ=clamp(map(p+n*.192).x/.152,.14,1.);
    col=alloy*(lighting*(.35+.68*f)+vec3(.058,.071,.092))*(.36+.64*occ);
    col+=oxide*f*.63;
    if(hit==4.) col=gold*(2.1+pulse*.64);
    col=mix(col,sky,1.-exp(-.044*z));
  }
  float phi=atan(uv.y,uv.x);
  float beams=peak(abs(sin(phi*8.+turn*3.+radius*1.82)),14.);
  col+=(ice*.094+purple*.047)*soft+gold*.82*halo;
  col+=mix(ice,gold,.42)*(.18+.41*beams)*exp(-radius*5.2)*(.72+.38*pulse);
  col+=vec3(4.,2.61,1.18)*exp(-radius*42.);
  return col;
}
// The second chamber is an infinite phyllotactic stack of polished
// ellipsoids. Solve the actual ray intersections in each spiral layer,
// carrying the local normal through to the enamel and its gold inlays.
vec3 bloomFlower(vec2 uv,float t) {
  float clock=t-4.25;
  float flow=clock*.85+.28*sin(clock*1.67)+.37*cos(clock*.83);
  float sweep=clock*.372-.29*sin(clock*.87);
  float a=atan(uv.y,uv.x);
  float rad=length(uv);
  float lens=1.13+.09*cos(t*1.83)+.044*pulse;
  vec3 ray=normalize(vec3(uv,lens));
  vec3 sky=vec3(.001,.003,.018)+ice*.025*exp(-rad*2.7);
  vec3 color=sky;
  float edge=0.;
  float best=1.e4;
  for(int j=0;j<13;j++){
    float index=floor(flow)+float(j)-2.;
    float level=index-flow;
    float d=pow(1.59,level);
    float dir=mod(index,2.)*2.-1.;
    float fold=.5+.5*cos(.75*level+clock*1.71+dir*.82);
    float count=dir>0.?12.:16.;
    float width=2.*PI/count;
    float orbit=index*2.399963+sweep+.29*dir*sin(t*.92+.28*index)+dir*.118*clock;
    float primary=floor((a-orbit)/width+.5)*width+orbit;
    float R=2.85+.22*cos(index*.86-t*1.58)+.086*pulse*dir;
    // Let the nearest layer leave the frustum before recycling it.
    R+=7.*(1.-smoothstep(-2.99,-1.68,level));
    vec3 origin=vec3(-R,0.,-d);
    float pitch=-.34+.87*fold+.16*dir;
    float yaw=.19*dir+.12*sin(index+t*.92);
    mat2 roll=rot(pitch),lean=rot(yaw);
    origin.xy=lean*origin.xy;
    origin.xz=roll*origin.xz;
    vec3 axes=vec3(1.38+fold*.21,width*R*.428,.342+fold*.28);
    vec3 b=origin/axes;
    // A tilted tip can overhang the next angular sector. Keep the
    // front intersection across both sectors for a continuous silhouette.
    for(int flank=0;flank<2;flank++) {
      float spin=primary+width*float(flank)*sign(a-primary);
      vec3 rd=vec3(rot(-spin)*ray.xy,ray.z);
      rd.xy=lean*rd.xy;
      rd.xz=roll*rd.xz;
      vec3 c=rd/axes;
      float ca=dot(c,c),cb=dot(c,b);
      float near=-cb/ca;
      vec3 mid=b+c*near;
      float h=1.-dot(mid,mid);
      if(h<=.0||near<.0) continue;
      float z=near-sqrt(h/ca);
      if(z<0.||z>best) continue;
      best=z;
      vec3 hit=b+c*z;
      vec3 n=normalize(hit/axes);
      float mu=clamp(-dot(n,rd),0.,1.);
      float fresnel=peak(1.-mu,3.);
      vec3 worldN=n;
      worldN.xz=transpose(roll)*worldN.xz;
      worldN.xy=transpose(lean)*worldN.xy;
      worldN.xy=rot(spin)*worldN.xy;
      vec3 reflected=reflect(ray,worldN);
      float localAngle=atan(hit.y,hit.x);
      float loop=length(hit.xy);
      float seed=sin(t*.849+index*.47);
      float glint=cos(17.*hit.y+hit.x*2.+t*.72);
      vec3 shine=studio(reflected,ray*z,fresnel);
      vec3 blue=mix(vec3(.006,.039,.49),vec3(.024,.55,1.05),.5+.5*cos(loop*7.+seed*2.43));
      vec3 violet=mix(vec3(.076,.003,.34),vec3(.44,.082,1.),.5+.5*cos(mu*8.+seed));
      vec3 body=mix(blue,violet,.5+.47*sin(mu*4.+t*.88+index));
      float rib=abs(hit.y)+.07*sin(3.14*hit.x);
      float metal=.5+.5*cos(loop*12.+seed*1.52+hit.x*1.6);
      float striation=sin(hit.y*76.+sin(hit.x*2.)*9.+t);
      vec3 enamel=mix(body*.16,body,.18+metal*.82)*(.93+.07*striation);
      vec3 material=mix(enamel,vec3(.68,.76,.98),.025+.56*fresnel);
      float dist=abs(loop-.91);
      float inset=abs(loop-.755-.035*cos(4.*localAngle));
      float seam=abs(rib-.07);
      float smoothness=.004+min(.06,z*.0013);
      float gilded=1.-smoothstep(.036-smoothness,.036+smoothness,dist);
      gilded=max(gilded,1.-smoothstep(.011-smoothness,.011+smoothness,inset));
      gilded=max(gilded,1.-smoothstep(.007-smoothness,.007+smoothness,seam));
      if(dir<0.) gilded=max(gilded,smoothstep(.72,.93,metal)*.83);
      vec3 alloy=mix(material,vec3(1.,.42,.067),gilded);
      vec3 lit=alloy*(.052+.17*mu+shine*(.62+.52*fresnel));
      lit+=fresnel*ice*.47;
      lit+=gold*(peak(1.-dist,137.)*1.7+.17*gilded);
      float jewel=length(vec2((hit.x+.24)*2.1,hit.y-.033));
      lit+=vec3(.59,.929,1.)*peak(1.-abs(jewel-.285),37.)*1.3;
      lit+=ice*exp(-jewel*jewel*19.)*(.46+.33*pulse);
      lit+=vec3(.069,.145,.45)*peak(1.-abs(rib-.47),15.)*(.5+.5*glint);
      color=mix(lit,sky,smoothstep(29.,74.,z));
      edge=1.-smoothstep(27.,64.,z);
    }
  }
  float rays=peak(abs(sin(a*12.+rad*4.85-sweep*7.)),16.);
  float voidSize=.083+.028*sin(2.0944*t);
  float c=rad-voidSize;
  color+=ice*(.076+.28*rays)*exp(-abs(c)*6.)+.016*purple*edge;
  color*=smoothstep(-.042,.024,c);
  color+=mix(gold,ice,.5+.5*cos(6.*a-t))*3.5*exp(-abs(c)*176.);
  color+=ice*.075*exp(-abs(c)*18.);
  return color;
}

void main() {
  float t=time-36.;
  turn=t*.236+.71*sin(t*.67);
  breath=.63*sin(t*1.27)-.37*pulse;
  morph=sin(t*.673);
  travel=t*2.24+.38*sin(t*1.59)+5.*iris;
  vec2 uv=coord*size/min(size.x,size.y);
  vec2 p=uv-drift*.072;
  float r=length(p);
  float phi=atan(p.y,p.x);
  float aperture=2.48*(1.-iris);
  float fade=1.-smoothstep(aperture*.37,aperture+.01,r);
  vec3 col=vec3(.002,.003,.008);
  float growth=smoothstep(1.42,5.27,t)*(1.-smoothstep(9.63,12.86,t));
  float expansion=growth*2.78-.21;
  float sepals=.135*cos(phi*8.+turn*3.1+r*4.)+.049*cos(phi*16.-turn*3.1+r*5.2);
  float mask=expansion-r*(1.+sepals);
  float flower=smoothstep(-.11,.12,mask);
  if(fade>.0001 && iris<.999 && flower<1.) {
    vec2 q=rot(iris*3.1)*p/(1.-.91*iris);
    q=rot(growth*.71/(.24+r))*q/(1.+growth*.57);
    float collapse=smoothstep(10.24,14.4,t);
    float rose=cos(6.*phi+4.8*r-1.6*t);
    q=rot(collapse*(.91*log(.27+r)+.28*rose))*q*(1.+.129*collapse*rose);
    col+=tunnel(q)*fade*(1.-smoothstep(.76,1.,iris));
  }
  if(flower>.0) {
    vec2 q=p/(.46+.54*growth);
    col=mix(col,bloomFlower(q,t),flower);
  }
  col+=gold*exp(-abs(mask)*46.)*.77;
  gl_FragColor=vec4(col,1.);
}
`
