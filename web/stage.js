// Curie and Lil Bro act out short scenes on the map, where his pin is. If he hasn't moved for an hour, she may eat him.
// A scene is a list of beats: [seconds, word, ...actors]. An actor is [who.pose, x, options]; s is Lil Bro, c is Curie and p is a prop.
// A number, or [from, to] to move during the beat: x, h (height above the ground) and s (size). arc: a jump. spin: quarter turns. shake: trembles.
const STAGE_W = 150, STAGE_H = 92, GROUND = 89
const PROPS = {
  note: ['..pp', '..p.', '..p.', 'pp..', 'pp..'], heart: ['.p.p.', 'ppppp', '.ppp.', '..p..'], z: ['wwww', '..w.', '.w..', 'wwww'], star: ['..y..', 'yyyyy', '.yyy.', '.y.y.'],
  dot: ['.rr.', 'rrrr', 'rrrr', '.rr.'], leaf: ['.gg', 'ggg', 'g..'], dust: ['.d.d.', 'ddddd'], fish: ['..bbb..b', '.bbbbbbb', 'bwbbbbb.', '.bbbbbbb', '..bbb..b'], ask: ['.ww.', 'w..w', '..w.', '....', '..w.'],
}
const PROP_COLOURS = { p: '#f0509a', w: '#fffaf0', y: '#ffd24a', r: '#ff2a2a', g: '#3f8f3c', d: '#e8dcc0', b: '#4c9be0' }
const float = (name, x, n = 3) => Array.from({ length: n }, (_, i) => [`p.${name}`, [x + i * 13, x + i * 13 + (i % 2 ? 6 : -6)], { h: [34 + i * 5, 62 + i * 7] }])
const SCENES = [
  { name: 'pounce', eats: true, line: 'He sat still too long. Curie noticed.', beats: [
    [1.7, '', ['s.phone', 46], ['c.stalk', [172, 104]]], [1, '', ['s.phone', 46], ['c.crouch', 104, { shake: 1 }]], [.4, '', ['s.scared', 46], ['c.leap', [104, 62], { arc: 24 }]],
    [.6, 'GULP', ['c.open', 56, { s: [1.3, 2] }], ['s.upside', 56, { h: [58, 22], s: [1, .3] }]], [1.3, 'nom nom', ['c.chew', 56, { s: [2, 1.4] }]], [1.4, 'Let me out', ['c.bulge', 56, { s: 1.4 }]],
    [1.1, '', ['c.full', 56, { s: 1.4 }]], [.6, 'BURP', ['c.burp', 56, { s: [1.4, 1.1] }], ['s.flat', [62, 116], { arc: 34 }]], [1.2, '', ['c.happy', 56], ['s.flat', 116]], [1.2, 'Rude', ['c.lick', 56], ['s.cross', 116]] ] },
  { name: 'slurp', eats: true, line: 'Curie thinks he is maggi.', beats: [
    [1.3, '', ['s.sit', 62], ['c.sit', 108]], [1, '', ['s.sit', 62], ['c.lick', 108], ['p.heart', 108, { h: [34, 50] }]], [.5, '', ['s.scared', 62, { shake: 1 }], ['c.open', [108, 74], { s: [1, 1.7] }]],
    [2, 'sluuurp', ['c.open', 74, { s: 1.7 }], ['s.legs', 75, { h: [15, -4], s: 1 }]], [1, 'gulp', ['c.chew', 74, { s: 1.7 }]], [1.5, '', ['c.happy', 74, { s: [1.7, 1.3] }], ...float('heart', 58)],
    [.7, 'Ptoo', ['c.burp', 74, { s: 1.2 }], ['s.upside', [74, 122], { arc: 40, spin: 1 }]], [1.4, 'Needs salt', ['c.lick', 70], ['s.stand', 122, { shake: 1 }]] ] },
  { name: 'giant', eats: true, line: 'Who has been feeding Curie?', beats: [
    [1.2, '', ['c.sit', 102, { s: .8 }], ['s.hold', 58], ['p.fish', [80, 96], { h: 12 }]], [.7, 'nom', ['c.chew', 102, { s: [.8, 1.3] }], ['s.joy', 58]], [.7, 'nom', ['c.chew', 100, { s: [1.3, 1.9] }], ['s.stand', 52]],
    [.8, 'NOM', ['c.chew', 96, { s: [1.9, 2.8] }], ['s.scared', 34]], [1.1, 'uh oh', ['c.angry', 96, { s: 2.8 }], ['s.scared', 28, { shake: 1 }]], [.6, 'GULP', ['c.open', [96, 74], { s: 2.8 }], ['s.upside', [28, 74], { h: [10, 34], s: [1, .3], spin: 1 }]],
    [1.6, '', ['c.bulge', 74, { s: 2.6 }]], [.8, 'BUUURP', ['c.burp', 74, { s: [2.8, 1] }], ['s.joy', [74, 28], { arc: 44, spin: 1 }], ['p.dust', [74, 130], { h: 20 }], ['p.dust', [74, 110], { h: 40 }]], [1.4, 'Never again', ['c.blink', 88], ['s.cross', 34]] ] },
  { name: 'vacuum', eats: true, line: 'Curie breathed in. That was all.', beats: [
    [1.1, '', ['s.think', 34], ['c.sit', 108]], [1.8, 'hhhhhh', ['c.open', 108, { s: 1.5 }], ['s.scared', [34, 52], { shake: 1 }], ['p.leaf', [6, 100], { h: [50, 28] }], ['p.leaf', [0, 104], { h: [14, 28] }], ['p.dust', [20, 104], { h: [66, 30] }]],
    [.7, 'AAAA', ['c.open', 108, { s: 1.6 }], ['s.flat', [52, 108], { h: [10, 26], s: [1, .3] }]], [1.2, 'hic', ['c.full', 106, { s: 1.4 }]], [1.2, 'hic', ['c.bulge', 106, { s: 1.4 }]],
    [.7, 'POP', ['c.shock', 106, { s: 1.4 }], ['s.head', 104, { h: [20, 44] }]], [1.5, 'Hello', ['c.blink', 106, { s: 1.2 }], ['s.sit', 104, { h: 30 }]] ] },
  { name: 'parcel', eats: true, line: 'A parcel for him. It has whiskers.', beats: [
    [1.5, '', ['c.shutbox', 98], ['s.walk', [-10, 52]]], [1.1, 'For me?', ['c.shutbox', 98, { shake: 1 }], ['s.point', 56]], [.5, 'Boo', ['c.box', 98, { s: [1, 1.3] }], ['s.scared', 54]],
    [.6, 'GULP', ['c.open', [98, 78], { s: 1.9 }], ['s.upside', [54, 78], { h: [20, 24], s: [1, .3] }]], [1.8, 'mmf mmf', ['c.shutbox', 90, { shake: 1, s: 1.2 }]], [.7, '', ['c.box', 90], ['s.flat', [90, 34], { arc: 36 }]],
    [1.5, 'Return to sender', ['c.box', 90], ['s.flat', 34], ['p.star', [26, 42], { h: 26 }], ['p.star', [44, 28], { h: 30 }]] ] },
  { name: 'horse', line: 'Campus cab, two minutes away.', beats: [
    [1.2, '', ['c.sit', 96], ['s.joy', 46]], [.5, 'Hop on', ['c.walk', 96], ['s.joy', [46, 100], { h: [0, 18], arc: 20 }]], [2.2, 'Giddy up', ['c.walk', [96, 48]], ['s.sit', [100, 52], { h: 17 }], ['p.dust', [122, 74], { h: 0 }]],
    [.9, '', ['c.lie', 48], ['s.sit', 52, { h: 11 }]], [1.5, 'She is done', ['c.sleep', 48], ['s.think', 52, { h: 12 }], ['p.z', [28, 20], { h: [28, 48] }]], [1.3, '', ['c.sleep', 48], ['s.push', [104, 100], { flip: 1 }]] ] },
  { name: 'bowling', line: 'Strike.', beats: [
    [1.1, '', ['s.phone', 44], ['c.sit', 124]], [.6, '', ['s.phone', 44], ['c.roll', 124, { shake: 1 }]], [.8, '', ['s.scared', 44], ['c.roll', [124, 60]], ['p.dust', [140, 84], { h: 0 }]],
    [.8, 'STRIKE', ['s.squash', 44], ['c.roll', [60, -24]]], [1.1, '', ['s.squash', 44], ['p.star', [34, 54], { h: 16 }], ['p.star', [56, 36], { h: 20 }]], [.4, 'pop', ['s.stand', 44, { arc: 14 }]], [1.5, 'Again?', ['s.cross', 44], ['c.walk', [176, 108]]] ] },
  { name: 'trampoline', line: 'The softest bounce in Goa.', beats: [
    [.9, '', ['c.lie', 76], ['s.joy', 20]], [.7, '', ['c.flop', 76], ['s.joy', [20, 74], { h: [0, 16], arc: 26 }]], [.8, 'boing', ['c.flop', 76, { shake: 1 }], ['s.joy', 74, { h: 14, arc: 24 }]], [.9, 'BOING', ['c.flop', 76, { shake: 1 }], ['s.upside', 74, { h: 14, arc: 32, spin: 1 }]],
    [1, 'BOOOING', ['c.flop', 76, { shake: 1 }], ['s.joy', 74, { h: 14, arc: 44, spin: 1 }]], [.7, '', ['c.angry', 76], ['s.joy', [74, 124], { h: [30, 0], arc: 16 }]], [1.4, 'Closed', ['c.angry', 76], ['s.stand', 124]] ] },
  { name: 'move', line: 'He asked her nicely.', beats: [
    [1.1, '', ['c.back', 92], ['s.stand', 40]], [2, 'Hnnng', ['s.push', [56, 58], { shake: 1 }], ['c.back', 92]], [1.1, '', ['s.shut', 50], ['c.back', 92], ['p.ask', 92, { h: 36 }]], [.7, '', ['s.scared', 50], ['c.leap', [92, 50], { h: [0, 34], arc: 18 }]],
    [.3, 'THUD', ['s.squash', 50], ['c.happy', 50, { h: [30, 4], s: 1.3 }], ['p.dust', [50, 100], { h: 2 }], ['p.dust', [50, 0], { h: 2 }]], [1.9, 'Help', ['s.squash', 50], ['c.lick', 50, { h: 4, s: 1.3 }]], [1.2, '', ['c.sleep', 50, { h: 4, s: 1.3 }], ['s.squash', 50], ['p.z', [28, 18], { h: [38, 60] }]] ] },
  { name: 'dance', line: 'Curie knows this song.', beats: [
    [1.4, '', ['s.dance', 46], ['c.sit', 102], ...float('note', 30)], [1.4, '', ['s.dance', 46], ['c.happy', 102, { shake: 1 }], ...float('note', 84)], [1.4, '', ['c.walk', [46, 102], { flip: 1 }], ['s.dance', [102, 46]], ...float('note', 60)],
    [.9, '', ['s.joy', 46, { arc: 18 }], ['c.leap', 102, { arc: 14 }], ...float('star', 60)], [.3, 'THUD', ['s.scared', 46, { h: [0, 8] }], ['c.happy', 102, { s: [1.3, 1] }]], [1.5, 'Ten out of ten', ['s.joy', 46], ['c.love', 102], ...float('heart', 90)] ] },
  { name: 'laser', line: 'Red dot. No thoughts.', beats: [
    [1.2, '', ['s.point', 28], ['p.dot', [50, 66], { h: 0 }], ['c.shock', 118]], [.9, '', ['s.point', 28], ['p.dot', [66, 100], { h: 0 }], ['c.crouch', 122, { shake: 1 }]], [.9, '', ['s.joy', 28], ['p.dot', [100, 40], { h: 0 }], ['c.stalk', [122, 64]]],
    [.6, 'uh oh', ['s.scared', 28], ['p.dot', 28, { h: 18 }], ['c.crouch', 66, { shake: 1 }]], [.4, '', ['s.scared', 28], ['p.dot', 28, { h: 18 }], ['c.leap', [66, 30], { arc: 26 }]], [.4, 'SPLAT', ['s.squash', 30], ['c.lie', 32, { h: 5, s: 1.2 }], ['p.dust', [40, 90], { h: 2 }]], [1.7, 'Got it', ['s.squash', 30], ['c.love', 32, { h: 4 }]] ] },
  { name: 'pillow', line: 'Memory foam, but it purrs.', beats: [
    [1.2, '', ['c.lie', 86], ['s.shut', 38]], [.8, '', ['c.lie', 86], ['s.shut', [38, 60]]], [3, '', ['s.flat', 56, { h: 2, flip: 1 }], ['c.sleep', 92], ['p.z', [52, 42], { h: [34, 64] }], ['p.z', [76, 68], { h: [26, 52] }]],
    [1.1, 'prrrrr', ['s.flat', 56, { h: 2, flip: 1 }], ['c.sleep', 92, { shake: 1 }], ['p.heart', [92, 98], { h: [30, 54] }]], [1.6, 'Five more minutes', ['s.flat', 56, { h: 2, flip: 1 }], ['c.love', 100]] ] },
]

let scene = null, nextScene = Date.now() + 14000, queue = [], ate = false
const sheets = {}, SHEETS = { c: ['curie', 42, 30], s: ['small', 46, 44] }       // each picture, and the size of its frames
const picture = (who) => (sheets[who] ??= new Promise((done) => { const im = new Image(); im.onload = () => done(im); im.onerror = () => done(null); im.src = `sprites/act-${SHEETS[who][0]}.png` }))
const between = (v, t, normal) => (v === undefined ? normal : Array.isArray(v) ? v[0] + (v[1] - v[0]) * t : v)
/** Draws one moment of a scene. */
function drawBeat(g, art, beat, t, clock) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, STAGE_W, STAGE_H)
  for (const [what, x, o = {}] of beat.slice(2)) {
    const [who, pose] = what.split('.'), h = between(o.h, t, 0) + (o.arc ?? 0) * 4 * t * (1 - t), size = between(o.s, t, 1), px = Math.round(between(x, t)) + (o.shake ? Math.floor(clock * 14) % 2 : 0)
    if (who === 'p') {
      const rows = PROPS[pose], left = px - (rows[0].length >> 1), top = GROUND - Math.round(h) - rows.length
      rows.forEach((row, y) => [...row].forEach((ch, i) => { if (ch !== '.') { g.fillStyle = PROP_COLOURS[ch]; g.fillRect(left + i, top + y, 1, 1) } })); continue
    }
    const [first, n] = POSES[who][pose], [, w, tall] = SHEETS[who], frame = first + Math.floor(clock * (pose === 'sleep' ? 2 : pose === 'roll' ? 10 : 6)) % n
    g.save(); g.translate(px, GROUND - Math.round(h)); g.scale(o.flip ? -size : size, size)
    if (o.spin) { g.translate(0, -tall / 2); g.rotate(Math.floor(clock * 9) * Math.PI / 2); g.translate(0, tall / 2) }
    g.drawImage(art[who], frame * w, 0, w, tall, -w / 2, -tall, w, tall); g.restore()
  }
}
/** A scene in shuffled order, so none repeats until all have played. She only eats him when he has sat still. */
function pickScene(hungry) {
  if (hungry && !ate) { ate = true; const meals = SCENES.filter((s) => s.eats); return meals[Math.floor(Math.random() * meals.length)] }
  const allowed = (s) => hungry || !s.eats
  if (!queue.some(allowed)) queue = SCENES.map((s) => [Math.random(), s]).sort((a, b) => a[0] - b[0]).map((x) => x[1])
  return queue.splice(queue.findIndex(allowed), 1)[0]
}
/** How long he has been at this one place, in seconds. 0 when he is just walking about. */
const stillFor = (d) => (d?.since && (d.state === 'at_ah8' || d.state === 'at_home' || d.place) ? Date.now() / 1000 - d.since : 0)
const HUNGRY_AFTER = 3600
async function playScene(s) {
  if (scene || calm || him.el.hidden) return
  const mine = scene = { s }, art = {}
  for (const who of new Set(['c', 's', ...s.cast ?? []])) art[who] = await picture(who)
  if (scene !== mine) return
  if (Object.values(art).includes(null)) { scene = null; return }
  const el = Object.assign(document.createElement('div'), { className: 'stage' }), c = Object.assign(document.createElement('canvas'), { width: STAGE_W, height: STAGE_H }), say = document.createElement('b')
  el.append(c, say); $('pins').append(el); mine.el = el
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false
  screen_.classList.add('acting'); toast(s.line, 3200)
  const starts = []; let long = 0
  for (const [sec] of s.beats) { starts.push(long); long += sec }
  let begun = 0, last = -1, at = -1
  const step = (now) => {
    if (scene !== mine) return
    begun ||= now
    const clock = (now - begun) / 1000
    if (clock >= long) { nextScene = Date.now() + 45000 + Math.random() * 60000; return endScene() }
    el.style.translate = `${him.px * cam.z}px ${him.py * cam.z}px`
    if (clock - last > .05) {
      last = clock
      const i = starts.findLastIndex((t) => t <= clock)
      if (i !== at) {
        at = i; say.textContent = s.beats[i][1]; say.hidden = !s.beats[i][1]
        if (/GULP|THUD|SPLAT|STRIKE|slurp|CRASH/.test(s.beats[i][1])) { tune('thud'); screen_.classList.remove('thud'); void screen_.offsetWidth; screen_.classList.add('thud') } else if (/BU+RP|Ptoo|POP|boing/i.test(s.beats[i][1])) tune('burp')
      }
      drawBeat(g, art, s.beats[i], (clock - starts[i]) / s.beats[i][0], clock)
    }
    requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
function endScene() {
  if (!scene) return
  scene.el?.remove(); scene = null; screen_.classList.remove('acting')
}
/** Is the map open, with nothing over it and nobody touching it? */
const quiet = () => data && stop < 0 && !calm && !document.hidden && !him.el.hidden && !fingers.size && [...document.querySelectorAll('.crt, .cam, .tip')].every((e) => e.hidden)
setInterval(() => {
  if (scene || Date.now() < nextScene || !quiet()) return
  const x = (him.px - cam.x) * cam.z, y = (him.py - cam.y) * cam.z
  if (Math.abs(x) < screen_.clientWidth / 2 && Math.abs(y) < screen_.clientHeight / 2) playScene(pickScene(stillFor(data) > HUNGRY_AFTER))
}, 2000)
