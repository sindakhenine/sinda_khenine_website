export default String.raw`
uniform sampler2D rock, pool;
uniform samplerCube galleryEnv;
uniform mat4 mirrorVP;
uniform vec4 clip;
uniform float angle, time, pulse;
uniform int room, mirror, environment;
uniform vec3 flatEye;
varying vec3 wp, stone, N, rawN;
varying float type;

const vec3 sun=vec3(-.758,.536,-.371);
const vec3 amber=vec3(1.,.51,.13);
const vec3 sunTint=vec3(1.,.78,.52);
const float pi=3.14159265;
float square(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float peak(float x,float b){return pow(max(x,0.),b);}
float archLight(vec3 p,float w) {
  vec3 a=p+sun*((p.x+6.32)/-sun.x);
  float h=abs(mod(a.z,5.2)-2.6);
  float opening=1.79-length(vec2(h,max(0.,a.y-6.18)));
  return smoothstep(-w,w,min(opening,a.y-1.11));
}
float line(float d,float w,float aa) {
  return 1.-smoothstep(w-aa,w+aa,d);
}
vec3 environmentMap(vec3 r) {
  if(room==0 && environment==1) {
    vec3 e=textureCube(galleryEnv,r).rgb;
    e=pow(e,vec3(1.47))*1.87;
    e+=vec3(.015,.009,.003);
    e+=vec3(1.17,1.08,.94)*peak(1.-abs(r.y-.28),48.);
    e+=sunTint*14.*peak(dot(r,sun),95.);
    return e;
  }
  float az=atan(r.z,r.x);
  float columns=abs(sin(az*12.));
  float box=smoothstep(.82,.99,columns);
  float sky=peak(1.-abs(.34-r.y)*2.1,2.)+peak(1.-abs(.63+r.y)*2.6,4.);
  vec3 env=vec3(.032,.025,.02)+vec3(.53,.46,.39)*(.5+.5*r.y);
  if(room>0) env=vec3(.011,.013,.024);
  env+=vec3(1.,.87,.69)*box*sky*3.;
  env+=vec3(1.,.93,.79)*peak(abs(cos(az*5.)),116.)*3.*smoothstep(-.4,.15,r.y);
  env+=vec3(.96,.72,.44)*2.*peak(1.-abs(r.y+.29),62.);
  env+=vec3(4.,3.7,3.2)*peak(dot(r,sun),54.);
  if(room==0) env+=vec3(.78,.68,.53)*peak(r.y,4.);
  return env;
}
vec3 reflection(vec2 ripple) {
  vec4 q=mirrorVP*vec4(wp,1.);
  vec2 uv=q.xy/q.w*.5+.5;
  float a=clamp(min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y))*15.,0.,1.);
  if(q.w<=0.||a<=0.) return vec3(0.);
  return texture2D(pool,clamp(uv+ripple,0.,1.)).rgb*a;
}
float shafts(vec3 pos) {
  vec3 d=flatEye-pos;
  float l=min(1.,18./max(length(d),.001)),energy=0.;
  float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  for(int i=0;i<9;i++){
    vec3 p=flatEye-d*(float(i)+seed)*l/9.;
    energy+=archLight(p,.16)*(1.-smoothstep(-6.3,6.7,p.x))*(1.+1.42*exp(-abs(p.z+5.7+p.x*.489)*1.4));
  }
  return energy*min(18.,length(d))*.000875;
}
// Neighbouring rows have opposite orientations. The rhombi move radially
// with the apparent zoom while keeping their own angular positions fixed.
vec3 roseWindow(vec2 p){
  float t=time-24.;
  float r=max(length(p),.001),a=atan(p.y,p.x);
  float zoom=1.+.104*sin(2.0944*t)+.024*pulse;
  float u=r/zoom;
  vec3 cobalt=vec3(.024,.135,.963);
  vec3 color=vec3(.007,.009,.034);
  float petal=cos(a*12.+.37*sin(t*.71));
  color+=cobalt*.52*peak(1.-abs(r-.73-.056*petal),14.);
  color+=amber*.97*peak(abs(cos(a*16.+r*3.-t*.32)),14.)*smoothstep(.0,.54,r);
  float cell=floor((u-.24)*7.);
  float signRow=mod(cell,2.)*2.-1.;
  float teeth=24.+8.*cell;
  if(cell>=0.&&cell<5.) {
    vec2 g=vec2(fract(a*teeth/(2.*pi)+.5)-.5,fract((u-.24)*7.)-.5);
    float m=g.x+.58*signRow*g.y;
    float rhombus=abs(m)+abs(g.y)*.85;
    float aa=clamp(fwidth(rhombus)*.57,.013,.26);
    float shape=1.-smoothstep(.4-aa,.4+aa,rhombus);
    float outline=smoothstep(.22-aa,.22+aa,rhombus);
    vec3 shine=mix(vec3(.002,.003,.008),vec3(3.9,2.4,.74),smoothstep(-aa,aa,m));
    vec3 dark=mix(cobalt*.12,amber*.57,mod(cell,2.));
    color=mix(color,mix(dark,shine,outline),shape);
    color+=amber*.59*peak(abs(g.y)*2.,17.);
  }
  color+=vec3(.68,.77,1.)*pow(max(0.,1.-abs(u-.241)),117.)*2.83;
  color+=mix(amber,cobalt,.5+.5*petal)*1.12*peak(1.-abs(u-.194),12.);
  color+=vec3(1.,.51,.123)*peak(1.-abs(r-.976),103.)*3.4;
  return color;
}

void main() {
  int k=int(type+.5);
  if(mirror==1 && (dot(vec4(wp,1.),clip)<.004 || k==4 || k==11)) discard;
  vec3 n=normalize(N),n0=normalize(rawN);
  vec3 view=normalize(cameraPosition-wp);
  if(dot(n,view)<0.) {n=-n;n0=-n0;}
  float dist=length(cameraPosition-wp);
  vec3 p=stone;
  vec3 lr=reflect(-view,n);
  float f=.035+.965*peak(1.-abs(dot(n,view)),5.);
  float a=angle*clamp((-p.z-9.)/19.5,0.,1.);
  lr.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*lr.yz;
  vec2 uv=p.xz;
  if(abs(n0.y)<.69) uv=vec2(abs(n0.x)>.69?p.z:p.x,p.y);
  vec4 tex=texture2D(rock,uv*vec2(.182,.208));
  float patina=tex.r-.5, fine=tex.b-.5, vein=tex.g;
  float lit=archLight(p,.05+.017*abs(p.x+6.4));
  float facing=max(0.,dot(n0,sun));
  vec3 color=vec3(0.);
  float gold=0.;
  if(room==0) {
    float twist=smoothstep(3.12,5.71,time)*(1.-smoothstep(9.26,12.51,time));
    float evening=smoothstep(13.13,18.86,time)*(1.-smoothstep(23.5,26.,time));
    vec4 strata=texture2D(rock,uv*vec2(.114,.96));
    float stoneNoise=1.04+patina*.42+fine*.34-.23*vein+.44*(strata.r-.5)-.236*strata.g;
    vec3 base=vec3(.72,.609,.481)*stoneNoise;
    float ao=.26+.74*smoothstep(.0,.76,p.y);
    ao*=.41+.59*smoothstep(-.25,1.56,9.3-p.y);
    float diffuse=.057+.163*sat(.5+.5*n0.y)+.11*max(-n0.x,0.)+.036*abs(n0.z);
    diffuse+=.051*smoothstep(3.,6.2,abs(p.x));
    if(k==6) {
      base=vec3(.86,.746,.611)*stoneNoise;
      diffuse+=.11*max(0.,-n0.x);
      float fluteShadow=dot(n0,normalize(vec3(p.x-sign(p.x)*5.97,0.,mod(p.z+2.6,5.2)-2.6)));
      diffuse*=.38+.62*sat(fluteShadow);
      lit=max(lit,.21);
    }
    if(k==0||k==5){
      vec2 panel=abs(fract(uv*vec2(1./2.6,1./1.53)+.5)-.5);
      float seam=min(panel.x,panel.y);
      base*=.98-.19*line(seam,.002,min(.01,.5*fwidth(seam)+.0001));
    }
    if(k==4) {
      float lane=abs(p.x);
      vec2 grid=p.xz/1.53;
      grid.x+=twist*(.48*sin(.66*p.z+2.73*time)+.29*sin(.91*p.z+time*3.1))*sin(p.x*.68);
      grid.y+=twist*.42*cos(p.x*.95+p.z*.55+3.*time);
      vec2 cells=floor(grid);
      vec2 footprint=max(fwidth(grid),vec2(.0001));
      vec2 mask=smoothstep(-footprint*.55,footprint*.55,sin(grid*pi)/pi);
      float check=mask.x+mask.y-2.*mask.x*mask.y;
      float aa=max(fwidth(grid.x),fwidth(grid.y));
      check=mix(check,.5,smoothstep(.125,.74,aa));
      vec2 tile=abs(fract(grid+.5)-.5);
      float d=min(tile.x,tile.y);
      vec4 mar=texture2D(rock,.268*p.xz+cells*.347);
      vec3 white=vec3(.90,.838,.753)*(1.+patina*.12-.34*mar.g+.057*fine);
      vec3 black=vec3(.013,.014,.017)*(.75+mar.r*.42)+vec3(.073,.068,.054)*mar.g;
      base=mix(white,black,check);
      base*=1.-line(d,.0031,min(.022,.48*aa+.0001))*.67;
      gold=max(line(d,.00174,min(.022,aa*.57+.0001))*.7,
        max(line(abs(lane-4.472),.026,.52*fwidth(lane)),line(abs(lane-4.306),.009,.52*fwidth(lane))));
      ao=.45+.55*smoothstep(.0,.7,4.7-lane);
      ao*=1.-.39*exp(-dot(vec2(p.x,p.z+7.9),vec2(p.x,p.z+7.9))*.52)*(1.-smoothstep(2.,5.,time)*(1.-smoothstep(50.,52.,time)));
      ao*=1.-.48*exp(-.7*square(p.x)-4.5*square(p.z+42.));
    }
    if(k==3||k==9) base=vec3(.032,.026,.023)*(1.+vein);
    vec3 ambient=vec3(.83,.9,1.043)*diffuse;
    vec3 bounce=vec3(1.,.703,.421)*(.031+.056*patina)*sat((6.4-p.y)/6.);
    vec3 sunbeam=lit*(.045+facing*2.64)*sunTint;
    color=base*ao*(ambient+bounce+sunbeam);
    if(k==4) {
      vec3 reflected=reflection(vec2(fine,patina)*.0019);
      float fresnel=.118+f*.61+(1.-base.r)*.094;
      color=color*(1.-fresnel*.67)+reflected*fresnel;
      color+=sunTint*(1.7*peak(dot(lr,sun),112.)+.31*peak(dot(lr,sun),12.))*lit;
    } else {
      color+=sunTint*(.21*peak(dot(lr,sun),32.)*lit+.029*f);
    }
    if(k==7) color=vec3(.87,.799,.67)*(1.+.62*patina);
    vec3 cool=vec3(.036,.122,.42);
    float night=max(twist*.52,evening*.86);
    color*=mix(vec3(1.),vec3(.128,.194,.436),night);
    color+=cool*night*(.026+.104*pow(max(0.,n0.y),3.));
    float wave=pow(.5+.5*cos(.94*p.z+time*4.11),6.);
    if(k==4){
      color+=twist*gold*mix(vec3(.079,.386,1.),vec3(1.0,.62,.18),wave)*(.77+1.6*wave);
      color+=evening*gold*vec3(.16,.29,.85);
    }
    if(k==6) color+=twist*vec3(.107,.283,.74)*wave*.38;
    if(k==0||k==6) color+=evening*vec3(.49,.138,.016)*(.38+.41*sin(p.y*.87))*facing;
    if(k==7) color+=twist*wave*vec3(.025,.264,.68);
  } else {
    vec3 cool=vec3(.052,.159,.581);
    float sky=.26+.74*sat(n0.y*.5+.5);
    float window=peak(abs(sin((p.z+.86)*.363)),12.);
    float edgeLight=peak(1.-abs(dot(n,view)),2.);
    float stripe=.24+.76*abs(cos(p.x*1.35+p.z*.34));
    float onyx=(tex.r*1.74+.45+vein*4.);
    vec3 rockBase=vec3(.006,.011,.029)*onyx;
    vec3 lights=vec3(.0);
    lights+=amber*(.06*window+.061*f+.039*stripe+.086*peak(dot(lr,sun),6.));
    lights+=cool*edgeLight*.36;
    color=rockBase*sky+lights*(.66+.23*patina+vein);
    color+=environmentMap(lr)*(.018+.105*f)*(.81+.24*patina-.44*vein);
    if(k==11) {
      vec4 wave=texture2D(rock,p.xz*vec2(.039,.21)+time*.009);
      vec3 reflected=reflection((wave.br-.5)*vec2(.009,.051));
      color=vec3(.012,.018,.036)+reflected*(.48+.38*f)+amber*.37*pow(wave.g,2.);
    }
    if(k==12 || k==13 || k==15) {
      vec3 marble=vec3(.715,.614,.47)*(.95-.49*vein+patina*.28+fine*.11);
      float b=.066+.67*max(0.,dot(n0,normalize(vec3(-.36,.71,-.47))));
      color=marble*b*(k==12?.68:1.04)+cool*.127+environmentMap(lr)*f*.19;
      float sweep=.5+.5*cos(p.z*1.29+time*3.1);
      color+=vec3(.132,.31,.89)*(.7*sweep*sweep)*smoothstep(3.1,7.5,abs(p.x));
      if(k==15){
        color*=.85+.24*cos(p.z*2.);
        float d=abs(fract(p.z*.604+.5)-.5);
        gold=max(line(d,.0039,max(.001,fwidth(d)*.5)),line(abs(abs(p.x)-1.75),.012,.013));
      }
    }

  }
  if(k==1||k==8||gold>.001) {
    vec3 env=environmentMap(lr);
    vec3 tint=mix(vec3(.987,.495,.12),vec3(1.,.85,.49),f);
    if(k==8) tint=vec3(.81,.857,.99);
    vec3 metal=env*tint*(1.+fine*.083)+sunTint*peak(dot(lr,sun),316.)*7.;
    if(room!=0) metal+=amber*(.16+.42*f);
    color=mix(color,metal,(k==1||k==8)?1.:gold);
  }
  if(k==2) color=vec3(2.07,.846,.16)*(.93+.07*pulse);
  if(k==10) color=vec3(5.9,2.62,.54)*(1.+pulse*.12);
  if(room==0) {
    float dusk=smoothstep(13.13,18.86,time)*(1.-smoothstep(23.5,26.,time));
    float mist=1.-exp(-dist*(.0031+.0005*max(p.y,0.)));
    color=mix(color,mix(vec3(.712,.631,.524),vec3(.09,.145,.32),dusk),mist);
    if(mirror==0) color+=vec3(2.24,1.457,.581)*shafts(p)*(1.-.84*dusk);
  } else {
    float mist=1.-exp(-dist*.021);
    float glow=peak(max(0.,-normalize(wp-cameraPosition).z),7.);
    vec3 air=vec3(.009,.028,.096)*(1.+sat(p.y/12.))+vec3(.043,.024,.021)*glow;
    color=mix(color,air,mist);
    color+=vec3(.075,.034,.01)*peak(glow,6.)*mist;
    float beams=peak(abs(sin(.54*p.z+p.y*.23-time*.39)),16.);
    color+=vec3(.019,.051,.23)*beams*mist*smoothstep(3.,11.,abs(p.x));
    if(k==14) color=roseWindow((p.xy-vec2(0.,3.45))/8.62);
  }
  gl_FragColor=vec4(max(vec3(0.),color),1.);
}
`
