import { enabled, tone, chirp, purr } from './sound.js'
import { bounce } from './sections.js'
import { celebrate } from './surprises.js'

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
let hidden=false
try { hidden=localStorage.getItem('hide-aaki')==='yes' } catch {}
const still=matchMedia('(prefers-reduced-motion: reduce)')
let idle, talk, frozen=false, lastFollow=0
function move(x,y){
  if(frozen || familiar.hidden) return
  const width=familiar.offsetWidth, height=familiar.offsetHeight
  const left=Math.max(12,Math.min(innerWidth-width-16,x))
  const top=Math.max(52,Math.min(innerHeight-height-60,y))
  familiar.style.transform='translate3d('+left+'px,'+top+'px,0)'
  familiar.classList.toggle('on-right',left>innerWidth/2)
}
function wander(){
  clearTimeout(idle)
  if(familiar.hidden || still.matches || document.hidden) return
  familiar.classList.add('wandering')
  move(Math.random()<.5?14:innerWidth-100, innerHeight*(.25+Math.random()*.6))
  idle=setTimeout(wander,6000)
}
function follow(e){
  if(familiar.hidden || frozen || still.matches || e.pointerType!=='mouse' ||
     document.querySelector('dialog[open]') || performance.now()-lastFollow<70) return
  lastFollow=performance.now()
  const rect=familiar.getBoundingClientRect()
  if(e.clientX>rect.left-35 && e.clientX<rect.right+35 &&
    e.clientY>rect.top-35 && e.clientY<rect.bottom+35) return
  familiar.classList.remove('wandering')
  move(e.clientX+(e.clientX>innerWidth-158?-124:40),e.clientY+22)
  clearTimeout(idle)
  idle=setTimeout(wander,3500)
}
document.addEventListener('pointermove',follow,{passive:true})
function freeze(){
  if(frozen) return
  const current=getComputedStyle(familiar).transform
  familiar.style.transform=current
  frozen=true
  familiar.classList.add('frozen')
}
function unfreeze(){
  if(familiar.matches(':hover,:focus-visible') || familiar.querySelector(':focus-visible')) return
  frozen=false
  familiar.classList.remove('frozen')
}
familiar.onpointerenter=e=>{if(e.pointerType==='mouse') freeze()}
familiar.onpointerleave=unfreeze
familiar.onfocusin=e=>{if(e.target.matches(":focus-visible")) freeze()}
familiar.onfocusout=()=>requestAnimationFrame(unfreeze)
document.addEventListener('visibilitychange',wander)
function render(){
  const next=locations.findIndex(id=>!found.includes(id))
  togglePet.hidden=next>=0
  togglePet.textContent=hidden?'Show Aaki':'Hide Aaki'
  familiar.hidden=next>=0 || hidden
  clue.textContent=next<0?'Aaki · Wizard cat':'✦ '+found.length+'/3 · '+hints[next]
  clearTimeout(idle)
  frozen=false
  familiar.classList.remove('frozen','wandering')
  if(!familiar.hidden){
    move(14,innerHeight*.39)
    if(!still.matches) idle=setTimeout(wander,4000)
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
  try{localStorage.setItem('aaki-'+id,'yes')}catch{}
  render()
  announce(familiar.hidden ? clue.textContent : '✦ Aaki unlocked! Tap your wizard cat.')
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
pet.onclick=()=>{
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
