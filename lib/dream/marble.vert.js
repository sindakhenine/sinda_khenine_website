export default String.raw`
attribute float kind;
uniform float angle,time;
uniform int room;
varying vec3 wp, stone, N, rawN;
varying float type;
const float radiusLength=19.5;
void main(){
  vec3 p=(modelMatrix*vec4(position,1.)).xyz;
  stone=p;
  rawN=normalize(mat3(modelMatrix)*normal);
  N=rawN;
  type=kind;
  float s=-p.z-9.;
  if(room==0 && time>3.1 && time<12.5) {
    // Roll the colonnade around its own spine in a travelling torsion wave.
    float swell=smoothstep(3.1,5.75,time)*(1.-smoothstep(8.15,12.5,time));
    float twist=swell*(.75*sin(.162*s-time*1.31)+.184*sin(.311*s+time*.72));
    mat2 roll=mat2(cos(twist),sin(twist),-sin(twist),cos(twist));
    p.xy=roll*(p.xy-vec2(0.,3.83))+vec2(0.,3.83);
    N.xy=roll*N.xy;
  }
  if(angle>.0001 && s>0.){
    float r=radiusLength/angle;
    float a=angle*clamp(s/radiusLength,0.,1.);
    mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
    p.yz=vec2(r,-9.)+turn*vec2(p.y-r,-max(0.,s-radiusLength));
    N.yz=turn*rawN.yz;
  }
  wp=p;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
`
