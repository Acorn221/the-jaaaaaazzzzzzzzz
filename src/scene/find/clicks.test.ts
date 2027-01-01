import { beforeAll, expect, it } from 'vitest'
import { Raycaster, type Intersection, type Mesh, type Object3D } from 'three'
import { SPOTS } from '../../ui/find/spots'
import { TARGETS } from '../../ui/find/targets'
import { buildCar } from './car.testkit'
import { boxOf, carMeshes, find, partOf, seen } from './live'
import { loose } from './pick'

/* Builds the whole car, so it takes about a minute. What it guards: whatever is drawn can be clicked, and whatever can be searched is drawn. */

/** Meshes that no click picks, by name, each with the reason. Keep it short. */
const NO_CARD: Record<string, string> = {
  ...Object.fromEntries('ac-label b-pillar-trim bonnet-stops bulkhead bulkhead-felt carpet filler-conduit filler-guard floor-beam floor-mats front-label front-sill-trim inner-wing mount-pocket rail-links rear-cross-member seat-belt towing-eye wing-grommets'.split(' ').map(n => [n, 'its card comes with the next step'])),
}
const OPEN = { FL: true, FR: true, RL: true, RR: true, bonnet: true, boot: true, flap: true }, SHUT = Object.fromEntries(Object.keys(OPEN).map(k => [k, false]))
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
    for (const t of TARGETS.values()) if (find(t, car)) here.add(t.id)
    for (const [id, s] of Object.entries(SPOTS)) for (const n of s.mesh.names ?? []) if (all.some((m: Mesh) => m.name === n && (s.part ? under(m, s.part) : !partOf(m)))) held.add(`${id}: ${n}`)
  }
  look()
  for (const [body, open] of [['solid', OPEN], ['frame', SHUT], ['solid', SHUT]] as const) { ui.setState({ body, open: { ...open } } as never); await still(); look() }
}, 400000)
it('everything that is drawn can be clicked, or is on the list of exceptions', () => { expect([...bare]).toEqual([]); expect([...lost]).toEqual([]) })
it('the list of exceptions holds nothing that is gone', () => { expect(Object.keys(NO_CARD).filter(k => !used.has(k))).toEqual([]) })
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
