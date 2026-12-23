import { defineConfig } from 'vite'
import { linkedin } from './content.js'
import { renderSections } from './src/markup.js'

const url = 'https://aakashmutum.github.io/'
const name = 'Aakash Singh Mutum'
const profile = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': url + '#website', name, url },
    {
      '@type': 'ProfilePage', url, name,
      isPartOf: { '@id': url + '#website' },
      mainEntity: {
        '@type': 'Person', name, url,
        jobTitle: 'Software Developer',
        affiliation: { '@type': 'EducationalOrganization', name: 'VIT Chennai' },
        sameAs: ['https://github.com/AakashMutum', linkedin],
      },
    },
  ],
}

export default defineConfig({
  plugins: [{
    name: 'portfolio-html',
    transformIndexHtml(html) {
      return {
        html: html.replace('<!--portfolio-sections-->', renderSections),
        tags: [{
          tag: 'script',
          attrs: { type: 'application/ld+json' },
          children: JSON.stringify(profile).replaceAll('<', '\\u003c'),
        }],
      }
    },
  }],
})
