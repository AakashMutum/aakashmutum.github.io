import { bounce } from './sections.js'
import { enabled, prepareMusic, syncSound, tone, holdTone, sunglassesOn } from './sound.js'

const piano = document.querySelector('.keys')
const display = document.querySelector('.display')
const band = [...document.querySelectorAll('.band button')]
const keyboard = 'AWSEDFTGYHUJK'
const notes = 'C C♯ D D♯ E F F♯ G G♯ A A♯ B C'.split(' ')
const tones = ['Bell', 'Flute', 'Arcade']
const electricTones = ['Lead', 'Pad', 'Drive']
let voice = 0
let visible = false
const playground = document.querySelector('#playground')
let timer
const glides = new Map()

const keys = notes.map((note,i) => {
  const key = document.createElement('button')
  key.textContent = keyboard[i]
  key.setAttribute('aria-label', note + (i===12?'5':'4') + ', key ' + keyboard[i])
  if(note.includes('♯')) {
    key.className = 'sharp'
    key.style.left = (Math.ceil(i*7/12)*12.5) + '%'
  }
  key.oncontextmenu = e=>e.preventDefault()
  key.onpointerdown = e=>{
    if(e.button!==0) return
    key.setPointerCapture(e.pointerId)
    press(e.pointerId,i)
    glides.set(e.pointerId,{x:e.clientX,y:e.clientY,step:piano.getBoundingClientRect().width/64})
  }
  key.onpointermove = glide
  key.onlostpointercapture = key.onpointercancel = key.onpointerup = e=>{
    glides.delete(e.pointerId)
    release(e.pointerId)
  }
  key.onclick = e=>{if(e.detail===0) strike(i)}
  piano.append(key)
  return key
})

function glide({pointerId,clientX,clientY}){
  const last = glides.get(pointerId)
  if(!last) return
  // Sample between events so fast swipes still play the narrow black keys.
  const dx=clientX-last.x, dy=clientY-last.y
  const count=Math.min(64,Math.ceil(Math.hypot(dx,dy)/last.step))
  for(let n=1;n<=count;n++){
    const hit=document.elementFromPoint(last.x+dx*n/count,last.y+dy*n/count)
    const i=keys.indexOf(hit)
    if(held.get(pointerId)?.i===i) continue
    release(pointerId)
    if(i>=0) press(pointerId,i)
  }
  last.x=clientX
  last.y=clientY
}

syncSound()
const practice = document.querySelector('#practice')
const guide = document.querySelector('#guide')
let steps = [], cursor = 0
function highlight(){
  keys.forEach((key,i)=>key.classList.toggle('target',steps[cursor]?.[0]===i))
  const letter = keyboard[steps[cursor]?.[0]]
  guide.textContent = letter ? 'Press '+letter+' · '+(cursor+1)+' / '+steps.length : 'Follow the highlighted keys'
  practice.setAttribute('aria-pressed',!!letter)
  practice.textContent = letter?'End practice':'Play it yourself'
}
function endPractice(){
  steps=[]
  cursor=0
  highlight()
}
practice.onclick = ()=>{
  if(steps.length) return endPractice()
  stop()
  prepareMusic()
  steps=arrange(selected).filter(([key])=>key>=0)
  highlight()
}
let sequence = ''
const held = new Map()
function press(source,i){
  if(held.has(source)) return
  const stopVoice = strike(i,i,true)
  held.set(source,{i,stopVoice})
  keys[i].classList.add('held')
}
function release(source){
  const note=held.get(source)
  if(!note) return
  held.delete(source)
  note.stopVoice()
  if(![...held.values()].some(n=>n.i===note.i)) keys[note.i].classList.remove('held')
}
function silence(){
  glides.clear()
  for(const source of held.keys()) release(source)
}
window.addEventListener('blur',silence)
document.addEventListener('visibilitychange',silence)
document.addEventListener('soundchange',silence)
window.addEventListener('keyup',e=>release(e.code||e.key))
function strike(i, pitch=i, sustain=false) {
  if (!timer) {
    sequence = (sequence + keyboard[i]).slice(-8)
  }
  if (!timer) prepareMusic()
  if (steps.length && steps[cursor][0]===i){
    pitch=steps[cursor][2]
    cursor++
    if(cursor===steps.length){
      endPractice()
      guide.textContent='Song complete!'
      piano.dispatchEvent(new Event('scalecomplete'))
    } else highlight()
  }
  let stopVoice
  if (sustain) stopVoice=holdTone(pitch,voice)
  else if (sunglassesOn()) tone(pitch,'sine',.85,voice)
  else if (voice===0) {
    tone(pitch,'sine',1.65)
    tone(pitch+12,'sine',.36)
  } else tone(pitch,voice===1?'sine':'triangle',voice===1?1.1:.45)
  display.textContent = notes[i]+(4+Math.floor(pitch/12))
  if (!timer && sequence === 'ASDFGHJK') piano.dispatchEvent(new Event('scalecomplete'))
  keys[i].classList.add('lit')
  clearTimeout(keys[i].release)
  keys[i].release = setTimeout(()=>keys[i].classList.remove('lit'),190)
  const who = Math.round(i/3)
  piano.dispatchEvent(new Event('note'))
  if (visible) bounce(band[who].firstChild)
  else bounce(document.querySelector('[data-voice="'+who+'"]'))
  return stopVoice
}
band.forEach((button,i)=>button.onclick=()=>strike(i*3))
const voiceButton = document.querySelector('#voice')
function showTone(){
  const names = sunglassesOn() ? electricTones : tones
  voiceButton.textContent = 'Tone · '+names[voice]+' ↻'
}
document.addEventListener('sunglasseschange',showTone)
showTone()
voiceButton.onclick = ()=>{
  voice = (voice+1)%3
  showTone()
  tone(7,voice===2?'triangle':'sine',.9,voice)
}
import { library, arrange } from './songbook.js'
const demo = document.querySelector('#demo')
const title = document.querySelector('#song-title')
const songs = document.querySelector('#songs')
export let selected = library[0]
title.textContent = selected[0]
let request
export function stop() {
  silence()
  endPractice()
  clearTimeout(timer)
  timer = null
  demo.textContent = '▶ Play tune'
}
function start(song) {
  stop()
  if(song !== selected || !title.querySelector("a")) title.textContent = song[0]
  selected = song
  const melody = arrange(song)
  prepareMusic()
  demo.textContent = '■ Stop'
  function advance(){
    if(!melody.length) return stop()
    const [key,delay,pitch] = melody.shift()
    if(key>=0) strike(key,pitch)
    timer = setTimeout(advance,delay)
  }
  timer = setTimeout(advance,50)
}
demo.onclick = ()=>timer ? stop() : start(selected)
document.querySelector('#next').onclick = ()=>start(library[(library.indexOf(selected)+1)%library.length])

songs.innerHTML = `<div class="inside">
  <div class="heading-row"><h3 id="song-heading">Songbook</h3><button class="close" aria-label="Close songbook">×</button></div>
  <form><input type="search" placeholder="Song or composer" aria-label="Song or composer" maxlength="90" autofocus>
  <button class="pill">Search online</button></form>
  <p>Pick a tune to play a short piano version. Search online for more traditional tunes from <a href="https://thesession.org/" target="_blank" rel="noopener">The Session</a>.</p>
  <div class="results"></div><div role="status"></div>
</div>`
const input = songs.querySelector('input')
const results = songs.querySelector('.results')
const status = songs.querySelector('[role=status]')
const normalize = s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’,]/g,'')
function list(items,choose) {
  results.replaceChildren()
  for (const item of items){
    const button = document.createElement('button')
    button.textContent = '▶ '+item[0]
    const by = document.createElement('span')
    by.textContent = item[1]
    button.append(by)
    button.onclick = ()=>choose(item)
    results.append(button)
  }
}
function choose(song) {
  songs.close()
  start(song)
  if(!visible) piano.scrollIntoView({block:'center',behavior:'instant'})
}
function local(){
  request?.abort()
  const matches = library.filter(([name,by])=>normalize(name+' '+by).includes(normalize(input.value.trim())))
  list(matches,choose)
  status.textContent = matches.length ? '' : 'No local match. Try searching online.'
}
input.oninput = local
document.querySelector('#browse').onclick = ()=>{
  stop()
  input.value = ''
  local()
  songs.showModal()
  songs.scrollTop = 0
}
songs.querySelector('.close').onclick = ()=>songs.close()
songs.onclick = e=>{if(e.target===songs) songs.close()}
songs.onclose = ()=>request?.abort()
async function online(path,ready) {
  request?.abort()
  const current = request = new AbortController()
  const {signal} = current
  const timeout = setTimeout(()=>current.abort('timeout'),10000)
  status.textContent = 'Looking up tunes…'
  try {
    const response = await fetch('https://thesession.org/tunes/'+path,{signal,referrerPolicy:'no-referrer'})
    if(!response.ok) throw Error()
    const data = await response.json()
    if(!signal.aborted) {
      status.textContent = ''
      ready(data)
    }
  } catch {
    if(!signal.aborted || signal.reason==='timeout'){
      list(library,choose)
      status.textContent = 'Couldn’t reach the songbook. Try one of these built-in tunes.'
    }
  } finally {
    clearTimeout(timeout)
  }
}
songs.querySelector('form').onsubmit = event=>{
  event.preventDefault()
  const q = input.value.trim()
  if(!q) return local()
  results.replaceChildren()
  online('search?format=json&q='+encodeURIComponent(q),data=>{
    const items = (data.tunes||[]).slice(0,15).map(t=>[t.name,t.type,t.id])
    if(!items.length) status.textContent = 'No traditional tunes found. Try another title.'
    list(items,([name,,id])=>{
      prepareMusic()
      online(Number(id)+'?format=json',detail=>{
        const setting = detail.settings?.find(s=>s.abc)
        if(!setting) throw Error()
        const song = [name,setting.member?.name,setting.abc,200,setting.key]
        if(!arrange(song).some(([note])=>note>=0)) throw Error()
        choose(song)
        const credit = document.createElement('a')
        credit.href = 'https://thesession.org/tunes/'+Number(id)+'#setting'+Number(setting.id)
        credit.target = '_blank'
        credit.rel = 'noopener'
        credit.textContent = name+' · '+(song[1]||'The Session')+' ↗'
        title.replaceChildren(credit)
      })
    })
  })
}

new IntersectionObserver(([entry])=>{
  visible = entry.isIntersecting
  if(!visible && timer) stop()
}).observe(piano)
document.addEventListener('visibilitychange',()=>{if(document.hidden) stop()})
function onScreen(element){
  const {top,bottom} = element.getBoundingClientRect()
  return top < innerHeight && bottom > 0
}
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]') || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.target.isContentEditable ||
    e.target.matches('input,textarea,select')) return
  const i = keyboard.indexOf(e.key.toUpperCase())
  if(i===-1 || e.key.length!==1) return
  // A key can arrive before the visibility observer after a jump to #play.
  visible = onScreen(piano)
  if(visible || (enabled && onScreen(playground))) press(e.code||e.key,i)
})
