import * as T from 'three'
import {quarry,rng} from './atelier.js'
import {gallery,frame} from './gallery.js'
import {cathedral} from './vault.js'
import {v,route,bend,localAngle,beat,wrap,ramp,doorS,width,height,gateS,paintingS} from './path.js'
import doorFS from './door.frag.js'
import eclipseFS from './eclipse.frag.js'
import stoneVS from './marble.vert.js'
import stoneFS from './marble.frag.js'
import skyFS from './sky.frag.js'
import glowFS from './bloom.frag.js'
import gradeFS from './grade.frag.js'
import wallFS from './wall.frag.js'
import tunnelFS from './tunnel.frag.js'

const vert=`
varying vec2 coord;
void main(){
  coord=position.xy;
  gl_Position=vec4(coord,1.,1.);
}`
const u=value=>({value})
const matrix=()=>new T.Matrix4()
function shader(uniforms,fragmentShader,vertexShader=vert,options={}) {
  return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false,
    toneMapped:false,...options})
}
function quad(material,order=0) {
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material)
  mesh.frustumCulled=false
  mesh.renderOrder=order
  return mesh
}
function aperture(parent,w,h,pos,angle) {
  const geom=new T.PlaneGeometry(w,h)
  geom.setAttribute('kind',new T.Float32BufferAttribute([0,0,0,0],1))
  const maskVS=stoneVS.replace('void main(){','varying vec2 tile; void main(){tile=uv*2.-1.;')
  const write=shader({angle},'void main(){gl_FragColor=vec4(0.);}',maskVS,{
    stencilWrite:true,stencilFunc:T.AlwaysStencilFunc,stencilRef:1,stencilZPass:T.ReplaceStencilOp,
    colorWrite:false,depthTest:true,side:T.DoubleSide
  })
  const uniforms={angle,projector:u(matrix()),inside:u(null),opacity:u(1),clock:u(0),center:u(new T.Vector2()),strength:u(0)}
  const read=shader(uniforms,doorFS,maskVS,{
    depthTest:true,depthFunc:T.AlwaysDepth,depthWrite:true,stencilWrite:true,stencilWriteMask:0,stencilFunc:T.EqualStencilFunc,stencilRef:1,
    side:T.DoubleSide
  })
  const group=new T.Group()
  group.position.copy(pos)
  ;[write,read].forEach((m,i)=>{
    const plane=new T.Mesh(geom,m)
    plane.renderOrder=20+i
    plane.frustumCulled=false
    group.add(plane)
  })
  parent.add(group)
  function trace(t,cam,bending,power) {
    const projected=bend(group.getWorldPosition(v()),bending).project(cam)
    uniforms.center.value.set(.5+.5*projected.x,.5+.5*projected.y)
    uniforms.strength.value=power
    uniforms.clock.value=t
    uniforms.projector.value.copy(viewProjection(cam))
  }
  return {group,uniforms,trace}
}
function particles(shared,mode) {
  const random=rng(1827),geo=new T.BufferGeometry(),p=[],s=[]
  for(let i=0;i<1650;i++){
    if(mode===0) p.push(random()*12-6,random()*8+.6,10-random()*70)
    else if(mode===1) p.push(random()*36-18,random()*29-7,2-random()*54)
    else p.push(random()*27-13.5,random()*19-7,random()*13-1)
    s.push(random(),random(),random())
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('seed',new T.Float32BufferAttribute(s,3))
  const mat=shader(shared,`
    varying float energy;
    void main(){
      vec2 uv=gl_PointCoord*2.-1.;
      float r=dot(uv,uv);
      float a=exp(-r*3.4)*(1.-smoothstep(.48,1.,r));
      gl_FragColor=vec4(vec3(1.,.693,.28)*energy*a,1.);
    }`,`
    attribute vec3 seed;
    uniform float time,angle;
    uniform vec2 size;
    uniform int room;
    varying float energy;
    void main(){
      vec3 p=position;
      float t=time*6.2831853/60.;
      p+=vec3(sin(5.*t+seed.x*62.),cos(7.*t+seed.z*156.),sin(t*3.+seed.y*63.))*.65;
      float s=-p.z-9.;
      if(angle>.0001 && s>0.){
        float r=19.5/angle,a=angle*clamp(s/19.5,0.,1.);
        p.yz=vec2(r,-9.)+mat2(cos(a),sin(a),-sin(a),cos(a))*vec2(p.y-r,-max(0.,s-19.5));
      }
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      float d=max(.03,gl_Position.w);
      energy=(.15+.85*seed.z)*(.53+.47*sin(seed.x*124.+t*24.))*smoothstep(.6,2.9,d)*(1.-smoothstep(12.,32.,d));
      energy*=room==0?1.37:1.04;
      gl_PointSize=clamp(min(size.x,size.y)*(.013+.026*seed.y)/d,1.35,21.);
    }`,{transparent:true,blending:T.AdditiveBlending,depthTest:true})
  const mesh=new T.Points(geo,mat)
  mesh.frustumCulled=false
  return mesh
}
function cameraFor(cam,pose,fov,aspect) {
  cam.fov=fov
  cam.aspect=aspect
  cam.position.copy(pose.pos)
  cam.quaternion.copy(pose.quat)
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  return cam
}
const viewProjection=(cam)=>matrix().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
const makeCamera=()=>new T.PerspectiveCamera(56,1,.018,190)
export class Engine {
  constructor(canvas,director=false) {
    this.canvas=canvas
    this.director=director
    const r=this.renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,stencil:true,
      powerPreference:'high-performance',preserveDrawingBuffer:director})
    r.autoClear=false
    r.toneMapping=T.ACESFilmicToneMapping
    r.toneMappingExposure=1.015
    this.cam=makeCamera()
    this.remoteCam=makeCamera()
    this.mirrorCam=makeCamera()
    const hdr=r.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
    const target=(mode=0)=>new T.WebGLRenderTarget(1,1,{type:hdr,depthBuffer:!!mode,stencilBuffer:!!mode,
      samples:mode===1?4:mode===2&&director?2:0,storeMultisampledDepthBuffer:true})
    this.main=target(1)
    this.inside=target(2)
    this.mirror=target(3)
    this.deflected=target()
    this.reflected=target()
    this.bloom=Array.from({length:5},()=>target())
    const shared=this.shared={
      angle:u(0),time:u(0),pulse:u(0),rock:u(quarry()),pool:u(null),mirrorVP:u(matrix()),
      room:u(0),mirror:u(0),clip:u(new T.Vector4()),flatEye:u(v()),galleryEnv:u(null),environment:u(0),
      rayMatrix:u(matrix()),size:u(new T.Vector2()),drift:u(new T.Vector2()),iris:u(0)
    }
    const mat=shader(shared,stoneFS,stoneVS,{depthWrite:true,depthTest:true,side:T.DoubleSide})
    this.eclipse=quad(shader({...shared,image:u(null)},eclipseFS))
    this.day=gallery(mat)
    this.night=cathedral(mat)
    this.tunnel=quad(shader(shared,tunnelFS))
    this.art=new T.Scene()
    this.border=frame(mat,4.24,5.54,true)
    this.border.position.set(0,2.6,-paintingS)
    this.art.add(this.border)
    const wall=new T.Mesh(new T.PlaneGeometry(80,60),shader(shared,wallFS,`
      varying vec2 point;
      void main(){
        point=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,{transparent:true,depthTest:true}))
    wall.position.set(0,2.6,-paintingS-.16)
    this.art.add(wall)
    const sky=shader(shared,skyFS,vert,{depthTest:true})
    this.day.scene.add(quad(sky,5))
    this.night.scene.add(quad(sky,5))
    this.dust=[this.day.scene,this.night.scene,this.art].map((scene,i)=>{
      const mesh=particles(shared,i)
      scene.add(mesh)
      return mesh
    })
    this.door=aperture(this.day.scene,width,height,v(0,height/2,-doorS),shared.angle)
    this.gate=aperture(this.night.gate,4.93,7.44,v(0,0,.42),shared.angle)
    this.painting=aperture(this.art,4.1,5.41,v(0,2.6,-paintingS),shared.angle)
    this.blur=quad(shader({image:u(null),pixel:u(new T.Vector2()),threshold:u(1)},glowFS))
    const grade={image:u(this.main.texture),amount:u(0),pixel:u(new T.Vector2()),light:u(1)}
    this.bloom.forEach((v,i)=>grade['b'+(i+1)]=u(v.texture))
    this.grade=quad(shader(grade,gradeFS,vert,{toneMapped:true,defines:director?{PRINT:1}:{}}))
    // Bake the gallery's radiance once, before the kinetic sculpture enters it.
    const cube=new T.WebGLCubeRenderTarget(director?1024:512,{type:hdr,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
    const probe=new T.CubeCamera(.025,128,cube)
    probe.position.set(0,3.29,-7.9)
    const studio=new T.Scene()
    studio.add(this.day.gallery.clone())
    r.autoClear=true
    r.setClearColor(0xffefda)
    probe.update(r,studio)
    r.autoClear=false
    r.setClearColor(0x000000)
    shared.galleryEnv.value=cube.texture
    shared.environment.value=1
  }
  resize(w,h) {
    const {renderer,main,inside,mirror,bloom,shared,grade}=this
    this.aspect=w/h
    renderer.setSize(w,h,false)
    const scale=this.director?1.5:1
    w=Math.round(w*scale)
    h=Math.round(h*scale)
    shared.size.value.set(w,h)
    main.setSize(w,h)
    inside.setSize(w,h)
    this.deflected.setSize(w,h)
    const k=this.director?.8:.57
    mirror.setSize(Math.ceil(w*k),Math.ceil(h*k))
    this.reflected.setSize(mirror.width,mirror.height)
    bloom.forEach((rt,i)=>rt.setSize(Math.ceil(w/(2<<i)),Math.ceil(h/(2<<i))))
    grade.material.uniforms.pixel.value.set(1/w,1/h)
  }
  sky(cam) {
    this.shared.rayMatrix.value.copy(cam.matrixWorld).setPosition(0,0,0).multiply(cam.projectionMatrixInverse)
  }
  reflect(scene,cam,pose,night) {
    const {renderer:r,shared:s,mirror:rt,mirrorCam:c}=this
    const a=localAngle(-pose.flat.z,pose.angle)
    const n=v(0,Math.cos(a),Math.sin(a))
    const point=night?v(0,-7.31,0):bend(v(0,0,pose.flat.z),pose.angle)
    const plane=new T.Plane().setFromNormalAndCoplanarPoint(n,point)
    c.position.copy(cam.position).addScaledVector(n,-2*plane.distanceToPoint(cam.position))
    c.up.set(0,1,0).applyQuaternion(cam.quaternion).reflect(n).negate()
    c.lookAt(cam.getWorldDirection(v()).reflect(n).add(c.position))
    c.projectionMatrix.copy(cam.projectionMatrix)
    c.projectionMatrixInverse.copy(cam.projectionMatrixInverse)
    c.updateMatrixWorld()
    s.clip.value.set(n.x,n.y,n.z,plane.constant)
    s.mirrorVP.value.copy(viewProjection(c))
    s.mirror.value=1
    s.pool.value=null
    this.dust[+night].visible=false
    this.sky(c)
    r.setRenderTarget(rt)
    r.clear()
    r.render(scene,c)
    this.dust[+night].visible=true
    if(!night&&this.hasLens) {
      this.lens(rt,this.reflected,c)
      s.pool.value=this.reflected.texture
    } else s.pool.value=rt.texture
    s.mirror.value=0
  }
  lens(src,dest,cam) {
    this.eclipse.material.uniforms.image.value=src.texture
    this.renderer.setRenderTarget(dest)
    this.renderer.render(this.eclipse,cam)
  }
  world(pose,cam,target) {
    const {renderer:r,shared:s}=this
    const night=pose.room===1
    const space=night?this.night:this.day
    s.room.value=pose.room
    s.angle.value=pose.angle
    s.flatEye.value.copy(pose.flat)
    this.reflect(space.scene,cam,pose,night)
    this.sky(cam)
    r.setRenderTarget(target)
    r.clear()
    r.render(space.scene,cam)
    if(!night&&this.hasLens) {
      this.lens(target,this.deflected,cam)
      if(target===this.main) this.source=this.deflected
      return this.deflected.texture
    }
    return target.texture
  }
  render(seconds,lookX=0,lookY=0,zoom=0,ambient=seconds) {
    const t=wrap(seconds),{renderer:r,shared:s,main,cam}=this
    this.source=main
    this.hasLens=t<4.12||t>=50
    const p=route(t,this.aspect,lookX,lookY,zoom)
    cameraFor(cam,p,p.fov,this.aspect)
    s.time.value=t+.35*Math.sin((ambient-seconds)*.56)
    s.pulse.value=beat(ambient)
    s.drift.value.set(lookX,lookY)
    s.iris.value=ramp(49.8,54.1,t)
    this.day.animate(t,ambient-seconds)
    this.night.animate(t)
    this.night.gate.position.z=-gateS-.42*this.night.gate.scale.x
    this.day.artwork.visible=false
    for(const a of [this.gate,this.door,this.painting]) a.group.visible=false
    if(p.portal==='door'||p.portal==='art') {
      const door=p.portal==='door',ap=door?this.door:this.painting
      const dest=p.dest
      const remote=cameraFor(this.remoteCam,dest,p.fov,this.aspect)
      // Switch to the unobstructed view before the near plane can slice
      // the aperture on a sub-frame interactive crossing.
      if ((door?Math.abs(dest.pos.z):Math.abs(p.flat.z+paintingS))<.027) {
        this.world({...dest,flat:dest.pos,angle:0,room:door?1:0},remote,main)
        this.finish(t)
        return
      }
      if(door||t>=50.02) {
        ap.uniforms.inside.value=this.world({...dest,flat:dest.pos,angle:0,room:door?1:0},remote,this.inside)
      }
      ap.group.visible=door||t>=50.02
      ap.trace(t,cam,p.angle,door
        ?ramp(16.87,18.51,t)*(1-ramp(20.37,22.64,t))
        :ramp(51.24,52.74,t)*(1-ramp(53.93,56.04,t)))
      ap.uniforms.opacity.value=door?1:ramp(50.51,53.42,t)
    }
    if(p.portal==='gate' && Math.abs(p.flat.z+gateS)<.027) {
      r.setRenderTarget(main)
      r.clear()
      r.render(this.tunnel,cam)
      this.finish(t)
      return
    }
    if(p.portal==='gate' && t>=31.34) {
      this.gate.group.visible=true
      this.gate.trace(t,cam,0,0)
      this.gate.uniforms.inside.value=this.inside.texture
      this.gate.uniforms.opacity.value=ramp(31.34,33.85,t)
      r.setRenderTarget(this.inside)
      r.clear()
      r.render(this.tunnel,cam)
    }
    if(p.room<2) {
      this.world(p,cam,main)
    } else {
      s.room.value=p.room
      s.angle.value=0
      r.setRenderTarget(main)
      r.clear()
      r.render(this.tunnel,cam)
      if(p.room===3) {
        this.border.scale.setScalar(Math.max(.0001,ramp(50.02,52.74,t)))
        this.painting.group.scale.copy(this.border.scale)
        this.dust[2].visible=t>51.71
        r.render(this.art,cam)
      }
    }
    this.finish(t)
  }
  finish(t) {
    const {renderer:r,blur,bloom,grade,cam}=this
    const b=blur.material.uniforms,g=grade.material.uniforms
    let src=this.source
    g.image.value=src.texture
    const amount=ramp(21,24.5,t)*(1-ramp(55.2,58.4,t))
    for(const target of bloom) {
      b.image.value=src.texture
      b.pixel.value.set(.82/src.width,.82/src.height)
      b.threshold.value=src===this.source?1.04:-1.
      r.setRenderTarget(target)
      r.render(blur,cam)
      src=target
    }
    g.amount.value=amount
    g.light.value=.91+.115*amount
    r.setRenderTarget(null)
    r.render(grade,cam)
  }
}
