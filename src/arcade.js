import { rhythm } from './rhythm.js'
import { pal, bounce } from './sections.js'
import { chirp, syncSound } from './sound.js'
import { stop as stopTune } from './music.js'

const arcade = document.querySelector('#arcade')
const game = document.querySelector('#game')
const names = ['Blue','Peony','Pip','Inky','Mint','Spike']
const star = `<svg class="prize" aria-hidden="true" viewBox="0 0 64 64">
  <path fill="#ffda45" stroke="#191910" stroke-width="3" stroke-linejoin="round" d="M32 3 42 21 62 25 48 40 51 61 32 51 13 61 16 40 2 25 22 21Z"/>
  <path stroke="#191910" stroke-width="4" stroke-linecap="round" d="M26 27v7m12-7v7"/>
<use class="shades" href="#sunnies" transform="translate(32 30) scale(.43 .6)"/></svg>`
const games = [
  ['Star Catch','Move under the stars',star+pal(0),catchStars],
  ['Double Take','Find six matching pairs',pal(1)+pal(1),matchPairs],
  ['Orbit Beats','D F J K · Four lanes',pal(4),rhythm]
]

arcade.innerHTML = `<h3>Mini arcade<span>.</span></h3>
  <div class="cabinets">${games.map(([name,hint,art])=>`
    <button aria-haspopup="dialog">
      <span class="game-art">${art}</span>
      <strong>${name}</strong>${hint}<span class="launch">Play ↗</span>
    </button>`).join('')}
  </div>`

let cleanup
function dispose(){
  cleanup?.()
  cleanup = null
}
function openGame(i) {
  dispose()
  stopTune()
  const [name,,,setup] = games[i]
  game.innerHTML = `<div class="inside">
    <div class="heading-row"><h3 id="game-title">${name}</h3>
      <button class="audio-switch">Sound</button><button class="close" aria-label="Close game">×</button></div>
    <div class="game-body"></div>
    <div class="game-bar"><strong role="status"></strong><button class="pill reset">Restart</button></div>
  </div>`
  syncSound()
  game.querySelector('.close').onclick = ()=>game.close()
  game.querySelector('.reset').onclick = ()=>openGame(i)
  if(!game.open) game.showModal()
  game.dispatchEvent(new Event('ready'))
  game.scrollTop = 0
  cleanup = setup(game.querySelector('.game-body'),game.querySelector('[role=status]'),record)
}
game.onclose = dispose
game.onclick = e=>{if(e.target===game) game.close()}
arcade.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>openGame(i))

function record(key,score,lower=false) {
  try {
    const old = Number(localStorage.getItem(key))
    const best = !old || (lower ? score<old : score>old) ? score : old
    localStorage.setItem(key,best)
    return best
  } catch {return score}
}

function matchPairs(body,status) {
  const deck = [0,1,2,3,4,5,0,1,2,3,4,5]
  for(let i=deck.length-1; i>0; i--){
    const j = Math.floor(Math.random()*(i+1))
    ;[deck[i],deck[j]] = [deck[j],deck[i]]
  }
  let first = null, locked = false, moves = 0, cleared = 0, timer
  body.innerHTML = `<p>Flip two cards at a time. Can you find all six pairs?</p>
    <div class="deck">${deck.map((id,i)=>`<button aria-label="Flip card ${i+1}">
      <span aria-hidden="true">?</span>${id===5?'<img src="/mark.svg" alt="">':pal(id)}</button>`).join('')}</div>`
  const cards = [...body.querySelectorAll('button')]
  function update(){
    status.textContent = cleared===6 ? 'All pairs in '+moves+' moves! Best: '+record('pair-best',moves,true)
      : cleared+'/6 pairs · '+moves+(moves===1?' move':' moves')
  }
  update()
  cards.forEach((card,i)=>card.onclick=()=>{
    if(locked || card.classList.contains('up')) return
    card.classList.add('up')
    card.setAttribute('aria-label','Card '+(i+1)+', '+names[deck[i]])
    chirp(deck[i]%5)
    if(first===null){first=i;return}
    moves++
    game.dispatchEvent(new Event(deck[first]===deck[i]?'point':'miss'))
    const pair = [cards[first],card]
    if(deck[first]===deck[i]){
      cleared++
      pair.forEach(el=>{
        el.classList.add('paired')
        el.setAttribute('aria-disabled','true')
        bounce(el.lastElementChild)
      })
    } else {
      locked=true
      timer=setTimeout(()=>{
        pair.forEach(el=>{
          el.classList.remove('up')
          el.setAttribute('aria-label','Flip card '+(cards.indexOf(el)+1))
        })
        locked=false
      },830)
    }
    first=null
    update()
  })
  cards[0].focus({preventScroll:true})
  return ()=>clearTimeout(timer)
}

let endless=false
function catchStars(body,status){
  body.innerHTML = `<div class="modes"><button aria-pressed="${!endless}">Classic</button><button aria-pressed="${endless}">Endless</button></div>
    <p>Tap a lane or use ← and →. ${endless?'Keep catching until you miss 3.':'Catch 12 stars before you miss 3.'}</p>
    <div class="sky">
      <div class="falling">${star}</div>
      <div class="catcher">${pal(0)}</div>
      ${[1,2,3,4,5].map(i=>`<button aria-label="Move to lane ${i}"></button>`).join('')}
    </div>
    <div class="steer"><button aria-label="Move left">←</button><button class="run">Start</button><button aria-label="Move right">→</button></div>`
  body.querySelectorAll('.modes button').forEach((btn,i)=>btn.onclick=()=>{
    if(endless===Boolean(i)) return
    endless=Boolean(i)
    openGame(0)
  })
  let high=record('star-endless-best',0)
  const sky = body.querySelector('.sky')
  const actor = body.querySelector('.catcher')
  const prize = body.querySelector('.falling')
  const [left,run,right] = body.querySelectorAll('.steer button')
  let lane=2, target=1, caught=0, missed=0, elapsed=0, last, frame, running=false, done=false
  const reduced = matchMedia('(prefers-reduced-motion:reduce)')
  function move(n){
    if(done) return
    lane = Math.min(4,Math.max(0,n))
    actor.style.left = lane*20+'%'
  }
  function total(){
    return endless ? caught+(caught===1?' star':' stars') : caught+'/12 stars'
  }
  function update(){
    const lives=3-missed
    status.textContent = total()+(endless?' · Best '+high:'')+' · '+lives+(lives===1?' life':' lives')
  }
  function nextStar(){
    elapsed=0
    target=(target+1+Math.floor(Math.random()*4))%5
    prize.style.left=target*20+'%'
    prize.style.top='0%'
  }
  function pause(){
    running=false
    cancelAnimationFrame(frame)
    run.textContent='Resume'
  }
  function tick(time){
    if(!running) return
    elapsed += Math.min(90,time-last)
    last=time
    const progress = elapsed/Math.max(500,1850-caught*(endless?58:85))
    prize.style.top = (reduced.matches?Math.floor(progress*5)/5:progress)*72+'%'
    if(progress>=1){
      game.dispatchEvent(new Event(lane===target?'point':'miss'))
      if(lane===target){
        caught++
        if(endless && caught>high) high=record("star-endless-best",caught)
        chirp(caught%5)
        if(caught%3===0) actor.innerHTML=pal((caught/3)%5)
        bounce(actor.firstChild)
      } else {
        missed++
        sky.classList.toggle('miss',true)
      }
      update()
      if((!endless && caught===12) || missed===3){
        running=false
        done=true
        prize.hidden=true
        const best=endless ? high : record('star-best',caught)
        const perfect=!endless && caught===12 && missed===0
        status.textContent=(perfect?'Perfect catch!':total())+' · Best: '+best
        run.textContent='Play again'
        return
      }
      nextStar()
    } else if(elapsed>240) sky.classList.remove('miss')
    frame=requestAnimationFrame(tick)
  }
  run.onclick=()=>{
    if(done) {
      openGame(0)
      game.querySelector('.run').click()
      return
    }
    if(running) return pause()
    running=true
    run.textContent='Pause'
    last=performance.now()
    frame=requestAnimationFrame(tick)
  }
  left.onclick=()=>move(lane-1)
  right.onclick=()=>move(lane+1)
  sky.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>move(i))
  function key(e){
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      move(lane+(e.key==='ArrowLeft'?-1:1))
    }
  }
  function hide(){if(document.hidden && running) pause()}
  game.addEventListener('keydown',key)
  document.addEventListener('visibilitychange',hide)
  move(2)
  nextStar()
  update()
  run.focus({preventScroll:true})
  return ()=>{
    cancelAnimationFrame(frame)
    game.removeEventListener('keydown',key)
    document.removeEventListener('visibilitychange',hide)
  }
}
