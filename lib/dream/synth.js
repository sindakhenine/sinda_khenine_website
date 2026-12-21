// One minute, 20 bars in 4/4 at 80 bpm. Everything wraps, including the
// resonances of notes that start before the downbeat or outlive the last bar.
const rate=48000, frames=60*rate
const {exp,PI}=Math
const TAU=2*PI
// Interpolate the carrier and its quadrature from a shared wavetable.
const lut=Float32Array.from({length:32769},(_,i)=>Math.sin(TAU*i/32768))
const sin=radians=>{
  const phase=radians*(32768/TAU)
  const base=Math.floor(phase)
  const i=base&32767
  return lut[i]+(lut[i+1]-lut[i])*(phase-base)
}
const cos=radians=>sin(radians+.5*PI)
const buffer=()=>new Float32Array(frames)
const left=buffer(),right=buffer(),glass=buffer(),air=buffer()
const fade=x=>x<=0?0:x>=1?1:.5-.5*cos(PI*x)
const D=73.41619198
const note=n=>D*2**(n/12)
const clock=t=>((Math.round(t*rate)%frames)+frames)%frames
function event(start,length,fn,stem) {
  let index=clock(start)
  const n=Math.round(length*rate)
  for(let i=0;i<n;i++) {
    const sample=fn(i/rate)*fade((n-i)/(rate*.17))
    if(stem) stem[index]+=sample
    else {left[index]+=sample;right[index]+=sample}
    if(++index===frames) index=0
  }
}

// A fixed spectral window hands the rising tone from octave to octave.
// Crossfade the last half second against the lead-in to beat one.
function spiral(t) {
  const phase=2**(t/15)
  const wave=TAU*D*.25*15/Math.LN2
  let sum=0,phi=wave*phase/16
  for(let i=-4;i<=6;i++,phi*=2) {
    const oct=i+t/15
    if(oct<=0||oct>=6) continue
    const weight=.5-.5*cos(TAU*oct/6)
    sum+=sin(phi)*weight
  }
  return sum
}
function foundation(){
  for(let i=0;i<frames;i++) {
    const t=i/rate
    let s=spiral(t)
    if(t>59.5) s+=fade((t-59.5)*2)*(spiral(t-60)-s)
    s*=.013+.011*fade((t-33)/4)*(1-fade((t-48)/5))
    left[i]=right[i]=s*.47
    glass[i]=s
  }
  // An open fifth, a major seventh, a suspended fourth. Return to the
  // same D pedal underneath the artwork so the loop resolves on the eclipse.
  const harmony=[
    [0,7,15,19,26],[-4,3,12,19,24],[-7,0,10,15,24],[-5,2,12,19,26],
    [0,7,14,19,27],[-4,3,12,19,26],[-2,5,12,17,26],[-5,2,10,19,24],
    [-7,0,10,15,19],[-4,3,12,19,27],[0,7,15,19,26],[-5,2,12,19,26],
    [0,7,14,19,27],[-4,3,10,19,24],[-7,0,10,15,26],[-2,5,12,17,26],
    [0,7,15,19,26],[-4,3,10,19,24],[-5,2,12,19,26],[0,7,14,19,27]
  ]
  for(const [bar,chord] of harmony.entries()){
    const at=bar*3
    for(const [voice,semitones] of chord.entries()) {
      const w=TAU*note(semitones)
      const amplitude=[.074,.039,.037,.033,.024][voice]
      const tilt=(bar%2?1:-1)*.0019
      let i=clock(at-.9)
      for(let j=0;j<rate*4.8;j++){
        const s=j/rate
        const env=fade(s/1.53)*fade((4.8-s)/1.82)
        const height=sin(s*2.7+voice)*.11+.91
        const a=w*s+.14*sin(3.2*s+voice)
        const v=amplitude*env*height
        const common=v*(sin(a)+.21*sin(2*a+.19)+.083*sin(3*a+1))
        if(voice===0) {
          left[i]+=common
          right[i]+=common
        } else {
          left[i]+=common*.56+v*.45*sin(a*(1+tilt)+.3)
          right[i]+=common*.56+v*.45*sin(a*(1-tilt)-.3)
          if(voice>1) glass[i]+=.65*common
        }
        if(++i===frames) i=0
      }
    }
  }
  for(let beat=0;beat<80;beat++){
    const t=beat*.75,weight=beat%2?.54:1
    const depth=1+.38*fade((t-34)/2)*(1-fade((t-48)/3))
    event(t-.036,.735,s=>{
      const a=TAU*(D*.5*s+1.35*(1-exp(-34*s)))
      return (sin(a)+.34*sin(a*2)+.18*sin(3*a))*fade(s/.032)*exp(-5.4*s)*.295*weight*depth
    })
    if(beat%2===0) event(t+.176,.43,s=>.094*fade(s/.035)*exp(-9*s)*sin(TAU*55*s))
  }
}

const decayTables=new Map()
function envelope(decay){
  if(!decayTables.has(decay)){
    const curve=new Float32Array(Math.round(3.98*rate))
    const fall=exp(-decay/rate)
    let e=1
    for(let i=0;i<curve.length;i++,e*=fall) curve[i]=fade(i/(rate*.009))*e*fade((curve.length-i)/(rate*.17))
    decayTables.set(decay,curve)
  }
  return decayTables.get(decay)
}
const resonances=new Map()
function crystal(t,key,level,stem,decay=1.44){
  const env=envelope(decay)
  if(!resonances.has(key)){
    const w=TAU*note(key)/rate
    const signal=new Float32Array(env.length)
    const drop=exp(-1/rate)
    let e=1
    for(let i=0;i<signal.length;i++,e*=drop) {
      const a=i*w, e2=e*e,e4=e2*e2
      signal[i]=sin(a+.54*e4*e4*e*sin(a*2.003))+
        .49*sin(a*1.0021)+.26*sin(2.012*a)*e2+.104*sin(a*3.989)*e4
    }
    resonances.set(key,signal)
  }
  const tone=resonances.get(key)
  let j=clock(t)
  for(let i=0;i<tone.length;i++){
    stem[j]+=tone[i]*env[i]*level
    if(++j===frames)j=0
  }
}
function motif(){
  // A five-note figure that opens out in the cathedral and reverses as
  // the metal closes. The quieter answer travels on a second sound path.
  const phrases=[
    [24,31,38,39,31],[22,31,36,39,34],[27,31,34,41,38],[26,31,36,38,31],
    [24,31,38,39,43],[34,31,27,24,19],[22,29,36,38,41],[26,31,38,36,31],
    [19,26,31,34,38],[22,27,31,36,34],[24,31,38,39,43],[26,31,36,38,43],
    [36,38,39,43,50],[34,36,39,43,46],[31,34,38,43,46],[41,38,36,29,22],
    [43,39,38,31,24],[39,34,31,27,22],[38,36,31,26,19],[19,24,31,38,36]
  ]
  for(let b=0;b<20;b++) {
    const bright=b>=12&&b<16
    const pattern=bright?[0,1,2,3,4,3,2,1]:[0,1,2,null,3,null,4,null]
    pattern.forEach((v,i)=>{
      if(v===null||(!bright&&b%2===1&&i===1)||b===17&&i>1)return
      const t=b*3+.07+i*.375
      const key=phrases[b][v]
      const level=(i===0?.092:i%2?.044:.066)*(bright?1.12:1)
      crystal(t,key,level,glass,bright?2.54:1.75)
      crystal(t+.5625,key,.36*level,air,2.25)
    })
  }
}

// Each pre-filtered mono WAV is a dry emitter. Align the measured crest
// of each ElevenLabs performance to the visual event, even at other pitches.
function apparitions(takes) {
  const apex={pass:2.35,ring:2.02,sigh:2.97,shear:2.86,glass:3.88,bowl:1.24}
  const tune={glass:note(24)/295.67,bowl:note(24)/298.08}
  function lay(name,at,level,pitch=0,stem=glass){
    const src=takes[name]
    if(!src) return
    const speed=(tune[name]??1)*2**(pitch/12)
    let i=clock(at-apex[name]/speed)
    for(let k=0;k<src.length-1;k+=speed) {
      const n=k|0, x=src[n]+(src[n+1]-src[n])*(k-n)
      stem[i]+=level*x
      if(++i===frames)i=0
    }
  }
  lay('glass',1.14,.20,0)
  lay('pass',2.75,.56,-4)
  lay('ring',6.45,.38,-5)
  lay('bowl',8.39,.154,-5,air)
  lay('sigh',10.7,.22,-7)
  lay('glass',14.39,.204,7)
  lay('shear',16.5,.4,-4)
  lay('bowl',18.72,.157,0)
  lay('ring',21.31,.24,0,air)
  lay('sigh',23.5,.48,-6)
  lay('pass',23.58,.175,3,air)
  lay('glass',27.16,.258,0)
  lay('ring',30.4,.33,0)
  lay('bowl',32.57,.196,-5,air)
  lay('shear',36,.589,-7)
  lay('glass',37.39,.174,7,air)
  lay('pass',39.75,.435,2)
  lay('bowl',42.37,.199,7)
  lay('ring',44.3,.218,12,air)
  lay('sigh',47.25,.331,-2)
  lay('pass',50.25,.52,-9)
  lay('glass',53.71,.211,-5)
  lay('bowl',56.65,.133,0,air)
  lay('ring',58.6,.396,-12)
  for(const at of [2.75,6.45,16.5,23.5,30.4,36,39.75,47.25,50.25,58.6]){
    const strong=[2.75,23.5,36,58.6].includes(at)
    const impact=strong?1:.54
    event(at-.072,2.7,s=>.234*impact*fade(s/.091)*sin(TAU*(D*.5*s+2.99*(1-exp(-5.4*s))))*exp(-2.33*s))
    if(strong){
      crystal(at,19,.085,glass,.99)
      crystal(at+.143,31,.053,air,1.08)
      crystal(at+.268,38,.04,glass,1.22)
    }
  }
}

// Damped orthogonal feedback reverb. Prime the delay lines with the end
// of the previous minute, so the long reflections continue across the cut.
function reflections(){
  const lengths=[2281,2903,3371,3911]
  const [a,b,c,d]=lengths.map(n=>new Float32Array(n))
  let p=0,q=0,r=0,s=0,u=0,v=0,w=0,x=0
  for(let i=-rate*6;i<frames;i++) {
    const j=i<0?i+frames:i
    const input=glass[j]*.35+air[j]*.28
    u+=.49*(a[p]-u);v+=.53*(b[q]-v)
    w+=.45*(c[r]-w);x+=.51*(d[s]-x)
    const sum=(u+v+w+x)*.5
    a[p]=input+(sum-u)*.817
    b[q]=input+(sum-v)*.79
    c[r]=-input+(sum-w)*.754
    d[s]=input+(sum-x)*.731
    if(i>=0) {
      left[i]+=.236*(u+w-v)+.116*glass[(j+frames-13709)%frames]
      right[i]+=.236*(v+x-u)+.116*glass[(j+frames-20311)%frames]
    }
    if(++p===a.length)p=0
    if(++q===b.length)q=0
    if(++r===c.length)r=0
    if(++s===d.length)s=0
  }
}
self.onmessage=({data})=>{
  foundation()
  motif()
  apparitions(data)
  reflections()
  self.postMessage({left,right,glass,air},[left.buffer,right.buffer,glass.buffer,air.buffer])
}
