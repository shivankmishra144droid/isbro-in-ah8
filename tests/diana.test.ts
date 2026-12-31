import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const read = (p: string) => readFileSync(new URL('../web/' + p, import.meta.url), 'utf8')
const load = (more: string) => runInNewContext(`${['sprites/acts.js', 'stage.js', 'sprites/acts-diana.js', 'diana.js'].map(read).join('\n')}\n;${more}`, { setInterval: () => 0 })

test('Diana: 6 scenes with real poses and props, short enough to fit before Curie, and he is there at the end', () => {
  const { PLOTS, POSES, PROPS, SHEETS } = load('({ PLOTS, POSES, PROPS, SHEETS })')
  assert.equal(new Set(PLOTS.map((s: { name: string }) => s.name)).size, 6)
  for (const { name, line, beats, cast } of PLOTS) {
    assert.ok(line && beats.reduce((t: number, b: [number]) => t + b[0], 0) < 15, name)
    assert.ok(cast.every((who: string) => SHEETS[who]), name)
    for (const [seconds, word, ...actors] of beats) {
      assert.ok(seconds > .2 && seconds < 4 && typeof word === 'string' && actors.length, name)
      for (const [what, x] of actors) {
        const [who, pose] = what.split('.')
        assert.ok(who === 'p' ? PROPS[pose] : POSES[who]?.[pose], `${name}: ${what}`)
        for (const v of [x].flat()) assert.ok(v >= -30 && v <= 180, `${name}: ${what} at ${v}`)
      }
    }
    assert.ok(beats.at(-1).slice(2).some(([w]: [string]) => w.startsWith('s.')), name)
  }
})
test('Diana: strikes only after an hour at AH8, and only with time to spare before Curie', () => {
  const at = (state: string, hours: number, gap: number) => load(`nextScene = 1e12 + ${gap}; canStrike({ state: '${state}', place: 'nab', since: Date.now() / 1000 - ${hours} * 3600 }, 1e12)`)
  assert.equal(at('at_ah8', 2, 30000), true)
  for (const [state, hours, gap] of [['at_ah8', .5, 30000], ['at_home', 2, 30000], ['on_campus', 2, 30000], ['ghost', 2, 30000], ['at_ah8', 2, 10000], ['at_ah8', 2, 60000], ['at_ah8', 2, -5000]] as const) assert.equal(at(state, hours, gap), false, `${state} ${hours} ${gap}`)
})
test("Diana: Curie's scenes are left alone, and hers repeat only when all are done", () => {
  const [names, plots] = load('[SCENES.map((s) => s.name), Array.from({ length: 6 }, () => pickPlot(false, true).name)]')
  assert.equal(names.length, 12); assert.equal(new Set(plots).size, 6); assert.ok(!plots.some((p: string) => names.includes(p)))
})
test('Diana: goes for his toes while he sleeps in AH8, and never by day unless tapped', () => {
  const at = (state: string, utc: string) => load(`isAsleep({ state: '${state}' }, Date.parse('2026-12-31T${utc}Z'))`)
  assert.deepEqual(['18:29', '18:30', '21:00', '01:29', '01:30', '08:00'].map((t) => at('at_ah8', t)), [false, true, true, true, false, false])   // midnight in India is 18:30 UTC
  assert.equal(at('at_home', '21:00'), false); assert.equal(at('ghost', '21:00'), false)
  const [night, day] = load('[Array.from({ length: 20 }, () => pickPlot(true).name), Array.from({ length: 20 }, () => pickPlot(false).name)]')
  assert.ok(night.every((n: string, i: number) => (n === 'toes') === (i % 2 === 0))); assert.ok(!day.includes('toes'))
})
