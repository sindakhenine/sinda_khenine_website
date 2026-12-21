import { Vector3, Quaternion, Euler, MathUtils } from 'three'

const { PI, sin, cos } = Math
export const tau = 2 * PI
export const mix = (a,b,f) => a+(b-a)*f
export function ramp(a,b,t) {
  const x = MathUtils.clamp((t-a)/(b-a),0,1)
  return x*x*(3-2*x)
}
export const wrap = t => t - 60 * Math.floor(t/60)
export const beat = t => (0.5 + 0.5*cos(t*tau*4/3)) ** 6
export const v = (x=0,y=0,z=0) => new Vector3(x,y,z)
export const bendStart=9, bendLength=19.5, doorS=42, gateS=36
export const galleryCross=58.6, doorCross=23.5, gateCross=36
export const height=5.4, width=3.25
const X=v(1), Y=v(0,1)

// Integrate a tangent turning at a constant rate along the curved part of the gallery.
// The same arc-length parameterization is evaluated in the architecture vertex shader.
export function bend(p,angle) {
  const d=-p.z-bendStart
  if (d<=0 || angle<.0001) return p.clone()
  const a=angle*Math.min(1,d/bendLength), r=bendLength/angle, k=Math.max(d-bendLength,0)
  return v(p.x,r+(p.y-r)*cos(a)+k*sin(a),-bendStart+(p.y-r)*sin(a)-k*cos(a))
}
export function localAngle(s,angle) {
  return MathUtils.clamp((s-bendStart)/bendLength,0,1)*angle
}

// Hermite knots retain matching velocity at the wall paintings and both portals.
function curve(t,keys) {
  for (let i=1;i<keys.length;i++) {
    const [a,p,m]=keys[i-1],[b,q,n]=keys[i]
    if (t>b && i!==keys.length-1) continue
    const l=b-a, x=(t-a)/l
    return mix(p,q,x*x*(3-2*x))+l*x*(1-x)*((1-x)*m-x*n)
  }
}
export const firstSpeed=.95
export const startS = -1.5
export const paintingS = startS+(galleryCross-60)*firstSpeed
export function cathedralPath(t) {
  const x=curve(t,[[23.5,0,0],[27.8,-2.8,0],[30.4,0,.68],[32.5,.4,0],[35.8,0,0],[36,0,0]])
  const s=curve(t,[[23.5,0,2.1],[28,9,2.35],[30.4,15,2.8],[34,26,3.8],[36,36,6.4]])
  const y=curve(t,[[23.5,2.62,0],[27,6.2,1.05],[29.5,7.8,0],[32.4,4.2,-1.3],[35.8,2.8,0],[36,2.8,0]])
  const pitch=curve(t,[[23.5,0,0],[25.5,6.45,0],[28,-19,-10],[30.4,-30,0],[33.5,4,0],[36,0,0]])
  const yaw=curve(t,[[23.5,0,0],[26.5,4,1],[28,10,0],[30.4,0,-6],[32.5,-4,0],[36,0,0]])
  const roll=curve(t,[[23.5,0,0],[26,13,0],[29,-8,0],[30.4,0,2],[33,7,0],[36,0,0]])
  return {x,s,y,pitch,yaw,roll}
}
const rotation=(axis,rad)=>new Quaternion().setFromAxisAngle(axis,rad)
const rad=PI/180
export function route(t,aspect,lookX=0,lookY=0,zoom=0) {
  const portrait=MathUtils.clamp((1.36-aspect)/.84,0,1)
  let fov=56+portrait*25, angle=0, room=0, x=0,y=2.2,s=startS,pitch=5,yaw=0,roll=0
  let portal=null, arc=0
  if (t<doorCross) {
    angle=ramp(1.7,6.84,t)*PI/2
    if (t<12) {
      s=curve(t,[[0,startS,firstSpeed],[3.5,3.23,1.66],[6.35,8.35,2.53],[10,24.38,4.71],[12,32.6,2.8]])
      y+=.8*ramp(2,7,t)-.65*ramp(7.5,12,t)
      pitch+=22*ramp(2.8,6.22,t)-15*ramp(6.65,10.5,t)-10*ramp(10.5,12,t)
      x=.68*Math.sin(ramp(1.2,11.9,t)*Math.PI*2)
      roll= -47*ramp(2.88,7.53,t)+47*ramp(7.53,12,t)
      yaw=x*4
    } else {
      const orbit=ramp(12,21,t)
      const dist=curve(t,[[12,9.4,-2.8],[14.5,6.56,0],[16.4,5.13,0],[19.1,7.36,0],[21,5.95,-1.62],[23.5,0,-2.1]])
      x=sin(orbit*PI)*dist
      s=doorS-cos(orbit*PI)*dist
      yaw=orbit*180
      y=2.35+1.25*ramp(12,15.8,t)-.98*ramp(15.8,21,t)
      pitch=2-10*ramp(12,16,t)+8*ramp(16,21,t)
      roll=5*sin(2*PI*orbit)
      if (orbit>.5) portal='door'
    }
    arc=localAngle(s,angle)
    fov+=7*ramp(3,7,t)-7*ramp(9,13,t)
  } else if (t<36) {
    room=1
    ;({x,y,s,pitch,yaw,roll}=cathedralPath(t))
    fov+=11*ramp(23.5,27.8,t)-11*ramp(30,35.6,t)
    portal='gate'
  } else if (t<galleryCross) {
    room=t<50?2:3
    const distance=curve(t,[[50,16,-2],[53.5,8.4,-.14],[55.2,8.05,-.36],[57.5,3.9,-2.95],[58.6,0,-4.1]])
    s=room===2?0:paintingS-distance
    pitch=5*ramp(55.2,galleryCross,t)
    roll=9*ramp(49,52.4,t)*(1-ramp(52.4,57.6,t))
    if (t>=50) portal='art'
  } else s=startS+(t-60)*firstSpeed
  const flat=v(x+lookX*.21*cos(yaw*rad),y+lookY*.1,-s+zoom*(room===1?1:cos(yaw*rad)))
  const rot=new Quaternion().setFromEuler(new Euler(pitch*rad+lookY*.081,yaw*rad-lookX*.123,roll*rad,'YXZ'))
  const quat=rotation(X,arc).multiply(rot)
  const pos=bend(flat,angle)
  let dest
  if (portal==='door') {
    dest={pos:v(-flat.x,flat.y,-flat.z-doorS),quat:rotation(Y,-PI).multiply(rot)}
  } else if (portal==='art') {
    dest={pos:v(flat.x,flat.y,-(paintingS+(t-galleryCross)*firstSpeed)),quat:rot}
  }
  return {room,angle,pos,quat,flat,fov,portal,dest,roll,yaw}
}
export const acts=[
  {name:'Gravity Fold',start:0,station:.5},
  {name:'Impossible Portal',start:12,station:19.8},
  {name:'Infinite Staircase',start:24,station:27.9},
  {name:'Liquid Infinity',start:36,station:43},
  {name:'The Return',start:50,station:54.6}
]
export const actAt=t=>acts.findLastIndex(a=>a.start<=t)
