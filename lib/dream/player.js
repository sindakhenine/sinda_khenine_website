import {crossings} from './spatial.js'
import {Engine} from './engine.js'
import {Player} from './sound.js'
import {acts,actAt,wrap,ramp} from './path.js'

export function mountDream(root,{index,context,copy,exit,onError}) {
  const $=id=>root.querySelector('#'+id)
  const canvas=$('world')
  const pointer={x:0,y:0,dx:0,dy:0}
  const controller=new AbortController()
  const {signal}=controller
  const audio=new Player(context,signal)
  const leave=()=>exit(audio.enabled)
  function listen(target,event,fn,options={}) {
    target.addEventListener(event,fn,{...options,signal})
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)').matches
  let engine,raf,quality=1,resizeTimer,dirty=true
  let now=acts[index].start,idle=0,previous=0,lastAct=-1
  let mode='auto',playing=!motion,move=null,scrubbing=false,drag=null,step=0
  let quietTimer,hintTimer
  const clamp=(x,low,high)=>Math.max(low,Math.min(x,high))
  const pad=n=>String(n).padStart(2,'0')
  const stations=[.21,6.3,12.4,20.44,25.4,28,30.4,34.33,38.2,42.38,45.55,49.3,53.14,55.76]
  const rails=acts.map(({start},i)=>{
    const segment=document.createElement('i')
    segment.style.flexGrow=(acts[i+1]?.start??60)-start
    $('scrub').previousElementSibling.append(segment)
    return segment
  })
  function fail(message) {
    cancelAnimationFrame(raf)
    audio.enabled=false
    audio.stop()
    controller.abort()
    onError(message)
  }
  function size() {
    dirty=true
    const scale=Math.min(devicePixelRatio,2,Math.sqrt(2050000/(innerWidth*innerHeight)))*quality
    engine.resize(Math.max(1,Math.round(innerWidth*scale)),Math.max(1,Math.round(innerHeight*scale)))
  }
  function wake() {
    $('hud').classList.remove('quiet')
    clearTimeout(quietTimer)
    if(playing&&mode==='auto') quietTimer=setTimeout(()=>$('hud').classList.add('quiet'),5100)
  }
  function hint(text) {
    $('hint').textContent=text
    $('hint').classList.add('show')
    clearTimeout(hintTimer)
    hintTimer=setTimeout(()=>$('hint').classList.remove('show'),2450)
  }
  function drawHUD() {
    const act=actAt(now)
    if(lastAct!==act) {
      $('act-number').textContent=copy.scene+' '+pad(act+1)
      $('act-name').textContent=copy.names[act]
      if(!motion&&lastAct>=0&&!scrubbing) $('act-name').animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:480})
      lastAct=act
    }
    $('time').textContent='00:'+pad(Math.floor(now))
    if(!scrubbing) $('scrub').value=String(Math.floor(now*60))
    $('scrub').setAttribute('aria-valuetext',copy.names[act]+', '+Math.floor(now)+' '+copy.seconds)
    rails.forEach((s,i)=>{
      const start=acts[i].start,end=acts[i+1]?.start??60
      s.style.setProperty('--part',(100*clamp((now-start)/(end-start),0,1)).toFixed(2)+'%')
    })
  }
  function controls() {
    $('auto').setAttribute('aria-pressed',mode==='auto')
    $('free').setAttribute('aria-pressed',mode==='free')
    $('play').setAttribute('aria-label',playing||move?copy.pause:copy.play)
    $('play').classList.toggle('still',!(playing||move))
    $('hud').classList.toggle('travel',!!move)
    $('back').hidden=mode!=='free'
    $('audio').setAttribute('aria-pressed',audio.enabled)
    $('audio').setAttribute('aria-label',audio.enabled?copy.mute:copy.unmute)
    $('audio').querySelector('span').textContent=audio.enabled?copy.soundOn:copy.soundOff
    wake()
  }
  // Position the score so the glass transient lands on the crossing even
  // during an eased journey in reverse. Solve 3x^2 - 2x^3 for elapsed time.
  function cueTime() {
    if(!move) return now
    const gap=move.to-move.from
    for(const t of crossings) for(const offset of [-60,0,60]){
      const f=(t+offset-move.from)/gap
      if(f<0||f>1) continue
      const progress=.5-Math.sin(Math.asin(1-2*f)/3)
      return wrap(t-progress*move.duration+move.age)
    }
    return now
  }
  function soundSync() {
    if(document.hidden||scrubbing||(!playing&&mode==='auto')) audio.stop()
    else audio.play(cueTime())
  }
  function changeMode(free,run=!free) {
    mode=free?'free':'auto'
    step=0
    dirty=true
    $('hint').classList.remove('show')
    if(!free) pointer.dx=pointer.dy=0
    playing=run
    move=null
    idle=0
    controls()
    soundSync()
  }
  function togglePlay() {
    if(move) changeMode(true)
    else changeMode(false,!playing)
  }
  function seek(time) {
    dirty=true
    step=0
    now=wrap(time)
    idle=0
    move=null
    if(!scrubbing) soundSync()
    controls()
    drawHUD()
  }
  function shift(sign) {
    const list=sign>0?stations:stations.slice().reverse()
    const endpoint=list.find(t=>(t-now)*sign>.21)??(list[0]+60*sign)
    step=0
    mode='free'
    playing=false
    idle=0
    if(motion) return seek(endpoint)
    move={from:now,to:endpoint,age:0,duration:Math.min(5.3,Math.max(1.3,Math.abs(endpoint-now)*.84))}
    controls()
    soundSync()
  }
  async function toggleAudio() {
    try {
      const operation=audio.enable(!audio.enabled,cueTime)
      controls()
      if(audio.enabled) hint(copy.audioHint)
      else $('hint').classList.remove('show')
      await operation
      if(signal.aborted||scrubbing||(mode==='auto'&&!playing)) audio.stop()
    } catch {
      if(signal.aborted) return
      audio.enabled=false
      controls()
      hint(copy.soundError)
    }
  }
  async function screen() {
    if(document.fullscreenElement) await document.exitFullscreen()
    else if(root.requestFullscreen) await root.requestFullscreen()
  }
  function bind() {
    $('exit').onclick=leave
    $('play').onclick=togglePlay
    $('auto').onclick=()=>changeMode(false)
    $('free').onclick=()=>{
      changeMode(true)
      hint(matchMedia('(pointer:coarse)').matches?copy.touch:copy.drag)
    }
    $('audio').onclick=toggleAudio
    $('screen').onclick=()=>screen().catch(()=>hint(copy.fullError))
    if(!document.fullscreenEnabled||!root.requestFullscreen) {
      $('screen').hidden=true
      $('screen').previousElementSibling.hidden=true
    }
    listen(document,'fullscreenchange',()=>{
      $('screen').setAttribute('aria-label',document.fullscreenElement?copy.windowed:copy.full)
    })
    $('shift').onclick=()=>shift(1)
    $('back').onclick=()=>shift(-1)
    $('scrub').oninput=e=>seek(e.target.valueAsNumber/60)
    $('scrub').onpointerdown=()=>{scrubbing=true;audio.stop()}
    const release=()=>{if(scrubbing){scrubbing=false;soundSync()}}
    listen(window,'pointerup',release)
    listen(window,'pointercancel',release)
    listen(canvas,'pointerdown',e=>{
      if(drag) return
      canvas.setPointerCapture(e.pointerId)
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:pointer.dx,b:pointer.dy}
    })
    listen(canvas,'pointermove',e=>{
      if(drag?.id===e.pointerId) {
        const gain=Math.max(110,Math.min(innerWidth,innerHeight)*.34)
        pointer.dx=clamp(drag.a-(e.clientX-drag.x)/gain,-1.7,1.7)
        pointer.dy=clamp(drag.b+(e.clientY-drag.y)/gain,-1.36,1.36)
      } else if(!drag&&e.pointerType==='mouse'&&mode==='auto'&&!motion) {
        pointer.dx=(e.clientX/innerWidth-.5)*.43
        pointer.dy=(.5-e.clientY/innerHeight)*.33
      }
    })
    listen(canvas,'lostpointercapture',()=>{
      drag=null
      if(mode==='auto') pointer.dx=pointer.dy=0
    })
    listen(canvas,'dblclick',()=>{pointer.dx=pointer.dy=0})
    listen(canvas,'wheel',e=>{
      if(mode!=='free') return
      e.preventDefault()
      if(move) { move=null;controls() }
      step=clamp(step+e.deltaY*(e.deltaMode===1?.311:.011),-2,2)
    },{passive:false})
    listen(window,'pointermove',wake,{passive:true})
    listen(window,'pointerdown',wake,{passive:true})
    listen(window,'keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.repeat) return
      wake()
      if(e.target instanceof HTMLInputElement&&e.key.startsWith('Arrow')) return
      if(e.target instanceof HTMLButtonElement&&(e.key===' '||e.key==='Enter')) return
      switch(e.key.toLowerCase()) {
        case ' ':togglePlay();break
        case 'm':toggleAudio();break
        case 'f':$('screen').click();break
        case 'w':case 'arrowup':case 'arrowright':shift(1);break
        case 's':case 'arrowdown':case 'arrowleft':shift(-1);break
        case 'escape': if(!document.fullscreenElement) leave();break
        default:return
      }
      e.preventDefault()
    })
    listen(document,'visibilitychange',()=>{
      previous=0
      soundSync()
    })
    controls()
  }
  let performanceCount=0,slowTime=0
  function animate(ms) {
    if(signal.aborted) return
    const dt=previous?Math.min(.1,(ms-previous)*.001):0
    previous=ms
    if(!scrubbing) {
      if(move) {
        move.age+=dt
        const x=ramp(0,move.duration,move.age)
        now=wrap(move.from+(move.to-move.from)*x)
        if(move.age>=move.duration) {
          move=null
          controls()
        }
      } else if(playing) now=wrap(audio.clock()??now+dt)
      else if(mode==='free') {
        if(Math.abs(step)>.0005) {
          dirty=true
          const d=step*(1-Math.exp(-dt*9))
          step-=d
          now=wrap(now+d)
          idle=0
        } else if(!motion) idle+=dt
      }
    }
    if(!playing&&!move&&!dirty&&(mode==='auto'||motion)&&
        Math.abs(pointer.dx-pointer.x)+Math.abs(pointer.dy-pointer.y)<.0002) {
      raf=requestAnimationFrame(animate)
      return
    }
    dirty=false
    const f=1-Math.exp(-dt*7.9)
    pointer.x+=(pointer.dx-pointer.x)*f
    pointer.y+=(pointer.dy-pointer.y)*f
    audio.follow(now,pointer.x)
    engine.render(now,pointer.x,pointer.y,0,now+idle)
    drawHUD()
    if(dt>0&&!document.hidden) {
      slowTime+=dt
      if(++performanceCount>=105) {
        const fps=performanceCount/slowTime
        let scale=quality
        if(fps<36&&quality>.56) scale=Math.max(.56,quality*.81)
        else if(fps>56&&quality<.99) scale=Math.min(1,quality+.074)
        if(scale!==quality) {quality=scale;size()}
        slowTime=performanceCount=0
      }
    }
    raf=requestAnimationFrame(animate)
  }

  function dispose() {
    controller.abort()
    cancelAnimationFrame(raf)
    clearTimeout(resizeTimer)
    clearTimeout(quietTimer)
    clearTimeout(hintTimer)
    audio.dispose()
    engine?.renderer.dispose()
    engine?.renderer.forceContextLoss()
    if(document.fullscreenElement===root) document.exitFullscreen().catch(()=>{})
  }

  try {
    if(context) audio.load().catch(()=>{})
    engine=new Engine(canvas)
    size()
    listen(window,'resize',()=>{
      clearTimeout(resizeTimer)
      resizeTimer=setTimeout(size,110)
    })
    listen(canvas,'webglcontextlost',event=>{
      event.preventDefault()
      fail(copy.interrupted)
    })
    // Compile the portal and tunnel passes behind the loading screen.
    for(const t of [20.4,34.6,54.1,now]) engine.render(t)
    bind()
    $('loading').hidden=true
    $('hud').hidden=false
    root.focus({preventScroll:true})
    animate(0)
    if(context) toggleAudio()
  } catch(error) {
    console.error(error)
    fail(copy.problem)
  }
  return dispose
}
