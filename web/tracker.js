// The tracker screen. Everything about him comes from STATUS_URL, after the group passcode.
const LOCAL = location.hostname === 'localhost'
const STATUS_URL = LOCAL ? '/status' : CONFIG.server + '/status'
const NAME = CONFIG.name
const $ = (id) => document.getElementById(id)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---------- Pixel art. His animations are the strips in sprites/. ---------- */
const INK = '#0b0f33'
/** Plays one of his animations in an element. The small ones have no background. */
function play(el, name, small = '') {
  if (el.dataset.scene === name) return
  el.dataset.scene = name
  el.style.backgroundImage = `url(sprites/${small}${name}.png)`
  el.style.setProperty('--time', 8 / SPRITES[name] + 's')
}
let small = 'waiting'
/** The small one stands on the banner and in his map pin. */
function playSmall(name) { small = name; document.querySelectorAll('.mini').forEach((el) => play(el, name, 'mini-')) }
/** Starts all his animations on the same beat, so the small one mirrors the big one. */
const inStep = () => document.querySelectorAll('.sprite').forEach((el) => el.getAnimations().forEach((a) => { a.startTime = 0 }))
const ICONS = {
  card: ['XXXXXXXXX', 'X.......X', 'X.X.XXX.X', 'XXXX....X', 'X.X.XXX.X', 'X.......X', 'XXXXXXXXX'],
  sound: ['...X.....', '..XX..X..', 'XXXX.X.X.', 'XXXX...X.', 'XXXX.X.X.', '..XX..X..', '...X.....'],
  bed: ['.........', 'X........', 'X.XX.....', 'X.XXXXXXX', 'XXXXXXXXX', 'X.......X', 'X.......X'],
  food: ['..X..X...', '...X..X..', '..X..X...', '.........', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..'],
  home: ['....X....', '...XXX...', '..XXXXX..', '.XXXXXXX.', '..XX.XX..', '..XX.XX..', '..XX.XX..'],
  book: ['.........', 'XXXX.XXXX', 'X..X.X..X', 'X..XXX..X', 'X..X.X..X', 'XXXXXXXXX', '....X....'],
  near: ['....X....', '..XXXXX..', '.XXXXXXX.', '.XXXXXXX.', '.XXXXXXX.', 'XXXXXXXXX', '...XXX...'],
  where: ['..XXXXX..', '.XX...XX.', '.XX...XX.', '..XXXXX..', '...XXX...', '....X....', '....X....'],
  ball: ['..XXXXX..', '.X..X..X.', 'X.X.X.X.X', 'XXXXXXXXX', 'X.X.X.X.X', '.X..X..X.', '..XXXXX..'],
}
/** Draws a small icon from rows of letters. */
function drawIcon(rows, scale) {
  const c = document.createElement('canvas'), g = c.getContext('2d')
  c.width = rows[0].length; c.height = rows.length
  c.style.width = c.width * scale + 'px'; c.style.height = c.height * scale + 'px'
  g.fillStyle = INK
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') g.fillRect(x, y, 1, 1) }))
  return c
}
/** A round pixel coin with a black icon. */
function coin(fill, light, icon) {
  const c = document.createElement('canvas'), n = 17, g = c.getContext('2d')
  c.width = c.height = n; c.style.width = c.style.height = '34px'
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const d = Math.hypot(x - 8, y - 8)
    if (d > 8.4) continue
    g.fillStyle = d > 7.2 ? INK : d > 5.9 && x + y < 15 ? light : fill
    g.fillRect(x, y, 1, 1)
  }
  icon.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch !== '.') { g.fillStyle = INK; g.fillRect(x + Math.floor((n - row.length) / 2), y + Math.floor((n - icon.length) / 2), 1, 1) }
  }))
  return c
}

/* ---------- The campus, redrawn as pixels ---------- */
const M = 1 // metres per pixel
const PAINT = { k: '#1f4a2c', g: '#3f8f3c', l: '#7fc95a', d: '#2f7136', t: '#a8693a', T: '#6e3f2a', s: '#4f9a3f', p: '#f0509a', P: '#b52f74', y: '#ffe27a', r: '#d8412f', b: '#2b56c4', w: '#fffaf0', o: '#3a2430', c: '#8fdcd2' }
const PALM = ['...kk.kk...', '.kllgkllgk.', 'klggglggglk', 'kgkdglgdkgk', 'kk.kgtgk.kk', 'kg.kdtdk.gk', '.k..kt..k..', '.....t.....', '.....tT....', '....tT.....', '....tT.....', '...sTTss...']
const TREE = ['...kkkkk...', '.kkllllgkk.', '.klllggggk.', 'kllgggglggk', 'klggglggggk', 'kgglggggddk', 'kggggggdddk', '.kdgggdddk.', '..kkdddkk..', '....kTk....', '...sTTss...']
const FLOWERS = ['.p...p.', 'pyp.pyp', '.P.p.P.', '..pyp..', 's..P..s']
const BOAT = ['......o.......', '......ow......', '......oww.....', '......owww....', '......o.......', 'oo....o.....oo', 'orrrrrrrrrrrro', '.obbbbbbbbbbo.', '..owwwwwwwwo..', '.cccccccccccc.']
const W = Math.ceil(CAMPUS.w / M), H = Math.ceil(CAMPUS.h / M)
function drawMap() {
  const work = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = work.getContext('2d', { willReadFrequently: true })
  const mask = (d, line = 0) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.scale(1 / M, 1 / M)
    g.lineWidth = line * M; g.lineJoin = g.lineCap = 'round'
    if (line) g.stroke(new Path2D(d)); else g.fill(new Path2D(d), 'evenodd')
    const a = g.getImageData(0, 0, W, H).data
    return (i) => a[i * 4 + 3] > 110
  }
  const land = mask(CAMPUS.land), beach = mask(CAMPUS.land, 19), foam = mask(CAMPUS.land, 24), shallow = mask(CAMPUS.land, 54)
  const green = mask(CAMPUS.green), water = mask(CAMPUS.water)
  const roadEdge = mask(CAMPUS.roads, 14), road = mask(CAMPUS.roads, 10), laneEdge = mask(CAMPUS.lanes, 9), lane = mask(CAMPUS.lanes, 7), foot = mask(CAMPUS.paths, 3)
  const built = mask(CAMPUS.buildings), ah8 = mask(CAMPUS.ah8)
  // Each building's number, so its walls are one colour all the way round.
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.scale(1 / M, 1 / M)
  CAMPUS.buildings.split('M').slice(1).forEach((d, i) => { g.fillStyle = `rgb(${(i % 4) * 60 + 30},0,0)`; g.fill(new Path2D('M' + d)) })
  const number = g.getImageData(0, 0, W, H).data
  const C = Object.fromEntries(Object.entries({
    sea: '#1c8c9e', wave: '#37a9b4', shallow: '#4cc3bf', foam: '#effff6', sand: '#f7dfa0', grain: '#e4c17c',
    grass: '#6cb64a', tuft: '#4f9a3f', blade: '#8fd062', shade: '#3f8038', pitch: '#93d160', stripe: '#83c353',
    curb: '#f3e6c4', road: '#8d8794', lane: '#e2a066', edge: '#b4603c', foot: '#d98d58',
    roof: '#d8572f', course: '#b9432b', ridge: '#f58a55', line: '#5a1f26', plinth: '#9c4630', window: '#27406f',
    hot: '#2b56c4', hotCourse: '#2146a5', hotRidge: '#ffffff', hotLine: '#14235e',
    puddle: '#6fa9c4', glint: '#d8f0f6',
  }).map(([k, v]) => [k, graded(rgb(v), k)]))
  const WALLS = ['#f7c948', '#8fc7e8', '#f4a6b0', '#fbf3dc'].map((c) => graded(rgb(c)))      // the painted houses of Fontainhas
  const dark = sky.phase === 'night', LIT = Object.assign([255, 214, 92], { day: [255, 214, 92] }), OFF = graded([24, 32, 62])
  const chance = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n) }
  const img = new ImageData(W, H), px = img.data
  const rim = (m, i) => !m(i - 1) || !m(i + 1) || !m(i - W) || !m(i + W)
  /** How far each spot is below a roof, if it is on a wall that faces the viewer. Worked out once, from the top down. */
  const below = (m, tall) => {
    const far = new Uint8Array(W * H)
    for (let i = W; i < W * H; i++) { const k = m(i - W) ? 1 : far[i - W] && far[i - W] + 1; far[i] = k > tall ? 0 : k }
    return far
  }
  const under = below(built, 11), underAh8 = below(ah8, 14)
  // After dark some windows are lit. AH8's all are while he is in, and none while he is out.
  const wall = (k, tall, x, paint, lamp) => k === 1 ? C.line : k === tall ? C.shade : k === tall - 1 ? C.plinth : k > 2 && k < tall - 2 && x % 6 < 2 ? lamp ? LIT : C.window : paint
  const homely = { night: .5, dawn: .15, sunset: .3 }[sky.phase] ?? 0
  const lamps = []
  if (dark) for (let gy = 0; gy * 44 < H; gy++) for (let gx = 0; gx * 44 < W; gx++) {
    search: for (let y = gy * 44; y < Math.min(H, gy * 44 + 44); y += 2) for (let x = gx * 44; x < Math.min(W, gx * 44 + 44); x += 2) {
      const i = y * W + x
      if ((roadEdge(i) || laneEdge(i)) && !road(i) && !lane(i) && !built(i) && !under[i] && !underAh8[i] && land(i)) { lamps.push([x, y]); break search }
    }
  }
  const light = dark ? new Float32Array(W * H) : null
  const shine = (x, y, far, power) => {
    for (let b = Math.max(0, y - far); b < Math.min(H, y + far); b++) for (let a = Math.max(0, x - far); a < Math.min(W, x + far); a++) {
      const n = power * (1 - Math.hypot(a - x, b - y) / far)
      if (n > light[b * W + a]) light[b * W + a] = Math.ceil(n * 4) / 4 * power         // four steps of light, not a smooth blur
    }
  }
  if (dark) for (const [x, y] of lamps) shine(x, y, 15, .6)
  if (dark && sky.lit) for (let i = 0; i < W * H; i += 5) if (underAh8[i] === 11) shine(i % W, (i / W | 0) + 4, 16, .8)
  const put = (i, c) => {
    const n = light ? light[i] : 0
    for (let k = 0; k < 3; k++) px[i * 4 + k] = n && c.day ? c[k] + (c.day[k] * WARM[k] - c[k]) * n : c[k]
    px[i * 4 + 3] = 255
  }
  /** Rain collects in the same hollows each time. */
  const puddle = (x, y, often) => {
    const gy = (y / 8) | 0; x += Math.floor(chance(gy, 7) * 13)
    const gx = (x / 13) | 0
    if (chance(gx + 3, gy + 5) > often) return 0
    const n = ((x - gx * 13 - 6) / (3 + chance(gy, gx) * 3)) ** 2 + ((y - gy * 8 - 4) / 2.2) ** 2
    return n < 1 ? (y - gy * 8 === 2 || (x + y) % 7 === 0 && n < .3 ? C.glint : C.puddle) : 0
  }
  for (let i = 0; i < W * H; i++) {
    const x = i % W, y = (i / W) | 0, odd = (y >> 3) & 1
    let c = shallow(i) ? C.shallow : C.sea
    // The waves thin out towards the edge of the map, so it has no visible end.
    if ((y % 8 === 0 && (x + odd * 11) % 22 < 5 || y % 8 === 1 && (x + odd * 11 + 1) % 22 < 1) && Math.min(x, y, W - x, H - y) > 90 * chance((x + odd * 11) / 22 | 0, y >> 3)) c = C.wave
    if (foam(i)) c = C.foam
    if (beach(i)) c = (x * 7 + y * 13) % 29 === 0 ? C.grain : C.sand
    if (land(i) && !beach(i)) {
      // The same small tufts over and over, as on an old game's map.
      const tx = (x + odd * 6) % 12, ty = y % 8
      c = ty === 3 && (tx === 2 || tx === 4) || ty === 4 && tx === 3 ? C.tuft : ty === 6 && tx === 9 ? C.blade : C.grass
      if (green(i)) c = rim(green, i) ? C.foam : (x + y) % 16 < 8 ? C.pitch : C.stripe
      if (water(i)) c = C.shallow
      if (foot(i)) c = C.foot
    }
    if (land(i)) {
      if (laneEdge(i)) c = C.edge
      if (roadEdge(i)) c = C.curb
      if (lane(i)) c = (x * 5 + y * 11) % 37 === 0 ? C.edge : C.lane
      if (road(i)) c = C.road
      if (sky.rain && (lane(i) || road(i) || green(i))) c = puddle(x, y, green(i) && !lane(i) && !road(i) ? .13 : .5) || c
      const k = under[i], h = underAh8[i]
      if (k) c = wall(k, 11, x, WALLS[Math.min(3, Math.floor(number[(i - W * (k + 2)) * 4] / 60))], homely && chance((x / 6) | 0, y - k) < homely)
      if (h) c = dark && !sky.lit && h > 2 && h < 12 && x % 6 < 2 ? OFF : wall(h, 14, x, WALLS[0], homely && sky.lit)
      const course = y % 4 === 0 || (x + (y >> 2 & 1) * 2) % 4 === 0 && y % 4 === 1
      if (built(i)) c = rim(built, i) ? C.line : !built(i - W * 2) ? C.ridge : course ? C.course : C.roof
      if (ah8(i)) c = rim(ah8, i) ? C.hotLine : !ah8(i - W * 2) || !ah8(i + W * 2) || !ah8(i - 2) || !ah8(i + 2) ? C.hotRidge : course ? C.hotCourse : C.hot
    }
    put(i, c)
  }
  // Trees, flowers and boats, only where nothing real is in the way.
  const paint = Object.fromEntries(Object.entries(PAINT).map(([k, v]) => [k, graded(rgb(v))]))
  const stamp = (rows, x, y) => rows.forEach((row, dy) => [...row].forEach((ch, dx) => {
    const c = paint[ch], px = x + dx - (row.length >> 1), py = y + dy - rows.length + 1
    if (c && px >= 0 && py >= 0 && px < W && py < H) put(py * W + px, c)
  }))
  const busy = (i) => !land(i) || beach(i) || green(i) || roadEdge(i) || laneEdge(i) || foot(i) || built(i) || ah8(i) || under[i] || underAh8[i]
  const free = (x, y, w, h) => { for (let b = 0; b <= h; b += 2) for (let a = -w; a <= w; a += 2) if (x + a < 0 || x + a >= W || y - b < 0 || busy((y - b) * W + x + a)) return false; return true }
  for (let gy = 1; gy * 9 < H; gy++) for (let gx = 1; gx * 11 < W; gx++) {
    const x = gx * 11 + (gy & 1) * 5, y = gy * 9, luck = chance(gx, gy), grove = Math.sin(gx * .55 + 1) * Math.cos(gy * .43) + Math.sin(gx * .21 - gy * .3)
    if (luck < .28 + grove * .3 && free(x, y, 6, 13)) stamp(chance(gy, gx) < .45 ? PALM : TREE, x, y)
    else if (luck > .93 && free(x, y, 4, 6)) stamp(FLOWERS, x, y)
  }
  for (let gy = 1; gy * 90 < H; gy++) for (let gx = 0; gx * 120 < W; gx++) {
    const x = gx * 120 + 40 + Math.floor(chance(gx, gy) * 50), y = gy * 90 + Math.floor(chance(gy, gx) * 40), i = y * W + x
    if (chance(gx + 9, gy) < .4 && x < W - 14 && y < H && ![0, -14, 14, -W * 12].some((d) => foam(i + d) || land(i + d))) stamp(BOAT, x, y)
  }
  for (const [x, y] of lamps) for (let k = 0; k < 8; k++) if (y - k >= 0) img.data.set(k > 5 ? [255, 240, 170, 255] : [38, 30, 52, 255], ((y - k) * W + x) * 4)
  const map = $('map'); map.width = W; map.height = H
  map.getContext('2d').putImageData(img, 0, 0)
  screen_.style.background = `rgb(${C.sea.map(Math.round)})`
  drawn = sky.phase + sky.rain + (dark && sky.lit)
  if (place.HOME) drawTower(place.HOME)
}
let drawn = ''
/** Draws the map again if the light, the rain or his window has changed. */
function lookUp() {
  sky.phase = phaseAt(Date.now())
  if (drawn !== sky.phase + sky.rain + (sky.phase === 'night' && sky.lit)) drawMap()
}

/* ---------- Camera ---------- */
const place = Object.fromEntries(CAMPUS.places.map((p) => [p.text, { ...p, px: p.x / M, py: p.y / M }]))
const AH8 = place.AH8
const cam = { x: AH8.px, y: AH8.py, z: 2 }
let spots = [], job = 0
const minZoom = () => Math.max(.32, Math.min(screen_.clientWidth / W, screen_.clientHeight / H))
const screen_ = $('screen')
const MAX_ZOOM = 4, clampZoom = (z) => Math.max(minZoom(), Math.min(MAX_ZOOM, z))
let queued = 0, drawnZoom = 0
/** Asks for the map to be drawn, once per screen refresh however often it is called. */
function applyCam() { queued ||= requestAnimationFrame(drawCam) }
function drawCam() {
  queued = 0
  cam.x = Math.max(0, Math.min(W, cam.x)); cam.y = Math.max(0, Math.min(H, cam.y))
  const sharp = (v) => Math.round(v * devicePixelRatio) / devicePixelRatio
  $('world').style.transform = `translate3d(${sharp(screen_.clientWidth / 2 - cam.x * cam.z)}px, ${sharp(screen_.clientHeight / 2 - cam.y * cam.z)}px, 0)`
  const zoomed = drawnZoom !== cam.z                      // the pins move with the map, so they only need placing after a zoom
  if (zoomed) { $('map').style.transform = `scale(${cam.z})`; $('pins').classList.toggle('far', cam.z < 1.2); drawnZoom = cam.z }
  for (const s of spots) if (zoomed || s === him || s === me) s.el.style.translate = `${s.px * cam.z}px ${s.py * cam.z}px`
  drawFx()
}
/** Calls paint(0 to 1, milliseconds) on every screen refresh. Resolves to false if a newer move took over. */
function animate(ms, paint) {
  const mine = ++job
  if (calm) { paint(1, ms); applyCam(); return Promise.resolve(true) }
  return new Promise((done) => {
    let start = 0
    const next = (now) => {
      if (mine !== job) return done(false)
      start ||= now
      const t = Math.min(1, (now - start) / ms)
      paint(t, now - start); applyCam()
      if (t < 1) requestAnimationFrame(next); else done(true)
    }
    requestAnimationFrame(next)
  })
}
/** Flies the map somewhere. Short moves start at once and settle softly; long ones also start softly. */
function glide(to, ms) {
  const from = { ...cam }, end = { ...cam, ...to }
  return animate(ms, (t) => {
    const e = ms < 800 ? 1 - (1 - t) ** 3 : t * t * t * (t * (t * 6 - 15) + 10)
    cam.z = from.z * (end.z / from.z) ** e
    // While zooming, the sideways movement keeps pace with the zoom, so the target never swings about.
    const k = Math.abs(end.z / from.z - 1) < .01 ? e : (1 / from.z - 1 / cam.z) / (1 / from.z - 1 / end.z)
    cam.x = from.x + (end.x - from.x) * k; cam.y = from.y + (end.y - from.y) * k
  })
}
/** Zooms with one point of the screen staying where it is. Measured from the middle of the map. */
function zoomAt(z, x, y) {
  const wx = cam.x + x / cam.z, wy = cam.y + y / cam.z
  cam.z = clampZoom(z); cam.x = wx - x / cam.z; cam.y = wy - y / cam.z
}
const zoomBy = (k, x = 0, y = 0) => { const from = cam.z, to = clampZoom(cam.z * k); return animate(280, (t) => zoomAt(from * (to / from) ** (1 - (1 - t) ** 3), x, y)) }

/* ---------- Pins ---------- */
const COLOURS = { bed: ['#ff6fa5', '#ffd0e0'], food: ['#ffae2b', '#ffe3a1'], ball: ['#5fd6cb', '#d3fff6'], book: ['#e9f1ff', '#ffffff'], home: ['#7fb4ff', '#dcebff'] }
const him = { px: AH8.px, py: AH8.py, kind: 'him', el: Object.assign(document.createElement('div'), { className: 'pin him' }) }
/** The friend's own dot, only on their own screen. */
const me = { px: 0, py: 0, kind: 'me', el: Object.assign(document.createElement('div'), { className: 'pin me', hidden: true }) }
function buildPins() {
  endScene()                                             // it stands among the pins
  spots = Object.values(place).map((p, i) => {
    const pin = p.kind !== 'label'
    const el = document.createElement(pin ? 'button' : 'div')
    el.className = pin ? 'pin' : 'tag'
    if (pin) {
      el.append(coin(...COLOURS[p.kind], ICONS[p.kind]), Object.assign(document.createElement('span'), { textContent: p.text }))
      el.style.setProperty('--d', (i % 10) * .06 + 's')
      el.onclick = () => glide({ x: p.px, y: p.py, z: Math.max(cam.z, 2) }, 400)
    } else el.textContent = p.text
    return { ...p, el }
  })
  spots.push(...catPins())
  him.el.replaceChildren()
  const face = coin('#ffed38', '#ffffff', []); face.style.width = face.style.height = '68px'
  him.el.append(face, Object.assign(document.createElement('i'), { className: 'sprite mini' }), umbrella())
  me.el.replaceChildren(coin('#00e1ff', '#ffffff', []), Object.assign(document.createElement('span'), { textContent: 'YOU' }))
  me.el.firstChild.style.width = me.el.firstChild.style.height = '34px'
  spots.push(him, me)
  $('pins').replaceChildren(...spots.map((s) => s.el)); drawnZoom = 0
  playSmall(small)
}

/* ---------- Statuses ---------- */
const span = (from) => {
  const min = Math.max(0, Math.round((Date.now() / 1000 - from) / 60))
  return min < 60 ? `${min} min` : min < 2880 ? `${Math.floor(min / 60)}h ${min % 60}m` : `${Math.floor(min / 1440)} days`
}
// Each place on campus: its pin on the map, its animation and how to write it.
const PLACES = {
  bdome: ['B DOME', 'bdome', 'B Dome'], nab: ['NAB', 'nab', 'NAB'], dspine: ['D SPINE', 'dspine', 'D Spine'], library: ['LIBRARY', 'library', 'Library'],
  amess: ['A MESS', 'mess', 'A Mess'], cmess: ['C MESS', 'mess', 'C Mess'], dmess: ['D MESS', 'mess', 'D Mess'], shops: ['JV SHETTY', 'shops', 'JV Shetty'], gaja: ['GAJA', 'mess', 'Gaja'],
  sac: ['SAC', 'sac', 'SAC'], basketball: ['BASKETBALL', 'basketball', 'Basketball'], cricket: ['CRICKET', 'cricket', 'Cricket'], football: ['FOOTBALL', 'football', 'Football'],
  hostel: [null, 'confused', 'Another hostel'],
}
/** What the screen says for one answer from the tracker. */
function describe(d) {
  // A phone lying still in AH8 goes quiet, so silence there is not a lost signal.
  const lost = d.seen_at && d.state !== 'at_ah8' && Date.now() / 1000 - d.seen_at > 6 * 3600
  const seen = { head: 'Not at AH8', label: lost ? 'Signal lost' : 'Last seen', lcd: d.seen_at ? span(d.seen_at) : '--:--' }
  const [pin, scene, name] = PLACES[d.place] ?? []
  const spot = pin ? `Location:\n${name}` : "Wrong hostel!\nThis isn't AH8"
  return {
    waiting: { scene: 'waiting', head: 'Waiting', label: 'Last seen', lcd: '--:--', found: 'No report from\nhis phone yet' },
    ghost: { scene: 'ghost', head: 'Ghost mode', label: 'Tracking', lcd: 'Paused', found: 'Ghost mode is on' },
    at_ah8: { scene: 'ah8', head: 'At AH8', at: 'AH8', label: 'Here for', lcd: d.since ? span(d.since) : '--:--', found: 'Location:\nAH8' },
    at_home: { ...seen, scene: 'home', at: place.HOME && 'HOME', found: "He's at home.\nObviously." },
    on_campus: name ? { ...seen, scene, at: pin, found: spot } : { ...seen, scene: 'walk', found: 'Out and about\non campus' },
    off_campus: { ...seen, scene: 'away', found: `Off campus, about\n${d.distance_km} km away` },
    out_of_range: { ...seen, scene: 'out', found: 'Out of range' },
  }[d.state]
}
/** The same little building for every home, drawn only after the tracker sends the spot. */
function drawTower({ px, py }) {
  const g = $('map').getContext('2d'), x = Math.round(px) - 20, y = Math.round(py) - 20, big = (v) => Math.round(v * 1.25) - 5
  for (const [c, a, b, w, h] of [['#5a1f26', 0, 0, 40, 41], ['#f7c948', 1, 40, 38, 8], ['#9c4630', 1, 47, 38, 1], ['#d8572f', 1, 1, 38, 38], ['#f58a55', 1, 1, 38, 2], ['#5a1f26', 13, 13, 14, 14], ['#8fc7e8', 14, 14, 12, 5], ['#6cb64a', 14, 19, 12, 7]]) { g.fillStyle = `rgb(${graded(rgb(c)).map(Math.round)})`; g.fillRect(x + big(a), y + big(b), big(a + w) - big(a), big(b + h) - big(b)) }
}
/** Turns a position into a spot on the drawn map. */
function onMap({ lat, lon }) {
  const o = CAMPUS.origin, e = (lon - o.lon) * 111195 * Math.cos(o.lat * Math.PI / 180), n = (lat - o.lat) * 111195
  return { px: (e * Math.cos(o.turn) + n * Math.sin(o.turn) - o.x) / M, py: (e * Math.sin(o.turn) - n * Math.cos(o.turn) - o.y) / M }
}
/** Where to draw him: his live spot, else the place he is at, else nowhere. */
const spotFor = (d, s) => (d.dot ? onMap(d.dot) : s.at ? { px: place[s.at].px, py: place[s.at].py } : null)
/** Walks him to his new spot smoothly. The map follows if it was already on him. */
function moveHim(to) {
  if (him.el.hidden || !to || !him.shown) return
  const from = { px: him.px, py: him.py }, mine = him.walk = (him.walk ?? 0) + 1
  if (Math.hypot(to.px - from.px, to.py - from.py) < 2) return
  endScene()
  if (Math.hypot(cam.x - from.px, cam.y - from.py) < 60) glide({ x: to.px, y: to.py - 30 }, 1200)
  let start = 0
  const step = (now) => {
    if (mine !== him.walk) return
    start ||= now
    const t = calm ? 1 : Math.min(1, (now - start) / 1200)
    him.px = from.px + (to.px - from.px) * t; him.py = from.py + (to.py - from.py) * t; applyCam()
    if (t < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
/** Puts his home on the map, or takes it off, as the tracker says. */
function setHome(home) {
  if (!home === !place.HOME) return
  if (home) place.HOME = { text: 'HOME', kind: 'home', ...onMap(home) }
  else delete place.HOME
  drawMap()
  buildPins(); applyCam()
}
const keyOf = (d) => d.state + (d.place ?? '')
let state = '', data = null, run = 0
function banner(text) {
  $('banner').hidden = !text
  if (text) $('banner-text').textContent = text
}
/** The next animation for a place, in turn, so each visit shows a different one: ah8, then ah8-2, ah8-3 and so on. */
function anotherScene(base) {
  const all = Object.keys(SPRITES).filter((n) => n === base || n.startsWith(base + '-')), key = 'scene-' + base
  const n = (Number(localStorage.getItem(key) ?? -1) + 1) % all.length
  localStorage.setItem(key, n)
  play($('pod'), all[n]); play($('scene'), all[n]); playSmall(all[n]); inStep()
}
function showPlainly(s) {
  anotherScene(s.scene)
  $('headline').textContent = s.head; $('lcd-label').textContent = s.label; $('lcd').textContent = s.lcd
  $('say').textContent = `${NAME}: ${s.head}. ${s.found.replace('\n', ' ')}`
  const spot = spotFor(data, s)
  him.el.hidden = !spot; him.shown = !!spot; him.walk = (him.walk ?? 0) + 1
  spots.forEach((p) => p.el.classList.toggle('here', !!s.at && p.kind !== 'label' && p.text === s.at))
  if (spot) Object.assign(him, spot)
  sky.lit = data.state === 'at_ah8'; lookUp(); him.el.classList.toggle('outside', OUTSIDE.includes(s.scene))
  applyCam()
}
/** New sighting: the banner drops, the map pulls back to search, then closes in. No position is shown unless it is public. */
async function show() {
  endScene(); const mine = ++run, s = describe(data), old = () => mine !== run
  if (!calm) {
    him.el.hidden = true
    banner(''); await wait(30); if (old()) return
    playSmall('waiting'); banner('New sighting\nLocation: ????')
    await wait(700); if (old()) return
    await glide({ x: W / 2, y: H / 2, z: minZoom() }, 900); if (old()) return
    glitch(); await wait(420); if (old()) return
  }
  showPlainly(s)
  const found = !him.el.hidden, target = found ? him : AH8
  await glide({ x: target.px, y: target.py + (guided ? 14 : 0), z: found ? 2 : 1 }, 900); if (old()) return
  banner(s.found); inStep()
}

/* ---------- Effects: radar rings, glitch bars, mini radar ---------- */
const fx = $('fx'), fg = fx.getContext('2d')
let glitchUntil = 0, tick = 0
function glitch() {
  if (calm) return
  glitchUntil = performance.now() + 420
  screen_.classList.remove('glitch'); void screen_.offsetWidth; screen_.classList.add('glitch')
}
function drawFx() {
  const w = fx.width, h = fx.height
  fg.clearRect(0, 0, w, h)
  if (sky.rain && !calm) drawRain(fg, w, h, tick, sky.storm)
  if (!him.el.hidden && !calm) {
    const left = screen_.clientWidth / 2 + (him.px - cam.x) * cam.z, top = screen_.clientHeight / 2 + (him.py - cam.y) * cam.z, x = Math.round(left / 3), y = Math.round(top / 3)
    fx.style.transform = `translate(${left - x * 3}px, ${top - y * 3}px)`     // between its big pixels, so the rings stay exactly on him
    for (const phase of [0, 12]) {
      const r = 9 + ((tick + phase) % 24) * 1.6
      fg.fillStyle = `rgba(255,255,255,${(1 - r / 48).toFixed(2)})`
      for (let a = 0; a < 6.283; a += 1 / r) fg.fillRect(Math.round(x + r * Math.cos(a)), Math.round(y + r * Math.sin(a)), 1, 1)
    }
  }
  if (performance.now() < glitchUntil) for (let i = 0; i < 16; i++) {
    fg.fillStyle = ['#f0509a', '#4cc3bf', '#1f3f93', '#ffd24a', '#fffaf0'][i % 5] + '99'
    fg.fillRect(Math.random() * w - 20, Math.random() * h, 12 + Math.random() * w * .4, 1 + Math.random() * 5)
  }
}
const RADAR = Object.assign(document.createElement('canvas'), { width: 48, height: 48 })
{
  const g = RADAR.getContext('2d'), c = 23.5, dot = (x, y, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1) }
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (Math.hypot(x - c, y - c) < 23) dot(x, y, '#1f3f93e6')
  // The rings are a basketball's seams.
  for (let a = 0; a < 6.283; a += .035) dot(c + 23 * Math.cos(a), c + 23 * Math.sin(a), '#fffaf0')
  for (let t = -22; t <= 22; t++) {
    dot(c + t, c, '#7fa6ec'); dot(c, c + t, '#7fa6ec')
    const bow = 20 - Math.sqrt(Math.max(0, 23 * 23 - t * t)) * .55
    if (Math.hypot(bow, t) < 23) { dot(c - bow, c + t, '#7fa6ec'); dot(c + bow, c + t, '#7fa6ec') }
  }
}
function drawRadar() {
  const g = $('radar').getContext('2d'), c = 23.5, dot = (x, y, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1) }
  g.clearRect(0, 0, 48, 48); g.drawImage(RADAR, 0, 0)
  if (!calm) for (let r = 0; r < 22; r++) dot(c + r * Math.cos(tick * .16), c + r * Math.sin(tick * .16), '#ffd24a')
  if (!him.el.hidden) {
    const dx = (him.px - AH8.px) / 32, dy = (him.py - AH8.py) / 32, k = Math.min(1, 20 / (Math.hypot(dx, dy) || 1))
    g.fillStyle = '#ffed38'; g.fillRect(Math.round(c + dx * k) - 1, Math.round(c + dy * k) - 1, 3, 3)
  }
}
function frame() {
  tick++
  drawFx(); drawRadar()
  if (!$('crt').hidden) [...$('blocks').children].forEach((b, i) => { b.style.height = 5 + Math.abs(Math.sin(tick * .5 + i * 1.3)) * 14 + 'px' })
}

/* ---------- The two of them on the start screen ---------- */
const BEAT = 110                                         // milliseconds a frame
const frames = (from, to, ms) => Array.from({ length: to - from + 1 }, (_, i) => [from + i, ms])
/** Skits with their own timing, as [frame, milliseconds]. The high five starts apart: hang, swing in, rush, two quick ink frames, a hold, then drift off. */
const TIMING = { sling: [...frames(14, 16, 100), ...frames(17, 19, 80), ...frames(20, 23, 50), ...frames(0, 1, 65), [2, 130], ...frames(3, 5, 95), ...frames(6, 13, 120)] }
/** The next skit in a shuffled order that is remembered, so none repeats until all have played. The high five opens the show. */
function nextSkit() {
  let left = (localStorage.getItem('show') ?? 'sling').split(',').filter((n) => DUO[n])
  if (!left.length) left = Object.keys(DUO).filter((n) => !n.startsWith('meet')).map((n) => [Math.random(), n]).sort().map((x) => x[1])
  const name = left.pop()
  localStorage.setItem('show', left)
  return name
}
/** Plays one skit in a start screen. False if another one took over. */
async function playSkit(box, name) {
  const turn = box.turn = (box.turn ?? 0) + 1, { file, n, hits } = DUO[name], src = `sprites/${file}.png`, img = new Image()
  img.src = src; await img.decode().catch(() => {})
  if (box.turn !== turn) return false
  const him2 = box.querySelector('.sling'), lines = box.querySelector('.impact')
  for (const el of [him2, lines]) el.getAnimations().forEach((a) => a.cancel())
  him2.dataset.skit = name
  him2.style.backgroundImage = `url(${src})`; him2.style.backgroundSize = `${n * 100}% 100%`
  him2.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 350, easing: 'steps(6)' })
  const shots = TIMING[name] ?? frames(0, n - 1, BEAT), starts = [0]
  for (const [, ms] of shots) starts.push(starts.at(-1) + ms)
  const duration = starts.at(-1), time = { duration, delay: 350, fill: 'both' }   // 'both' also holds the last frame until the next skit
  const still = (frames) => frames.map((f) => ({ easing: 'step-end', ...f }))
  for (const [hit, x, y] of hits) {                      // speed lines for two frames, then a shake
    const at = shots.findIndex(([f]) => f === hit), when = (i) => starts[at + i] / duration
    lines.style.left = `calc(50% + ${x - 56} * var(--k))`; lines.style.top = `calc(${y} * var(--k))`
    lines.animate(still([{ opacity: 0, offset: 0 }, { opacity: 1, backgroundPositionX: '0%', offset: when(0) }, { opacity: 1, backgroundPositionX: '100%', offset: when(1) }, { opacity: 0, offset: when(2) }, { opacity: 0, offset: 1 }]), time)
    him2.animate(still([{ translate: '0 0', offset: 0 }, ...['9px -6px', '-9px 7px', '7px 4px', '-5px -3px', '2px 2px', '0 0'].map((translate, i) => ({ translate, offset: when(i) })), { translate: '0 0', offset: 1 }]), time)
  }
  const poses = shots.map(([f], i) => ({ backgroundPositionX: `${f / (n - 1) * 100}%`, offset: starts[i] / duration }))
  await him2.animate(still([...poses, { ...poses.at(-1), offset: 1 }]), time).finished.catch(() => {})
  return box.turn === turn
}
/** Skit after skit while the start screen is open. Resolves when the first one ends. */
async function perform(box, name = nextSkit()) {
  if (calm) return                                       // they stay in the still high five
  if (await playSkit(box, name) && !box.hidden) perform(box)
}
let pokes = []
$('gate').querySelector('.sling').onclick = () => {      // poke them five times
  pokes = [...pokes, Date.now()].filter((t) => Date.now() - t < 3000)
  if (pokes.length > 4) { pokes = []; perform($('gate'), 'poke') }
}

/* ---------- The introduction ---------- */
const CAST = [
  { skit: 'meetbig', bar: '#ff8a1f', name: 'Big Bro', line: "The one we're always looking for.", stats: { Sleeping: 10, 'Answering calls': 1, 'Finding AH8': 3 } },
  { skit: 'meetsmall', bar: '#ff4b55', name: 'Lil Bro', line: 'The one who always finds him.', stats: { 'Web skills': 10, Patience: 2, Height: 1 } },
  { skit: 'sling', name: 'Together', line: 'One gets lost. One brings him back.', stats: {} },
]
/* ---------- The first visit: get the app, meet them, see a demo, then the passcode ---------- */
const PHONE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 'iphone' : /Android/.test(navigator.userAgent) ? 'android' : ''
const isApp = () => !!window.Phone || navigator.standalone === true || matchMedia('(display-mode: standalone)').matches
/** Chrome's own "Install" only saves the website as an icon, without the widget. On Android the page therefore offers the real app, also inside such an icon. */
const NEEDS_APP = PHONE === 'android' && !window.Phone && !localStorage.getItem('mine'), SHORTCUT = NEEDS_APP && isApp()
if (NEEDS_APP) addEventListener('beforeinstallprompt', (e) => e.preventDefault())
/** Asks a visitor to install the app. Resolves when they choose the website. */
function offerApp() {
  $('headline').textContent = 'Is Bro in AH8?'; $('crt').hidden = true
  $('install-head').textContent = PHONE === 'iphone' ? 'Add it to your iPhone' : SHORTCUT ? 'Get the real app' : 'Get the app'
  $('install-text').textContent = PHONE === 'iphone' ? '1. Tap the Share button.\n2. Tap Add to Home Screen.\n3. Open Is Bro in AH8? from there.'
    : SHORTCUT ? 'This icon is only a shortcut to the website. The real app has the widget and the alerts.'
    : `The app can tell you when ${NAME} is near and puts him on your home screen.` + (PHONE ? '' : '\nIt is for Android phones. Open this page on yours.')
  $('install-get').hidden = PHONE === 'iphone'; $('install-get').textContent = PHONE ? 'Install the app' : 'Download for Android'
  $('install-get').onclick = () => {
    $('install-text').textContent = 'When it has downloaded, tap Open, then Install. If your phone asks, allow it for this browser.\n' + (SHORTCUT ? 'Then remove this icon and use the new one.' : 'Then open Is Bro in AH8? and carry on there.')
    $('install-get').textContent = 'Download again'
  }
  $('install').hidden = false; perform($('install'))
  return new Promise((done) => { $('install-skip').onclick = () => { $('install').hidden = true; $('install').turn = ($('install').turn ?? 0) + 1; done() } })
}
// Each tip: the stop of the demo it shows, what it says and what it points at.
const TIPS = [
  [0, `This is a demo. Lil Bro marks where ${NAME} is.`],
  [1, 'On campus he moves on the map as he walks.'],
  [3, "This shows what he's up to. Tap it to see it bigger.", 'find'],
  [8, 'The big question is answered up here: is he at AH8?', 'headline'],
  [8, `Tap the bell for alerts${window.Phone ? ' when he reaches AH8, leaves it, or is near you' : ' when he is near you'}.`, 'near'],
  // Only the Android app has the widget.
  ...(PHONE === 'iphone' ? [] : [[8, `Put Lil Bro on your home screen${window.Phone ? '' : ' with the Android app'}! Hold an empty spot, then tap Widgets and Is Bro in AH8?`]]),
]
let guided = false, again = false, endGuide = () => {}
/** The demo for new people, a tip at a time. It ends at the passcode. */
function guide() {
  let n = -1, target = null
  const next = () => {
    target?.classList.remove('look')
    if (++n >= TIPS.length) return askPasscode()
    const [at, text, id] = TIPS[n]
    target = id ? $(id) : null
    if (id === 'near') $('near').hidden = false
    target?.classList.add('look')
    if (n) { stop = at; data = demoStatus(); update() }
    $('tip-text').textContent = text; $('tip-next').textContent = n === TIPS.length - 1 ? 'Got it' : 'Next'
    $('tip').hidden = false; $('tip-next').focus({ focusVisible: false })
  }
  endGuide = () => { endGuide = () => {}; guided = false; target?.classList.remove('look'); $('tip').hidden = true }
  $('tip-next').onclick = next; $('tip-skip').onclick = () => askPasscode()
  next()
}
async function firstVisit() {
  if (SHORTCUT || (!isApp() && !localStorage.getItem('met'))) await offerApp()
  guided = true; stop = 0
  boot()
}
/** The introduction and the demo again, from the passcode screen. */
$('tutorial').onclick = () => { $('passcode').value = ''; guided = again = true; stop = 0; boot() }
let endMeet = () => {}
/** Shows both characters, a page each. Resolves when they are done or it is skipped. */
function introduce() {
  const box = $('meet'); let page = -1
  $('headline').textContent = 'Introducing'
  return new Promise((done) => {
    // Only now: whoever leaves halfway sees it again next time.
    endMeet = () => { endMeet = () => {}; localStorage.setItem('met', 1); box.hidden = true; box.turn = (box.turn ?? 0) + 1; done() }
    const next = async () => {
      if (++page >= CAST.length) return endMeet()
      const { skit, bar, name, line, stats } = CAST[page], { file, n, hits } = DUO[skit], him2 = box.querySelector('.sling'), last = page === CAST.length - 1
      const shots = TIMING[skit] ?? frames(0, n - 1, BEAT)
      box.style.setProperty('--hit', 350 + shots.slice(0, shots.findIndex(([f]) => f === hits[0][0])).reduce((sum, [, ms]) => sum + ms, 0) + 'ms')
      box.style.setProperty('--bar', bar)
      $('meet-text').innerHTML = `<h2>${name}</h2><p>${line}</p>` + (last ? '' : `<dl>${Object.entries(stats).map(([k, v], i) => `<dt>${k}</dt><dd style="--n:${v};--i:${i}" role="img" aria-label="${v} out of 10"></dd>`).join('')}</dl>`)
      $('meet-next').textContent = last ? 'Find him' : 'Next'; $('meet-skip').hidden = last
      box.hidden = false; $('meet-next').focus({ focusVisible: false })
      if (calm) return void Object.assign(him2.style, { backgroundImage: `url(sprites/${file}.png)`, backgroundSize: `${n * 100}% 100%`, backgroundPositionX: last ? '0%' : '100%' })
      while (await playSkit(box, skit)) {                // then the last eight frames loop, or the high five again
        if (!last) return void him2.animate([{ backgroundPositionX: `${(n - 8) / (n - 1) * 100}%` }, { backgroundPositionX: `${n / (n - 1) * 100}%` }], { duration: 8 * BEAT * 1.4, easing: 'steps(8)', iterations: Infinity })
      }
    }
    $('meet-next').onclick = next; $('meet-skip').onclick = endMeet
    next()
  })
}

/* ---------- The demo ---------- */
// The passcode "demo" plays this tour on repeat. It never contacts the server, and his home here is a made-up spot.
const DEMO = [
  { state: 'on_campus', dot: { lat: 15.3913, lon: 73.8788 } }, { state: 'on_campus', dot: { lat: 15.392, lon: 73.8797 } }, { state: 'on_campus', place: 'bdome' }, { state: 'on_campus', place: 'nab' }, { state: 'on_campus', place: 'hostel' }, { state: 'at_home' },
  { state: 'off_campus', distance_km: 2.5 }, { state: 'out_of_range' }, { state: 'at_ah8', hours: 2.5 },
]
let stop = -1, tour = 0                                  // the stop he is at, -1 when this is not the demo
const demoStatus = () => {
  const now = Math.floor(Date.now() / 1000), { hours = 0, ...s } = DEMO[stop]
  return { ...s, since: now - hours * 3600, seen_at: now, ah8_visits: [], home: { lat: 15.38975, lon: 73.8822 } }
}
function startTour() {
  tour = setInterval(() => {
    if (document.hidden || !$('cam').hidden) return      // waits while the scene is enlarged
    stop = (stop + 1) % DEMO.length; data = demoStatus(); update()
  }, 10000)
}
$('demo').onclick = () => askPasscode()

/* ---------- Near alerts ---------- */
// Their position stays on their phone: it is compared here with his spot, and never sent.
// In the Android app, `Phone` (MainActivity.java) does the same with the app closed, so this page then only draws their dot.
const APP = window.Phone
// The website offers the Android app, except inside the app itself and on iPhones and iPads, which can't use it.
$('get-app').hidden = !!APP || PHONE === 'iphone'
$('get').onclick = async () => { if (!data) return; await offerApp(); if (data) show() }
const JOKES = ['Stationary object ahead.', 'You walked into him, not the other way round.', 'Look up. No, lower.', 'Quick, before he sits down.']
const isNearOn = () => (APP ? APP.near() === 'on' : localStorage.getItem('near') === 'on')
/** "Bro is at AH8" and "Bro left AH8", from the Android app only (NewsJob.java). */
const isNewsOn = () => APP?.news?.() === 'on'
/** Whether the app may use their position: for their own dot, and for the near alerts. Off stops both. */
const isWhereOn = () => (localStorage.getItem('where') ?? (isNearOn() ? 'on' : 'off')) === 'on'
let watching = null, here = null, memory = { near: false, last: Number(localStorage.getItem('near-last') ?? 0) }
function watchMe() {
  const on = isWhereOn() && stop < 0
  $('near').setAttribute('aria-pressed', (isNearOn() || isNewsOn()) && stop < 0); $('where').setAttribute('aria-pressed', on)
  if (on && watching === null && navigator.geolocation) {
    watching = navigator.geolocation.watchPosition(({ coords: c }) => {
      here = { lat: c.latitude, lon: c.longitude, acc: c.accuracy }
      Object.assign(me, onMap(here))
      me.el.hidden = c.accuracy > 100 || me.px < 0 || me.py < 0 || me.px > W || me.py > H
      applyCam(); checkNear()
    }, (e) => { if (e.code === 1) whereChanged('off') }, { enableHighAccuracy: true, maximumAge: 10000 })
  } else if (!on && watching !== null) {
    navigator.geolocation.clearWatch(watching); watching = null; here = null; me.el.hidden = true
  }
}
function checkNear() {
  if (APP || !isNearOn() || !data || stop >= 0) return
  const now = Math.floor(Date.now() / 1000)
  if (!nearStep(memory, data.dot, data.seen_at, here, now, new Date().getHours())) return
  localStorage.setItem('near-last', memory.last)
  navigator.vibrate?.([200, 100, 200])
  run++                                                  // the banner stays until the next sighting
  banner(`${NAME} is near you\n\n${JOKES[Math.floor(Math.random() * JOKES.length)]}`)
}
/** Turns the use of their position on or off. The near alerts need it, so they stop and come back with it. */
function turnWhere(on) {
  if (on && APP?.askWhere) return APP.askWhere()          // answers through whereChanged
  if (on) return navigator.geolocation ? navigator.geolocation.getCurrentPosition(() => whereChanged('on'), (e) => whereChanged(e.code === 1 ? 'blocked' : 'on'), { timeout: 15000 }) : whereChanged('blocked')
  whereChanged('off')
}
/** Also called by the Android app, once the person has answered its permission question. */
function whereChanged(now) {
  const alerts = isNearOn()
  localStorage.setItem('where', now === 'on' ? 'on' : 'off')
  if (now !== 'on' && alerts) { turnNear(false); localStorage.setItem('near-paused', 1) }
  watchMe()
  if (now === 'blocked') return askNear('nowhere')
  closeAsk()
  if (now === 'on' && localStorage.getItem('near-paused')) { turnNear(true); return toast('Location and near alerts are on') }
  toast(now === 'on' ? 'Location is on. Only you can see yours' : alerts ? 'Location and near alerts are off' : 'Location is off')
}
let toasting = 0
/** A short line above the keys, because they only have icons. */
function toast(text, ms = 2200, high = false) {
  $('toast').classList.toggle('high', high)
  clearTimeout(toasting); $('toast').hidden = true; $('toast').textContent = text; void $('toast').offsetWidth; $('toast').hidden = false
  toasting = setTimeout(() => { $('toast').hidden = true }, ms)
}
let closeAsk = () => {}
/** The Android app's note while it watches with the app closed. Only the person can hide it, in the phone's settings. */
const noteShows = () => !!APP?.noteHidden && !APP.noteHidden()
/** The one screen for near alerts: it offers them, explains a refusal, or turns them off. Resolves when it closes. */
function askNear(problem = '') {
  const on = isNearOn(), range = `Get an alert when ${NAME} is within about 100 m`
  const rows = !!APP?.news && !problem                    // the app has two kinds of alerts, so a switch for each
  const note = problem === 'note', nowhere = problem === 'nowhere'
  play($('ask-pic'), on ? 'ah8-4' : 'waiting')
  $('ask-head').textContent = rows ? 'Alerts from Lil Bro' : problem === 'unheard' ? 'Notifications are blocked' : note ? 'Alerts are on' : nowhere ? 'Location is blocked' : `Tell me when he's near`
  $('ask-text').textContent = rows ? 'They come with the app closed, never between midnight and 7 AM.'
    : problem === 'unheard' ? "Your phone didn't allow it. In Settings, Apps, Is Bro in AH8?, Notifications, turn them on."
    : note ? `Android adds a "Watching for ${NAME}" note.\n\nTo hide it, tap below and switch it off. The alerts still come.`
    : nowhere ? (APP ? "Your phone didn't allow it. In Settings, Apps, Is Bro in AH8?, Permissions, allow precise Location." : "Your phone blocked location for this page. Allow it in your browser's settings, then try again.")
    : problem === 'blocked'
    ? (APP ? "Your phone didn't allow it. In Settings, Apps, Is Bro in AH8?, Permissions, allow Notifications and precise Location." : "Your phone blocked location for this page. Allow it in your browser's settings, then try again.")
    : on ? `Alerts are on${APP ? ', even when the app is closed.' : ' while this page is open.'}\nNone come between midnight and 7 AM.`
      : `${range}${APP ? ', even when the app is closed.' : ' and this page is open.'}\n\nYour location never leaves your phone.`
  $('ask-yes').textContent = note ? 'Hide the note' : problem ? 'Try again' : on ? 'Turn off' : 'Turn on'; $('ask-no').textContent = rows ? 'Done' : note ? 'Keep it' : on ? 'Close' : 'Not now'
  $('ask-rows').hidden = !rows; $('ask-yes').hidden = rows
  if (rows) { showRows(); localStorage.setItem('news-asked', 1) }
  $('ask').hidden = false; $(rows ? 'row-news' : 'ask-yes').focus({ focusVisible: false })
  $('ask-yes').onclick = () => (note ? (APP.hideNote(), closeAsk()) : nowhere ? turnWhere(true) : problem === 'unheard' ? APP.newsOn() : turnNear(!on))
  $('ask-no').onclick = () => closeAsk()
  localStorage.setItem('near-asked', 1); if (note) localStorage.setItem('note-asked', 1)
  return new Promise((done) => { const before = closeAsk; closeAsk = () => { closeAsk = () => {}; $('ask').hidden = true; before(); done() } })
}
function showRows() { $('row-news').setAttribute('aria-pressed', isNewsOn()); $('row-near').setAttribute('aria-pressed', isNearOn()) }
$('row-news').onclick = () => { if (isNewsOn()) { APP.newsOff(); newsChanged('off') } else APP.newsOn() }
$('row-near').onclick = () => turnNear(!isNearOn())
$('row-widget').hidden = !APP?.addWidget
$('row-widget').onclick = () => {
  if (!APP.addWidget()) $('ask-text').textContent = 'Hold an empty spot on your home screen, tap Widgets, then find Is Bro in AH8? in the list.'
}
/** Called by the Android app, once the person has answered its permission question. */
function newsChanged(now) {
  watchMe()
  if (now === 'blocked') askNear('unheard'); else if ($('ask-rows').hidden) askNear(); else showRows()
}
function turnNear(on, problem) {
  if (APP) return on ? APP.nearOn(localStorage.getItem('passcode') ?? '') : (APP.nearOff(), nearChanged('off'))
  if (on) return navigator.geolocation ? navigator.geolocation.getCurrentPosition(() => nearChanged('on'), (e) => nearChanged(e.code === 1 ? 'blocked' : 'on'), { timeout: 15000 }) : nearChanged('blocked')
  nearChanged(problem ?? 'off')
}
/** Also called by the Android app, once the person has answered its permission questions. */
function nearChanged(now) {
  if (!APP) localStorage.setItem('near', now === 'on' ? 'on' : 'off')
  if (now === 'on') localStorage.setItem('where', 'on')    // the alerts can't work without it
  localStorage.removeItem('near-paused')
  watchMe()
  if (now === 'blocked') askNear('blocked'); else if (now === 'on' && noteShows() && !localStorage.getItem('note-asked')) askNear('note'); else if (!$('ask').hidden && !$('ask-rows').hidden) showRows(); else closeAsk()
}
for (const id of ['near', 'where']) $(id).append(drawIcon(ICONS[id], 3))
$('where').onclick = () => { if (data && stop < 0) turnWhere(!isWhereOn()) }
$('near').onclick = () => { if (data && stop < 0) askNear() }
document.addEventListener('visibilitychange', () => { if (!document.hidden) watchMe() })

/* ---------- Loading and live updates ---------- */
/** 'ok', 'denied' or 'offline'. */
async function load() {
  if (stop >= 0) { data = demoStatus(); setHome(data.home); return 'ok' }
  try {
    const r = await fetch(STATUS_URL, { headers: { 'x-passcode': localStorage.getItem('passcode') ?? '' } })
    if (r.status === 401) return 'denied'
    if (!r.ok) return 'offline'
    data = await r.json()
    APP?.passcode?.(localStorage.getItem('passcode') ?? '')   // for the home screen widget
    setHome(data.home)
    return 'ok'
  } catch { return 'offline' }
}
function askPasscode(message = '') {
  endScene(); endMeet(); closeAsk(); closeCard(); if (guided) localStorage.setItem('toured', 1)
  endGuide(); run++; job++; data = null; setHome(); banner(''); him.el.hidden = true
  localStorage.removeItem('passcode'); APP?.passcode?.(''); clearInterval(tour); stop = -1; $('demo').hidden = true
  $('headline').textContent = 'Is Bro in AH8?'; $('lcd-label').textContent = 'Last seen'; $('lcd').textContent = '--:--'
  $('crt').hidden = true; $('gate').hidden = false; $('gate-error').textContent = message
  openCam(false); play($('pod'), 'waiting')
  perform($('gate'))
}
async function boot() {
  const crt = $('crt'); let skipped = calm || guided
  $('gate').hidden = true; crt.hidden = false; run++; job++; banner(''); him.el.hidden = true
  $('headline').textContent = 'Finding him'; $('lcd').textContent = '--:--'
  $('blocks').innerHTML = '<i></i>'.repeat(9)
  crt.onclick = () => { skipped = true }
  Object.assign(cam, { x: W / 2, y: H / 2, z: minZoom() }); applyCam(); openCam(false); play($('pod'), 'waiting')
  const loading = load()
  perform(crt).then(() => { skipped = true })
  const text = `Waking up the tracker.\nLooking for ${NAME}.\nChecking his bed first.`
  for (let i = 0; i <= text.length && !skipped; i++) { $('boot').textContent = text.slice(0, i); await wait(32) }
  let result = await loading
  while (result === 'offline') {
    $('boot').textContent = "Can't reach the tracker.\nCheck your internet.\nTrying again soon."
    await wait(10000); result = await load()
  }
  if (result === 'denied') return askPasscode('That passcode is wrong. Try again.')
  if (!localStorage.getItem('met') || again) { again = false; crt.turn++; await introduce(); skipped = true }   // the first time, or for the tutorial
  const mine = !!localStorage.getItem('phone')             // Bro's own phone needs no alert about himself
  $('near').hidden = $('where').hidden = mine || stop >= 0
  $('hq').hidden = !localStorage.getItem('mine') || stop >= 0   // his own page
  $('get').hidden = !NEEDS_APP || stop >= 0
  if (!mine && stop < 0 && (!localStorage.getItem('near-asked') || (APP?.news && !localStorage.getItem('news-asked')))) { crt.turn++; await askNear(); skipped = true; if (!data) return }
  else if (!mine && stop < 0 && isNearOn() && noteShows() && !localStorage.getItem('note-asked')) { crt.turn++; await askNear('note'); skipped = true; if (!data) return }
  watchMe()
  while (!skipped) await wait(50)                        // let the skit finish, unless they tap
  glitch(); if (!calm) await wait(200)
  crt.hidden = true
  spots.forEach((s) => s.kind !== 'him' && s.kind !== 'me' && s.el.classList.add('pop'))
  state = keyOf(data)
  show()
  if (guided) guide(); else if (stop >= 0) startTour()
  checkWeather()
}
/** A new status plays the sighting. The same one only refreshes the clock and moves him along. */
function update() {
  const s = describe(data), spot = spotFor(data, s)
  if (keyOf(data) !== state) { state = keyOf(data); if (data.state === 'at_ah8') tune('ah8'); show().then(checkNear); return }
  if ($('headline').textContent !== s.head) return       // the sighting is still playing
  $('lcd-label').textContent = s.label; $('lcd').textContent = s.lcd
  checkNear()
  if (!him.shown === !spot) return moveHim(spot)
  Object.assign(him, spot); him.shown = !!spot; him.el.hidden = !spot; applyCam()   // he walked into or out of a private area
}
setInterval(async () => {
  if (!data || !$('crt').hidden || document.hidden) return
  const result = await load()
  if (result === 'denied') return askPasscode('The passcode has changed. Enter the new one.')
  if (result === 'ok') update()
}, 10000)
$('gate').addEventListener('submit', (e) => {
  e.preventDefault()
  const typed = $('passcode').value.replace(/\s+/g, ''); $('passcode').value = ''
  const code = /(?:^|#)((?:[A-Z0-9]{4}-){2}[A-Z0-9]{4})$/i.exec(typed)   // Bro's setup code, or his whole link
  if (code) return location.assign('setup.html#' + code[1])
  if (typed.toLowerCase() === 'demo') { stop = 0; $('demo').hidden = false }   // not saved: the app opens on the passcode again
  else localStorage.setItem('passcode', typed)
  boot()
})

/* ---------- Controls ---------- */
function openCam(on) { $('cam').hidden = !on; inStep(); $('find').setAttribute('aria-expanded', on) }
$('cam').onclick = () => { openCam(false); $('find').focus() }
$('find').onclick = () => { if ($('cam').hidden && data) anotherScene(describe(data).scene); openCam($('cam').hidden && !!data); const t = him.el.hidden ? AH8 : him; glide({ x: t.px, y: t.py, z: 2 }, 500) }
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { openCam(false); endMeet(); closeAsk(); closeCard(); if (!$('tip').hidden) askPasscode() }
  if (!$('meet').hidden || !$('ask').hidden || !$('card').hidden) return
  if (e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return
  const step = 60 / cam.z
  const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key]
  if (move) glide({ x: cam.x + move[0], y: cam.y + move[1] }, 160)
  else if (e.key === '+' || e.key === '=') zoomBy(1.5)
  else if (e.key === '-') zoomBy(1 / 1.5)
})

const fingers = new Map()
let trail = [], pressed = null, dragged = false, lastTap = null, wheel = null
const fromMiddle = (p) => { const r = screen_.getBoundingClientRect(); return [p.clientX - r.left - r.width / 2, p.clientY - r.top - r.height / 2] }
screen_.addEventListener('pointerdown', (e) => {
  if (e.target.closest('.crt, .cam, .tip, .demo') || e.button) return
  job++; trail = []                                      // a touch catches a gliding map
  if (!fingers.size) { pressed = e; dragged = false } else dragged = true
  fingers.set(e.pointerId, e)
})
addEventListener('pointermove', (e) => {
  const last = fingers.get(e.pointerId)
  if (!last) return
  if (!dragged && Math.hypot(e.clientX - pressed.clientX, e.clientY - pressed.clientY) > 8) dragged = true
  if (fingers.size > 1) {                                // two fingers: the spot between them stays between them
    const other = [...fingers.values()].find((f) => f.pointerId !== e.pointerId), d = (p) => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY)
    const middle = (p) => fromMiddle({ clientX: (p.clientX + other.clientX) / 2, clientY: (p.clientY + other.clientY) / 2 })
    const [ax, ay] = middle(last), [bx, by] = middle(e)
    zoomAt(cam.z * d(e) / (d(last) || 1), ax, ay); cam.x -= (bx - ax) / cam.z; cam.y -= (by - ay) / cam.z
  } else {
    cam.x -= (e.clientX - last.clientX) / cam.z; cam.y -= (e.clientY - last.clientY) / cam.z
    trail = [...trail.filter((p) => e.timeStamp - p.timeStamp < 90), e]
  }
  fingers.set(e.pointerId, e); applyCam()
})
addEventListener('pointerup', (e) => {
  if (!fingers.delete(e.pointerId) || fingers.size) { trail = []; return }
  if (!dragged) {                                        // a second tap in the same place zooms in, or back out
    const again = lastTap && e.timeStamp - lastTap.timeStamp < 300 && Math.hypot(e.clientX - lastTap.clientX, e.clientY - lastTap.clientY) < 30
    lastTap = again ? null : e
    if (again && !e.target.closest('.pin')) zoomBy(cam.z > 3 ? .4 : 2, ...fromMiddle(e))
    return
  }
  // Let go while moving: the map glides on and slows down, as on phone maps.
  const first = trail[0], last = trail.at(-1), time = last ? last.timeStamp - first.timeStamp : 0
  if (calm || time < 10 || e.timeStamp - last.timeStamp > 60) return
  const vx = (last.clientX - first.clientX) / time / cam.z, vy = (last.clientY - first.clientY) / time / cam.z, { x, y } = cam
  if (Math.hypot(vx, vy) * cam.z < .1) return
  const slow = 325                                       // milliseconds for the speed to fall to about a third
  animate(slow * 6, (t, ms) => { const far = slow * (1 - Math.exp(-ms / slow)); cam.x = x - vx * far; cam.y = y - vy * far })
})
addEventListener('pointercancel', (e) => { fingers.delete(e.pointerId); trail = [] })
screen_.addEventListener('click', (e) => { if (dragged && e.detail && e.target.closest('.pin')) e.stopPropagation() }, true)   // a drag that began on a pin is not a tap on it
screen_.addEventListener('wheel', (e) => {
  e.preventDefault()
  const [x, y] = fromMiddle(e), pixels = e.deltaY * (e.deltaMode ? 30 : 1), z = clampZoom((wheel?.job === job ? wheel.z : cam.z) * Math.exp(-Math.max(-150, Math.min(150, pixels)) * .002))
  const from = cam.z
  animate(180, (t) => zoomAt(from * (z / from) ** (1 - (1 - t) ** 3), x, y))
  wheel = { job, z }                                     // the next notch adds to this one
}, { passive: false })
new ResizeObserver(() => { fx.width = Math.ceil(screen_.clientWidth / 3); fx.height = Math.ceil(screen_.clientHeight / 3); applyCam() }).observe(screen_)

lookUp(); buildPins(); applyCam(); frame()
setInterval(frame, 90)
setInterval(() => { if (!document.hidden) lookUp() }, 60000); setInterval(checkWeather, 900000)
document.addEventListener('visibilitychange', () => { if (!document.hidden) { lookUp(); checkWeather() } })
if (localStorage.getItem('phone') === 'needed') localStorage.removeItem('phone')   // left by an older version, which sent this phone to his setup
async function begin() {
  const passcode = localStorage.getItem('passcode')
  if (!passcode && !(localStorage.getItem('met') && localStorage.getItem('toured'))) return firstVisit()   // until they have seen, or skipped, both
  if (SHORTCUT) await offerApp()
  if (passcode) boot(); else askPasscode()
}
addEventListener('DOMContentLoaded', begin)              // once card.js is there too: askPasscode needs it
