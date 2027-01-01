import { create } from 'zustand'
import { useUI } from '../../../store'

/**
 * The two roof lamps and their switches.
 * PHOTO: the ceiling lamp's slider has ON at the car's left, OFF at the right and an unmarked middle; each map lamp has a push switch behind the outer end of its lens.
 * HANDBOOK (2008 Fit, a US edition; no UK page was found): the middle position follows the doors. The light fades about 30 s after the last door shuts, and
 *   goes out after 3 minutes if a door stays open with the key out.
 * EST: how fast the fade itself runs, and how bright the lamps are in the cabin.
 */
export type DomeAt = 'on' | 'door' | 'off'
const NEXT: Record<DomeAt, DomeAt> = { door: 'on', on: 'off', off: 'door' }
export const HOLD = 30, FADE = 2.5, LIMIT = 180
interface Lamps { dome: DomeAt; left: boolean; right: boolean; cycle: () => void; press: (k: 'left' | 'right') => void }
export const useLamps = create<Lamps>((set, get) => ({ dome: 'door', left: false, right: false, cycle: () => set({ dome: NEXT[get().dome] }), press: k => set({ [k]: !get()[k] } as Partial<Lamps>) }))
/** Brightness of each lamp now, 0 to 1. */
export const lit = { left: 0, right: 0, dome: 0 }
/** What the ceiling lamp should do, from its switch, how long a door has been open and how long all have been shut (seconds). */
export const wanted = (at: DomeAt, open: number, shut: number) => (at === 'on' ? 1 : at === 'off' ? 0 : open > 0 ? (open < LIMIT ? 1 : 0) : shut < HOLD ? 1 : Math.max(0, 1 - (shut - HOLD) / FADE))
const timer = { open: 0, shut: Infinity }
/** Steps the lamps on by dt seconds, and passes their light on to `glow`, the value the cabin's materials read. It is handed in, because this file is loaded before three is. Filaments take about a tenth of a second to come up and die away. */
export function step(dt: number, glow: { set: (x: number, y: number, z: number, w: number) => unknown }) {
  const s = useLamps.getState(), o = useUI.getState().open, any = o.FL || o.FR || o.RL || o.RR
  if (any) { timer.open += dt; timer.shut = 0 } else { if (timer.open >= LIMIT) timer.shut = Infinity; timer.open = 0; timer.shut += dt }
  const to = { left: +s.left, right: +s.right, dome: wanted(s.dome, timer.open, timer.shut) }, k = 1 - Math.exp(-dt / 0.06); let moved = false
  for (const n of ['left', 'right', 'dome'] as const) { const d = to[n] - lit[n]; if (d) { lit[n] = Math.abs(d) < 0.003 ? to[n] : lit[n] + d * k; moved = true } }
  glow.set(lit.left, lit.right, lit.dome, 0); return moved
}
if (typeof window !== 'undefined') (window as unknown as { __lamps: unknown }).__lamps = useLamps
