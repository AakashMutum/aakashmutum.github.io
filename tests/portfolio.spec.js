import { test, expect } from '@playwright/test'
import { createRequire } from 'node:module'
import { awards, projects, stories, timeline } from '../content.js'

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const errors = new WeakMap()
test.beforeEach(async ({page})=>{
  errors.set(page,[])
  page.on('pageerror',error=>errors.get(page).push(error.message))
  await page.goto('/')
  await page.evaluate(()=>document.fonts.ready)
})
test.afterEach(async ({page})=>{
  expect(errors.get(page)).toEqual([])
})

async function center(locator){
  await locator.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
}

test('landing page, saved settings and keyboard navigation',async ({page})=>{
  await expect(page.locator('.friend')).toHaveCount(5)
  const resources=await page.evaluate(()=>performance.getEntriesByType('resource').map(r=>r.name))
  expect(resources.filter(url=>/previews\/|\.pdf|supabase\.co/.test(url))).toEqual([])
  for(const selector of ['#lamp','#sound','.logo']) await page.locator(selector).click()
  await page.reload()
  for(const selector of ['#lamp','#sound','.logo']) await expect(page.locator(selector)).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('#voice')).toContainText('Lead')
  await page.locator('nav a[href="#work"]').press('Enter')
  await expect(page.locator('#work h2')).toBeInViewport()
  await page.locator('.return-home').click()
  await expect(page.locator('.logo')).toBeInViewport()
})

test('blocked storage and failed counters leave the site usable',async ({page,baseURL})=>{
  // Serve local files at the production hostname without touching the real counters.
  await page.route('https://aakashmutum.github.io/**',async route=>{
    const path=new URL(route.request().url()).pathname
    const response=await page.request.get(baseURL+path)
    await route.fulfill({response})
  })
  const requests=[]
  await page.route('https://*.supabase.co/**',async route=>{
    const body=route.request().postDataJSON()
    requests.push(body)
    if(!body.visitor) return route.fulfill({status:503})
    await route.fulfill({json:{visitors:7,unlocks:body.completed?3:2}})
  })
  await page.goto('https://aakashmutum.github.io/')
  await expect(page.locator('[data-visitors]')).toHaveText('7')
  for(const selector of ['.try','.secret','#wave']) await page.locator(selector).first().evaluate(el=>el.click())
  await expect(page.locator('[data-unlocks]')).toHaveText('3')
  await page.reload()
  await expect(page.locator('[data-unlocks]')).toHaveText('3')
  expect(requests.map(r=>r.completed)).toEqual([false,true,true])
  expect(new Set(requests.map(r=>r.visitor)).size).toBe(1)
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('Blocked')}}))
  await page.reload()
  await expect.poll(()=>requests.at(-1).visitor).toBe(null)
  await expect(page.locator('.site-counts')).toBeHidden()
  await page.locator('#lamp').click()
  await expect(page.locator('#lamp')).toHaveAttribute('aria-pressed','true')
})

test('work cards, interactive previews, lazy galleries and PDF',async ({page})=>{
  const cards=page.locator('.project')
  await expect(cards).toHaveCount(projects.length)
  for(const [i,p] of projects.entries()){
    const card=cards.nth(i)
    await card.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'start'}))
    await expect(card.locator('h3')).toBeInViewport()
    const before=await card.locator('.sample').innerHTML()
    await card.locator('.try').click()
    expect(await card.locator('.sample').innerHTML()).not.toBe(before)
    await card.locator('.learn').click()
    const dialog=page.locator('#gallery')
    await expect(dialog.locator('h3')).toHaveText(p.title)
    await expect(dialog.locator('.pill')).toHaveAttribute('href','https://github.com/AakashMutum/'+p.repo)
    for(const [j,[file]] of p.slides.entries()){
      if(file.startsWith('https:')) continue
      if(p.slides.length>1) await dialog.locator('.slides button').nth(j).click()
      const media=dialog.locator('figure img, figure video')
      await expect(media).toHaveAttribute('src','/previews/'+file)
      await expect.poll(()=>media.evaluate(el=>el.naturalWidth || el.videoWidth || 0)).toBeGreaterThan(0)
    }
    await page.keyboard.press('Escape')
    await expect(dialog.locator('figure')).toHaveCount(0)
  }
  await page.locator('#view-resume').click()
  await expect(page.locator('#resume iframe')).toHaveAttribute('src',/\.pdf#view=FitH/)
  const pdf=await page.request.get('/aakash-singh-mutum.pdf')
  expect((await pdf.body()).subarray(0,4).toString()).toBe('%PDF')
  await page.locator('#resume .close').click()
  await expect(page.locator('#resume')).toBeHidden()
})

test('experience tabs, medals and timeline',async ({page})=>{
  const buttons=page.locator('.choices button')
  for(const [i,[tab,title,entries]] of stories.entries()){
    await buttons.nth(i).click()
    await expect(page.locator('.story h3')).toHaveText(title)
    if(tab!=='Hackathons') await expect(page.locator('.entry')).toHaveCount(entries.length)
  }
  await buttons.filter({hasText:'Hackathons'}).click()
  for(const [i,[,title]] of awards.entries()){
    await page.locator('.rack button').nth(i).click()
    await expect(page.locator('#award-story h4')).toHaveText(title)
  }
  const events=page.locator('.season details')
  await expect(events).toHaveCount(timeline.flatMap(([,rows])=>rows).length)
  for(const entry of await events.all()){
    await entry.locator('summary').click()
    await expect(entry.locator('p')).toBeVisible()
  }
})

test('unlock Aaki once, reposition and restore after hiding',async ({page})=>{
  await page.locator('.try').first().click()
  await page.locator('.secret').click()
  await page.locator('#wave').click()
  const pet=page.locator('.familiar .pet')
  await expect(pet).toBeVisible()
  await pet.click()
  await expect(page.locator('.pet-bubble')).toContainText('Prrrr')
  const start=await pet.boundingBox()
  await pet.press('ArrowUp')
  expect((await pet.boundingBox()).y).toBeLessThan(start.y)
  await page.locator('.hide-pet').click()
  await page.reload()
  await expect(pet).toBeHidden()
  await page.locator('.nest button').click()
  await expect(pet).toBeVisible()
})

test('piano holds chords, slides across keys and releases on blur',async ({page},info)=>{
  const piano=page.locator('.keys')
  await center(piano)
  await page.keyboard.down('a')
  await page.keyboard.down('d')
  const held=piano.locator('.held')
  await expect(held).toHaveCount(2)
  await page.keyboard.up('a')
  await expect(held).toHaveCount(1)
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await expect(held).toHaveCount(0)
  await page.keyboard.up('d')
  await piano.evaluate(el=>{window.played=0;el.addEventListener('note',()=>window.played++)})
  const box=await piano.boundingBox()
  const x=box.x+box.width*.05, end=box.x+box.width*.95, y=box.y+box.height*.32
  if(info.project.name==='phone'){
    const cdp=await page.context().newCDPSession(page)
    for(const [type,touchPoints] of [['touchStart',[{x,y}]],['touchMove',[{x:end,y}]],['touchEnd',[]]]){
      await cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
    }
  } else {
    await page.mouse.move(x,y)
    await page.mouse.down()
    await page.mouse.move(end,y)
    await page.mouse.up()
  }
  await expect(held).toHaveCount(0)
  expect(await page.evaluate(()=>window.played)).toBe(13)
})

test('songbook, practice and offline recovery',async ({page})=>{
  await page.route('https://thesession.org/**',route=>route.abort())
  await page.locator('#browse').click()
  await page.fill('#songs input','missing')
  await page.locator('#songs form button').click()
  await expect(page.locator('#songs [role=status]')).toContainText('built-in')
  await page.locator('.results button').first().click()
  await expect(page.locator('#demo')).toContainText('Stop')
  await page.locator('#practice').click()
  await center(page.locator('.keys'))
  for(let i=0;i<144 && await page.locator('.keys .target').count();i++){
    await page.keyboard.press((await page.locator('.keys .target').innerText()).toLowerCase())
  }
  await expect(page.locator('#guide')).toHaveText('Song complete!')
})

test('arcade controls and cleanup',async ({page})=>{
  const game=page.locator('#game')
  for(const [i,btn] of (await page.locator('.cabinets button').all()).entries()){
    await btn.click()
    await expect(game).toBeVisible()
    if(i===1){
      const cards=game.locator('.deck button')
      await cards.nth(0).click()
      await cards.nth(1).click()
      await expect(game.locator('[role=status]')).toContainText('1 move')
    } else {
      if(i===0) await game.getByText('Endless').click()
      await game.locator('.run').click()
      await page.keyboard.press(i===0?'ArrowRight':'d')
      await game.locator('.run').click()
      await expect(game.locator('.run')).toHaveText('Resume')
    }
    await game.locator('.reset').click()
    await game.locator('.close').click()
    await expect(game).toBeHidden()
  }
})

test('Star Catch reports misses and saves a completed round',async ({page})=>{
  // Advancing a full round frame by frame is slower under WebKit on CI.
  test.setTimeout(120000)
  await page.clock.install({time:new Date('2026-01-01T00:00:00Z')})
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
  await page.locator('.cabinets button').first().evaluate(el=>el.click())
  await page.locator('#game .run').evaluate(el=>el.click())
  for(let turn=0;turn<=12;turn++){
    await page.locator('#game .sky').evaluate((sky,miss)=>{
      const target=parseFloat(sky.querySelector('.falling').style.left)/20
      sky.querySelectorAll('button')[(target+(miss?1:0))%5].click()
    },turn===0)
    // Each catch shortens the fall. Allow one frame for the next star.
    await page.clock.runFor(1850-Math.max(0,turn-1)*85+18)
  }
  await expect(page.locator('#game [role=status]')).toHaveText('12/12 stars · Best: 12')
  expect(await page.evaluate(()=>localStorage.getItem('star-best'))).toBe('12')
})

test('both themes, reduced motion and accessibility',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.addScriptTag({path:axePath})
  for(const night of [false,true]){
    if(night){
      await page.locator('#lamp').click()
      await page.locator('.choices button').filter({hasText:'Hackathons'}).click()
    }
    await expect(page.locator('.roll')).toHaveCSS('animation-name','none')
    const violations=await page.evaluate(async()=>{
      const result=await window.axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']})
      return result.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])
    })
    expect(violations).toEqual([])
  }
})

test('resizing keeps the arcade controls and project text within reach',async ({page},info)=>{
  const sizes=info.project.name==='desktop' ? [[900,740],[1280,720],[1920,1080]] : [[320,568],[568,320],[768,1024]]
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
    const card=page.locator('.project').last()
    await card.evaluate(el=>el.scrollIntoView({behavior:'instant'}))
    await expect(card.locator('h3')).toBeInViewport()
    for(const game of await page.locator('.cabinets button').all()){
      await game.evaluate(el=>el.click())
      await expect(page.locator('#game .reset')).toBeInViewport({ratio:.95})
      await expect(page.locator('#game .close')).toBeInViewport({ratio:.95})
      await page.locator('#game .close').click()
    }
  }
})
