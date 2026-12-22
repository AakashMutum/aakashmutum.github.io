// Short, single-voice arrangements. Each letter is an eighth note by default.
export const library = [
  ['Ode to Joy','Beethoven','E E F G G F E D C C D E E3/2 D/ D2 E E F G G F E D C C D E D3/2 C/ C2',260],
  ['Für Elise','Beethoven','e ^d e ^d e B =d c A2 z C E A B2 z E ^G B c3',190],
  ['Twinkle, Twinkle, Little Star','Traditional','C C G G A A G2 F F E E D D C2 G G F F E E D2 G G F F E E D2 C C G G A A G2 F F E E D D C2',260],
  ['Happy Birthday','Traditional','G3/2 G/ A2 G2 c2 B4 G3/2 G/ A2 G2 d2 c4 G3/2 G/ g2 e2 c2 B2 A2 f3/2 f/ e2 c2 d2 c4',165],
  ['Jingle Bells','James Pierpont','E E E2 E E E2 E G C D E4 F F F F F E E E E D D E D2 G2',210],
  ['Mary Had a Little Lamb','Traditional','E D C D E E E2 D D D2 E G G2 E D C D E E E E D D E D C4',250],
  ['Frère Jacques','Traditional','C D E C C D E C E F G2 E F G2 G/ A/ G/ F/ E C G/ A/ G/ F/ E C C G, C2 C G, C2',310],
  ['London Bridge','Traditional','G3/2 A/ G F E F G2 D E F2 E F G2 G3/2 A/ G F E F G2 D2 G2 E C3',250],
  ['Amazing Grace','Traditional','G,2 C4 E/ C3/2 E4 D2 C4 A,2 G,4 G,2 C4 E/ C3/2 E4 D2 G6',160],
  ['The Blue Danube','Johann Strauss II','C2 E2 G2 G2 z G G2 z E E2 z C C2 E2 G2 c2 z c c2 z G G2',146],
  ['Minuet in G','Christian Petzold','d2 G A B c d2 G2 G2 e2 c d e ^f g2 G2 G2 c2 d c B A B2 c B A G',190],
  ['When the Saints Go Marching In','Traditional','C E F G4 C E F G4 C E F G2 E2 C2 E2 D4 E E D C C E G G F4',235],
  ['Row, Row, Row Your Boat','Traditional','C3 C3 C2 D E3 E2 D E2 F G6 c c c G G G E E E C C C G2 F E2 D C6',146],
  ['Auld Lang Syne','Traditional','G,2 C3 C E2 D2 C3 D E2 C2 E3 G A4 A2 G3 E E2 C2 D6',153],
  ['Yankee Doodle','Traditional','C C D E C E D2 C C D E C2 B,2 C C D E F E D C B, G, A, B, C2 C2',202],
  ['Pocket Jam','Original','C E G c B G E D F A G E D C2',215]
]

const pitch = {C:0,D:2,E:4,F:5,G:7,A:9,B:11}
function keySignature(key) {
  const [,root,mode] = key.match(/^([A-G][#b]?)(.*)/) || []
  const circle = ['Cb','Gb','Db','Ab','Eb','Bb','F','C','G','D','A','E','B','F#','C#']
  const count = circle.indexOf(root)-7+({minor:-3,dorian:-2,mixolydian:-1}[mode] || 0)
  const order = count<0?'BEADGCF':'FCGDAEB'
  return Object.fromEntries([...order.slice(0,Math.abs(count))].map(n=>[n,Math.sign(count)]))
}

// Fold the melody onto the visible octave. Ignore chords, ornaments and repeats.
export function arrange([,,abc,beat,key='Cmajor']) {
  const sig = keySignature(key)
  const events = []
  const music = abc.replace(/"[^"]*"|\{[^}]*\}|\[[^\]]*\]|%[^\n]*|![a-zA-Z]+!/g,'')
  const pattern = /([_=^]?)([A-Ga-gzZ])([,']*)(\d*)(\/?)(\d*)/g
  for(const [,acc,note,oct,len,slash,den] of music.matchAll(pattern)){
    const letter = note.toUpperCase()
    const delta = ({'^':1,'_':-1,'=':0})[acc] ?? sig[letter] ?? 0
    const step = letter==='Z' ? -1 : note==='c' && !delta ? 12 : (pitch[letter]+delta+12)%12
    const length = Number(len||1)/(slash ? Number(den||2) : 1)
    const octave = Number(note!==letter) + (oct[0]===','?-1:1)*oct.length
    const midiStep = Math.max(-12,Math.min(31,pitch[letter]+delta+12*octave))
    events.push([step,Math.max(90,Math.min(1600,length*beat)),midiStep])
    if(events.length===144) break
  }
  return events
}
