// Diana's scenes with Lil Bro, played by web/stage.js and written the same way. d is Diana and f is furniture. Drawn by art/diana.py.
// If he has been at AH8 for over an hour, she strikes in the quiet between two of Curie's scenes. Curie's own timing never changes.
Object.assign(SHEETS, { d: ['diana', 34, 28], f: ['room', 46, 44] })
const PLOTS = [
  { name: 'ankles', line: 'Diana has found his ankles.', beats: [
    [1.7, '', ['s.phone', 56], ['d.stalk', [168, 88]]], [1.5, 'sniff sniff', ['s.phone', 56], ['d.sniff', [88, 78]]], [.8, '', ['s.phone', 56], ['d.evil', 80]], [.6, 'CHOMP', ['s.scared', 56, { shake: 1 }], ['d.bite', 75]],
    [.6, 'ow', ['s.scared', [56, 42], { arc: 16 }], ['d.bite', [75, 61], { arc: 8 }]], [.6, 'OW', ['s.scared', [42, 28], { arc: 16 }], ['d.bite', [61, 47], { arc: 8 }]], [1.2, 'Let go', ['s.scared', 28, { shake: 1 }], ['d.bite', 47, { shake: 1 }]],
    [1.2, '', ['s.cross', 28], ['d.lick', 72]], [1.6, 'What ankle?', ['s.cross', 28], ['d.blink', 72]] ] },
  { name: 'headrest', line: 'That chair has an owner. It is not him.', beats: [
    [1.3, '', ['f.chair', 70], ['s.phone', 70, { h: 4 }], ['d.walk', [168, 116]]], [.5, '', ['f.chair', 70], ['s.phone', 70, { h: 4 }], ['d.leap', [116, 72], { h: [0, 40], arc: 12 }]], [1.3, '', ['f.chair', 70], ['s.phone', 70, { h: 4 }], ['d.sly', 72, { h: 40 }]],
    [.7, 'bap', ['f.chair', 70], ['s.think', 70, { h: 4 }], ['d.swipe', 76, { h: 34 }]], [.9, 'bap bap', ['f.chair', 70], ['s.shut', 70, { h: 4 }], ['d.swipe', 76, { h: 34 }]], [.8, '', ['f.chair', 70], ['s.blink', 70, { h: 4 }], ['d.evil', 72, { h: 40 }]],
    [1.6, 'CHOMP', ['f.chair', 70], ['f.tug', 70, { h: 4 }], ['d.bite', 88, { h: 37, shake: 1 }]], [.5, '', ['f.chair', 70], ['s.scared', [70, 26], { h: [4, 0], arc: 14 }], ['d.sit', 72, { h: 40 }]], [1.7, 'My chair', ['f.chair', 70], ['s.cross', 26], ['d.sly', 71, { h: 12 }]] ] },
  { name: 'fan', line: 'The fan looked at her first.', beats: [
    [1.4, '', ['s.joy', 28], ['f.desk', 98], ['f.fan', 86, { h: 19 }], ['d.sit', 112, { h: 19 }]], [1.1, '', ['s.stand', 28], ['f.desk', 98], ['f.fan', 86, { h: 19 }], ['d.sly', 112, { h: 19 }]], [.8, 'Diana', ['s.point', 28], ['f.desk', 98], ['f.fan', [86, 81], { h: 19 }], ['d.push', [114, 109], { h: 19 }]],
    [1, 'Diana no', ['s.point', 28], ['f.desk', 98], ['f.fan', 81, { h: 19 }], ['d.sly', 110, { h: 19 }]], [.8, '', ['s.scared', 28], ['f.desk', 98], ['f.fan', [81, 74], { h: 19 }], ['d.push', [109, 102], { h: 19 }]], [.4, '', ['s.scared', 28], ['f.desk', 98], ['f.tip', [70, 60], { h: [18, 2] }], ['d.evil', 104, { h: 19 }]],
    [.6, 'CRASH', ['s.scared', 24, { shake: 1 }], ['f.desk', 98], ['f.wreck', 54], ['d.evil', 104, { h: 19 }], ['p.dust', [60, 78], { h: [4, 14] }], ['p.dust', [52, 40], { h: [4, 14] }]], [1.3, '', ['s.shut', 24], ['f.desk', 98], ['f.wreck', 54], ['d.lick', 104, { h: 19 }]], [1.7, 'It fell', ['s.cross', 24], ['f.desk', 98], ['f.wreck', 54], ['d.blink', 104, { h: 19 }]] ] },
  { name: 'toes', line: 'Something moved under the blanket.', beats: [
    [1.5, '', ['s.flat', 92], ['f.blanket', 92], ['p.z', [112, 122], { h: [28, 56] }]], [1.6, '', ['s.flat', 92], ['f.blanket', 92], ['d.stalk', [-16, 48], { flip: 1 }], ['p.z', [112, 122], { h: [28, 56] }]], [1.3, 'sniff sniff', ['s.flat', 92], ['f.blanket', 92], ['d.sniff', 57, { flip: 1 }]],
    [.8, '', ['s.flat', 92], ['f.blanket', 92], ['d.stalk', 50, { flip: 1, shake: 1 }]], [.4, '', ['s.flat', 92], ['f.blanket', 92], ['d.leap', [48, 58], { flip: 1, arc: 14 }]], [.8, 'CHOMP', ['s.flat', 92, { shake: 1 }], ['f.blanket', 92, { shake: 1 }], ['d.bite', 60, { flip: 1 }]],
    [.6, 'AAAA', ['s.scared', 96, { arc: 34 }], ['f.heap', 92], ['d.evil', 58, { flip: 1 }]], [1.7, 'Good morning', ['s.cross', 122], ['f.heap', 92], ['d.sly', 56, { flip: 1 }]] ] },
  { name: 'dinner', eats: true, line: 'Diana saw how Curie does it.', beats: [
    [1.3, '', ['s.phone', 44], ['d.sly', 110]], [.9, '', ['s.think', 44], ['d.evil', 110, { s: [1, 1.2] }]], [.5, 'GULP', ['s.upside', [44, 100], { h: [0, 26], arc: 10 }], ['d.open', 104, { s: [1.2, 1.7] }]], [1.5, 'mmf', ['d.open', 104, { s: 1.7, shake: 1 }], ['s.legs', 103, { h: 1 }]],
    [1.2, 'Too big', ['d.open', 104, { s: 1.7 }], ['s.legs', 103, { h: 1 }], ['p.ask', 128, { h: 48 }]], [.6, 'Ptoo', ['d.open', 104, { s: [1.7, 1] }], ['s.flat', [100, 38], { arc: 34 }]], [1.2, '', ['s.flat', 38], ['d.lick', 104]], [1.8, 'I will grow', ['s.cross', 38], ['d.evil', 104]] ] },
  { name: 'trap', eats: true, line: 'Curie and Diana have a deal.', beats: [
    [1.7, '', ['s.phone', 58], ['c.sit', 124], ['d.stalk', [-16, 24], { flip: 1 }]], [.8, '', ['s.phone', 58], ['c.blink', 124], ['d.evil', 28, { flip: 1 }]], [.6, 'CHOMP', ['s.scared', 58, { shake: 1 }], ['c.sit', 124], ['d.bite', 39, { flip: 1 }]],
    [.7, 'AAAA', ['c.open', 118, { s: [1, 1.9] }], ['s.scared', [58, 92], { arc: 8 }], ['d.sit', 34, { flip: 1 }]], [.5, 'GULP', ['c.open', 116, { s: 1.9 }], ['s.upside', [92, 114], { h: [6, 26], s: [1, .3] }], ['d.evil', 34, { flip: 1 }]], [1.5, 'Let me out', ['c.bulge', 114, { s: 1.4 }], ['d.sly', 50, { flip: 1 }]],
    [1.1, 'Good work', ['c.happy', 114, { s: 1.4 }], ['d.blink', 58, { flip: 1 }]], [.7, 'BURP', ['c.burp', 114, { s: [1.4, 1] }], ['s.flat', [104, 28], { arc: 40 }], ['d.sit', 72, { flip: 1 }]], [1.7, 'Both of you?', ['s.cross', 28], ['d.sly', 76], ['c.happy', 114]] ] },
]
for (const s of PLOTS) s.cast = [...new Set(s.beats.flatMap((b) => b.slice(2).map(([what]) => what[0])))].filter((who) => who !== 'p')

let plots = [], nextPlot = 0, lastPlot = null
const TOES = PLOTS.find((s) => s.name === 'toes')
/** Is he asleep in AH8, as far as Diana cares? From midnight to 7 AM, by India's clock. */
const isAsleep = (d, now) => d?.state === 'at_ah8' && (now / 3600000 + 5.5) % 24 < 7
/** One of her scenes, in shuffled order. While he sleeps she goes for his toes first, then every other time. By day she does that only when tapped. */
function pickPlot(asleep, tapped = false) {
  if (asleep && lastPlot !== TOES) return lastPlot = TOES
  const allowed = (s) => s !== TOES || (tapped && !asleep)
  if (!plots.some(allowed)) plots = PLOTS.map((s) => [Math.random(), s]).sort((a, b) => a[0] - b[0]).map((x) => x[1])
  return lastPlot = plots.splice(plots.findIndex(allowed), 1)[0]
}
/** Is it her turn? Only between 18 and 35 seconds before Curie's next scene, which is long enough for any of hers. */
const canStrike = (d, now) => d?.state === 'at_ah8' && stillFor(d) > HUNGRY_AFTER && now >= nextPlot && nextScene - now > 18000 && nextScene - now < 35000
/** Plays one of her scenes, then puts Curie's next scene back to when it was due. */
function playPlot(tapped = false) {
  if (scene) return
  const s = pickPlot(isAsleep(data, Date.now()), tapped)
  const due = nextScene
  playScene(s)
  if (scene?.s !== s) return                              // his pin is hidden, or this phone wants less motion
  const mine = scene, pin = (name) => document.querySelector(`.cat[aria-label^="${name} "]`)
  const show = (diana, curie) => { pin('Diana')?.style.setProperty('visibility', diana); if (!s.cast.includes('c')) pin('Curie')?.style.setProperty('visibility', curie) }
  show('hidden', 'visible')                               // she can't be in two places, and Curie stays where she is
  const wait = () => {
    if (scene === mine) return requestAnimationFrame(wait)
    show('', ''); nextScene = Math.max(due, Date.now() + 10000); nextPlot = Date.now() + 90000
  }
  requestAnimationFrame(wait)
}
setInterval(() => {
  if (scene || !quiet() || !canStrike(data, Date.now())) return
  const x = (him.px - cam.x) * cam.z, y = (him.py - cam.y) * cam.z
  if (Math.abs(x) < screen_.clientWidth / 2 && Math.abs(y) < screen_.clientHeight / 2) playPlot()
}, 2000)
