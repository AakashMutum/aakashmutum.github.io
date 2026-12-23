import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { projects, stories, awards, timeline } from '../content.js'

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
assert(projects.length,'Keep at least one project in Selected work')
for(const [i,p] of projects.entries()) {
  const id = `project ${i+1} (${p.repo})`
  for(const field of ['repo','title','stack','description','details','summary','label']) required(p[field],id+' '+field)
  assert(/^[\w.-]+$/.test(p.repo) && !repos.has(p.repo), `Invalid or repeated repository in ${id}`)
  repos.add(p.repo)
  assert(/^#[\da-f]{6}$/i.test(p.color), `Use a six-digit hex color in ${id}`)
  if(p.steps){
    rows(p.steps,id+' steps',2)
    assert(p.steps.length>=2,`Add at least two steps to ${id}`)
  }
  rows(p.slides,id+' slides',2,3)
  for(const [path] of p.slides){
    assert(path.startsWith('https://') || previews.includes(path), `Missing preview in ${id}: ${path}`)
  }
}
assert(stories.some(([tab])=>tab==='Hackathons'),'Keep the Hackathons tab for the shelf')
for(const [tab,title,entries] of stories){
  required(tab,'tab name')
  required(title,tab)
  if(tab!=='Hackathons') rows(entries,tab,2)
}
rows(awards,'awards',3)
for(const [year,events] of timeline){
  required(year,'timeline heading')
  rows(events,year,2,3)
}
console.log(`Checked ${projects.length} projects, ${stories.length} tabs, ${awards.length} awards and ${timeline.length} timeline groups.`)
