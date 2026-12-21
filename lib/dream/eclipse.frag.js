export default String.raw`
varying vec2 coord;
uniform vec2 size;
uniform float time,pulse;
uniform sampler2D image,rock;
uniform mat4 projectionMatrix;
uniform int mirror;
const vec3 fire=vec3(1.,.345,.041);
const vec3 honey=vec3(1.,.62,.238);
const vec3 ion=vec3(.034,.256,1.);
const float tau=6.28318530718;
mat2 turn(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
float band(float x,float w) { return exp(-abs(x)/w); }
float saturate1(float x){return clamp(x,0.,1.);}
vec3 splitLight(vec2 uv,vec2 delta){
  return vec3(texture2D(image,uv+delta).r,texture2D(image,uv).g,texture2D(image,uv-delta).b);
}
// The flow has two winding frequencies. Radius is resolved separately from
// azimuth so a line of incandescent gas can slip past its neighbours.
vec4 disc(vec2 p,float t,float rear) {
  float r=max(length(p),.001),a=atan(p.y,p.x);
  float shear=t*(2.49-.55*r)+4.*log(r);
  vec2 material=turn(shear)*p/r;
  vec4 curls=texture2D(rock,material*.283+r*.136);
  float swirl=r+.067*(curls.r-.5)+.013*(curls.b-.5);
  vec4 density=texture2D(rock,material*.123+vec2(.064*swirl,swirl*1.77));
  vec4 wisps=texture2D(rock,material*.27+vec2(.57*swirl,swirl*5.87));
  float ridges=sin(swirl*87.+sin(a*4.+shear*4.)*1.18);
  float spiral=.49+.46*ridges+.34*cos(147.*swirl+sin(a*8.+shear*8.));
  float energy=.046+.51*density.r+.47*wisps.g+spiral*.165+.85*density.g+.23*wisps.r;
  float coverage=smoothstep(1.09,1.31,swirl)*(1.-smoothstep(1.55,3.98,swirl));
  float edge=band(swirl-1.355,.081)+.34*band(swirl-1.76,.044);
  float doppler=saturate1(.51-.45*p.x/r);
  vec3 heat=mix(vec3(1.,.12,.011),vec3(1.,.604,.171),doppler);
  vec3 plasma=mix(heat,ion,smoothstep(1.86,3.6,swirl)*(.75+.25*cos(a*3.+t)));
  float emission=(.46+.76*doppler)*(2.39*pow(max(energy,0.),3.)+.026+3.46*edge);
  vec3 gas=plasma*emission*(1.22+.12*pulse)*mix(.82,1.34,rear);
  gas+=vec3(1.,.86,.55)*edge*max(energy-.22,0.);
  return vec4(gas,coverage);
}
void main() {
  float t=time>45.?time-60.:time;
  float open=smoothstep(1.46,3.27,t);
  float dive=smoothstep(1.93,3.835,t);
  float release=smoothstep(3.21,4.12,t);
  float radius=1.525+.073*sin(t*2.7)+.043*pulse+3.84*dive*dive;
  float handed=mirror==1?-1.:1.;
  vec3 center=vec3(0.,3.12+.077*sin(t*1.6),-7.9);
  vec4 q=projectionMatrix*viewMatrix*vec4(center,1.);
  vec2 pivot=q.xy/q.w;
  vec2 frame=vec2(size.x/size.y,1.);
  float mag=projectionMatrix[1][1]*radius/max(q.w,.05);
  vec2 p=(coord-pivot)*frame/mag;
  p.y*=handed;
  vec2 uv=coord*.5+.5;
  float r=max(.001,length(p));
  float a=atan(p.y,p.x);
  float tilt=.224+.168*sin(.94*t)+.965*dive;
  vec2 disk=turn(-tilt)*p;
  float angle=.173+.041*cos(1.64*t);
  // Thin-lens deflection applied to the live marble world, including its
  // floor reflection. Inside the shadow another view of the fold opens.
  float pull=1.-.912/max(1.,r*r);
  float whirl=.67/max(1.,r*r)+dive*1.3;
  vec2 warped=turn(whirl)*p*pull;
  vec2 inner=turn((1.-dive)*(-1.06+r*r*.86))*p*(2.13-1.13*dive);
  vec2 mapped=mix(warped,inner,1.-smoothstep(.85,1.03,r));
  vec2 point=mix(p,mapped,(1.-smoothstep(2.07,4.84,r))*(1.-release));
  vec2 bg=.5+.5*(pivot+point*vec2(1.,handed)*mag/frame);
  bg=1.-abs(mod(bg,2.)-1.);
  vec3 scene=splitLight(bg,.00061*p*(1.-smoothstep(1.3,3.,r))*(1.-release));
  vec3 color=scene;
  if(r<4.86) {

    vec4 mist=texture2D(rock,turn(t*.253+log(r)*1.89)*p/r*.347+r*.214);
    float jets=pow(max(0.,sin(34.*a+15.*r+t*2.+mist.g)),8.)*.46;
    float voidEdge=smoothstep(.96,1.97,r);
    vec3 glow=mix(vec3(.002,.003,.022),vec3(.004,.027,.093),mist.r);
    color=mix(glow,scene,voidEdge*(.15+.85*smoothstep(1.11,2.74,r)));
    float rim=band(r-1.,.013)+.277*band(r-1.058,.009);
    float halos=band(r-1.005,.24)+.26*band(r-1.,.68);
    float upper=.5+.5*sin(a-tilt);
    vec3 tint=mix(ion,fire,smoothstep(.014,.76,upper));
    color+=tint*halos*(.36+1.23*mist.g+jets)*smoothstep(.12,.95,r);
    color+=mix(vec3(.37,.84,1.),honey,upper)*rim*5.98;
    // The rear image of the gas wraps over the pole. A compressed
    // secondary image traces the lower arc beneath the shadow.
    float lens=1.-.986/(r*r);
    vec2 farPlane=vec2(disk.x,lens*abs(disk.y)/angle);
    if(disk.y<0.) farPlane.y*=1.83;
    vec4 rear=disc(farPlane,t,1.);
    float weight=rear.a*smoothstep(.979,1.102,r);
    color=mix(color,rear.rgb,weight*.96);
    color+=honey*(.48+.38*mist.r)*band(r-1.083,.076)*upper;
    vec2 frontPlane=vec2(disk.x,-disk.y/angle);
    vec4 nearGas=disc(frontPlane,t,0.);
    float front=nearGas.a*smoothstep(-.05,.05,-disk.y+.029);
    color*=mix(.12,1.,smoothstep(.48,.97,r));
    color=mix(color,nearGas.rgb,front);
    float glint=band(disk.x+1.31,.1)*band(disk.y+.023,.023);
    color+=vec3(3.5,2.6,.88)*glint+fire*band(disk.y,.052)*band(abs(disk.x)-1.21,.56)*.48;
    // Dust is entrained in the same angular flow as the accretion disc.
    vec2 star=turn(t*.46+.71*log(r))*p;
    vec4 spark=texture2D(rock,star*.124);
    color+=mix(honey,ion,upper)*pow(smoothstep(.6,.958,spark.b),5.)*3.2*band(r-1.57,.51);
    float hole=open*1.29;
    float reveal=1.-smoothstep(hole-.084,hole+.019,r);
    float throat=band(r-hole,.023)*smoothstep(.08,.38,open)*(1.-smoothstep(.74,1.,open));
    vec3 passage=scene*(.4+.6*smoothstep(.05,.6,open));
    color=mix(color,passage,reveal*smoothstep(.0,.13,open));
    color+=throat*vec3(.37,.73,1.)*3.74;
    color=mix(color,scene,release);
  }
  gl_FragColor=vec4(color,1.);
}
`
