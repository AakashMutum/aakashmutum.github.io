const playground = document.querySelector('#playground')
import { chirp } from './sound.js'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const ink = '#191910'

function eyes(x, y, size, angle = 0, gap = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})"><g class="eyes">
    ${[-1,1].map(side => `<g transform="translate(${side*27*gap} 0)">
      <ellipse rx="27" ry="38" fill="white" stroke-width="3"/>
      <g class="pupil"><ellipse rx="13" ry="22" fill="${ink}" stroke="none"/><circle cx="4" cy="-10" r="3.7" fill="white" stroke="none"/></g>
    </g>`).join('')}
  </g><g class="shades" fill="${ink}">
    <path d="M-73-20H73v10l-6 3Q63 30 36 28Q10 30 6-5Q0-10-6-5Q-10 30-36 28Q-63 30-67-7L-73-10Z"/>
    <path d="M-48 9l16-17m-4 18 9-10M25 9 41-8m-4 18 9-10" stroke="#80e6cc" stroke-width="5"/>
  </g></g>`
}

const cast = [
  ['Blue', -10, 380, 0, `
    <path fill="#4867f5" d="M-150 429 -47 145C23 -42 342 21 303 216L245 540Z"/>
    ${eyes(176,186,1.18,14)}
    <path d="M141 239q10 27 40 15" stroke-width="5"/>
    <path d="M79 211l-9 10m24-7-8 11m148 21-7 11m22-7-8 11" stroke="#ffb1cc" stroke-width="6"/>
    <path d="M278 382Q352 331 322 179" stroke-width="15"/>
    <g transform="translate(314 147) rotate(-13)">
      <path fill="white" d="M-29 21C-57-4-55-32-39-30L-51-72C-60-110-31-113-21-80L-6-39 7-84C17-114 43-102 35-73L23-30Q45-33 42-11Q53 21 24 30L-23 32Z"/>
      <path d="M-39-30Q9-35 6-16Q4-4-14-8Q4-2-3 13M23-30Q4-27 9-9Q14 4 27-9M42-11Q24-22 21 0Q22 14 38 9"/>
      <rect x="-29" y="22" width="57" height="20" rx="10" fill="white"/>
    </g>
    <path d="M239 49l-15-17m26 6-7-20m106 45 14-19" stroke-width="5"/> `],
  ['Mint', 1090, 350, 4, `
    <g transform="rotate(-13 1320 220)">
      <path fill="#21ceb4" d="M1160 560V145Q1160 32 1273 32H1408Q1516 32 1516 144V560Z"/>
      ${eyes(1286,161,1.16,0,1.08)}
      <path fill="${ink}" d="M1256 222Q1284 230 1316 216C1314 273 1266 271 1256 222Z"/>
      <path fill="#ffa2bc" d="M1267 247Q1282 230 1307 245Q1289 270 1267 247Z"/>
      <path fill="${ink}" d="M1218 107q9-24 37-22-19 6-37 22m93-24q28-10 40 13-19-11-40-13"/>
    </g>`],
  ['Inky', 830, 370, 3, `
    <path fill="${ink}" d="M856 540 879 167Q880 146 896 157L974 218Q1023 210 1062 221L1152 156Q1169 144 1168 165L1190 540Z"/>
    ${eyes(1023,300,1.08,-4,1.37)}
    <path stroke="white" stroke-width="4" d="M1001 355q10 17 24-2 14 17 25-2"/>
    <path stroke="white" fill="white" d="m1018 345 14-1-7 7Z"/>
    <path d="m889 305-62-14m59 36-66 5m335-33 68-21m-67 45 74 6" stroke-width="5"/>
    <path stroke="white" d="m928 314-35-8m35 18-40 3m228-15 35-12m-33 20 36 3" stroke-width="2.5"/>`],
  ['Peony', 217, 405, 1, `
    <path fill="#f79fce" d="M226 545L254 475C183 435 199 358 260 340C189 265 285 173 353 221C358 126 505 137 507 231C599 185 659 304 591 351C675 395 587 489 553 480L565 545Z"/>
    ${eyes(427,298,.98,-8,1.03)}
    <path d="M407 356q30 30 56-8" stroke-width="5"/>
    <g fill="#ff6680" stroke="none"><ellipse cx="353" cy="352" rx="23" ry="11"/><ellipse cx="513" cy="331" rx="23" ry="11"/></g>`],
  ['Pip', 530, 385, 2, `
    <path fill="#ffd337" d="M524 540L528 445C544 218 873 187 916 439L924 540Z"/>
    ${eyes(715,339,.81,0,1.16)}
    <ellipse fill="${ink}" cx="718" cy="380" rx="8" ry="11"/>`],
]

for (const [name,x,width,index,art] of cast) {
  const button = document.createElement('button')
  button.className = 'friend'
  button.setAttribute('aria-label', 'Play with ' + name)
  button.style.cssText = `left:${x/14.4}%;width:${width/14.4}%;--delay:-${index*1.36}s`
  button.innerHTML = `<svg aria-hidden="true" viewBox="${x} 44 ${width} 400" preserveAspectRatio="none"><g>${art}</g></svg>`
  button.addEventListener('click', () => {
    chirp(index)
    button.getAnimations().forEach(animation => animation.cancel())
    button.animate(reduced.matches ? [{filter:'brightness(1.3)'}, {filter:'none'}] :
      ['scale(1)', 'scale(1.05,.9)', `translateY(-8%) rotate(${index%2 ? -6 : 6}deg)`, 'scale(1.04,.95)', 'scale(1)'].map(transform=>({transform})),
      { duration:550, easing:'ease-in-out' })
  })
  button.dataset.voice = index
  playground.append(button)
}
const pupils = [...document.querySelectorAll('.pupil')]
let point, frame
function look() {
  frame = null
  if (reduced.matches) return
  const offsets = pupils.map(pupil => {
    const rect = pupil.parentNode.getBoundingClientRect()
    const dx = point.x - rect.left - rect.width/2
    const dy = point.y - rect.top - rect.height/2
    const distance = Math.max(60, Math.hypot(dx,dy))
    return [dx*10/distance,dy*12/distance]
  })
  pupils.forEach((pupil,i) => pupil.setAttribute('transform', 'translate('+offsets[i].join(' ')+')'))
}
function follow(e) {
  if (reduced.matches || document.documentElement.classList.contains('cool')) return
  point = {x:e.clientX,y:e.clientY}
  if (!frame) frame = requestAnimationFrame(look)
}
document.querySelector('#top').addEventListener('pointermove',follow)
playground.addEventListener('pointerdown',follow)
follow({clientX:innerWidth/2,clientY:innerHeight*.42})

