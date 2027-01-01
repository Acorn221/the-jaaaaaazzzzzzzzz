import { create } from 'zustand'
import { poseFor } from '../../scene/find/frame'
import { join } from '../../scene/find/live'
import { rig } from '../../scene/find/rig'
import { shut, useUI, type Opening } from '../../store'
import type { Area, Box } from '../find/places'
import { TARGETS } from '../find/targets'
import { BELT, boxOfSpot, SPOTS } from './spots'

/** One thing lit on the car: a card's own shape, or the rings and lines of a small part. `n`: its number in the list. Fetched with the page. */
export interface Lit { id: string; small: boolean; n: number; est?: boolean }
export const useMarks = create<{ lit: Lit[]; panel: string | null }>(() => ({ lit: [], panel: null }))
const text = (l: Lit[]) => l.map(x => `${x.small}${x.id}${x.n}`).join()
/** `old`: the small part, if it has a mark; else the card `id` lights up. */
export function light(all: { id: string | null; old?: string }[], panel: string | null = null) {
  const lit: Lit[] = [], was = useMarks.getState()
  all.forEach((x, i) => { const small = !!x.old && x.old in SPOTS, id = small ? x.old! : x.id; if (id && (small || TARGETS.get(id)?.box) && !lit.some(l => l.id === id && l.small === small)) lit.push({ id, small, n: i + 1, est: small && SPOTS[id].est }) })
  if (text(lit) !== text(was.lit) || panel !== was.panel) useMarks.setState({ lit, panel })
}
export const boxOfLit = (l: Lit): Box => (l.small ? boxOfSpot(SPOTS[l.id]) : TARGETS.get(l.id)!.box!)
const HOOD: Area[] = ['bay', 'engine'], areaOf = (l: Lit) => (l.small ? SPOTS[l.id].area : TARGETS.get(l.id)!.place.area), doors = (l: Lit): Opening[] => (l.small ? SPOTS[l.id].open ?? (HOOD.includes(areaOf(l)) ? ['bonnet'] : []) : TARGETS.get(l.id)!.place.open ?? (HOOD.includes(areaOf(l)) ? ['bonnet'] : areaOf(l) === 'boot' ? ['boot'] : []))
/** Where the lit parts are, if a closed lid hides most of them */
export const hiddenBy = (lit: Lit[]) => { const n = lit.filter(l => HOOD.includes(areaOf(l))).length, m = lit.filter(l => ['under', 'corner'].includes(areaOf(l))).length; return !lit.length ? null : n * 2 > lit.length ? 'Under the bonnet' : m * 2 > lit.length ? 'Underneath and at the wheels' : null }

/** Takes the view there and opens what is in the way. "Back to where I was" undoes it. */
function go(b: Box, area: Area, from: [number, number, number] | undefined, need: Opening[], clear?: boolean) {
  const u = useUI.getState(), { body, casing, explode, open, view, slice } = u, before = u.before && !rig.touched ? u.before : { cam: rig.snapshot(), off: rig.offset(), ui: { body, casing, explode, open, view, slice } }
  rig.want = null; rig.touched = false; rig.measure()
  u.set({ body: clear ? 'xray' : 'solid', casing: 'solid', explode: 0, slice: null, specs: false, open: { ...shut, ...Object.fromEntries(need.map(o => [o, true])) }, before })
  rig.fly(poseFor(b, { area, from, plain: true }), true)
}
/** Marks on the tailgate itself: they would hang in the air with it open */
const ON_LID = new Set(['rearScreenTrim', 'rearWiper', 'highBrakeLamp', 'gateStops', 'washerJets'])
/** Never closer than this: one has to see where on the car it is. */
const roomy = (b: Box, r: number): Box => { const out = [...b] as unknown as number[]; for (let k = 0; k < 3; k++) { const m = (b[k] as number + (b[k + 3] as number)) / 2, h = Math.max(r, ((b[k + 3] as number) - (b[k] as number)) / 2); out[k] = m - h; out[k + 3] = m + h } return out as unknown as Box }
export function goSmall(id: string) { const s = SPOTS[id]; if (s) go(roomy(boxOfSpot(s), 0.16), s.area, s.from, doors({ id, small: true, n: 1 }), s.clear) }
/** All of it at the belt end of the engine: from the front the headlamp stands before it, so it is seen from above, through the bodywork. */
export const beltEnd = (lit: Lit[]) => lit.length > 0 && lit.every(l => { const b = boxOfLit(l) as unknown as number[]; return HOOD.includes(areaOf(l)) && b[2] > 0.2 && b[5] < 0.46 })
export function showAllLit() {
  const lit = useMarks.getState().lit; if (!lit.length) return
  const area = areaOf(lit[0]), belt = beltEnd(lit), low = hiddenBy(lit) === 'Underneath and at the wheels', b = join(lit.map(l => { const q = boxOfLit(l), pair = !l.small && q[6]; return (pair ? [q[0], q[1], -q[5], q[3], q[4], q[5]] : q.slice(0, 6)) as unknown as Box })), x = ((b[0] as number) + (b[3] as number)) / 2
  go(belt ? roomy(b, 0.16) : b, area, belt ? BELT : lit.every(l => areaOf(l) === 'cabin') ? [-0.6, 0.7, 0.8] : low ? [x > 0 ? 0.7 : -0.7, -0.6, 0.8] : [x > 0 ? 0.6 : -0.9, 0.9, 0.5], [...new Set(lit.flatMap(doors))].filter(o => o !== 'boot' || !lit.some(l => ON_LID.has(l.id))), hiddenBy(lit) === 'Under the bonnet' && lit.some(l => l.small && SPOTS[l.id].clear))
}
