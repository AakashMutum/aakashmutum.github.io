export const email = 'aakash.mutum@gmail.com'
export const linkedin = 'https://www.linkedin.com/in/aakashsinghmutum/'
export const projects = [
  {
    repo: 'paypal-hackathon', title: 'TrustOra', stack: 'TypeScript · PayPal · MCP',
    summary: 'TrustOra checks who actually gets paid before a PayPal payment goes through.',
    description: 'The store looks right. Who gets the money? TrustOra checks the recipient against the approved merchant before a PayPal payment goes through.',
    label: 'Switch recipient', color: '#90e6d6',
  },
  {
    repo: 'convi', title: 'convi', stack: 'C# · .NET · WPF',
    summary: 'Drag a file in Windows Explorer, tap Shift and drop it on a format to convert it locally.',
    description: 'I wanted to convert a file without letting go of it. Drag it in Windows Explorer, tap Shift and drop it on a format. The original stays put and the conversion runs on your PC.',
    label: 'Change format', color: '#a8bbff',
  },
  {
    repo: 'receipts', title: 'Receipts', stack: 'Python · Exasol · DuckDB',
    summary: 'Did revenue really drop? Receipts tests whether a time zone mix-up explains the dip.',
    description: 'Did revenue really drop? Receipts holds the last trusted number while it tests what went wrong. In this example, a payments feed mixed up Indian time and UTC.',
    label: 'Fix time zone', color: '#f6b8d8',
  },
  {
    repo: 'hacktoberfest', title: 'Circuit Breaker', stack: 'Python · XGBoost · Gemma 4',
    summary: 'A fraud detector that scores simulated UPI payments and flags risky transfers for review.',
    description: 'A fraud detector for UPI payments. A model scores each transfer, then an investigator looks at risky ones and decides whether to warn, pause or block. Built with simulated payments.',
    label: 'Next transfer', color: '#f9dc75',
  }
]

export const stories = [
  ['Leadership', 'Teams I’ve led', [
    ['PayPal Hackathon · TrustOra','I led a team of five from architecture to deployment. We built a way to check who actually gets paid when an agent handles checkout.'],
    ['Smart India Hackathon 2026 · CivicLens','I led product and frontend work on three portals, from a citizen filing a grievance to the team routing it.'],
    ['DeFy ’26 · Team Obsidian','I led our five-person team through a 24-hour build about governance. We finished in the top 15.'],
    ['How to Hackathon (HTH) · VIT Chennai','I led the event for International Relations (IR), working directly with Exasol. I led student volunteers from both IR and MIC and coordinated with faculty.'],
  ]],
  ['Community', 'My communities', [
    ['MIC · Microsoft Innovations Club','Organising Committee, Management Department. I co-hosted reMICs 2026, which drew 800+ registrations, and managed Recursion 2.0 from start to finish.'],
    ['GDG on Campus · VIT Chennai','I worked on outreach and earned 19 Google Cloud skill badges.'],
    ['SEDS','Students for the Exploration and Development of Space.'],
    ['GirlScript Summer of Code 2026','Contributor and campus ambassador in the Open Source and AI/Agents track, selected from 35,000+ applicants.'],
    ['Y-SoC','I’m on the mentor management team.'],
  ]],
  ['Volunteering', 'Behind the scenes', [
    ['International Relations · VIT Chennai','As student coordinator I help organise visits and events for international students, delegates and university partners. I also represented the team at the Pseudomonas conference.'],
    ['How to Hackathon (HTH)','I co-hosted HTH with MIC, bringing together the top five ExaThon India 2026 teams and Exasol India’s leadership.'],
    ['Vibrance 2026 · GameShift','I pitched the game, designed the rules and built round two. My favourite part was seeing people change tactics when the game threw a surprise at them.'],
    ['International E-Waste Day · 14 October','With a day’s notice, I joined Vibhuti Math to co-host VIT Chennai’s SDG Office event. V. S. Ethiraj and K. Baskaran showed how responsible recycling can give materials from old devices a second life.'],
  ]],
  ['Hackathons', 'Trophy shelf'],
]

export const awards = [
  ['1st', 'Hacktoberfest MLH Hack Day', 'I took first place at the Chennai × Code Y Gen edition of MLH Hack Day.'],
  ['2nd', 'VibeCraft', 'I placed second in the VibeCraft Frontend Codeathon.'],
  ['Joint 3rd', 'How Hackers Really Hack', 'In my second CTF, I scored 1,211 of Team NullByte’s 2,061 points. We tied for third at MIC’s HHRH.'],
  ['Top 15', 'DeFy ’26', 'I led Team Obsidian through a 24-hour hackathon. The five of us built a project about governance and finished in the top 15.'],
]

export const timeline = [
  ['2026', [
    ['Smart India Hackathon', 'I led product and frontend work on CivicLens. It groups related complaints, prioritises urgent issues and routes them to the right department.'],
    ['ExaThon India', 'Our entry for the Exasol Open Build Challenge, Receipts, made the right call in every incident scenario we tested.','receipts'],
    ['Bharatiya Antariksh Hackathon', 'I built an AI pipeline to look for exoplanets in NASA TESS light curves.'],
  ]],
  ['2025', [
    ['Smart India Hackathon', 'My team worked on waste management for SIH 2025.'],
  ]],
  ['More events', [
    ['PayPal Hackathon', 'I led the team behind TrustOra, a checkout assistant that checks who receives a payment before it goes through.','paypal-hackathon'],
    ['Code Red', 'I competed with Team-Redzone at Code Red, a hackathon hosted by ACM-W at VIT Chennai.'],
    ['DataQuest Hackathon', 'I also took part in DataQuest.'],
  ]],
]
