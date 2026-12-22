import { projects } from './content.js'

const media = [
  [
    'I led the five-person team behind Checkout Guardian, from architecture to deployment. A verified payee can proceed. A mismatch can pause checkout before money moves.',
    ['case-allow.png','TrustOra approves a verified payee'],
    ['case-pause.png','A payment paused for investigation'],
    ['https://github.com/user-attachments/assets/0c2f296b-699f-48ee-b287-6a5fa0118c8a','Checkout walkthrough · video']
  ],
  [
    'I shipped this free Windows utility with a test suite and automated releases. The wheel also opens tools for merging and editing files.',
    ['wheel-light.png','The conversion wheel with WebP selected'],
    ['merge-files.png','Choosing the order of files to merge'],
    ['wheel.gif','Watch the wheel change modes']
  ],
  [
    'For ExaThon India 2026 I built a way to replay incidents in an Exasol sandbox. The system made the correct decision in every scenario we tested.',
    ['02_held_ist.png','A suspect metric held back from publication'],
    ['03_receipt_ist.png','The evidence behind the time zone correction'],
    ['tour.gif','From the broken feed to approval']
  ],
  [
    'My independent project caught 94.1% of fraud in a held-out synthetic benchmark. The investigator explains why a transfer needs attention before recommending a response.',
    ['desktop-1366x768.png','The live stream of simulated UPI transfers'],
    ['mobile-phone.png','Circuit Breaker on a phone'],
    ['demo-tour.gif','Payment review and investigation · 2 MB']
  ]
]
const gallery = document.querySelector('#gallery')
gallery.onclose = ()=>gallery.replaceChildren()
gallery.onclick = e=>{if(e.target===gallery) gallery.close()}

document.querySelectorAll('.learn').forEach((btn,i)=>{
  btn.onclick = ()=>{
    const {repo,title,color} = projects[i]
    const [summary,...slides] = media[i]
    gallery.style.setProperty('--tint',color)
    gallery.innerHTML = `<div class="inside">
      <div class="heading-row"><h3 id="gallery-title">${title}</h3><button class="close" aria-label="Close preview">×</button></div>
      <p>${summary}</p>
      <div class="slides">${['Screen 1','Screen 2','▶ Demo'].map(x=>`<button>${x}</button>`).join('')}</div>
      <figure aria-live="polite"></figure>
      <a class="pill" href="https://github.com/AakashMutum/${repo}">View on GitHub ↗</a>
    </div>`
    gallery.querySelector('.close').onclick = ()=>gallery.close()
    const tabs = gallery.querySelectorAll('.slides button')
    const stage = gallery.querySelector('figure')
    function select(n){
      const [path,caption] = slides[n]
      const video = path.startsWith('https:')
      const url = video ? path : '/previews/'+path
      tabs.forEach((tab,j)=>tab.setAttribute('aria-pressed',j===n))
      stage.innerHTML = (video ? `<video controls playsinline preload="metadata" src="${url}" aria-label="${caption}"></video>`
        : `<a href="${url}" target="_blank" rel="noopener"><img src="${url}" alt="${caption}"></a>`)+
        `<figcaption>${caption} · <a target="_blank" rel="noopener" href="${url}">Open full size ↗</a></figcaption>`
    }
    tabs.forEach((tab,j)=>tab.onclick=()=>select(j))
    select(0)
    gallery.showModal()
    gallery.scrollTop = 0
  }
})
