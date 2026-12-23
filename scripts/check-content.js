import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { projects, stories, awards, timeline, bio, skills, email, linkedin } from '../content.js'
import { library, arrange } from '../src/songbook.js'

const previews = readdirSync(new URL('../public/previews/',import.meta.url))
const repos = new Set()
function required(value,where) {
  assert(typeof value === 'string' && value.trim(), `Missing text in ${where}`)
}
function rows(list,where,min,max=min) {
  assert(Array.isArray(list), `Expected a list in ${where}`)
  list.forEach((row,i)=>{
    const id = `${where}, item ${i+1}`
    assert(Array.isArray(row) && row.length>=min && row.length<=max, `Check the fields in ${id}`)
    row.forEach(value=>required(value,id))
  })
}
required(bio,'bio')
assert(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),'Check contact email')
assert(new URL(linkedin).protocol==='https:','Use an HTTPS profile link')
assert(skills.length,'Add at least one skill')
skills.forEach(skill=>required(skill,'skills'))
assert(projects.length,'Keep at least one project in Selected work')
for(const [i,p] of projects.entries()) {
  const id = `project ${i+1} (${p.repo})`
  for(const field of ['repo','title','stack','description','details','summary','label']) required(p[field],id+' '+field)
  assert(/^[\w.-]+$/.test(p.repo) && !repos.has(p.repo), `Invalid or repeated repository in ${id}`)
  repos.add(p.repo)
  assert(/^#[\da-f]{6}$/i.test(p.color), `Use a six-digit hex color in ${id}`)
  if(p.steps!==undefined){
    rows(p.steps,id+' steps',2)
    assert(p.steps.length>=2,`Add at least two steps to ${id}`)
  }
  rows(p.slides,id+' slides',2,3)
  for(const [path] of p.slides){
    assert(path.startsWith('https://') || previews.includes(path), `Missing preview in ${id}: ${path}`)
  }
}
assert.equal(new Set(stories.map(([tab])=>tab)).size,stories.length,'Use distinct tab names')
assert(stories.some(([tab])=>tab==='Hackathons'),'Keep the Hackathons tab for the shelf')
for(const [tab,title,entries] of stories){
  required(tab,'tab name')
  required(title,tab)
  if(tab==='Hackathons') assert(!entries,'Use awards and timeline for Hackathons')
  else {
    rows(entries,tab,2)
    assert(entries.length,`Add an entry to ${tab}`)
  }
}
rows(awards,'awards',3)
for(const [year,events] of timeline){
  required(year,'timeline heading')
  rows(events,year,2,3)
  for(const [name,,repo] of events){
    if(repo) assert(/^[\w.-]+$/.test(repo),`Use a repository slug for ${name}`)
  }
}
assert(library.length,'Include at least one tune')
for(const song of library){
  const [title,composer,abc,beat]=song
  for(const field of [title,composer,abc]) required(field,'songbook')
  assert(Number.isFinite(beat) && beat>0,`Invalid tempo in ${title}`)
  const notes=arrange(song).filter(([key])=>key>=0)
  assert(notes.length && notes.every(([,duration,pitch])=>Number.isFinite(duration+pitch)),`Check melody in ${title}`)
}
const root=new URL('../',import.meta.url)
const readme=readFileSync(new URL('README.md',root),'utf8')
for(const [,path] of readme.matchAll(/\]\((?!https?:|#)([^)]+)\)/g)){
  assert(existsSync(new URL(path,root)),`Broken README link: ${path}`)
}
console.log(`Checked ${projects.length} projects, ${stories.length} tabs, ${awards.length} awards and ${timeline.length} timeline groups.`)
