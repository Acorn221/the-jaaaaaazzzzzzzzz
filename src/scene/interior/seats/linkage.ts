/**
 * Magic Seat linkage, side view, car axes (x forward, y up), metres.
 * MANUAL (Rear Seat Disassembly, Foot Guide and Seat-back Striker pages): the seatback hinges on two brackets on the floor,
 * the cushion swings on arms, and the front of the cushion stands on a U-shaped leg whose foot sits in a guide on the floor.
 * Seatback, cushion, leg and floor therefore make a four-bar linkage.
 * PHOTO: the pivots were measured in Honda's 2005/2006 side views, through a camera solved from the inner door handles. The arm's
 * bolt shows with the seat both up and folded, and turning one into the other puts the floor hinge at (-0.840, 0.439). The edges of
 * the carpeted board give (-0.859, 0.434) independently. A cushion that folds level then needs a leg of about 0.24 m standing
 * just ahead of the floor step. Good to about 20 mm.
 */
export type P2 = [number, number]
export type Mode = 'normal' | 'up' | 'flat'
export const MODES: Mode[] = ['normal', 'up', 'flat']
const rot = (a: number, [x, y]: P2): P2 => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
const add = (a: P2, b: P2): P2 => [a[0] + b[0], a[1] + b[1]]
export const dist = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** Turn an angle into -pi..pi */
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

/** Floor hinge of the seatback */
export const HINGE: P2 = [-0.85, 0.436]
/** Cushion pivot in seatback axes: distance up the back, and behind the middle of its foam */
export const ARM: P2 = [0.165, 0.004]
/** Leg pivot in cushion axes, from the cushion pivot */
export const LEG_AT: P2 = [0.4, -0.152]
/** Leg foot in its floor guide */
export const GUIDE: P2 = [-0.527, 0.252]
export const LEAN = 0.41, SIT = 0.16
/** Rotation of the seatback about z. It is drawn lying flat with the carpet up, so 0 is folded. */
export const BACK_UP = Math.PI / 2 + LEAN
/** Cushion angle when tipped up against the seatback, and the leg folded along its underside */
export const TIPPED = BACK_UP - 0.02, STOWED = Math.PI + 0.03

/** PHOTO: the back's foam starts this far up from the hinge */
export const RISE = 0.085
/** Side latch on the seatback, measured in the foam's own axes from its foot. PHOTO: the bright loop at car x -1.023, y 0.800 in Honda's 2006 side views, seats up and cushion raised, about 10 mm */
export const LATCH: P2 = [0.318, 0.013]
/** Where the latch meets the U-shaped striker on the body, car axes */
export const STRIKE_AT: P2 = add(HINGE, rot(BACK_UP, [RISE + LATCH[0], LATCH[1]]))

const pivot = (back: number) => add(HINGE, rot(back, ARM))
export const LEG = dist(add(pivot(BACK_UP), rot(SIT, LEG_AT)), GUIDE)
const REACH = Math.hypot(...LEG_AT), OFF = Math.atan2(LEG_AT[1], LEG_AT[0])

export interface Pose { back: number; pivot: P2; cushion: number; legAt: P2; /** direction of the leg, car axes */ leg: number; foot: P2 }
/** Where everything is: `dive` 0..1 folds the seat flat, `tip` 0..1 lifts the cushion. Only one may be above 0 at a time. */
export function solve(dive: number, tip: number): Pose {
  const back = BACK_UP * (1 - dive), p = pivot(back)
  // the leg pivot lies on a circle about the cushion pivot and another about the foot
  const dx = GUIDE[0] - p[0], dy = GUIDE[1] - p[1], d = Math.hypot(dx, dy), t = (REACH ** 2 - LEG ** 2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, REACH ** 2 - t * t))
  const at: P2 = [p[0] + (dx * t - dy * h) / d, p[1] + (dy * t + dx * h) / d]
  const cushion = wrap(Math.atan2(at[1] - p[1], at[0] - p[0]) - OFF), leg = Math.atan2(GUIDE[1] - at[1], GUIDE[0] - at[0])
  if (tip <= 0) return { back, pivot: p, cushion, legAt: at, leg, foot: GUIDE }
  // the foot leaves the guide: the cushion swings up on its arms while the leg folds under it
  const c = cushion + (TIPPED - cushion) * tip, own = ((leg - cushion) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI), q = Math.min(1, tip * 1.6)
  const a = c + own + (STOWED - own) * q, l = add(p, rot(c, LEG_AT))
  return { back, pivot: p, cushion: c, legAt: l, leg: a, foot: add(l, [LEG * Math.cos(a), LEG * Math.sin(a)]) }
}
/** Move dive and tip towards a mode, always going back through the normal position. */
export function step(s: { dive: number; tip: number }, mode: Mode, dt: number) {
  const D = mode === 'flat' && s.tip === 0 ? 1 : 0, T = mode === 'up' && s.dive === 0 ? 1 : 0
  s.dive += Math.max(-dt / 1.3, Math.min(dt / 1.3, D - s.dive)); s.tip += Math.max(-dt / 0.9, Math.min(dt / 0.9, T - s.tip))
}
export const ease = (t: number) => t * t * (3 - 2 * t)
