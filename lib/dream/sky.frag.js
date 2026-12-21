export default String.raw`
uniform mat4 rayMatrix;
uniform sampler2D rock;
uniform float angle,time;
uniform int room;
varying vec2 coord;
void main() {
  vec3 ray=normalize((rayMatrix*vec4(coord,1.,1.)).xyz);
  ray.yz=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*ray.yz;
  vec2 uv=vec2(atan(ray.x,-ray.z)*.59,ray.y);
  vec4 sky=texture2D(rock,uv*.47);
  vec4 haze=texture2D(rock,uv*1.17);
  float clouds=smoothstep(.42,.78,sky.r*.62+haze.r*.38+.12*sky.g);
  float sun=pow(max(0.,dot(ray,vec3(-.758,.536,-.371))),9.);
  vec3 color;
  if(room==0) {
    color=mix(vec3(2.18,1.84,1.39),vec3(.187,.416,.743),smoothstep(.0,.75,ray.y));
    color+=clouds*vec3(1.,.91,.73)+vec3(1.,.76,.39)*sun*5.;
    for(int i=0;i<3;i++) {
      float k=float(i);
      vec2 q=vec2(uv.x*.61,.35*k);
      float ridge=.11-.049*k+.27*(texture2D(rock,q).r-.5)+.1*(texture2D(rock,q*3.13).r-.5);
      color=mix(color,vec3(.92,.948,.974)-k*vec3(.277,.254,.215),1.-smoothstep(ridge-.006,ridge+.006,ray.y));
    }
    color+=vec3(1.,.81,.49)*sun+vec3(.81,.623,.41)*.32*haze.r;
    float dusk=smoothstep(12.59,17.33,time)*(1.-smoothstep(23.5,26.,time));
    vec3 space=vec3(.003,.011,.061)+vec3(.038,.081,.376)*clouds;
    space+=vec3(.262,.048,.347)*haze.g*.61+vec3(.19,.084,.162)*sky.r;
    space+=vec3(1.,.31,.069)*exp(-abs(ray.y)*8.)*(.44+.51*haze.r);
    space+=pow(max(0.,texture2D(rock,uv*.39).b-.5)*2.,8.)*vec3(1.2,1.3,1.62)*11.;
    space=mix(space,space*.096,smoothstep(.0,.014,.032+.23*(sky.r-.5)-ray.y));
    color=mix(color,space,dusk);
  } else {
    color=vec3(.014,.028,.065)*(.6+clouds+.64*haze.r)+vec3(.167,.077,.014)*pow(abs(ray.z),10.);
    color+=vec3(.127,.161,.218)*pow(abs(ray.y),3.)+vec3(.046,.029,.012)*haze.g;
  }
  gl_FragColor=vec4(color,1.);
}
`
