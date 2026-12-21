import * as T from 'three'
import { Atelier, rng, BRASS, LIGHT, DARK, INK, FIRE, WATER, STEP, IVORY, GLOW, BRIDGE } from './atelier.js'
import { cathedralPath, ramp, tau, gateS, v } from './path.js'
import {frame} from './gallery.js'

const {PI,sin,cos}=Math
function vault(mat) {
  const b=new Atelier(),ribs=[]
  b.box(0,-7.42,-27,146,.22,132,WATER)
  for(const side of [-1,1]) {
    for(let i=0;i<9;i++) {
      const z=4-i*8.6
      const b=new Atelier()
      for(const row of [0,1]) {
        const x=(row?22:12.3)*side
        b.box(x,-4.8,z,4.7,7.99,4.7,INK)
        b.box(x,-.75,z,4.89,.18,4.89,BRASS)
        b.box(x,-.49,z,4.47,.38,4.47,INK)
        b.box(x,-.258,z,4.34,.11,4.34,FIRE)
        b.post(x,.1,z,2.1,.65,INK,1.66)
        b.post(x,.56,z,1.67,.31,BRASS,1.54)
        b.shaft(x,.71,z,1.49,18.4,DARK,28)
        for(let j=0;j<8;j++) {
          const a=tau*j/8
          b.post(x+1.545*cos(a),9.92,z+1.545*sin(a),.065,18.42,j%2?BRASS:LIGHT,.061,8)
        }
        for(const y of [1.01,18.67,19.3,20]) b.post(x,y,z,1.63,.19,BRASS)
        b.post(x,19.74,z,1.52,1.31,INK,2.42)
        b.box(x,20.56,z,4.62,.35,4.62,BRASS)
        b.box(x,20.91,z,4.95,.36,4.95,INK)
        b.pose(x,0,z-4.3,0,PI*.5)
        for(const [r,m] of [[3.04,LIGHT],[3.38,BRASS],[3.76,LIGHT]]) b.arch(0,20.9,0,r,r+.092,2.41,m)
        b.arch(0,20.9,0,3.15,3.87,2.18,INK)
        b.pose()
      }
      if(side===1){
      b.arch(0,20.9,z,10.48,12.67,1.77,INK,0,64)
      for(const r of [10.429,10.8,11.06,12.32]) b.arch(0,20.9,z,r,r+.09,1.93,r===10.8?FIRE:BRASS,0,64)
      }
      b.box(side*28,10,z,4,50,5.25,INK)
      for(let j=-1;j<2;j++) {
        b.box(side*29,10,z-4.3+j*.62,1,39,.117,j?LIGHT:FIRE)
      }
      const rib=b.mesh(mat)
      rib.geometry.translate(0,-7.4,0)
      rib.position.y=7.4
      ribs.push({rib,i})
    }
  }
  b.box(0,13,-64,85,49,1,INK)
  for(let i=0;i<3;i++) {
    const z=-46-i*5.2
    b.arch(0,1,z,7+i*2.7,7.68+i*2.7,.64,INK)
    b.arch(0,1,z,6.91+i*2.7,7.05+i*2.7,.77,FIRE)
  }
  // An astronomical rose suspended beyond the opening.
  b.add(new T.CircleGeometry(8.66,164),GLOW,0,3.45,-51.8)
  for(let i=0;i<7;i++) b.ring(0,3.45,-51.6,7.6+.49*i,.046,i%2?BRASS:LIGHT)
  for(let i=0;i<72;i++) {
    const a=i/72*tau
    b.pose(0,3.45,-51.33,0,0,a)
    b.box(0,9.3,0,.033,i%3?2.45:4.7,.047,LIGHT)

  }
  b.pose()
  b.box(0,-.32,-1.7,5.29,.64,9.3,DARK)
  b.box(0,-.36,-1.7,5.35,.052,9.35,LIGHT)
  for(let i=0;i<12;i++) {
    b.box(0,.15*i,-6.7-i*.59,5.24,.33,.57,STEP)
    b.box(0,.15*i+.127,-6.49-i*.59,5.3,.031,.18,BRASS)
  }
  return {ribs,base:b.mesh(mat)}
}

// The paired staircases trace opposite sides of a shrinking helix. The
// closest flight rises over the viewer and descends behind its far end.
function helices(mat) {
  const b=new Atelier()
  for(let strand=0;strand<2;strand++) {
    for(let i=0;i<122;i++) {
      const t=i/121
      const a=strand*PI+t*PI*2.41
      const radius=13.2-9.14*t
      const y=radius*sin(a)
      const w=2.57-1.42*t
      b.pose(radius*cos(a),y,10.2-21.42*t,0,-.07,a)
      const tread=.073*radius
      b.box(0,0,0,w,tread,.293,INK)
      b.box(0,0,.159,w*.979,tread*.98,.045,i%4?STEP:IVORY)
      b.box(0,tread*.454,.178,w,.031,.061,BRASS)
      b.box(-w*.5,0,.16,.038,tread,.108,i%6===0?FIRE:LIGHT)
      b.box(w*.49,0,.16,.032,tread,.066,BRASS)
      if(i%6===0) b.ball(-w*.499,0,.245,.044,FIRE,8)
    }
  }
  const mesh=b.mesh(mat)
  mesh.position.set(0,3.54,-35.64)
  return mesh
}

function treads(b,p,q,num,w,m=STEP) {
  const d=q.clone().sub(p),stride=Math.hypot(d.x,d.z)/num
  const ry=Math.atan2(d.x,d.z)
  for(let j=0;j<num;j++) {
    const a=p.clone().addScaledVector(d,(j+.5)/num)
    b.pose(a.x,a.y,a.z,0,ry)
    b.box(0,-.34,0,w,.68,stride+.007,m)
    b.box(0,-.092,0,w+.022,.031,stride+.011,BRASS)
    b.box(0,-.56,0,w+.01,.022,stride+.011,LIGHT)
    b.box(0,.002,0,w-.12,.009,.023,BRASS)
    for(const k of [-1,1]) b.box(k*(w*.5-.065),.003,0,.036,.014,stride+.016,LIGHT)
  }
  b.pose()
}

// Endpoints on one sightline have identical screen coordinates but different
// elevations. Three continuous flights climb to a fourth that meets the first.
function penrose(mat,side,hero,shift) {
  const cam=cathedralPath(hero),eye=v(cam.x,cam.y,-cam.s)
  const p=v(side*3.48,-3.3+shift,-24.3)
  const q=eye.clone().lerp(p,.54)
  const corners=[p,v(side*11,-2+shift,-29.3),v(side*10,-.6+shift,-19),
    v(side*6,.42+shift,-14.5),q]
  for(let i=1;i<4;i++) corners[i].y=p.y+(q.y-p.y)*i/4
  const center=v(side*6,.5,-21)
  const b=new Atelier()
  for(let i=0;i<4;i++) {
    treads(b,corners[i].clone().sub(center),corners[i+1].clone().sub(center),13,1.93-i*.225,i%2?STEP:IVORY)
  }
  for(let i=1;i<4;i++){
    const c=corners[i].clone().sub(center), size=1.94-i*.22
    b.pose(c.x,c.y,c.z,0,.71)
    b.box(0,-.38,0,size,.7,size,IVORY)
    b.box(0,-.53,0,size+.02,.05,size+.02,BRASS)
  }
  const mesh=b.mesh(mat)
  mesh.position.copy(center)
  return mesh
}
function arcade(mat,span) {
  const b=new Atelier()
  for(const j of [-1,1]) {
    b.box(j*(span+.235),-.125,0,.87,.25,.85,DARK)
    b.box(j*(span+.235),.061,0,.74,.12,.71,BRASS)
    b.shaft(j*(span+.235),.11,0,.327,span*1.6,STEP,15)
    b.box(j*(span+.235),span*1.6,0,.76,.22,.76,BRASS)
  }
  b.arch(0,span*1.6,0,span,span+.578,.56,STEP)
  b.arch(0,span*1.6,0,span-.04,span+.049,.593,LIGHT)
  b.arch(0,span*1.6,0,span+.37,span+.449,.63,BRASS)
  b.arch(0,span*1.6,0,span+.573,span+.622,.64,LIGHT)
  b.box(0,-.32,0,2*span+1.71,.19,1.24,STEP)
  b.box(0,-.48,0,2*span+1.38,.13,1.02,BRASS)
  return b.mesh(mat)
}
function span(mat,s,d) {
  const b=new Atelier()
  b.box(0,-.679,0,4.16,1.31,d,BRIDGE)
  for(const j of [-1,1]) {
    for(const k of [.043,.18]) b.box(j*(2.08-k),-.013,0,.034,.034,d,LIGHT)
    b.box(j*2.047,-.932,0,.17,.07,d,BRASS)
    b.box(j*2.047,-1.176,0,.109,.049,d,FIRE)
  }
  b.box(0,-.46,d*.5,.087,.83,.056,LIGHT)
  b.ring(0,-.63,d*.5,.37,.032,BRASS)
  const mesh=b.mesh(mat)
  mesh.position.set(0,.025,-s)
  return mesh
}
export function cathedral(mat) {
  const scene=new T.Scene()
  const {base,ribs}=vault(mat)
  const spiral=helices(mat)
  scene.add(base,spiral,...ribs.map(({rib})=>rib))
  const rand=rng(245)
  const flights=[penrose(mat,-1,28,1.1),penrose(mat,1,29,2.43)]
  scene.add(...flights)
  const floats=[]
  for(let i=0;i<8;i++) {
    const mesh=arcade(mat,1.34+.87*rand())
    const x=(6.27+rand()*5.98)*(i%2?1:-1), s=8.24+rand()*39
    const y=6.4+rand()*11
    mesh.position.set(x,y,-s)
    floats.push({mesh,y,rate:rand()-.5})
    scene.add(mesh)
  }
  for(const side of [-1,1]) {
    const b=new Atelier()
    for(let i=0;i<3;i++) {
      const a=v(side*(6+1.3*i),i*6.4-5,-31-i*6)
      const c=v(side*(15-2*i),i*6.4+5,-22-i*6)
      treads(b,a,c,28,1.61,STEP)
    }
    for(let j=0;j<144;j++) {
      const x=side*(4+22*rand()),y=-6+rand()*27,s=6+rand()*52
      b.pose(x,y,-s,rand()*.16,rand()*.9)
      b.post(0,0,0,.01+rand()*.033,1+rand()*8,j%4?BRASS:FIRE,.006,5)
      b.ball(0,0,0,.079+rand()*.062,BRASS,9)
    }
    scene.add(b.mesh(mat))
  }
  const near=span(mat,17.4,8.8),far=span(mat,30.4,17.2)
  scene.add(near,far)
  const gate=new T.Group()
  const b=new Atelier()
  b.box(0,0,0,6.18,8.63,.6,INK)
  for(const k of [-1,1]) {
    for(let i=0;i<7;i++) b.box(k*(2.728+i*.054),0,.315,.019,8.57,.026,i%3?BRASS:LIGHT)
    b.box(0,k*4.17,.315,6.19,.04,.027,FIRE)
  }
  const edge=frame(mat,5.1,7.56,true)
  edge.position.z=.42
  gate.add(b.mesh(mat),edge)
  gate.position.set(0,3.27,-gateS)
  scene.add(gate)
  const hero=cathedralPath(30.4),eye=v(hero.x,hero.y,-hero.s),anchor=far.position.clone()
  function animate(t) {
    const fan=ramp(21.3,25.89,t)*(1-ramp(26.44,29.52,t))+.79*ramp(30.65,33.96,t)
    for(const {rib,i} of ribs) {
      rib.rotation.z=fan*(.57*Math.sin(.788*i+t*.885)+.124*i)
    }
    const dissolve=ramp(31.3,34.01,t)
    spiral.rotation.z=.318*(t-24)+.84*Math.sin(.73*t)
    spiral.position.z=-35.64-dissolve*8.1
    spiral.scale.setScalar(1-.79*dissolve)
    for(const {mesh,y,rate} of floats) {
      mesh.rotation.set(.21*cos(t*.21+y),rate*(t-24)*.67,y*.46+rate*t*.12)
      mesh.position.y=y+.48*sin(t*.71+y)
    }
    flights.forEach((f,i)=>{
      const a=(t-28-i)*(i?-.16:.18)
      f.rotation.set(.28*sin(a),a,.24*sin(a))
    })
    // At the snap the endpoints line up by projection alone. Bringing the
    // remote half home along the rays then preserves the apparent scale.
    const magnification=1+.56*(1-ramp(30.4,31.85,t))
    far.scale.setScalar(magnification)
    far.position.copy(eye).lerp(anchor,magnification)
    far.position.x+=5.8*(1-ramp(27.5,30.4,t))
    near.position.x=-2.67*(1-ramp(27,30.4,t))
    const open=ramp(30.65,35.6,t)
    gate.scale.setScalar(.095+open*1.03)
    gate.position.y=3.38+sin(t*.72)*.44*(1-open)
  }
  return {scene,animate,gate}
}
