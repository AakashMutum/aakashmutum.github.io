import { mountShelf } from './shelf.js'
import { palette, projects, stories, email, linkedin } from './content.js'
import { chirp } from './sound.js'

const colors = ['#5578ff','#f59acb','#ffda45','#191910','#28d8b6']
const shapes = [
  'M6 117V54a44 44 0 0 1 88 0v63Z',
  'M9 102Q-9 82 12 64Q-6 32 25 30Q50-11 75 30Q105 30 88 64Q110 87 88 105Z',
  'M1 110Q-1 32 50 32T99 110Z',
  'M7 105V13L33 32Q50 26 67 32L93 13V105Z',
  'M7 107V33Q7 10 30 10H70Q93 10 93 33V107Z'
]
export function pal(i) {
  return `<svg class="pal" viewBox="0 0 100 98" aria-hidden="true" stroke="#191910" stroke-width="2.5" stroke-linejoin="round">
    <path fill="${colors[i]}" d="${shapes[i]}"/>
    <g transform="translate(50 ${i===2?63:54})">
      <g class="peek">${[-12,12].map(x=>`<ellipse cx="${x}" rx="12" ry="16" fill="white"/><ellipse class="iris" cx="${x+3}" rx="5" ry="9" fill="#191910"/>`).join('')}</g>
      <use class="shades" href="#sunnies" transform="scale(1.1 1.25)"/>
      <path d="M-9 21q9 11 18 0" fill="none" stroke="${i===3?'white':'#191910'}" stroke-linecap="round"/>
    </g></svg>`
}

const previews = {
  'paypal-hackathon': [2,n => `<div class="ticket"><small>ORDER #1024</small><b>Paper Club</b>
    <div>Paying <strong>${n?'Paper Clone':'Paper Club'}</strong></div>
    <em>${n?'× Recipient mismatch':'✓ Recipient verified'}</em></div>`],
  convi: [4,n => `<div class="formats">${['JPG','WebP','PDF','ICO'].map((f,j)=>`<span class="${j===n?'chosen':''}">${f}</span>`).join('')}
    <strong>☁<small>sky.png</small></strong></div>`],
  receipts: [2,n => `<div class="chart"><small>DAILY REVENUE / ${n?'IST':'UTC'}</small>
    <b>${n?'₹84,000':'₹42,000'}</b>
    <div>${[43,65,52,78,71,93,58,82,n?88:34].map(h=>`<i style="height:${h}%"></i>`).join('')}</div>
    <small>${n?'Feed corrected':'Unexpected drop'}</small></div>`],
  hacktoberfest: [3,n => `<div class="risk"><small>UPI TRANSFER / 0${n+1}</small>
    <b>${['₹240','₹9,500','₹31,000'][n]}</b>
    <div class="meter" style="--level:${[15,55,95][n]}%"></div>
    <strong>${['Allow · regular payee','Hold · new payee','Block · flagged account'][n]}</strong></div>`]
}
function preview(p){
  if(Object.hasOwn(previews,p.repo)) return previews[p.repo]
  const steps = p.steps ?? [['Project',p.title],['Built with',p.stack]]
  return [steps.length,n=>`<div class="ticket"><small>${steps[n][0]}</small><b>${steps[n][1]}</b></div>`]
}
const number = i=>String(i+1).padStart(2,'0')
function card(p,i) {
  return `<article style="--tint:${p.color};--i:${i*3/Math.max(3,projects.length-1)}" class="project">
    <div class="project-copy">
      <small>${number(i)} / ${p.repo}</small>
      <h3>${p.title}</h3><p><span class="full-copy">${p.description}</span><span class="short-copy">${p.summary}</span></p>
      <strong>${p.stack}</strong>
      <button class="pill learn" aria-haspopup="dialog" aria-label="Learn more about ${p.title}">Learn more <span aria-hidden="true">↗</span></button>
    </div>
    <div class="preview">
      ${pal([4,0,1,3,2][i%5])}
      <div class="window">
        <small><span>● ● ●</span> Sample preview</small>
        <div class="sample" aria-live="polite">${preview(p)[1](0)}</div>
        <button class="try">${p.label} ↻</button>
      </div>
    </div>
  </article>`
}

document.querySelector('#sections').innerHTML = `
  <div class="progress" aria-hidden="true"></div>
  <section id="work">
    <div class="heading"><h2>Selected work<span>.</span></h2><span class="scribble">Try a preview ↓</span></div>
    <div class="stack">${projects.map(card).join('')}</div>
    <div class="more"><p>There’s more on GitHub. If an open-source project catches your eye, I’d love a bug report, an idea or a pull request.</p>
      <a class="pill" href="https://github.com/AakashMutum?tab=repositories">All projects ↗</a>
    </div>
    <dialog id="gallery" aria-labelledby="gallery-title"></dialog>
  </section>
  <div class="tape">
    <div class="roll"><span>TypeScript ✳ Python ✳ C# ✳ SQL ✳ Game design ✳ Web Audio ✳ </span></div>
  </div>
  <section id="about">
    <h2>Outside the code<span>.</span></h2>
    <p>I’m Aakash Singh Mutum. I love trying new things, building projects and meeting people. I’m fascinated by space. I also love playing basketball, listening to music and producing my own tracks. That little piano below is yours to play.</p>
    <button class="pill" id="view-resume" aria-haspopup="dialog">View résumé <span aria-hidden="true">↗</span></button>
    <dialog id="resume" aria-labelledby="resume-heading">
      <div class="heading-row">
        <h3 id="resume-heading">Résumé</h3>
        <a href="/aakash-singh-mutum.pdf" target="_blank" rel="noopener">Open PDF ↗</a>
        <button class="close" aria-label="Close résumé" autofocus>×</button>
      </div>
      <iframe title="Aakash Singh Mutum résumé"></iframe>
    </dialog>
    <div class="journal">
      <div class="choices">${stories.map(([skill],i)=>`<button aria-pressed="${!i}"><small>${number(i)}</small> ${skill} <span>↗</span></button>`).join('')}</div>
      <div class="story" aria-live="polite"></div>
    </div>
  </section>
  <section id="play">
    <h2>Play it by ear<span>.</span></h2>
    <p>Hold a note, slide across the keys or play with <strong>A S D F G H J K</strong>. <a href="#arcade">Mini arcade ↓</a></p>
    <div class="instrument">
      <div class="band">${colors.map((_,i)=>`<button aria-label="Play note ${['C','D sharp','F sharp','A','high C'][i]}">${pal(i)}</button>`).join('')}</div>
      <div class="synth">
        <div class="controls"><span class="display">♫</span><button id="voice">Tone · Bell ↻</button><button id="demo">▶ Play tune</button></div>
        <div class="songbar"><button id="browse" aria-haspopup="dialog">⌕ Find a song</button>
          <span id="song-title">Ode to Joy</span><button id="next" aria-label="Next song">⇥</button>
        </div>
        <div class="practice-row">
          <button id="practice" aria-pressed="false">Play it yourself</button>
          <span id="guide" role="status">Follow the highlighted keys</span>
          <button class="audio-switch">Sound</button>
        </div>
        <div class="keys" role="group" aria-label="Piano"></div>
      </div>
    </div>
    <div id="arcade"></div>
  </section>
  <dialog id="game" aria-labelledby="game-title"></dialog>
  <dialog id="songs" aria-labelledby="song-heading"></dialog>
  <footer id="contact">
    <div class="signoff"><h2>Say hello<span>.</span></h2><button id="wave" aria-label="Wave hello">${pal(4)}</button></div>
    <a class="mail" href="mailto:${email}">${email} ↗</a>
    <div class="site-counts" hidden>
      <span title="Counted once per browser">Visitors <b data-visitors></b></span>
      <span title="Found all three stars and unlocked Aaki"><i aria-hidden="true">✦✦✦</i> All 3 stars <b data-unlocks></b></span>
    </div>
    <div class="links">
      <a href="https://github.com/AakashMutum">GitHub ↗</a>
      <a href="${linkedin}">LinkedIn ↗</a>
      <a href="/aakash-singh-mutum.pdf" download="Aakash Singh Mutum Resume.pdf" aria-label="Download résumé (PDF)">Résumé ↓</a>
      <a href="#top">Back to top ↑</a>
    </div>
  </footer>`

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
  const [skill,title,entries] = stories[i]
  choices.forEach((button,j)=>button.setAttribute('aria-pressed',i===j))
  const box = document.querySelector('.story')
  box.classList.toggle('achievements', skill === 'Hackathons')
  box.style.background = skill === 'Hackathons' ? '' : palette[i%palette.length]
  if (skill === 'Hackathons') {
    mountShelf(box, title, pal, bounce, number(i))
    return
  }
  box.innerHTML = `<small>${skill} / ${number(i)}</small><h3>${title}</h3>
    ${entries.map(([name,text])=>`<div class="entry"><h4>${name}</h4><p>${text}</p></div>`).join('')}
    ${pal([1,0,4,3,2][i%5])}`
  bounce(box.querySelector('svg'))
}
show(0)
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
