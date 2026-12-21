import {route,wrap,ramp,mix,doorCross,gateCross,galleryCross} from './path.js'

export const crossings=[2.75,6.45,16.5,doorCross,30.4,gateCross,39.75,47.25,50.25,galleryCross]
const {sin,PI,tanh}=Math
const flybys=[[2.75,1],[6.45,-1],[doorCross,1],[30.4,-1],[gateCross,1],[39.75,-1],[47.25,1],[50.25,-1],[galleryCross,1]]

// The camera translation, orbit and bank come from the same spline as the
// renderer. The angular phases below follow the eclipse and tunnel shaders.
export function field(seconds,look=0) {
  const t=wrap(seconds)
  const {flat,yaw,roll}=route(t,16/9)
  const eclipse=t>50?t-60:t
  const halo=sin(eclipse*2.49-.74)
  let pan=0,tail=0
  if(t<12){
    pan=mix(halo,1.14*flat.x+roll/94,ramp(1.7,4,t))
    tail=mix(-.83*halo,roll/55,ramp(1.5,3.8,t))
  } else if(t<doorCross) {
    const theta=yaw*PI/180
    pan=.89*sin(theta*2)+roll*.028
    tail=-.7*sin(theta*2)+.32*sin(theta)
  } else if(t<gateCross) {
    pan=flat.x*.35+roll/21-yaw/34
    tail=-.16*flat.x-roll/25
  } else {
    const a=t-36
    const turn=.236*a+.71*sin(.67*a)
    const drift=a*2.24+.38*sin(a*1.59)
    const bloom=ramp(1.42,5.27,a)*(1-ramp(9.63,12.86,a))
    const phase=turn+.205*drift+3.1*ramp(49.8,54.1,t)
    const petals=(a-4.25)*.372-.29*sin((a-4.25)*.87)
    const spiral=mix(sin(phase*1.9),sin(petals*3.1+.8),bloom)
    const frame=mix(spiral,.89*sin((t-52)*1.217)*roll/9,ramp(50,53,t))
    pan=mix(frame,.86*halo,ramp(56.8,59.7,t))*ramp(36,37.4,t)
    tail=mix(-sin(phase*1.9-.5)*.81,-.83*halo,ramp(52,57,t))*ramp(36,37.4,t)
    pan=mix(pan,halo,ramp(59,60,t))
  }
  for(const [cross,direction] of flybys) {
    const dt=wrap(t-cross+30)-30
    if(Math.abs(dt)>1.65) continue
    const weight=1-ramp(.44,1.65,Math.abs(dt))
    pan=mix(pan,direction*1.32*tanh(2.84*dt),weight)
    tail=mix(tail,-direction*.86*tanh(2.45*(dt-.36)),weight)
  }
  // Manual turns take precedence over the choreography. Avoid hard-panning
  // the whole sound field. The heartbeat stays anchored between the ears.
  const blend=ramp(.12,1.34,Math.abs(look))
  return [
    .94*tanh(1.36*pan*(1-blend)+1.08*look),
    .84*tanh(1.13*tail*(1-blend)+.88*look)
  ]
}
