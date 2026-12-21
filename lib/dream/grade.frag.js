export default String.raw`
varying vec2 coord;
uniform vec2 pixel;
uniform sampler2D image, b1,b2,b3,b4,b5;
uniform float amount, light;
void main() {
  vec2 uv=coord*.5+.5;
  vec3 col=texture2D(image,uv).rgb;
  vec2 d=coord*dot(coord,coord)*pixel*.77*amount;
  col.rb=vec2(texture2D(image,uv+d).r,texture2D(image,uv-d).b);
  #ifdef PRINT
  vec2 e=pixel*.427;
  vec3 a=texture2D(image,uv+e).rgb+texture2D(image,uv-e).rgb;
  vec3 b=texture2D(image,uv+vec2(e.x,-e.y)).rgb+texture2D(image,uv+vec2(-e.x,e.y)).rgb;
  col=mix(col,(a+b)*.25,.78);
  #endif
  vec3 bloom=texture2D(b1,uv).rgb*.09+texture2D(b2,uv).rgb*.14+
    texture2D(b3,uv).rgb*.185+texture2D(b4,uv).rgb*.284+texture2D(b5,uv).rgb*.38;
  col+=bloom*mix(.098,.193,amount);
  col*=max(.48,1.-dot(coord,coord)*.207);
  col=pow(max(col*light,vec3(0.)),vec3(1.057));
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  gl_FragColor.rgb+=.0041*(grain-.5);
}
`
