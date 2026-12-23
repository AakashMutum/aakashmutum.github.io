import { mountShelf } from './shelf.js'
import { palette, projects, stories } from '../content.js'
import { chirp } from './sound.js'

import { pal, preview, number, renderStory } from './markup.js'
export { pal }

document.querySelectorAll('.try').forEach((button,i)=>{
  const p = projects[i]
  const [count,render] = preview(p)
  let n = 0
  button.onclick = () => {
    n = (n+1) % count
    button.previousElementSibling.innerHTML = render(n)
    if(p.repo==='receipts') button.textContent = n ? 'Undo correction ↻' : 'Fix time zone ↻'
    chirp(i%5)
    bounce(button.closest('.preview').querySelector('.pal'))
  }
})

export function bounce(el) {
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return
  el.getAnimations().forEach(a=>a.cancel())
  el.animate([{translate:'0 0'},{translate:'0 -18%',rotate:'-9deg'},{translate:'0 0'}],{duration:370})
}

const choices = document.querySelectorAll('.choices button')
function show(i) {
  const [skill,title] = stories[i]
  choices.forEach((button,j)=>button.setAttribute('aria-pressed',i===j))
  const box = document.querySelector('.story')
  box.classList.toggle('achievements', skill === 'Hackathons')
  box.style.background = skill === 'Hackathons' ? '' : palette[i%palette.length]
  if (skill === 'Hackathons') {
    mountShelf(box, title, pal, bounce, number(i))
    return
  }
  box.innerHTML = renderStory(i)
  bounce(box.querySelector('svg'))
}
choices.forEach((button,i)=>button.onclick=()=>{show(i);chirp(i%5)})
document.querySelector('#wave').onclick = e=>{bounce(e.currentTarget.firstChild);chirp(4)}

// Let unusually tall cards scroll normally so zoomed text and controls stay reachable.
const stack = document.querySelector('.stack')
function fitCards(){
  const tooTall = [...stack.children].some(card=>card.offsetHeight > innerHeight*.92-8)
  stack.classList.toggle('too-tall',tooTall)
}
const cardSizes = new ResizeObserver(fitCards)
for(const card of stack.children) cardSizes.observe(card,{box:'border-box'})
window.addEventListener('resize',fitCards)

const tape = document.querySelector('.tape')
const roll = tape.querySelector('.roll')
const copy = roll.firstElementChild.cloneNode(true)
copy.setAttribute('aria-hidden','true')
roll.append(copy)
new IntersectionObserver(([entry])=>{
  tape.classList.toggle('in-view',entry.isIntersecting)
}).observe(tape)
for (const type of ['pointerenter', 'pointerleave']) {
  tape.addEventListener(type, event => {
    if (event.pointerType === 'mouse') tape.classList.toggle('hovered', type === 'pointerenter')
  })
}
for (const type of ['touchstart', 'touchend', 'touchcancel']) {
  tape.addEventListener(type, event => {
    tape.classList.toggle('held', event.targetTouches.length > 0)
  }, { passive: true })
}

const resume = document.querySelector('#resume')
const pdf = resume.querySelector('iframe')
document.querySelector('#view-resume').onclick = () => {
  pdf.src = resume.querySelector('a').href + '#view=FitH'
  resume.showModal()
}
resume.querySelector('.close').onclick = () => resume.close()
resume.onclick = event => { if (event.target === resume) resume.close() }
resume.onclose = () => pdf.removeAttribute('src')
