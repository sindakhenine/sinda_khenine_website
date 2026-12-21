import * as T from 'three'
import {tau} from './path.js'

// Solids are batched with a material channel. Local coordinates stay attached
// to the stone during the gravity fold, including at the two tangent joins.
export const STONE=0, BRASS=1, LIGHT=2, DARK=3, FLOOR=4, CEILING=5, FLUTE=6, GLASS=7, PEARL=8, INK=9, FIRE=10, WATER=11, STEP=12, IVORY=13, GLOW=14, BRIDGE=15
export class Atelier {
  p=[]
  n=[]
  k=[]
  i=[]
  matrix=new T.Matrix4()
  normal=new T.Matrix3()
  pose(x=0,y=0,z=0,rx=0,ry=0,rz=0) {
    this.matrix.makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z)
    this.normal.setFromMatrix4(this.matrix)
    return this
  }
  add(geo,kind=STONE,x=0,y=0,z=0,rx=0,ry=0,rz=0) {
    const off=this.p.length/3, a=geo.attributes, temp=new T.Vector3()
    const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z)
    m.premultiply(this.matrix)
    const n=new T.Matrix3().setFromMatrix4(m)
    for(let i=0;i<a.position.count;i++) {
      temp.fromBufferAttribute(a.position,i).applyMatrix4(m)
      this.p.push(temp.x,temp.y,temp.z)
      temp.fromBufferAttribute(a.normal,i).applyMatrix3(n)
      this.n.push(temp.x,temp.y,temp.z)
      this.k.push(kind)
    }
    const idx=geo.index?.array
    for(let i=0;i<(idx?.length||a.position.count);i++) this.i.push(off+(idx?idx[i]:i))
    geo.dispose()
    return this
  }
  box(x,y,z,w,h,d,m=0,segments=1) {
    this.add(new T.BoxGeometry(w,h,d,m===FLOOR?56:(segments>1?Math.max(1,Math.ceil(w*1.53)):1),1,segments),m,x,y,z)
  }
  post(x,y,z,r,h,m=0,rt=r,seg=40) {
    this.add(new T.CylinderGeometry(rt,r,h,seg),m,x,y,z)
  }
  ring(x,y,z,r,wire,m=BRASS,rx=0,ry=0,rz=0,n=120) {
    this.add(new T.TorusGeometry(r,wire,8,n),m,x,y,z,rx,ry,rz)
  }
  ball(x,y,z,r,m=BRASS,n=36) {
    this.add(new T.SphereGeometry(r,n,Math.ceil(n*.7)),m,x,y,z)
  }
  // An extruded annulus with a square outer edge option for vaulted walls.
  arch(x,y,z,ri,ro,depth,m=0,top=0,steps=40,from=0,to=Math.PI) {
    const p=[],n=[],idx=[]
    for(let i=0;i<=steps;i++) {
      const a=from+(to-from)*i/steps, c=Math.cos(a),s=Math.sin(a)
      const xx=x+c*ri,yy=y+s*ri,ux=top?xx:x+c*ro,uy=top?y+top:y+s*ro
      for(const [u,w,k,l,h,j] of [[xx,yy,1,0,0,1],[ux,uy,1,0,0,1],[xx,yy,-1,0,0,-1],[ux,uy,-1,0,0,-1],
        [xx,yy,1,-c,-s,0],[xx,yy,-1,-c,-s,0],[ux,uy,1,top?0:c,top?1:s,0],[ux,uy,-1,top?0:c,top?1:s,0]]) {
        const q=p.length/3
        p.push(u,w,z+depth*k*.5)
        n.push(l,h,j)
        if(i && !(q%2)) idx.push(q-8,q-7,q,q,q-7,q+1)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
    g.setIndex(idx)
    this.add(g,m)
  }
  // Fluted stone with a smoothly tapered shaft and individually lit reeds.
  shaft(x,bottom,z,r,h,m=FLUTE,count=24) {
    const p=[],idx=[],segments=count*6
    for(let j=0;j<2;j++) {
      for(let i=0;i<=segments;i++) {
        const a=tau*i/segments, d=(1-.034*(1-Math.cos(count*a)))*(1-.075*j)*r
        const q=p.length/3
        p.push(x+Math.sin(a)*d,bottom+j*h,z+Math.cos(a)*d)
        if(j&&i) idx.push(q-segments-2,q-segments-1,q,q-segments-2,q,q-1)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setIndex(idx)
    g.computeVertexNormals()
    this.add(g,m)
  }
  mesh(material) {
    const geo=new T.BufferGeometry()
    for(const [key,data,size] of [['position',this.p,3],['normal',this.n,3],['kind',this.k,1]]) {
      geo.setAttribute(key,new T.Float32BufferAttribute(data,size))
    }
    geo.setIndex(this.i)
    const mesh=new T.Mesh(geo,material)
    mesh.frustumCulled=false
    return mesh
  }
}

// Seamless multi-scale stone grain. Each channel has a separate use in the
// shader, so travertine, polished onyx and veined white marble share one map.
export function quarry() {
  const size=1024, data=new Uint8Array(size*size*4), rand=rng(317)
  const noise=new Float32Array(256*256)
  for(let i=0;i<noise.length;i++) noise[i]=rand()*2-1
  function layer(u,v,n) {
    let a=u*n,b=v*n
    const x=Math.floor(a),y=Math.floor(b)
    a-=x
    b-=y
    a*=a*(3-2*a)
    b*=b*(3-2*b)
    const x0=x&(n-1),x1=(x+1)&(n-1), y0=(y&(n-1))<<8,y1=((y+1)&(n-1))<<8
    return (noise[x0+y0]*(1-a)+noise[x1+y0]*a)*(1-b)+(noise[x0+y1]*(1-a)+noise[x1+y1]*a)*b
  }
  for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    const i=4*(y*size+x),u=x/size,v=y/size
    const a=layer(u,v,4),b=layer(u,v,8),c=layer(u,v,16),d=layer(u,v,32),e=layer(u,v,64),f=layer(u,v,128),g=layer(u,v,256)
    const q=.6*a+.32*b+.18*c+.098*d+.067*e+.04*f+.022*g
    const s=layer(u+.22*q,v+.15*q,4)+.47*c+.22*d+.13*e+.069*f+.04*g
    const vein=Math.min(1,Math.exp(-Math.abs(s)*26)*(.46+.44*b)+.37*Math.exp(-Math.abs(s)*7)+.42*Math.exp(-Math.abs(s-.13)*55))
    data[i]=128+92*q
    data[i+1]=255*vein
    data[i+2]=128+105*(.36*d+.36*e+.23*f+.14*g+.13*(rand()-.5))
    data[i+3]=255*rand()
  }
  const texture=new T.DataTexture(data,size,size,T.RGBAFormat)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.generateMipmaps=true
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.magFilter=T.LinearFilter
  texture.anisotropy=4
  texture.needsUpdate=true
  return texture
}
export function rng(seed) {
  return ()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
}
