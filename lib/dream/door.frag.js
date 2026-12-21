export default String.raw`
uniform mat4 projector;
uniform sampler2D inside;
uniform float opacity,clock,strength;
uniform vec2 center;
varying vec3 wp;
varying vec2 tile;
const vec3 gold=vec3(1.,.51,.112);
const vec3 blue=vec3(.074,.247,1.);
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float border(vec2 p){return max(abs(p.x),abs(p.y));}
void main() {
  vec4 q=projector*vec4(wp,1.);
  vec2 uv=q.xy/q.w*.5+.5;
  vec3 color=texture2D(inside,uv).rgb;
  vec2 cell=tile;
  vec2 st=uv-center;
  float line=0.;
  float shade=1.;
  float radius=length(cell);
  float aa=clamp(.65*length(fwidth(cell)),.0003,.077);
  // A finite Droste recursion. The same live destination is projected at
  // successively smaller scales in the physical plane of the gold frame.
  if(strength>.0001){
    float angle=strength*(.162+.176*sin(clock*1.217));
    float zoom=1.54+.082*cos(clock*2.);
    float sweep=fract(clock*.59);
    float factor=pow(zoom,1.-sweep);
    mat2 spiral=rot(-angle*(1.-sweep));
    cell=spiral*cell*factor;
    st=spiral*st*factor;
    for(int i=0;i<9;i++){
      float r=border(cell);
      float fw=min(.14,aa*factor);
      float dist=abs(r-1.);
      float intensity=i==0?1.-smoothstep(.72,1.,sweep):1.;
      if(i==8) intensity*=smoothstep(.0,.32,sweep);
      float edge=(1.-smoothstep(.026-fw,.026+fw,dist))*min(1.,.035/fw);
      float wire=(1.-smoothstep(.01-fw,.01+fw,abs(dist-.056)))*min(1.,.015/fw);
      line+=(edge*1.83+wire+.46*exp(-dist*16.))*intensity;
      if(r<=1.){
        vec2 uv2=center+st;
        vec2 wrapUV=1.-abs(mod(uv2,2.)-1.);
        vec3 echo=texture2D(inside,wrapUV).rgb;
        float gate=1.-smoothstep(.95-fw,.95+fw,r);
        shade=.35+.44*mod(float(i)+floor(clock*.59),2.);
        color=mix(color,echo*shade,gate*intensity*strength);
      }
      cell=rot(-angle)*cell*zoom;
      st=rot(-angle)*st*zoom;
      factor*=zoom;
    }
    vec3 inlay=mix(gold,blue,.5+.48*sin(6.283185*(log(max(radius,.02))/log(zoom)+sweep)+clock));
    color+=line*inlay*strength;
    color+=gold*.33*strength*exp(-radius*3.);
  }
  float d=1.-border(tile);
  color+=gold*exp(-abs(d)*38.)*.54;
  gl_FragColor=vec4(color*opacity,1.);
}
`
