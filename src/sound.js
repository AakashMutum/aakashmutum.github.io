const toggle = document.querySelector('#sound')
let context, preference
try { preference = localStorage.getItem('portfolio-sound') } catch {}
export let enabled = preference === 'on'

function wake() {
  if (!enabled || !window.AudioContext) return
  context ??= new AudioContext()
  if (context.state === 'suspended') context.resume()
}
for (const name of ['pointerdown','keydown','touchend']) {
  document.addEventListener(name,wake,{capture:true,passive:true})
}
export function syncSound(){
  const label = enabled ? 'Sound on' : 'Sound off'
  toggle.setAttribute('aria-pressed',enabled)
  toggle.setAttribute('aria-label',label)
  toggle.querySelector('b').textContent = enabled ? 'on' : 'off'
  document.querySelectorAll('.audio-switch').forEach(button=>{
    button.textContent=label
    button.setAttribute('aria-pressed',enabled)
  })
}
function setSound(value){
  enabled=value
  preference=value?'on':'off'
  try {localStorage.setItem('portfolio-sound',preference)} catch {}
  if(value) wake()
  else {context?.close(); context=null}
  syncSound()
  document.dispatchEvent(new Event('soundchange'))
}
export function prepareMusic(){
  if(!preference) setSound(true)
  else wake()
}
document.addEventListener('click',e=>{
  if(e.target.closest('#sound,.audio-switch')){
    setSound(!enabled)
    chirp(2)
  }
})
syncSound()

export const sunglassesOn = () => document.documentElement.classList.contains('cool')

// A short pitch bend and a closing filter give the two strings a picked attack.
function electric(audio, step, voice, duration) {
  const t = audio.currentTime
  const hz = 261.626 * 2 ** (step / 12)
  const pad = voice === 1
  const drive = voice === 2
  const filter = audio.createBiquadFilter()
  filter.type = 'lowpass'
  filter.Q.value = .8
  filter.frequency.setValueAtTime(Math.min(9000,hz * (pad ? 5 : 13)),t)
  filter.frequency.exponentialRampToValueAtTime(Math.min(7000,hz * (drive ? 6 : 2.8)),t + (pad ? .5 : .16))
  const amp = audio.createGain()
  const attack = pad ? .045 : .005
  const peak = drive ? .048 : .06
  amp.gain.setValueAtTime(0,t)
  amp.gain.linearRampToValueAtTime(peak,t+attack)
  const decay = duration ? Math.min(.28,duration*.5) : .32
  amp.gain.exponentialRampToValueAtTime(peak*.54,t+decay)
  filter.connect(amp).connect(audio.destination)
  const strings = [0,1].map(i=>{
    const osc = audio.createOscillator()
    osc.type = i ? (drive ? 'square' : 'triangle') : 'sawtooth'
    osc.frequency.value = hz
    const cents = i ? 6 : -4
    osc.detune.setValueAtTime(cents+(pad ? 0 : 24),t)
    osc.detune.linearRampToValueAtTime(cents,t+.045)
    osc.connect(filter)
    osc.start(t)
    return osc
  })
  function fade(end){
    amp.gain.exponentialRampToValueAtTime(.0001,end)
    strings.forEach(osc=>osc.stop(end+.01))
  }
  if(duration) return fade(t+duration)
  return ()=>{
    if(audio.state==='closed') return
    const end = Math.max(t+attack,audio.currentTime)
    const level = peak * .54 ** Math.min(1,(end-t-attack)/(decay-attack))
    amp.gain.cancelScheduledValues(end)
    amp.gain.linearRampToValueAtTime(level,end)
    fade(end+.24)
  }
}

// One short envelope per voice lets chords ring out without a sample library.
export function tone(step, type = 'sine', duration = .9, voice = 0) {
  if (!enabled || !context || context.state !== "running") return
  if (sunglassesOn()) return electric(context,step,voice,duration)
  const osc = context.createOscillator()
  const gain = context.createGain()
  const t = context.currentTime
  osc.type = type
  osc.frequency.value = 261.626 * 2 ** (step / 12)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(.085,t+.012)
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  osc.connect(gain).connect(context.destination)
  osc.start()
  osc.stop(t+duration)
}
export function chirp(index) {
  tone([0,4,7,12,16][index], 'sine', .36)
}

// A held voice has an attack, decay and steady sustain until its input ends.
export function holdTone(step, voice) {
  const audio = context
  if (!enabled || !audio) return () => {}
  if (sunglassesOn()) return electric(audio,step,voice)
  const t = audio.currentTime
  const fundamental = 261.626 * 2 ** (step / 12)
  const gain = audio.createGain()
  gain.connect(audio.destination)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(.095,t+.012)
  gain.gain.exponentialRampToValueAtTime(voice === 0 ? .037 : .065,t+.45)
  const osc = audio.createOscillator()
  osc.type = voice===2?'triangle':'sine'
  osc.frequency.value = fundamental
  osc.connect(gain)
  osc.start()
  if(voice===0) tone(step+12,'sine',.32)
  return () => {
    if(audio.state==='closed') return
    const end = Math.max(t+.025,audio.currentTime)
    const volume = audio.currentTime < t+.025 ? .09 : gain.gain.value
    gain.gain.cancelScheduledValues(end)
    gain.gain.setValueAtTime(Math.max(.004,volume),end)
    gain.gain.exponentialRampToValueAtTime(.0001,end+.24)
    osc.stop(end+.25)
  }
}

export function purr(){
  if(!enabled || !context) return
  const t=context.currentTime
  const carrier=context.createOscillator()
  const flutter=context.createOscillator()
  const depth=context.createGain()
  const volume=context.createGain()
  flutter.frequency.value=24
  depth.gain.value=.028
  flutter.connect(depth).connect(volume.gain)
  volume.gain.value=.035
  carrier.type='triangle'
  carrier.frequency.setValueAtTime(155,t)
  carrier.frequency.exponentialRampToValueAtTime(320,t+.24)
  carrier.frequency.exponentialRampToValueAtTime(126,t+.67)
  const fade=context.createGain()
  fade.gain.setValueAtTime(0,t)
  fade.gain.linearRampToValueAtTime(1,t+.06)
  fade.gain.linearRampToValueAtTime(0,t+.76)
  carrier.connect(volume).connect(fade).connect(context.destination)
  for(const node of [flutter,carrier]) {node.start(); node.stop(t+.77)}
}
