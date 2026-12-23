import { test, expect } from '@playwright/test'
import { projects, linkedin } from '../content.js'

test.use({ javaScriptEnabled: false })

test('the initial HTML identifies the author and links every project', async ({ page, request }) => {
  const home = 'https://aakashmutum.github.io/'
  await page.goto('/')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', home)
  await expect(page.locator('#about > p')).toContainText('Aakash Singh Mutum')
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
  const profile = schema['@graph'].find(node => node['@type'] === 'ProfilePage')
  expect(profile.mainEntity.name).toBe('Aakash Singh Mutum')
  expect(profile.mainEntity.sameAs).toContain(linkedin)
  for (const [i, project] of projects.entries()) {
    const card = page.locator('.project').nth(i)
    await expect(card.locator('h3')).toBeVisible()
    await expect(card.locator('.learn')).toHaveAttribute('href', 'https://github.com/AakashMutum/' + project.repo)
  }
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: ' + home + 'sitemap.xml')
  expect(await (await request.get('/sitemap.xml')).text()).toContain('<loc>' + home + '</loc>')
})
