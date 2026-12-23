import { enabled, tone, chirp, purr } from './sound.js'
import { bounce } from './sections.js'
import { celebrate } from './surprises.js'
import { startStats } from './stats.js'

// Keep the melody running across the gaps between characters.
const hero = document.querySelector('#top')
const cast = document.querySelector('#playground')
const phrase = [0,4,7,11,12,7,4,2,5,9,12,16,14,9,7,4,0,4,9,12,16,12,9,7,2,7,11,14,12,7,4,2]
let timer, cursor=0
function hush(){
  clearInterval(timer)
  timer=null
}
function hover(event){
  if(event.pointerType!=='mouse' || !enabled) return
  if(event.clientY<cast.getBoundingClientRect().top || event.target.closest('.actions')) return hush()
  if(timer) return
  function play(){
    if(document.hidden || document.querySelector('dialog[open]')) return hush()
    if(cursor%8===0) tone([-12,-7,-15,-17][cursor/8],'sine',2)
    tone(phrase[cursor],'sine',1.2)
    if(cursor%2===0) react('music')
    cursor=(cursor+1)%phrase.length
  }
  play()
  timer=setInterval(play,275)
}
hero.addEventListener('pointermove',hover)
hero.addEventListener('pointerleave',hush)
document.addEventListener('visibilitychange',hush)
document.addEventListener('soundchange',hush)
window.addEventListener('blur',hush)
window.addEventListener('scroll',hush,{passive:true})

const familiar=document.createElement('aside')
familiar.className='familiar'
familiar.setAttribute('aria-label','Aaki the wizard cat')
const pet = document.createElement('button')
pet.className='pet'
pet.setAttribute('aria-label','Pet Aaki')
pet.innerHTML=`<svg viewBox="-6 -50 138 170" aria-hidden="true" stroke="#191910" stroke-width="3" stroke-linejoin="round">
  <path fill="#ab9afb" d="M26 93Q-4 75 18 46L11 9Q12 4 18 8L44 26Q56 21 76 26L102 8Q109 4 108 14L102 46Q124 75 94 93Z"/>
  <g transform="rotate(-9 60 22)">
    <path fill="#6952cb" d="M20 22Q41-10 49-36Q56-56 98-27Q75-30 78-12L99 22Z"/>
    <path fill="#82f2dc" d="M31 6Q60 0 89 5L96 18H25Z"/>
    <ellipse fill="#8265ef" cx="60" cy="21" rx="56" ry="10"/>
    <path fill="#ffda45" d="m60-10 5 10 11 2-8 8 2 11-10-6-10 6 2-11-8-8 11-2Z"/>
  </g>
  <g class="peek">
    <ellipse cx="45" cy="54" rx="14" ry="19" fill="white"/><ellipse cx="75" cy="54" rx="14" ry="19" fill="white"/>
    <path stroke-width="10" stroke-linecap="round" d="M48 50v10m30-10v10"/>
  </g>
  <use href="#sunnies" class="shades" transform="translate(60 54) scale(1.4 1.6)"/>
  <path d="M48 77q5 9 12 0 6 9 12 0" fill="none" stroke-linecap="round"/>
  <g fill="#cfbfff"><ellipse cx="33" cy="94" rx="14" ry="10"/><ellipse cx="87" cy="94" rx="14" ry="10"/></g>
</svg><strong>Aaki</strong>`
const nest=document.createElement('div')
nest.className='nest'
const clue=document.createElement('span')
const togglePet=document.createElement('button')
togglePet.className='pill'
const hidePet=document.createElement('button')
hidePet.className='hide-pet'
hidePet.textContent='×'
hidePet.setAttribute('aria-label','Hide Aaki')
const bubble=document.createElement('span')
bubble.className='pet-bubble'
familiar.append(bubble,pet,hidePet)
document.body.append(familiar)
nest.append(clue,togglePet)
document.querySelector('.links').before(nest)
const toast=document.createElement('div')
toast.className='discovery'
toast.setAttribute('role','status')
document.body.append(toast)
let dismiss
function announce(text){
  toast.textContent=text
  clearTimeout(dismiss)
  dismiss=setTimeout(()=>toast.textContent='',3100)
}

const locations=['work','about','contact']
const hints=['Try a project preview','Find the star near the résumé','Wave to the character by the email']
let found=[]
try {found=locations.filter(id=>localStorage.getItem('aaki-'+id)==='yes')} catch {}
startStats(found.length===locations.length)
let hidden=false
try { hidden=localStorage.getItem('hide-aaki')==='yes' } catch {}
const still=matchMedia('(prefers-reduced-motion: reduce)')
let walk, idle, talk, drag, dragged=false, level=1
try {
  const saved=Number(localStorage.getItem('aaki-level')??1)
  if(saved>=0 && saved<=1) level=saved
} catch {}
pet.title='Drag to move Aaki, or use the arrow keys. End returns to the bottom.'
pet.setAttribute('aria-description',pet.title)
const clamp=(n,max)=>Math.max(0,Math.min(max,n))
const range=()=>Math.max(0,innerHeight-familiar.offsetHeight-48)
const runway=()=>Math.max(0,innerWidth-familiar.offsetWidth-86)
function place(x,y){
  familiar.style.left=12+clamp(x-12,runway())+'px'
  familiar.style.top=36+clamp(y-36,range())+'px'
}
function rest(){
  clearTimeout(idle)
  if(!walk) return
  const x=familiar.getClientRects().length?familiar.getBoundingClientRect().left:14
  walk.cancel()
  walk=null
  familiar.style.left=x+'px'
}
function wander(){
  rest()
  if(familiar.hidden || still.matches || document.hidden || drag || document.querySelector('dialog[open]')) return
  const distance=runway()
  if(!distance) return
  const x=familiar.offsetLeft-12
  const duration=distance/32*1000
  familiar.style.left='12px'
  walk=familiar.animate([{transform:'translateX(0)'},{transform:'translateX('+distance+'px)'}],
    {duration,iterations:Infinity,direction:'alternate'})
  walk.currentTime=x/32*1000
}
function resume(){
  clearTimeout(idle)
  if(!drag && !familiar.querySelector(':focus-visible') && !hovering) idle=setTimeout(wander,1800)
}
let hovering=false
familiar.onpointerenter=e=>{
  if(e.pointerType==='mouse'){hovering=true;rest()}
}
familiar.onpointerleave=()=>{hovering=false;resume()}
familiar.onfocusin=e=>{if(e.target.matches(':focus-visible')) rest()}
familiar.onfocusout=()=>requestAnimationFrame(resume)
function saveLevel(){
  level=range()?clamp((familiar.offsetTop-36)/range(),1):1
  try{localStorage.setItem('aaki-level',level)}catch{}
}
pet.onpointerdown=e=>{
  if(e.button!==0 || drag) return
  rest()
  dragged=false
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:familiar.offsetLeft,top:familiar.offsetTop}
  pet.setPointerCapture(e.pointerId)
}
pet.onpointermove=e=>{
  if(drag?.id!==e.pointerId) return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!dragged && Math.hypot(dx,dy)<5) return
  dragged=true
  place(drag.left+dx,drag.top+dy)
}
pet.onlostpointercapture=pet.onpointerup=pet.onpointercancel=e=>{
  if(drag?.id!==e.pointerId) return
  drag=null
  if(dragged) saveLevel()
  resume()
}
pet.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','End'].includes(e.key)) return
  e.preventDefault()
  rest()
  const dx=e.key==='ArrowLeft'?-30:e.key==='ArrowRight'?30:0
  const dy=e.key==='ArrowUp'?-30:e.key==='ArrowDown'?30:0
  place(familiar.offsetLeft+dx,e.key==='End'?innerHeight:familiar.offsetTop+dy)
  saveLevel()
}
document.addEventListener('visibilitychange',()=>document.hidden?rest():resume())
document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('close',resume))
function render(){
  const next=locations.findIndex(id=>!found.includes(id))
  togglePet.hidden=next>=0
  togglePet.textContent=hidden?'Show Aaki':'Hide Aaki'
  rest()
  familiar.hidden=next>=0 || hidden
  clue.textContent=next<0?'Aaki · Wizard cat':'✦ '+found.length+'/3 · '+hints[next]
  if(!familiar.hidden){
    place(familiar.offsetLeft||14,36+range()*level)
    resume()
  }
}
window.addEventListener('resize',render)
still.addEventListener('change',render)
hidePet.onclick=togglePet.onclick=()=>{
  hidden=!hidden
  try{localStorage.setItem('hide-aaki',hidden?'yes':'no')}catch{}
  render()
  if(hidden) announce('Aaki is resting. Bring Aaki back in the footer.')
}
function find(id){
  if(found.includes(id)) return
  found.push(id)
  if(found.length===locations.length) document.dispatchEvent(new Event('aaki-unlocked'))
  try{localStorage.setItem('aaki-'+id,'yes')}catch{}
  render()
  announce(familiar.hidden ? clue.textContent : '✦ Aaki unlocked! Tap to pet or drag to move.')
}
const secret=document.createElement('button')
secret.className='secret'
secret.setAttribute('aria-label','Catch a shooting star')
secret.textContent='✦'
document.querySelector('#view-resume').after(secret)
secret.onclick=()=>{
  bounce(secret)
  chirp(4)
  if(found.includes('about')) announce(clue.textContent)
  find('about')
}
document.querySelectorAll('.try').forEach(b=>b.addEventListener('click',()=>find('work')))
document.querySelector('#wave').addEventListener('click',()=>find('contact'))
let pets=0
pet.onclick=e=>{
  if(dragged && e.detail) return
  bounce(pet.firstChild)
  const action=pets++%3
  if(action===0) purr()
  else chirp(action+2)
  bubble.textContent=['Prrrr ♫','Meow!','Stardust! ✦'][action]
  if(action===2) celebrate(pet)
  clearTimeout(talk)
  talk=setTimeout(()=>bubble.textContent='',1500)
}
render()

const game=document.querySelector('#game')
const fan=document.createElement('span')
fan.className='fan pet'
fan.setAttribute('aria-hidden','true')
fan.append(pet.firstChild.cloneNode(true))
game.addEventListener('close',()=>fan.remove())
game.addEventListener('ready',()=>{
  rest()
  if(!familiar.hidden) game.querySelector('.game-bar').prepend(fan)
})
let beat, clearBeat, side=1
function react(kind){
  if(familiar.hidden || drag || document.hidden) return
  const target=game.open?fan:pet
  side*=-1
  target.dataset.effect=kind
  clearTimeout(clearBeat)
  delete (game.open?pet:fan).dataset.effect
  clearBeat=setTimeout(()=>delete target.dataset.effect,450)
  if(still.matches) return
  beat?.cancel()
  const pose=kind==='miss'?'translateY(3px) scaleY(.82)':kind==='music'?'translateY(-6px) rotate('+side*13+'deg)':'translateY(-10px) rotate(9deg)'
  beat=target.firstChild.animate([{transform:'none'},{transform:pose,offset:.36},{transform:'none'}],{duration:300,easing:'ease-out'})
}
document.querySelector('.keys').addEventListener('note',()=>react('music'))
game.addEventListener('point',()=>react('point'))
game.addEventListener('miss',()=>react('miss'))
