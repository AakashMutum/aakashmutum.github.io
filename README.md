# Aakash Singh Mutum

[Visit the portfolio](https://aakashmutum.github.io/) · [Deployment runs](https://github.com/AakashMutum/aakashmutum.github.io/actions)

My portfolio doubles as a small playground. Try a project, play a melody, explore the trophy shelf or find all three stars to meet Aaki, the wizard cat.

## Run locally

Use Node.js 24, the version used in deployment, and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the URL Vite prints. Run `npm run check` to validate the content. Run `npm run build` followed by `npm run preview` to try the production build. Local sessions leave the public counters untouched.

## Update the portfolio

**Start in [content.js](content.js).** The order of each list is the display order. Keep entries in first person and use short, specific descriptions. Use plain text in these trusted source files. Escape literal HTML characters such as `<` as `&lt;`. Avoid adding unreviewed markup.

### Add a project

Add one object inside `projects`, before the closing bracket that calls `.map()`. The example below is illustrative. Replace it with real details before publishing.

```js
{
  repo: 'orbit-log',
  title: 'Orbit Log',
  stack: 'TypeScript · SQLite',
  description: 'I built a logbook for tracking what I saw through my telescope.',
  summary: 'A logbook for nights at the telescope.',
  label: 'Next observation',
  steps: [
    ['First sighting', 'Saturn'],
    ['Next sighting', 'Jupiter'],
  ],
},
```

Only `repo`, `title`, `stack` and `description` are required. Use the repository slug under `AakashMutum`. Numbering, character, color, stacking offsets, a two-step preview, gallery dialog and GitHub link are automatic.

| Optional field | What it changes |
| --- | --- |
| `summary` | Short text for small screens. Aim for under 100 characters. |
| `details` | The paragraph inside Learn more. Both text fields default to the description. |
| `steps` | Two or more `[caption, value]` pairs. Keep each value short enough for the preview. |
| `label` | Button text for cycling through the steps. |
| `color` | Six-digit hex color. Omit to use the rotating pastel palette. |
| `slides` | Screenshots or demos in display order. Omit for a text-only dialog. |

Put compressed media in [public/previews](public/previews). Add this field to the same project object, matching the exact filenames and capitalization.

```js
slides: [
  ['overview.webp', 'Observation list sorted by date'],
  ['tour.mp4', 'Adding a new observation', '▶ Demo'],
],
```

The third field is an optional tab label. Images, GIFs, MP4, WebM and GitHub user-attachment video links work. [gallery.js](gallery.js) loads the selected media when the dialog opens and removes it on close. The four original projects use custom simulations keyed by repository slug in [sections.js](sections.js). Keep the slug in sync if you rename one. Regular cards need no renderer changes.

### Add leadership, volunteering, clubs or experience

In `stories`, find the matching tab and add a `[heading, description]` pair inside its list. Keep the e-waste event last in Volunteering. For Community, keep MIC, GDG and SEDS first.

```js
['Event · Team name', 'I led a team of four and organised the final demo.'],
```

To add a whole tab, insert this shape in `stories`, preferably before Hackathons.

```js
['Experience', 'Where I’ve worked', [
  ['Role · Organisation', 'What I built, who I worked with and the result.'],
]],
```

Keep the `Hackathons` tab name. It mounts the trophy shelf and trail instead of the standard entry list.

### Add a placement or hackathon

Add a placement to `awards`. Gold, silver and bronze follow the rank, including ties. Other ranks receive a rosette. The first entry is selected initially. Extra medals wrap onto new rows.

```js
['Joint 3rd', 'Event name', 'What we built and how we placed.'],
```

For other events, append a row to the appropriate year in `timeline`. The third field optionally links to a GitHub repository. A new year uses this shape.

```js
['2027', [
  ['Event name', 'What I contributed.', 'orbit-log'],
  ['Another event', 'What I learned.'],
]],
```

### Other edits

| Change | Where to edit |
| --- | --- |
| Email and LinkedIn | Top of [content.js](content.js) |
| Hero, title and search description | [index.html](index.html) |
| Bio, skills ribbon, footer and section headings | [sections.js](sections.js) |
| Résumé | Replace [the PDF](public/aakash-singh-mutum.pdf) with the same filename. Review the public contact details first. |
| Tunes | Add a row in [songbook.js](songbook.js). Follow an existing arrangement for note lengths and pitch. The piano and Orbit Beats share the library. |

## How it works

The site uses HTML, CSS, vanilla JavaScript modules and Vite. [main.js](main.js) imports the styles and features. [sections.js](sections.js) creates the section markup before the other modules attach listeners. Fonts are bundled from Fontsource. GitHub Pages serves the static build.

| Feature | Implementation |
| --- | --- |
| Characters and theme | [scene.js](scene.js) draws SVG characters. [night.js](night.js) handles the lamp. [surprises.js](surprises.js) toggles sunglasses and [sky.css](sky.css) controls the clouds and pet. |
| Work and experience | CSS sticky cards stack with a small offset. A resize observer lets tall cards scroll normally. [shelf.js](shelf.js) renders the medals and expandable timeline. |
| Music | [sound.js](sound.js) synthesizes tones with Web Audio. [music.js](music.js) tracks held notes per input, samples pointer paths for slides and handles guided practice. Sunglasses switch the instrument bank. The Session supplies optional online tune search. |
| Games | [arcade.js](arcade.js) runs Star Catch and Double Take. [rhythm.js](rhythm.js) maps song notes to D, F, J and K. Personal bests stay in local storage. |
| Aaki | [discover.js](discover.js) remembers the project preview, résumé star and footer wave. Completing all three unlocks Aaki. Drag to change roaming height, use the arrow keys to move or press End to return to the bottom. The footer can hide or restore the cat. |

## Visitor and star counts

[stats.js](stats.js) runs on `aakashmutum.github.io` only. It sends a random browser UUID and an unlock flag to the Supabase `portfolio_counts` function on load and when the third star is found. A returning visitor with an existing unlock counts on their next visit. Refreshing, hiding Aaki or replaying a game won't increase the totals.

The [database migration](supabase/migrations/20261223070125_portfolio_counts.sql) creates a private table with one row per UUID. The function can insert a visit or change an unlock to true. It returns only the two totals. Browser clients use a publishable key. Keep privileged keys out of this repository. The existing project already has the migration applied.

Counts are approximate. Devices, browser profiles and cleared storage can count separately. Automated requests can affect the totals. With storage disabled the site requests totals without registering a visitor. If the service is unavailable the site still works. The counts start when tracking goes live.

For a new installation, apply the migration once to an empty Supabase project, then update the endpoint, publishable key and production hostname in `stats.js`. To check totals without adding a visitor, run `select public.portfolio_counts(null, false);` in the project's SQL editor.

## Check and publish

1. Run `npm run build`. The [content check](scripts/check-content.js) runs first and catches missing local media, duplicate repository names and malformed entries.
2. Preview at a narrow phone width and on a laptop. Check both themes, the last card's preview and gallery, each changed tab, and the last medal. Test keyboard focus and reduced motion.
3. Commit the edited files and push to `main`. [GitHub Actions](.github/workflows/pages.yml) installs locked dependencies, builds the site and publishes `dist` to GitHub Pages. Check the deployment run and open the live page. Keep generated files and `node_modules` out of Git.
