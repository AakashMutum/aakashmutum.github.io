import { chirp } from './sound.js'

const lamp = document.querySelector('#lamp')
const root = document.documentElement
const theme = document.querySelector('meta[name="theme-color"]')
function syncLamp() {
  const dark = root.classList.contains('night')
  lamp.setAttribute('aria-pressed',dark)
  theme.content = dark ? '#10172e' : '#faf7ee'
}
syncLamp()

let startY
lamp.onpointerdown = e=>{
  if (!e.isPrimary || e.button !== 0) return
  startY = e.clientY
  lamp.setPointerCapture(e.pointerId)
}
lamp.onpointermove = e=>{
  if(startY === undefined || !lamp.hasPointerCapture(e.pointerId)) return
  lamp.style.setProperty('--pull',Math.min(26,Math.max(0,e.clientY-startY))+'px')
}
lamp.onlostpointercapture = ()=>{
  startY = undefined
  lamp.style.removeProperty('--pull')
}
lamp.onclick = ()=>{
  const dark = root.classList.toggle('night')
  syncLamp()
  chirp(dark?1:4)
  try {localStorage.setItem('portfolio-theme',dark?'night':'day')} catch {}
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    lamp.firstElementChild.animate([{rotate:'0deg'},{rotate:'12deg'},{rotate:'-7deg'},{rotate:'3deg'},{rotate:'0deg'}],{duration:620})
  }
}
