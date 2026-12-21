import {field} from './spatial.js'
import {wrap} from './path.js'

const rate=48000,duration=60
const waves=['bowl','glass','pass','ring','shear','sigh']

// Six local, mono ElevenLabs recordings. No account or network service is
// used at play time. Synthesis runs off the animation thread.
async function prepare(signal) {
  const ctx=new OfflineAudioContext(1,1,rate)
  const takes={}
  await Promise.all(waves.map(async name=>{
    const response=await fetch('/media/after-hours/audio/'+name+'.wav',{signal})
    if(!response.ok) throw Error('Could not load '+name)
    const clip=await ctx.decodeAudioData(await response.arrayBuffer())
    takes[name]=clip.getChannelData(0).slice()
  }))
  signal.throwIfAborted()
  const stems=await new Promise((resolve,reject)=>{
    const worker=new Worker(new URL('./synth.js',import.meta.url),{type:'module'})
    const abort=()=>{worker.terminate();reject(signal.reason)}
    const finish=()=>{
      signal.removeEventListener('abort',abort)
      worker.terminate()
    }
    signal.addEventListener('abort',abort,{once:true})
    worker.onerror=e=>{finish();reject(Error(e.message))}
    worker.onmessage=({data})=>{finish();resolve(data)}
    worker.postMessage(takes,Object.values(takes).map(a=>a.buffer))
  })
  const track=(...channels)=>{
    const buffer=ctx.createBuffer(channels.length,rate*duration,rate)
    channels.forEach((v,i)=>buffer.copyToChannel(v,i))
    return buffer
  }
  return [track(stems.left,stems.right),track(stems.glass),track(stems.air)]
}


// Equal-power pan plus a small ear-to-ear arrival difference. Both paths
// have the same midpoint latency. A sound on the right reaches that ear first.
const midpoint=.00028
const offset=p=>midpoint*(1+p)
function emitter(ctx,source,destination){
  const node=ctx.createStereoPanner()
  const main=ctx.createDelay(.005)
  main.delayTime.value=midpoint
  source.connect(main).connect(node).connect(destination)
  // Place the timing cue entirely in the side signal. The two additions
  // cancel exactly in mono, keeping phone playback free of sweeping notches.
  const pair=ctx.createChannelMerger(2)
  const delays=[0,1].map(side=>{
    const ear=ctx.createDelay(.005)
    source.connect(ear)
    for(let i=0;i<2;i++){
      const delta=ctx.createGain()
      delta.gain.value=(i===side?.135:-.135)
      ear.connect(delta).connect(pair,0,i)
    }
    return ear.delayTime
  })
  pair.connect(destination)
  const params=[node.pan,...delays]
  const shape=[p=>p,offset,p=>offset(-p)]
  return {
    follow(pan,initial=false){
      const now=ctx.currentTime
      params.forEach((param,i)=>{
        const value=shape[i](pan)
        if(initial) param.setValueAtTime(value,now)
        else param.setTargetAtTime(value,now,.021)
      })
    }
  }
}

const transfer=Float32Array.from({length:32769},(_,i)=>.856*Math.tanh((i/16384-1)*1.94))
function mix(ctx,tracks){
  const master=ctx.createGain(),soft=ctx.createWaveShaper()
  soft.curve=transfer
  soft.connect(master).connect(ctx.destination)
  const sources=tracks.map(buffer=>{
    const source=ctx.createBufferSource()
    source.buffer=buffer
    source.loop=true
    return source
  })
  // Keep the low end and the late room reflections outside the moving image.
  sources[0].connect(soft)
  const objects=sources.slice(1).map(voice=>emitter(ctx,voice,soft))
  return {master,sources,objects}
}

export class Player {
  enabled=false
  look=0
  pans=[0,0]
  constructor(context,signal) {
    this.context=context
    this.signal=signal
  }
  load() {
    this.pending??=prepare(this.signal).catch(error=>{
      this.pending=null
      throw error
    })
    return this.pending
  }
  dispose() {
    this.enabled=false
    this.stop()
    this.context?.close()
    this.tracks=this.pending=null
  }
  async enable(on,now) {
    this.enabled=on
    if(!on) return this.stop()
    this.context??=new AudioContext()
    await this.context.resume()
    this.tracks=await this.load()
    if(this.enabled&&!document.hidden) this.play(now())
  }
  stop() {
    if(!this.source) return
    const t=this.context.currentTime
    this.gain.gain.cancelScheduledValues(t)
    this.gain.gain.setTargetAtTime(0,t,.016)
    this.sources.forEach(source=>source.stop(t+.104))
    this.source=null
    this.sources=this.objects=null
  }
  play(time) {
    this.stop()
    if(!this.tracks||!this.enabled) return
    const ctx=this.context
    const {master,sources,objects}=mix(ctx,this.tracks)
    this.gain=master
    this.sources=sources
    this.objects=objects
    this.source=sources[0]
    this.follow(time,this.look,true)
    const start=ctx.currentTime
    master.gain.setValueAtTime(0,start)
    master.gain.setTargetAtTime(.78,start,.019)
    sources.forEach(source=>source.start(start,wrap(time)))
    this.epoch=start-time
  }
  follow(time,look,initial=false){
    this.look=look
    if(!this.objects) return
    const pans=field(time,look)
    this.objects.forEach((o,i)=>{
      if(initial||Math.abs(this.pans[i]-pans[i])>.00005) o.follow(pans[i],initial)
    })
    this.pans=pans
  }
  clock() {
    return this.source?this.context.currentTime-this.epoch:null
  }
}
