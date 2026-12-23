import { library, arrange } from './songbook.js'
import { selected } from './music.js'
import { prepareMusic, tone } from './sound.js'

const letters = 'DFJK'
let previous, lastPiano

export function rhythm(body,status,record){
  const songs = library.includes(selected) ? library : [selected,...library]
  if (lastPiano !== selected || !songs.includes(previous)) previous=selected
  lastPiano=selected
  body.innerHTML = `<select aria-label="Rhythm song"></select>
    <p>Hit D F J K or tap a lane as its notes reach the line.</p>
    <div class="tracks sky">${[...letters].map(l=>`<button aria-label="Lane ${l}"><span>${l}</span></button>`).join('')}</div>
    <div class="beat-actions"><button class="pill run">Start</button><strong class="judgement"></strong></div>`
  const select=body.querySelector('select')
  const run=body.querySelector('.run')
  const judgement=body.querySelector('.judgement')
  const lanes=[...body.querySelectorAll('.tracks button')]
  songs.forEach((song,i)=>select.add(new Option(song[0],i,false,song===previous)))
  let score, streak, hits, chart, frame, running, finished, elapsed, origin
  const lead=1450, windowMs=145
  function update(){
    status.textContent=score+' pts · '+streak+' streak'
  }
  function reset(){
    cancelAnimationFrame(frame)
    previous=songs[select.selectedIndex]
    elapsed=score=streak=hits=0
    running=finished=false
    run.textContent='Start'
    judgement.textContent=''
    lanes.forEach(lane=>lane.querySelectorAll('i').forEach(el=>el.remove()))
    let at=lead, lastLane=-1, lastAt=-Infinity
    chart=[]
    for(const [key,duration,pitch] of arrange(previous)){
      if(key>=0){
        let lane=Math.min(3,Math.floor(key/3.25))
        if(lane===lastLane && at-lastAt<300) lane=(lane+1)%4
        const el=document.createElement('i')
        lanes[lane].append(el)
        chart.push({lane,at,pitch,el})
        lastLane=lane
        lastAt=at
      }
      at+=Math.max(160,duration)
    }
    update()
  }
  function press(index){
    if(!running) return
    const now=performance.now()-origin
    const note=chart.filter(n=>!n.done && n.lane===index && Math.abs(n.at-now)<=windowMs)
      .sort((a,b)=>Math.abs(a.at-now)-Math.abs(b.at-now))[0]
    const lane=lanes[index]
    lane.classList.add('hit')
    clearTimeout(lane.flash)
    lane.flash=setTimeout(()=>lane.classList.remove('hit'),100)
    body.dispatchEvent(new Event(note?'point':'miss',{bubbles:true}))
    if(note){
      const perfect=Math.abs(note.at-now)<72
      note.done=true
      note.el.remove()
      hits++
      streak++
      score+=(perfect?100:60)+Math.min(20,streak-1)*2
      judgement.textContent=perfect?'Perfect!':'Good!'
    } else {
      streak=0
      score=Math.max(0,score-30)
      judgement.textContent='Off beat'
    }
    update()
  }
  function tick(time){
    if(!running) return
    elapsed=time-origin
    for(const n of chart){
      if(n.at>elapsed+lead) break
      if(!n.played && elapsed>=n.at){
        tone(n.pitch,'triangle',.68)
        n.played=true
      }
      if(n.done) continue
      if(elapsed>n.at+windowMs){
        n.done=true
        n.el.remove()
        streak=0
        body.dispatchEvent(new Event('miss',{bubbles:true}))
        judgement.textContent='Miss'
        update()
      } else {
        n.el.style.top=(1-(n.at-elapsed)/lead)*78+'%'
      }
    }
    if(elapsed>chart.at(-1).at+400){
      finished=true
      running=false
      select.disabled=false
      judgement.textContent=hits+' / '+chart.length+' hits'
      status.textContent=score+' pts · Best '+record('beats-'+previous[0],score)
      run.textContent='Replay'
      return
    }
    frame=requestAnimationFrame(tick)
  }
  function pause(){
    running=false
    cancelAnimationFrame(frame)
    run.textContent='Resume'
  }
  run.onclick=()=>{
    if(running) return pause()
    if(finished) reset()
    if(!chart.length) return
    prepareMusic()
    running=true
    select.disabled=true
    origin=performance.now()-elapsed
    run.textContent='Pause'
    frame=requestAnimationFrame(tick)
  }
  lanes.forEach((lane,i)=>{
    lane.onpointerdown=e=>{if(e.button===0) press(i)}
    lane.onclick=e=>{if(e.detail===0) press(i)}
  })
  function keyboard(e){
    if(e.repeat || e.ctrlKey || e.metaKey || e.altKey || !running) return
    const index=letters.indexOf(e.key.toUpperCase())
    if(index>=0 && e.key.length===1) press(index)
  }
  function hide(){if(document.hidden && running) pause()}
  select.onchange=reset
  document.addEventListener('keydown',keyboard)
  document.addEventListener('visibilitychange',hide)
  reset()
  run.focus({preventScroll:true})
  return ()=>{
    running=false
    cancelAnimationFrame(frame)
    lanes.forEach(l=>clearTimeout(l.flash))
    document.removeEventListener('keydown',keyboard)
    document.removeEventListener('visibilitychange',hide)
  }
}
