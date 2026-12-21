export default String.raw`
varying vec2 point;
uniform sampler2D rock;
uniform float time;
const vec3 gold=vec3(1.,.51,.111);
float stroke(float d,float w) {
  float aa=fwidth(d)*.7+.0001;
  return (1.-smoothstep(w-aa,w+aa,abs(d)))*min(1.,w/aa);
}
void main() {
  vec2 p=point;
  if(abs(p.x)<2.06 && abs(p.y)<2.714) discard;
  vec4 marble=texture2D(rock,p*.133);
  float q=length(p);
  float a=atan(p.y,p.x);
  float fan=cos(32.*a);
  float r=q+.135*fan;
  float edge=max(abs(p.x)-2.4,abs(p.y)-3.05);
  vec3 wall=vec3(.025,.034,.057)*(.6+marble.r+marble.g*1.7);
  wall+=vec3(.078,.037,.006)*exp(-abs(edge)*1.8);
  wall*=max(.05,1.-dot(p,p)*.008);
  float leaf=stroke(q-4.137,.014)+stroke(q-4.293,.007)+stroke(q-4.91,.013);
  leaf+=stroke(r-4.56,.012)+stroke(q-4.925-fan*.221,.006);
  leaf+=stroke(abs(p.x)-5.57,.013)+stroke(abs(p.x)-5.74,.005);
  leaf+=stroke(abs(p.y)-5.47,.014)+stroke(abs(p.y)-5.64,.005);
  leaf+=stroke(cos(96.*a),.083)*smoothstep(4.64,4.78,q)*(1.-smoothstep(4.89,4.91,q));
  vec3 col=wall+gold*leaf*(.35+.48*cos(a*3.+time*.69)*cos(a*3.+time*.69));
  gl_FragColor=vec4(col,smoothstep(53.3,55.8,time));
}
`
