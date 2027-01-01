import { useAcCaps } from '../../scene/bay/acCaps'
import { create } from 'zustand'
import { PARTS } from '../../data/parts'
import { useUI, type Opening } from '../../store'
import * as seats from '../../scene/interior/seats/state'
import { useFittings } from '../../scene/interior/roof/fittings'
import { useLamps } from '../../scene/interior/roof/lamps'
import { useBootFloor } from '../../scene/interior/boot/floor'
import { useFuse } from '../../scene/interior/dash/fuse'
import { useWanted } from '../rebuild/Entry'
import { useAir } from '../../scene/hvac/airShow'
import { useSide } from '../../scene/body/lamps/side'
import { useGlove, type GloveStep } from '../../scene/interior/dash/glove'

/** Things a part can do when clicked, offered as a button on its card as well. To add one, call addAct from the part's module. */
export interface Act { label: () => string; run: () => void; /** calls back whenever the label may have changed */ watch?: (f: () => void) => () => void; /** True while the part keeps its own colours and nothing fades for it, because what it uncovers is the thing to look at */ bare?: () => boolean; /** A line right under the buttons, or nothing: what the act shows, for a picture that needs a key */ note?: () => string }
export const useActs = create<{ list: Record<string, Act[]>; n: number }>(() => ({ list: {}, n: 0 }))
export function addAct(id: string, act: Act) {
  useActs.setState(s => ({ list: { ...s.list, [id]: [...(s.list[id] ?? []), act] } }))
  act.watch?.(() => useActs.setState(s => ({ n: s.n + 1 })))
}
const fuse: Act = { label: () => (useFuse.getState().off ? 'Put the fuse cover back' : 'Take the fuse cover off'), run: () => useFuse.getState().flip(), watch: f => useFuse.subscribe(f) }
addAct('fuseCover', fuse); addAct('fuseBoxCabin', { ...fuse, bare: () => useFuse.getState().off }) // the fuses' own colours tell their ratings
// being shown the fuse box takes its cover off, and moving on puts it back
let lifted = false
useUI.subscribe((u, was) => {
  if (u.shot !== was.shot && u.focus === 'fuseBoxCabin') { if (!useFuse.getState().off) { lifted = true; useFuse.setState({ off: true }) } }
  else if (lifted && was.focus === 'fuseBoxCabin' && u.focus !== was.focus) { lifted = false; if (u.selected !== 'fuseCover') useFuse.setState({ off: false }) }
})

// the glovebox and the pollen filter behind it, in the order of Honda's manual. A later step brings the earlier ones with it
const at = () => useGlove.getState().step, move = (from: GloveStep, off: string, on: string): Act => ({ label: () => (at() >= from ? on : off), run: () => useGlove.getState().go(at() >= from ? ((from - 1) as GloveStep) : from), watch: f => useGlove.subscribe(f), bare: () => at() >= from })
addAct('glovebox', move(1, 'Open the glovebox', 'Shut the glovebox')); addAct('gloveInner', move(2, 'Take the box out', 'Put the box back'))
for (const id of ['hvFilterTray', 'hvFilter']) addAct(id, { ...move(3, 'Slide the tray out', 'Push the tray back'), bare: () => at() >= 2 })
addAct('hvFilter', move(4, 'Lift the filter off', 'Lay the filter back'))
// being shown the filter or the box clears the way to it, and moving on shuts the glovebox again
let cleared = false
const BEHIND: Record<string, GloveStep> = { hvFilter: 2, hvFilterTray: 2, gloveInner: 1 }
useUI.subscribe((u, was) => {
  const now = u.selected ?? ''
  if (u.shot !== was.shot && now in BEHIND) { cleared ||= at() === 0; if (at() < BEHIND[now]) useGlove.getState().go(BEHIND[now]) }
  else if (cleared && u.selected !== was.selected && !(now in BEHIND)) { cleared = false; if (now !== 'glovebox') useGlove.getState().go(0) }
})

// a diagram of the air's way, on the cards of the controls and of the pieces that steer it. It goes when the card is closed or another opened, and for Drive and the gearbox rebuild
const AIR = ['heater', 'hvCase', 'hvFlaps', 'hvDucts']
for (const id of AIR) addAct(id, { label: () => (useAir.getState().on ? 'Hide the air arrows' : 'Show where the air goes (diagram)'), run: () => useAir.getState().flip(), watch: f => useAir.subscribe(f), note: () => (useAir.getState().on ? 'Diagram, not measured. White: coming in. Blue: cooled. Orange: warmed. Purple: mixed.' : ''), ...(id === 'heater' ? { bare: () => useAir.getState().on } : {}) }) // the knobs keep their own colours, to be read while they are turned
const calm = () => { if (useAir.getState().on) useAir.setState({ on: false }) }
useUI.subscribe((u, was) => { if ((u.selected !== was.selected && !AIR.includes(u.selected ?? '')) || u.mode === 'drive') calm() })
useWanted.subscribe(w => { if (w.on) calm() })

const floor: Act = { label: () => (useBootFloor.getState().up ? 'Lay the boot floor down' : 'Lift the boot floor'), run: () => useBootFloor.getState().flip(), watch: f => useBootFloor.subscribe(f) }, UNDER = ['spareWheel', 'toolKit']
for (const id of UNDER) addAct(id, floor)
addAct('bootFloor', { ...floor, bare: () => useBootFloor.getState().up })
// being shown the spare wheel or the tools lifts the floor off them, and moving on lays it down
let raised = false
useUI.subscribe((u, was) => {
  const now = u.selected ?? ''
  if (u.shot !== was.shot && UNDER.includes(now)) { if (!useBootFloor.getState().up) { raised = true; useBootFloor.setState({ up: true }) } }
  else if (raised && u.selected !== was.selected && !UNDER.includes(now)) { raised = false; if (now !== 'bootFloor') useBootFloor.setState({ up: false }) }
})
// head restraints taken out lie on the floor: lifting it puts them back first, and taking one out lays it down
const loose = () => { const h = seats.useSeats.getState().heads; return !h.L || !h.R }
useBootFloor.subscribe((s, was) => { if (s.up && !was.up && loose()) seats.useSeats.getState().set({ heads: { L: true, R: true } }) })
seats.useSeats.subscribe(() => { if (useBootFloor.getState().up && loose()) useBootFloor.setState({ up: false }) })

// doors and lids
for (const [id, k, what] of [['bonnet', 'bonnet', 'bonnet'], ['tailgate', 'boot', 'boot'], ...(['FR', 'FL', 'RR', 'RL'] as const).map(k => ['door' + k, k, 'door'] as const)] as const)
  addAct(id, { label: () => `${useUI.getState().open[k] ? 'Close' : 'Open'} the ${what}`, run: () => useUI.getState().toggle(k), watch: f => useUI.subscribe((u, was) => { if (u.open !== was.open) f() }) })

// the seats fold from their card; each half on its own is under More
{ const s = seats.useSeats, both = (m: 'flat' | 'up') => { const { L, R } = s.getState(); return L === m && R === m }, watch = (f: () => void) => s.subscribe(f)
  const flip = (m: 'flat' | 'up') => { const to = both(m) ? 'normal' : m; s.getState().set({ L: to, R: to }) }
  addAct('magic', { label: () => (both('flat') ? 'Put the rear seats back up' : 'Fold the rear seats flat'), run: () => flip('flat'), watch })
  addAct('magic', { label: () => (both('up') ? 'Lower the rear cushions' : 'Tip the rear cushions up'), run: () => flip('up'), watch })
  addAct('seats', { label: () => (s.getState().long ? 'Put the passenger seat back up' : 'Lay the passenger seat flat'), run: () => s.getState().set({ long: !s.getState().long }), watch }) }

const flap = 'flap' as Opening
if ('fuelFlap' in PARTS) for (const id of ['fuelFlap', 'fuelCap']) addAct(id, { label: () => (useUI.getState().open[flap] ? 'Close the fuel flap' : 'Open the fuel flap'), run: () => useUI.getState().toggle(flap), watch: f => useUI.subscribe((u, was) => { if (u.open !== was.open) f() }) })

// head restraints that lift out, and the seats' own notes: used as soon as the seats have them
type Side = 'L' | 'R'
const seat = seats as typeof seats & { useSeatNote?: () => string }, heads = () => seat.useSeats.getState() as unknown as { heads?: Record<Side, boolean>; head?: (k: Side) => void }
if (heads().head) for (const [k, side] of [['L', 'left'], ['R', 'right']] as const)
  addAct('magic', { label: () => `${heads().heads?.[k] ? 'Lift out' : 'Refit'} ${side} rear headrest`, run: () => heads().head!(k), watch: f => seat.useSeats.subscribe(f) })
export const useSeatNote = seat.useSeatNote ?? (() => '')
export const HEAD_NOTE = Object.values(import.meta.glob<{ HEAD_NOTE?: string }>('../../scene/interior/seats/motion.ts', { eager: true }))[0]?.HEAD_NOTE ?? ''

interface OilCap { off: boolean; flip: () => void }
type Store<T> = { getState: () => T; setState: (p: Partial<T>) => void; subscribe: (f: () => void) => () => void }
const oil = Object.values(import.meta.glob<{ useOilCap?: Store<OilCap> }>('../../scene/engine/oilCap.ts', { eager: true }))[0]?.useOilCap
if (oil) addAct('oilCap', { label: () => (oil.getState().off ? 'Refit the oil cap' : 'Unscrew the oil cap'), run: () => oil.getState().flip(), watch: f => oil.subscribe(f) })

for (const [id, k, what] of [['acLow', 'low', 'low pressure'], ['acHigh', 'high', 'high pressure']] as const) addAct(id, { label: () => `${useAcCaps.getState()[k] ? 'Refit' : 'Show it without'} the ${what} cap`, run: () => useAcCaps.getState().flip(k), watch: f => useAcCaps.subscribe(f) })

// on the roof
const fit = useFittings, lamp = useLamps
addAct('centreMirror', { label: () => (fit.getState().night ? 'Set the mirror for day' : 'Set the mirror for night'), run: () => fit.getState().dip(), watch: f => fit.subscribe(f) })
for (const [k, who] of [['visorR', 'driver\'s'], ['visorL', 'passenger\'s']] as const) addAct('sunvisors', { label: () => `Turn the ${who} visor ${fit.getState()[k] ? 'up' : 'down'}`, run: () => fit.getState().visor(k), watch: f => fit.subscribe(f) })
for (const k of ['right', 'left'] as const) addAct('mapLamp', { label: () => `Switch the ${k} lamp ${lamp.getState()[k] ? 'off' : 'on'}`, run: () => lamp.getState().press(k), watch: f => lamp.subscribe(f) })
addAct('ceilingLamp', { label: () => ({ door: 'Switch to ON', on: 'Switch to OFF', off: 'Switch to the door position' })[lamp.getState().dome], run: () => lamp.getState().cycle(), watch: f => lamp.subscribe(f) })

addAct('sidelightBulb', { label: () => (useSide.getState().on ? 'Switch the sidelights off' : 'Switch the sidelights on'), run: () => useSide.getState().flip(), watch: f => useSide.subscribe(f), note: () => (useUI.getState().lights ? 'The headlamps are on, and the sidelights with them.' : '') })
