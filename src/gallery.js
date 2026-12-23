import { projects } from '../content.js'

const gallery = document.querySelector('#gallery')
gallery.onclose = ()=>gallery.replaceChildren()
gallery.onclick = e=>{if(e.target===gallery) gallery.close()}

document.querySelectorAll('.learn').forEach((btn,i)=>{
  btn.onclick = event=>{
    if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const {repo,title,color,details,slides} = projects[i]
    gallery.style.setProperty('--tint',color)
    gallery.innerHTML = `<div class="inside">
      <div class="heading-row"><h3 id="gallery-title">${title}</h3><button class="close" aria-label="Close preview">×</button></div>
      <p>${details}</p>
      <div class="slides">${slides.length>1 ? slides.map(([path,,label],j)=>
        `<button>${label || (/\.(gif|mp4|webm)$/i.test(path) ? '▶ Demo' : 'Screen '+(j+1))}</button>`).join('') : ''}</div>
      ${slides.length ? '<figure aria-live="polite"></figure>' : ''}
      <a class="pill" href="https://github.com/AakashMutum/${repo}">View on GitHub ↗</a>
    </div>`
    gallery.querySelector('.close').onclick = ()=>gallery.close()
    const tabs = gallery.querySelectorAll('.slides button')
    const stage = gallery.querySelector('figure')
    function select(n){
      const [path,caption] = slides[n]
      const video = /\.(mp4|webm)$/i.test(path) || path.startsWith('https://github.com/user-attachments/')
      const url = path.startsWith('https:') ? path : '/previews/'+path
      tabs.forEach((tab,j)=>tab.setAttribute('aria-pressed',j===n))
      stage.innerHTML = (video ? `<video controls playsinline preload="metadata" src="${url}" aria-label="${caption}"></video>`
        : `<a href="${url}" target="_blank" rel="noopener"><img src="${url}" alt="${caption}"></a>`)+
        `<figcaption>${caption} · <a target="_blank" rel="noopener" href="${url}">Open full size ↗</a></figcaption>`
      const media = stage.querySelector('video,img')
      media.onerror = ()=>{
        media.hidden = true
        stage.querySelector('figcaption').prepend('Preview unavailable. ')
      }
    }
    tabs.forEach((tab,j)=>tab.onclick=()=>select(j))
    if(slides.length) select(0)
    gallery.showModal()
    gallery.scrollTop = 0
  }
})
