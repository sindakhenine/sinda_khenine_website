export default String.raw`
varying vec2 coord;
uniform vec2 pixel;
uniform sampler2D image;
uniform float threshold;
void main(){
  vec2 uv=coord*.5+.5;
  vec3 c=texture2D(image,uv).rgb*.25;
  c+=texture2D(image,uv+pixel*vec2(1.,1.)).rgb*.125;
  c+=texture2D(image,uv+pixel*vec2(-1.,1.)).rgb*.125;
  c+=texture2D(image,uv+pixel*vec2(-1.,-1.)).rgb*.125;
  c+=texture2D(image,uv+pixel*vec2(1.,-1.)).rgb*.125;
  c+=texture2D(image,uv+pixel*vec2(2.,0.)).rgb*.0625;
  c+=texture2D(image,uv+pixel*vec2(-2.,0.)).rgb*.0625;
  c+=texture2D(image,uv+pixel*vec2(0.,2.)).rgb*.0625;
  c+=texture2D(image,uv+pixel*vec2(0.,-2.)).rgb*.0625;
  float l=max(c.r,max(c.g,c.b));
  gl_FragColor=vec4(c*smoothstep(threshold,threshold+.92,l),1.);
}
`
