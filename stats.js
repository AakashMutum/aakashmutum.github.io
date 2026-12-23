// Public client configuration. Database permissions restrict this to aggregate counts.
const endpoint = 'https://rxebqnfizfkclqhisoct.supabase.co/rest/v1/rpc/portfolio_counts'
const apikey = 'sb_publishable_mTpRIgg3AggYG5HJeVuavw_aWFJmt2Q'

export function startStats(completed) {
  const panel = document.querySelector('.site-counts')
  if (location.hostname !== 'aakashmutum.github.io') return
  let visitor = null
  try {
    const id = localStorage.getItem('portfolio-visitor') || crypto.randomUUID()
    localStorage.setItem('portfolio-visitor',id)
    visitor = id
  } catch { /* Without persistent storage, only read the totals. */ }

  let pending
  async function update() {
    pending?.abort()
    const controller = pending = new AbortController()
    const timer = setTimeout(()=>controller.abort(),8000)
    try {
      const response = await fetch(endpoint,{
        method:'POST', headers:{apikey,'Content-Type':'application/json'},
        body:JSON.stringify({visitor,completed}), signal:controller.signal,
        referrerPolicy:'no-referrer', credentials:'omit', keepalive:true
      })
      if (!response.ok) return
      const {visitors,unlocks} = await response.json()
      if (controller !== pending || ![visitors,unlocks].every(Number.isSafeInteger)) return
      panel.querySelector('[data-visitors]').textContent = visitors.toLocaleString()
      panel.querySelector('[data-unlocks]').textContent = unlocks.toLocaleString()
      panel.hidden = false
    } catch { /* A failed request should never interrupt the portfolio. */ }
    finally {clearTimeout(timer)}
  }
  document.addEventListener('aaki-unlocked',()=>{
    completed = true
    update()
  },{once:true})
  window.addEventListener('online',update)
  update()
}
