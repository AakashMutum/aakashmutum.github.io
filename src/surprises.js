import { chirp } from './sound.js'
import { bounce } from './sections.js'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const logo = document.querySelector('.logo')
logo.setAttribute('aria-pressed',document.documentElement.classList.contains('cool'))
const plane = document.querySelector('.plane')
const home = document.querySelector('.return-home')
const hero = document.querySelector('#top')

new IntersectionObserver(([entry])=>{
  home.hidden = entry.intersectionRatio >= .1
},{threshold:.1}).observe(hero)
home.onclick = () => logo.focus({preventScroll:true})

export function celebrate(origin) {
  if (reduced.matches) return
  const rect = origin.getBoundingClientRect()
  for (let i=0; i<24; i++) {
    const bit = document.createElement('i')
    bit.className = 'confetti'
    bit.style.left = rect.left + Math.random()*rect.width + 'px'
    bit.style.top = rect.top + rect.height/2 + 'px'
    bit.style.background = ['#21ceb4','#ffda45','#f59acb','#5578ff'][i%4]
    document.body.append(bit)
    const dx = Math.random()*300-150
    const animation = bit.animate([
      {transform:'translate(0,0)'},
      {transform:`translate(${dx}px,-${60+Math.random()*160}px) rotate(250deg)`,offset:.4},
      {transform:`translate(${dx*1.4}px,120px) rotate(540deg)`,opacity:0}
    ],{duration:800+Math.random()*500})
    animation.onfinish = ()=>bit.remove()
  }
}

logo.onclick = ()=>{
  const on = document.documentElement.classList.toggle('cool')
  try { localStorage.setItem('portfolio-shades',on?'on':'off') } catch {}
  logo.setAttribute('aria-pressed',on)
  document.dispatchEvent(new Event('sunglasseschange'))
  chirp(on?4:0)
  if(on) celebrate(document.querySelector('#playground'))
  hero.querySelectorAll('.friend').forEach(bounce)
}

plane.onclick = ()=>{
  chirp(3)
  const drawing = plane.firstElementChild
  if(reduced.matches) {
    drawing.classList.toggle('mint-plane')
    return
  }
  drawing.getAnimations().forEach(a=>a.cancel())
  drawing.animate([
    {translate:'0 0'},
    {translate:'25vw -20vh',offset:.27,opacity:1},
    {translate:'25vw -20vh',offset:.28,opacity:0},
    {translate:'-110vw 30vh',offset:.29,opacity:0},
    {translate:'-96vw 25vh',offset:.34,opacity:1},
    {translate:'-48vw -4vh',rotate:'20deg',offset:.65},
    {translate:'-18vw 5vh',rotate:'30deg',offset:.86},
    {translate:'0 0',rotate:'0deg'}
  ],{duration:1600,easing:'ease-in-out'})
}

document.querySelector('.keys').addEventListener('scalecomplete',()=>{
  const band = document.querySelector('.band')
  celebrate(band)
  band.querySelectorAll('.pal').forEach(bounce)
  const readout = document.querySelector('.display')
  readout.textContent = '★'
})
