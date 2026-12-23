import { awards, timeline } from '../content.js'
import { chirp } from './sound.js'

const metals = ['#ffd447','#d7e4ee','#dca174','#80e6cc']
const ribbons = ['#5578ff','#f69aca','#28d8b6','#ac95f5']

function medal(i) {
  const rosette = i === 3
  return `<svg class="medal" viewBox="0 0 112 136" aria-hidden="true" fill="${metals[i]}" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round">
    <g fill="${ribbons[i]}">
      ${rosette ? `<path d="M32 65 16 131l21-11 12 13 11-68ZM55 68l11 65 13-15 20 11-21-68Z"/>
      <path d="m56 4 12 10 16-2 4 15 14 8-5 15 5 15-14 8-5 15-15-3-12 11-12-11-16 3-5-15-13-8 5-15-5-15 14-8 4-15 16 2Z"/>`
      : `<path d="M8 5h35l30 49H38Z"/><path d="M104 5H69L39 54h35Z"/>
      <path stroke="#fff" stroke-width="5" d="M21 10l20 33m49-33L68 46"/>
      <rect x="39" y="43" width="34" height="17" rx="5" fill="${metals[i]}"/>`}
    </g>
    <g transform="${rosette?'translate(56 50) scale(.82)':'translate(56 91)'}">
      <circle r="41"/><circle r="33" stroke-width="2"/>
      <path d="M-25-11Q-20-23-8-26" stroke="white" stroke-width="5" stroke-linecap="round"/>
      <g class="face">
        ${[-10,10].map(x=>`<ellipse cx="${x}" cy="-3" rx="10" ry="14" fill="white" stroke-width="2"/><ellipse class="iris" cx="${x+2}" cy="-2" rx="5" ry="8" stroke="none" fill="currentColor"/>`).join('')}
        <use class="shades" href="#sunnies" transform="translate(0 -3) scale(.87 1.07)"/>
        <path d="M-9 16q9 ${i===1?6:14} 18 0" fill="none" stroke-linecap="round"/>
      </g>
    </g>
  </svg>`
}

function tier(rank){
  const place=rank.match(/\b(1st|2nd|3rd)\b/i)?.[1].toLowerCase()
  return ({'1st':0,'2nd':1,'3rd':2})[place] ?? 3
}

export function mountShelf(box,title,pal,bounce,number) {
  box.innerHTML = `<small>Hackathons / ${number}</small><h3>${title}</h3>
    <div class="rack" role="group" aria-label="Select a placement">
      ${awards.map(([rank,name],i)=>`<button aria-label="${rank}, ${name}" aria-controls="award-story">
        ${medal(tier(rank))}<strong>${rank}</strong></button>`).join('')}
    </div>
    <div id="award-story" aria-live="polite" aria-atomic="true"></div>
    <div class="trail"><h4>Hackathon trail</h4>
      ${timeline.map(([year,events])=>`<div class="season">
        <strong>${year}</strong>
        ${events.map(([name,description,repo])=>`<details>
          <summary>${name}</summary>
          <p>${description}</p>
          ${repo?`<a href="https://github.com/AakashMutum/${repo}">View project ↗</a>`:''}
        </details>`).join('')}
      </div>`).join('')}
    </div>
    ${pal(3)}`

  const buttons = box.querySelectorAll('.rack button')
  const story = box.querySelector('#award-story')
  function select(i) {
    buttons.forEach((button,j)=>button.setAttribute('aria-pressed',i===j))
    const [rank,name,description] = awards[i]
    story.innerHTML = `<small>${tier(rank)===3?rank:rank+' place'}</small><h4>${name}</h4><p>${description}</p>`
    story.style.setProperty('--ribbon',ribbons[tier(rank)])
  }
  if(awards.length) select(0)
  else {story.hidden=true;box.querySelector('.rack').remove()}
  buttons.forEach((button,i)=>button.onclick=()=>{
    select(i)
    bounce(button.querySelector('svg'))
    chirp(4-tier(awards[i][0]))
  })
  box.querySelectorAll('details').forEach((entry,i)=>{
    entry.ontoggle = ()=>{ if(entry.open) chirp(i%5) }
  })
}
