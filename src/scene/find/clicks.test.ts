import { beforeAll, expect, it } from 'vitest'
import { Raycaster, type Intersection, type Mesh, type Object3D } from 'three'
import { SPOTS } from '../../ui/find/spots'
import { TARGETS } from '../../ui/find/targets'
import { buildCar } from './car.testkit'
import { boxOf, canHide, carMeshes, find, hiddenMeshes, partOf, seen } from './live'
import { loose } from './pick'

/* Builds the whole car, so it takes about a minute. What it guards: whatever is drawn can be clicked, and whatever can be searched is drawn. */

/** Meshes that no click picks, by name, each with the reason. Keep it short. */
const NO_CARD: Record<string, string> = {
}
const OPEN = { FL: true, FR: true, RL: true, RR: true, bonnet: true, boot: true, flap: true }, SHUT = Object.fromEntries(Object.keys(OPEN).map(k => [k, false]))
/** Parts with pieces much longer than the box on their card, in metres. That box leaves out leads, hoses and cables, or shows one side of a pair that is one shape. */
const LONG: Record<string, number> = { battery: 1.4, coolantTank: 0.4, ecu: 0.7, handbrake: 1.1, lever: 1.1, srsUnit: 1.5, tank: 2.1, throttle: 0.9, frAPost: 2.9, frHousing: 3.1, frLampPanel: 1.6, frPlugs: 1.8, frUpperRail: 1.8 }
/** What "Hide it" does on each card */
const stays = new Set<string>(), much = new Set<string>(), shy = new Set<string>()
const bare = new Set<string>(), used = new Set<string>(), here = new Set<string>(), held = new Set<string>()
/** Inside a <Tap>, which opens its card by itself */
const tapped = (m: Object3D) => { for (let o: Object3D | null = m; o; o = o.parent) if (o.userData.tap) { if (!TARGETS.has(o.userData.tap)) lost.add(o.userData.tap); return true } return false }, lost = new Set<string>()
const under = (m: Object3D, part: string) => { for (let o: Object3D | null = m; o; o = o.parent) if (o.userData.part === part) return true; return false }
let kit: Awaited<ReturnType<typeof buildCar>>
beforeAll(async () => {
  const { car, ui, still } = kit = await buildCar()
  const look = () => {
    car.updateMatrixWorld(true); const all = carMeshes(car)
    for (const m of all) if (!partOf(m) && seen(m) && !loose(m) && !tapped(m)) {
      const b = boxOf(m, car), why = m.name ? (m.name in NO_CARD ? m.name : '') : ''
      if (why) used.add(why); else bare.add(`${m.name || 'no name'} at ${b.map(x => x!.toFixed(2)).join(' ')}`)
    }
    for (const t of TARGETS.values()) { const f = find(t, car); if (!f) continue; here.add(t.id)
      if (!canHide(t.id)) { if (!f.bits) shy.add(t.id); continue }
      const gone = hiddenMeshes([t.id], TARGETS, car, new Map()), size = (b: ArrayLike<number | undefined>) => Math.hypot(b[3]! - b[0]!, b[4]! - b[1]!, b[5]! - b[2]!)
      if (f.meshes.some(m => !gone.has(m))) stays.add(t.id)
      // against the box measured in the running car (boxes.ts), so that this does not only repeat what the hiding does
      if (t.id !== 'body') for (const m of gone) if (!m.userData.cap && t.box && size(boxOf(m, car)) > (LONG[t.id] ?? size(t.box) * 1.5 + 0.1)) much.add(`${t.id}: ${m.name || 'no name'} ${size(boxOf(m, car)).toFixed(2)} m, card ${size(t.box).toFixed(2)} m`)
    }
    for (const [id, s] of Object.entries(SPOTS)) for (const n of s.mesh.names ?? []) if (all.some((m: Mesh) => m.name === n && (s.part ? under(m, s.part) : !partOf(m)))) held.add(`${id}: ${n}`)
  }
  look()
  for (const [body, open] of [['solid', OPEN], ['frame', SHUT], ['solid', SHUT]] as const) { ui.setState({ body, open: { ...open } } as never); await still(); look() }
}, 400000)
it('everything that is drawn can be clicked, or is on the list of exceptions', () => { expect([...bare]).toEqual([]); expect([...lost]).toEqual([]) })
it('the list of exceptions holds nothing that is gone', () => { expect(Object.keys(NO_CARD).filter(k => !used.has(k))).toEqual([]) })
it('"Hide it" hides the thing itself, on every card that offers it', () => { expect([...stays]).toEqual([]); expect([...shy]).toEqual([]) })
it('"Hide it" leaves the bodyshell alone for what is only on it, and takes the carpet away', () => {
  const car = kit.car, gone = (id: string) => [...hiddenMeshes([id], TARGETS, car, new Map())], body = gone('body')
  for (const id of ['striker', 'doorHinges', 'checkStrap', 'doorBoot', 'doorLabels', 'jambPlugs', 'pillarCover', 'aerial', 'frontBumper']) expect(gone(id).length, id).toBeLessThan(body.length / 4)
  expect(new Set(gone('carpet').map(m => m.name))).toEqual(new Set(['carpet']))
})
it('what is hidden stays hidden when it moves out of its place, until it is asked for again', () => {
  const had = new Map(), first = hiddenMeshes(['frontBumper'], TARGETS, kit.car, had); expect(first.size).toBeGreaterThan(0)
  const m = [...first][0], x = m.position.x; m.position.x += 2; kit.car.updateMatrixWorld(true)
  expect(hiddenMeshes(['frontBumper'], TARGETS, kit.car, had).has(m)).toBe(true); m.position.x = x; kit.car.updateMatrixWorld(true)
  expect(hiddenMeshes([], TARGETS, kit.car, had).size).toBe(0)
})
it('"Hide it" hides not much more than that', () => { expect([...much]).toEqual([]) })
it('every entry of the finder has something drawn for it', () => { expect([...TARGETS.keys()].filter(k => !here.has(k))).toEqual([]) })
it('every mesh name an entry looks for is where it looks', () => { expect(Object.entries(SPOTS).flatMap(([id, s]) => (s.mesh.names ?? []).map(n => `${id}: ${n}`)).filter(k => !held.has(k))).toEqual([]) })

// ---- and what a click picks
const shut = { FL: false, FR: false, RL: false, RR: false, bonnet: false, boot: false, flap: false }, all = Object.fromEntries(Object.keys(shut).map(k => [k, true]))
const VIEWS: [string, Record<string, boolean>, number[], number[]][] = [['below back', shut, [-1.5, -2.2, 0.6], [-0.9, 0.3, 0]], ['below middle', shut, [0.2, -2.2, 0.3], [0, 0.3, 0]], ['below front', shut, [1.6, -1.8, 0.3], [1.2, 0.3, 0]], ['wheel arch', shut, [-1.3, -0.5, 1.8], [-1.2, 0.4, 0.4]], ['bay', all, [2.2, 1.9, 0.2], [1.4, 0.7, 0]], ['driver', all, [0.3, 1.1, 2.1], [0.1, 0.7, 0.2]], ['rear door', all, [-0.7, 1, -2], [-0.6, 0.7, 0]], ['outside', shut, [3.6, 1.4, 2.8], [0, 0.7, 0]]]
const drawn = (m: Mesh) => ![m.material].flat().every(q => q.visible === false || q.colorWrite === false), clear = (o: Object3D) => [(o as Mesh).material].flat().some(q => q.transparent)
const tapOf = (o: Object3D | null) => { for (; o; o = o.parent) if (o.userData.tap) return o.userData.tap as string; return null }
/** What a click should pick, worked out mesh by mesh and apart from the click code: the part in front, or nothing where the piece in front has no card. */
const N = +((globalThis as any).process?.env?.GRID ?? 3)
it('a click picks what lies in front, from every side', async () => {
  const { car, ui, still, click } = kit, wrong: string[] = [], tally: string[] = [], rc = new Raycaster(); rc.layers.enableAll(); let clicks = 0
  for (const [name, open, at, look] of VIEWS) {
    ui.setState({ open: { ...open }, body: 'solid', selected: null, focus: null } as never); await still(); await still()
    car.updateMatrixWorld(true); const list = carMeshes(car).filter(m => seen(m) && !m.userData.batch && drawn(m)); let n = 0, bad = 0, none = 0, behind = 0, ms = 0
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x = Math.round(1200 * (0.15 + (0.7 * i) / (N - 1))), y = Math.round(800 * (0.12 + (0.76 * j) / (N - 1)))
      ui.setState({ selected: null, focus: null } as never); const t = performance.now(); rc.ray.copy(await click(at, look, x, y)); ms = Math.max(ms, performance.now() - t)
      const got = ui.getState().selected as string | null, hits: Intersection[] = []; for (const m of list) m.raycast(rc, hits); hits.sort((a, b) => a.distance - b.distance)
      // glass counts if it has a card, else one looks through it
      const card = (h: Intersection) => (partOf(h.object)?.userData.part ?? tapOf(h.object) ?? loose(h.object, h.point)) as string | null, k = hits.findIndex(h => card(h) || !clear(h.object)), f = hits[k]; if (!f) continue
      const id = card(f); n++; if (!id) none++
      if (partOf(f.object) && hits[k + 1] && !partOf(hits[k + 1].object)) behind++
      if (got !== id && !hits.some(h => Math.abs(h.distance - f.distance) < 1e-4 && card(h) === got)) { bad++; wrong.push(`${name} ${x},${y}: in front ${id} (${f.object.name || 'no name'}${clear(f.object) ? ', glass' : ''}, ${f.distance.toFixed(3)} m), picked ${got}; next ${hits.slice(k + 1, k + 4).map(h => card(h) + ' ' + h.distance.toFixed(3)).join(', ')}, picked ${got}`) }
    }
    clicks += n; tally.push(`${name}: ${n} clicks, ${bad} wrong, ${none} on pieces without a card, ${behind} with a loose piece behind a part, slowest ${Math.round(ms)} ms`)
  }
  if (N > 3) console.log(tally.join('\n')); expect(clicks).toBeGreaterThan(8 * N); expect(wrong).toEqual([])
}, 900000)
