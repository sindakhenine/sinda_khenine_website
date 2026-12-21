import * as T from 'three'
import { Atelier, rng, STONE, BRASS, LIGHT, DARK, FLOOR, CEILING, FLUTE, GLASS, PEARL, FIRE } from './atelier.js'
import { beat, ramp, tau, doorS, height, width, paintingS } from './path.js'

const {PI,sin,cos}=Math
export function frame(material,w=width,h=height,portrait=false) {
  const b=new Atelier()
  const strips=portrait?[
    [-.12,.065,.09,LIGHT],[-.045,.086,.14,BRASS],[.042,.09,.19,BRASS],[.106,.037,.20,FIRE],
    [.15,.05,.17,DARK],[.194,.035,.15,LIGHT],[.235,.05,.2,BRASS],[.28,.042,.19,LIGHT]
  ]:[[0,.026,.072,FIRE],[.043,.069,.085,BRASS],[.088,.029,.095,LIGHT],[.136,.032,.056,BRASS]]
  for(const [offset,breadth,depth,m] of strips) {
    for(const j of [-1,1]) {
      b.box((w*.5+offset)*j,0,0,breadth,h+2*offset+breadth,depth,m)
      b.box(0,(h*.5+offset)*j,0,w+offset*2,breadth,depth,m)
    }
  }
  for(const j of [-1,1]) for(const k of [-1,1]) {
    const x=(w/2+.065)*j,y=(h/2+.06)*k
    b.pose(x,y,0,0,0,PI/4)
    b.box(0,0,0,.197,.197,.108,BRASS)
    b.box(0,0,0,.089,.089,.12,LIGHT)
    b.ball(0,0,.063,.029,FIRE,12)
  }
  b.pose()
  return b.mesh(material)
}

function colonnade(mat) {
  const b=new Atelier()
  b.box(0,-.17,-32,17,.34,104,FLOOR,480)
  for(const j of [-1,1]) {
    for(const [x,y,w,h,m] of [[6.5,.077,3.8,.154,STONE],[6.68,.22,3.54,.18,STONE],[6.92,.36,3.31,.16,STONE],
      [4.625,.147,.05,.026,BRASS],[4.957,.287,.053,.025,BRASS],[5.3,.438,.064,.02,BRASS],
      [7.03,.62,.56,.61,STONE],[7.02,.96,.68,.095,BRASS],[7.02,1.05,.73,.11,STONE],
      [6.51,8.68,1.77,.27,STONE],[6.49,8.49,1.55,.09,BRASS],[6.65,8.955,1.75,.3,STONE],
      [6.33,9.135,2.4,.08,BRASS],[6.55,9.28,2.8,.23,STONE]]) {
      b.box(j*x,y,-32,w,h,104,m,245)
    }
  }
  b.box(0,9.54,-32,15,.16,104,CEILING,340)
  for(let i=-3;i<=14;i++) {
    const s=i*5.2
    for(const j of [-1,1]) {
      const col=j*5.97
      b.box(col,.58,-s,1.13,.28,1.13)
      b.box(col,.745,-s,1.02,.06,1.02,BRASS)
      b.box(col,.86,-s,.982,.17,.982)
      b.post(col,1,-s,.54,.11,STONE,.48)
      b.post(col,1.12,-s,.456,.15,BRASS,.435)
      b.shaft(col,1.18,-s,.436,4.54,FLUTE)
      b.post(col,5.75,-s,.407,.129,BRASS)
      b.post(col,5.924,-s,.435,.229,STONE,.56)
      b.box(col,6.067,-s,1.17,.085,1.17,BRASS)
      b.box(col,6.197,-s,1.24,.185,1.24)
      b.pose(j*6.38,0,-s-2.6,0,PI*.5)
      b.box(-2.6,3.6,0,.92,6.58,.66,STONE)
      b.arch(0,6.18,0,2.14,2.14,.65,STONE,2.42)
      b.box(-2.35,7.36,0,.465,2.46,.65)
      b.box(2.35,7.36,0,.465,2.46,.65)
      b.arch(0,6.18,0,2.095,2.155,1.15,BRASS)
      b.arch(0,6.18,0,2.15,2.35,1.14,STONE)
      b.arch(0,6.18,0,2.338,2.386,1.155,BRASS)
      b.arch(0,6.18,0,2.4,2.46,1.13,STONE)
      b.arch(0,6.18,0,1.99,2.02,.097,BRASS)
      b.box(0,8.34,0,.255,.458,1.28,STONE)
      for(const k of [-1,1]) {
        b.box(k*2.045,3.6,0,.039,5.1,.13,BRASS)
        b.box(k*1.995,3.6,0,.022,5.1,.063,BRASS)
      }
      b.pose()
      b.box(j*4.82,9.35,-s-2.6,1.91,.37,4.78,STONE,16)
      b.box(j*3.79,9.38,-s-2.6,.09,.29,4.84,BRASS,16)
      b.box(j*3.54,9.36,-s-2.6,.41,.29,4.84,STONE,16)
      b.box(j*3.2,9.38,-s-2.6,.032,.3,4.86,LIGHT,16)
      b.box(j*6.95,4.81,-s,.97,8.79,1,STONE)
    }
    b.box(0,9.03,-s,11.8,.44,.44,STONE)
    for(const k of [-1,1]) b.box(0,9.19,-s+.296*k,11.8,.23,.093,BRASS)
    b.box(0,9.415,-s-2.6,6.29,.042,4.365,GLASS,16)
    for(const k of [-1,1]) b.box(0,9.403,-s-2.6+1.6*k,6.35,.052,.022,BRASS)
  }
  for(const s of [-15.6,72.8]) {
    b.box(0,4.4,-s,16,10,.39,STONE)
    for(const k of [-1,1]) {
      b.ring(0,4.5,-s+.21*k,3.65,.054,BRASS)
      b.ring(0,4.5,-s+.21*k,3.48,.018,BRASS)
      b.add(new T.CircleGeometry(3.42,96),GLASS,0,4.5,-s+.205*k)
    }
  }
  return b.mesh(mat)
}

function armillary(mat) {
  const root=new T.Group(), parts=[]
  for(let i=0;i<4;i++) {
    const b=new Atelier(),r=[2.52,2.31,1.91,1.69][i]
    b.ring(0,0,0,r,i===0?.049:.028,BRASS,0,0,0,192)
    b.ring(0,0,0,r+.077,.01,LIGHT,0,0,0,192)
    if(i===0) {
      b.ring(0,0,0,2.76,.013,BRASS,0,0,0,192)
      for(let j=0;j<120;j++) {
        const a=tau*j/120
        b.pose(2.635*sin(a),2.635*cos(a),0,0,0,-a)
        b.box(0,0,0,j%5?.011:.022,j%5?.046:.16,.024,BRASS)
        if(j%30===0) b.box(0,.15,0,.051,.23,.051,LIGHT)
      }
    }
    b.pose()
    const dot=[2.6,5.65,4.46,.81][i]
    b.ball(cos(dot)*r,sin(dot)*r,0,[.18,.233,.158,.118][i],i===2?PEARL:BRASS)
    const ring=b.mesh(mat)
    parts.push(ring)
    root.add(ring)
  }

  return {root,parts}
}
export function gallery(mat) {
  const scene=new T.Scene()
  const gallery=colonnade(mat)
  scene.add(gallery)
  const orrery=armillary(mat)
  scene.add(orrery.root)
  const door=frame(mat)
  door.position.set(0,height/2,-doorS)
  scene.add(door)
  const artwork=frame(mat,4.24,5.54,true)
  artwork.position.set(0,2.6,-paintingS)
  scene.add(artwork)
  const rand=rng(689),orbs=[]
  for(let i=0;i<24;i++) {
    let x=(1.68+rand()*2.9)*(i%2?1:-1), s=2+rand()*52
    if(s>32 && s<50) s+=20
    if(s<15) s+=12
    if(s<23) x+=Math.sign(x)*.68
    const radius=.07+rand()**2*.52
    const y=radius+.08+rand()**2*5.78
    const b=new Atelier()
    b.ball(0,0,0,radius,i%8===4?PEARL:BRASS,40)
    orbs.push({x,y,s,radius,mesh:b.mesh(mat),phase:rand()*tau})
  }
  for(const [x,y,s,r,m] of [[-3.15,1.25,4.78,.425,BRASS],[3.84,2,5.77,.44,BRASS],
    [2.28,.59,3.87,.14,BRASS],[-3.61,4.48,4.01,.18,BRASS],[3.19,4.33,4.66,.215,BRASS],
    [-3.82,1.18,13.2,.3,BRASS],[2.26,1.52,17.9,.43,BRASS],[1.16,.63,23.1,.26,BRASS]]) {
    const b=new Atelier()
    b.ball(0,0,0,r,m,52)
    orbs.push({x,y,s,radius:r,mesh:b.mesh(mat),phase:rand()*tau})
  }
  for(const o of orbs) scene.add(o.mesh)
  function animate(t,idle=0) {
    const a=t>=50?t-60:t
    const wind=a+idle*.56
    orrery.root.position.set(0,3.12+.077*sin(a*1.6),-7.9)
    orrery.root.visible=a<4.27
    orrery.root.scale.setScalar(1.036+7.8*ramp(1.69,3.98,a))
    orrery.root.rotation.set(.16*ramp(1.5,4,a),-.18+.26*ramp(1,5,a),a*.28)
    const [rim,ecliptic,orbit,path]=orrery.parts
    rim.rotation.z=wind*.11
    ecliptic.rotation.set(.14+.22*sin(wind*.5),.46+wind*.4,-.64)
    orbit.rotation.set(.89+wind*.42,.36,-.48,'ZXY')
    path.rotation.set(-1.27-wind*.24,.11,.34,'ZXY')
    for(const wheel of orrery.parts) {
      wheel.rotation.x*=1-ramp(1.42,2.89,a)
      wheel.rotation.y*=1-ramp(1.42,2.89,a)
    }
    for(const {mesh,x,y,s,radius,phase} of orbs) {
      const rise=ramp(.72+s*.131,5.9+s*.098,a)
      const target=s>31?y:Math.min(8.35,5.24+2.03*cos(s+phase)+.61*y)
      const drift=rise*(1-ramp(11,14,a))
      mesh.position.set(x+.93*sin(1.173*a+phase)*drift,
        Math.max(radius+.035,y+.148*sin(.86*wind+phase)+.02*beat(a))*(1-rise)+target*rise,-s+2.6*drift)
    }
  }
  return {scene,animate,gallery,orrery,door,artwork}
}
