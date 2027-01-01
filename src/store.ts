import { create } from 'zustand'
export type View = 'car' | 'engine' | 'valves' | 'gearbox' | 'chassis' | 'under' | 'cabin' | 'rear'
export type Opening = 'FL' | 'FR' | 'RL' | 'RR' | 'bonnet' | 'boot' | 'flap'
/** How the rest of the car is drawn while a part is selected: only what is in the way faded, everything faded, or nothing else at all. */
export type Solo = 'auto' | 'ghost' | 'only'
/** What to go back to after being taken to a part. */
export interface Before { cam: number[]; off: [number, number]; ui: Pick<UI, 'body' | 'casing' | 'explode' | 'open' | 'view' | 'slice'> }
/** A flat cut through the car: across it (x), along it (z) or level (y), at so many metres in car axes. `side` is the half that stays. */
export interface Slice { axis: 'x' | 'y' | 'z'; at: number; side: 1 | -1 }
export interface UI {
  slice: Slice | null
  mode: 'workshop' | 'drive'
  body: 'solid' | 'xray' | 'frame' | 'off'
  casing: 'solid' | 'cutaway' | 'glass' | 'off'
  explode: number
  slow: number
  open: Record<Opening, boolean>
  lights: boolean; indicator: -1 | 0 | 1; hazard: boolean; /** Rear fog lamp. Lights only with `lights`. */ fog: boolean; wipers: boolean
  /** Card id of the picked part, as in userData.part. */
  selected: string | null
  /** Entry of the part finder, when it is only a piece of `selected` (ui/find/spots.ts). */
  focus: string | null
  solo: Solo; hidden: string[]; fixings: boolean; /** Yellow marks at the jacking points. */ jacks: boolean
  /** Counts requests to take the camera to the picked part. */
  shot: number; before: Before | null
  view: View; viewTick: number
  auto: boolean; sound: boolean; specs: boolean
  hand: boolean
  set: (p: Partial<UI>) => void
  toggle: (o: Opening) => void
  go: (v: View) => void
}
export const shut: Record<Opening, boolean> = { FL: false, FR: false, RL: false, RR: false, bonnet: false, boot: false, flap: false }
const LOOK: Record<View, Partial<UI>> = {
  car: { body: 'solid', casing: 'solid', explode: 0, open: shut },
  engine: { body: 'off', casing: 'cutaway' },
  valves: { body: 'off', casing: 'cutaway', explode: 0 },
  gearbox: { body: 'off', casing: 'cutaway' },
  chassis: { body: 'xray', casing: 'solid', explode: 0 },
  under: { body: 'solid', casing: 'solid', explode: 0, open: shut },
  cabin: { body: 'solid', explode: 0 },
  rear: { body: 'solid', explode: 0, open: { ...shut, boot: true } },
}
export const useUI = create<UI>(set => ({
  slice: null, mode: 'workshop', body: 'solid', casing: 'solid', explode: 0, slow: 0.05, open: shut,
  lights: false, indicator: 0, hazard: false, fog: false, wipers: false, selected: null, focus: null, solo: 'auto', hidden: [], fixings: false, jacks: false, shot: 0, before: null, view: 'car', viewTick: 0,
  auto: true, sound: false, specs: false, hand: false,
  set: p => set(p),
  toggle: o => set(s => ({ open: { ...s.open, [o]: !s.open[o] } })),
  // a door that was opened to show a part goes back to how it was, unless the view sets the doors itself
  go: v => set(s => ({ ...(s.before && { open: s.before.ui.open }), ...LOOK[v], view: v, viewTick: s.viewTick + 1, selected: null, focus: null, solo: 'auto', before: null })),
}))
if (typeof window !== 'undefined') (window as any).__ui = useUI
