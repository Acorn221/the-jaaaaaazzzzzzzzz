import { create } from 'zustand'
import type { Fixing } from '../../data/fixings'
import type { Piece } from '../../data/pieces'
import { useArrived } from '../../perf/at'
import { rig } from '../../scene/find/rig'
import { shut, useUI, type Opening, type UI } from '../../store'
import { setMode } from '../controls'
import type { Area } from './places'
import { currentId, sideOf, TARGETS, type Target } from './targets'

/** `box`: what to light, `name`: what its label says. */
export interface Shown { card: string; number: string; name: string; piece: Piece }
/** What the scene reports back: names of the parts in the way, and the fixing under the pointer or tapped. */
export const useFound = create<{ blockers: string[]; late: boolean; hover: Fixing | null; pinned: Fixing | null; /** Marks on the car now */ marks: Fixing[]; /** The part the camera was taken to, until the person moves well away from it. */ there: string | null; /** The part that was last asked for by name, not tapped */ asked: string | null; /** The marks were switched on from a card, so they go when it closes. */ lent: boolean; /** Just these marks and no others, by id: set by the take-off mode */ only: string[] | null; /** The one piece of the picked part that a row of its part numbers asks for */ piece: Shown | null }>(() => ({ blockers: [], late: false, hover: null, pinned: null, marks: [], there: null, asked: null, lent: false, only: null, piece: null }))
useUI.subscribe((u, was) => {
  if (!useFound.getState().lent) return
  if (!u.fixings) useFound.setState({ lent: false }); else if (!u.selected && was.selected) u.set({ fixings: false })
})
/** Lights one piece of the part on the card, and nothing else of it. Null goes back to the whole part. The view stays. */
export function showPiece(p: Shown | null) { const was = useFound.getState().piece; if (p || was) useFound.setState({ piece: p, only: p?.piece.fix ?? (was?.piece.fix ? null : useFound.getState().only), pinned: null, hover: null }) }
useUI.subscribe((u, was) => { if (u.selected !== was.selected || u.focus !== was.focus) showPiece(null) })
/** The part's own marks on the car, from its card. */
export function lendMarks(on: boolean) { const u = useUI.getState(); if (u.fixings === on) return; u.set({ fixings: on }); useFound.setState({ lent: on }) }

const DOORS: Partial<Record<Area, (side: string) => Opening[]>> = {
  bay: () => ['bonnet'], engine: () => ['bonnet'], gearbox: () => ['bonnet'], boot: () => ['boot'], cabin: s => (s === 'left' ? ['FL'] : ['FR']), doors: s => (s === 'left' ? ['FL'] : ['FR']),
}
/** What has to stand open to see a part. */
export const doorsOf = (t: Target): Opening[] => t.place.open ?? DOORS[t.place.area]?.(sideOf(t.box)) ?? []
let later = () => {}
const focusOf = (t: { id: string; part: string }) => (t.id === t.part ? null : t.id)
/** Picks a part and leaves the view alone, as a tap on it does. */
export function choose(id: string) {
  const t = TARGETS.get(id), u = useUI.getState(); if (!t) return
  later(); later = () => {}; rig.want = null
  useFound.setState({ pinned: null, hover: null, there: null }); u.set({ selected: t.part, focus: focusOf(t), solo: 'auto', hidden: u.hidden.filter(h => h !== t.part && h !== t.id) })
}
/** For something chosen by name, from the search, a list or a shortcut. If it can be seen well enough from here nothing moves; else the camera goes there. `go`: do not look first, as for a link.
    Before the car is up only the card opens; the rest follows by itself, so that the flight starts from something and nothing gets ahead of the outside. */
export function showMe(id: string, go = false) {
  const t = TARGETS.get(id); if (!t) return
  choose(id); useFound.setState({ there: t.id, asked: t.id }); useUI.getState().set({ specs: false })
  if (useArrived.getState().at === 0) { later = useArrived.subscribe(s => { if (s.at > 0) { const u = useUI.getState(); later(); later = () => {}; if (currentId(u) === id) showMe(id, go) } }); return }
  if (go || useUI.getState().mode === 'drive') takeThere(id); else rig.want = { id, go: () => takeThere(id) }
}
/** The door next to the piece, where the card itself would open the driver's. */
function doorFor(open: Opening[], p?: Piece): Opening[] {
  const c = p?.cut ?? (typeof p?.at === 'object' ? p.at : undefined), doors = open.filter(o => /^[FR][LR]$/.test(o)); if (!c || doors.length !== 1) return open
  const z = c.map(b => (b[2] + b[5]) / 2), side = z.every(v => v > 0.15) ? 'R' : z.every(v => v < -0.15) ? 'L' : ''
  return side ? open.map(o => (o === doors[0] ? (o[0] + side) as Opening : o)) : open
}
/** What `there` says after going to a piece. */
export const spotOf = (p: Shown) => `${p.card}/${p.number}`
/** Opens what covers a part and takes the camera there, once. `inside`: to the piece of it that is lit. */
export function takeThere(id: string, inside = false) {
  const t = TARGETS.get(id); if (!t) return
  const piece = inside ? useFound.getState().piece : null, by = (piece?.piece.card && TARGETS.get(piece.piece.card)) || t; if (!inside) showPiece(null)
  rig.want = null; if (useUI.getState().mode === 'drive') setMode('workshop')
  const u = useUI.getState(), { body, casing, explode, open, view, slice } = u
  const need = doorFor(doorsOf(by), piece?.piece)
  // going on to another part without having looked round in between, "Go back" still leads to the view one had oneself
  const before = u.before && !rig.touched ? u.before : { cam: rig.snapshot(), off: rig.offset(), ui: { body, casing, explode, open, view, slice } }
  useFound.setState({ pinned: null, hover: null, blockers: [], there: piece ? spotOf(piece) : t.id, asked: t.id })
  u.set({
    body: by.place.area === 'steel' ? 'frame' : 'solid', casing: 'solid', explode: 0, slice: null, open: { ...shut, ...Object.fromEntries(need.map(o => [o, true])) },
    selected: t.part, focus: focusOf(t), solo: 'auto', specs: false, hidden: u.hidden.filter(h => h !== t.part && h !== t.id), shot: u.shot + 1, before,
  })
}
/** Back to exactly the view one had before being taken to a part. */
export function goBack() {
  const u = useUI.getState(), b = u.before; if (!b) return
  rig.want = null; useFound.setState({ pinned: null, hover: null, there: null })
  u.set({ ...b.ui, selected: null, focus: null, solo: 'auto', before: null })
  const c = b.cam; if (c.length === 7) rig.fly({ at: [c[0], c[1], c[2]], look: [c[3], c[4], c[5]], fov: c[6], off: b.off }, true)
}
export const close = () => { rig.want = null; useFound.setState({ pinned: null, there: null }); useUI.getState().set({ selected: null, focus: null, solo: 'auto' }) }
export function hidePart() {
  const u = useUI.getState(), id = currentId(u); if (!id) return
  useFound.setState({ pinned: null, hover: null })
  u.set({ hidden: [...new Set([...u.hidden, id])], selected: null, focus: null, solo: 'auto' })
}
export const showAll = () => useUI.getState().set({ hidden: [], solo: 'auto' })
export const current = (u: UI) => { const id = currentId(u); return id ? TARGETS.get(id) ?? null : null }
if (typeof window !== 'undefined') (window as any).__pieces = { showPiece, takeThere, choose }
