// The campus cats and where they live, from https://sumedh-bits.github.io/cat-alogue/. Drawn by art/cats.py, in the same order.
const CATS = [
  ['Chonks', 'DH4', "Open any packet near him. He'll yell until you share."],
  ['Pablo', 'DH5', "Maria's brother. Lets her deal with the dogs."],
  ['Maria', 'DH5', 'Tiny. Stands up to dogs. Talks back.'],
  ['Kelu', 'D MESS', "The mess staff feed him. He won't come to you."],
  ['Alice', 'CH1', 'Said to be the oldest cat on campus.'],
  ['Megaknight', 'CH1', 'Nobody knows where he is. Sounds familiar.'],
  ['Kaali', 'CH2', "Looks at you like you're up to something."],
  ['Mia', 'CH3', 'Adventures outside, naps inside.'],
  ['Coco', 'CH3', 'Cuddles are her idea or no deal.'],
  ['Mimi', 'CH4', 'Small, snow white and never still.'],
  ['Pattice', 'CH5', 'Fat and sleepy. Living the dream.'],
  ['Mogu', 'AH3', "Very cuddly. Marx's only rival for cutest."],
  ['Mites', 'AH5', 'Queen of floof. Pets depend on the wind.'],
  ['Batman', 'AH7', 'Plain orange. The striped one is Licky-licky.'],
  ['Licky-licky', 'AH7', 'Kept washing Batman, so that became the name.'],
  ['Marx', 'AH7', 'Cutest, dumbest cat on campus.\nWill do anything for a belly rub.'],
  ['Curie', 'AH8', 'Not pregnant. Just built like a hostel.'],
  ['Diana', 'AH8', 'All grown up. All rage.\nYou touched her.'],
  ['Cheeto', 'AH9', 'Sleeps 14 hours a day. Hunts snakes in the rest.'],
]
const PACE = { Mimi: 1.9, Diana: 2.4, Curie: 10, Marx: 7 }       // seconds for one round of its animation
let rages = []                                          // Diana's moves still to come
/** A small button for each cat, side by side under its hostel. */
function catPins() {
  return CATS.map(([name, home, line], i) => {
    const p = place[home], mates = CATS.filter((c) => c[1] === home), n = mates.findIndex((c) => c[0] === name)
    const el = Object.assign(document.createElement('button'), { className: 'pin cat' + ({ Curie: ' fat', Marx: ' dumb' }[name] ?? ''), ariaLabel: `${name} the cat, ${home}` })
    const pic = document.createElement('i')
    el.style.setProperty('--row', `${i / (CATS.length - 1) * 100}%`); el.style.setProperty('--lag', -(i * .7 % 3) + 's'); el.style.setProperty('--time', (PACE[name] ?? 2.8 + i % 5 * .3) + 's')
    el.append(pic)
    el.onclick = () => {
      const now = Date.now(), twice = now - (el.tapped ?? 0) < 900
      if (name === 'Curie' && twice) return playScene(pickScene(true))                       // she is always up for a scene
      if (name === 'Diana' && twice) return playPlot(true)                                   // web/diana.js
      if (el.matches('.rage, .rubs, .burps')) return
      el.tapped = now
      const act = { Marx: 'rubs', Curie: 'burps', Diana: 'rage' }[name] ?? 'hop'
      if (act === 'rage') {
        rages = rages.length ? rages : [0, 1, 2, 3, 4, 5].map((n) => [Math.random(), n]).sort().map((x) => x[1])    // every move once before one repeats
        el.style.setProperty('--move', rages.pop() * 20 + '%')
      }
      el.classList.remove(act); void el.offsetWidth; el.classList.add(act)
      if (act !== 'hop') setTimeout(() => el.classList.remove(act), act === 'rage' ? 3200 : 3600)
      const shake = () => { screen_.classList.remove('thud'); void screen_.offsetWidth; screen_.classList.add('thud') }
      if (act === 'rage') shake()
      if (act === 'burps') setTimeout(() => { if (!scene && el.isConnected) { shake(); tune('burp') } }, 1350)     // when it comes out
      tune({ rage: 'hiss', rubs: 'purr', burps: 'rumble' }[act] ?? 'meow', name.length)
      banner('')
      toast(`${name} of ${home}\n${line}`, 4000, (p.py + dy - cam.y) * cam.z > -.05 * screen_.clientHeight)     // never on top of the cat
    }
    const [dx, dy] = { Curie: [-22, 47], Diana: [44, 34] }[name] ?? [(n - (mates.length - 1) / 2) * 21, p.kind === 'label' ? 17 : 29]   // AH8's two keep clear of his pin and Gaja
    return { px: p.px + dx, py: p.py + dy, kind: 'cat', el }
  })
}
