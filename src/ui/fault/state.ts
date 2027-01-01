import { create } from 'zustand'
import { rig } from '../../scene/find/rig'
import { useFuse } from '../../scene/interior/dash/fuse'
import { useUI, type Opening } from '../../store'
import { useFound } from '../find/actions'
import { useWiring } from '../wiring/state'
import type { BoxId } from './boxes'
import type { Cover, Part } from './model'

/** What to go to: one of the two boxes, or drawn runs. */
export type Goal = { box: BoxId } | { runs: string[]; plug?: string } | { part: Part }
/** What the person read off the cabin box's cover. Kept for the visit. */
export const useCover = create<{ cover: Cover | null }>(() => ({ cover: null }))
/** What the car shows for the page that is open. scene/fault/Scene.tsx reads it. */
export const useFault = create<{ lit: string | null; /** A part that is lit */ part: Part | null; /** Fuses and relays can be tapped on the car */ box: BoxId | null; /** Runs, or a place on the car, can be tapped */ cable: boolean; /** Runs within a hand's width of the tap */ near: string[]; go: { to: Goal; n: number } | null; /** What a tap on a fuse does: the panel says */ tap: ((key: string) => void) | null }>(() => ({ lit: null, part: null, box: null, cable: false, near: [], go: null, tap: null }))
/** Sets what is lit. Never moves the view. */
export function show(p: { lit?: string | null; box?: BoxId | null; runs?: string[] | null; part?: Part | null; cable?: boolean; picked?: string | null }) {
  const box = p.box ?? null, runs = p.runs ?? null, cable = !!p.cable
  useFault.setState({ lit: p.lit ?? null, part: p.part ?? null, box, cable, go: null })
  useFuse.setState({ off: box === 'cabin', hood: box === 'bonnet' })
  const on = cable || !!runs?.length; useWiring.setState({ on, own: on, path: runs?.length ? runs : null, picked: p.picked ?? null })
}
export function leave() { show({}); useFault.setState({ near: [] }) }
/** Only for a "Show me" button. */
export function goTo(to: Goal, open: Opening[]) {
  const u = useUI.getState(), { body, casing, explode, view, slice } = u
  const before = u.before && !rig.touched ? u.before : { cam: rig.snapshot(), off: rig.offset(), ui: { body, casing, explode, open: u.open, view, slice } }
  useFound.setState({ there: null }); rig.touched = false
  u.set({ body: 'solid', explode: 0, slice: null, open: { ...u.open, ...Object.fromEntries(open.map(o => [o, true])) }, before })
  useFault.setState(s => ({ go: { to, n: (s.go?.n ?? 0) + 1 } }))
}
