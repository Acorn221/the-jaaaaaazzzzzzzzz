import { ease, step, type Mode } from './linkage'

/**
 * How the seats move, in Honda's order. MANUAL (2008 US Fit handbook, pages 91 and 92): front seats as far forward as they go, head restraints at their
 * lowest, fold the seatback, then the front seat back "to the desired position". The head restraints stay on (Honda's 2004 to 2006 UK brochures).
 * How far is CALCULATED: seats/sweep.test.ts turns the folding seat through every angle and finds these limits. Metres ahead of the normal position.
 */
export const FRONT = { /** EST: rearmost notch; further back the seat meets the pillar trim */ back: -0.04, /** lets the rear head restraint swing past */ fold: 0.17, /** furthest back over a folded rear seat */ flat: 0 } as const
export type Side = 'L' | 'R'
/** Positions of one side. `run` moves the front seat from `rest` to FRONT.fold; `up` is the rear head restraint, 0 lowest; `off` takes it out, 0 fitted to 1 in the boot; `buckle` tucks the rear buckles in. */
export interface Live { dive: number; tip: number; run: number; rest: number; up: number; off: number }
export const still = (): Live => ({ dive: 0, tip: 0, run: 0, rest: 0, up: 1, off: 0 })
/** Where that front seat is, metres ahead of normal. */
export const slideOf = (s: Live) => s.rest + (FRONT.fold - s.rest) * ease(s.run)
const to = (a: number, b: number, d: number) => a + Math.max(-d, Math.min(d, b - a))
/** Where the front seat may stand once things are still: its own setting, or the limit set by a folded rear seat. */
export const restFor = (front: number, folded: boolean) => Math.max(folded ? FRONT.flat : FRONT.back, Math.min(FRONT.fold, front))

export function advance(s: Live, mode: Mode, front: number, fitted: boolean, dt: number) {
  const swing = (s.dive > 0 && s.dive < 1) || (mode === 'flat' ? s.dive === 0 && s.tip === 0 : s.dive === 1)
  s.rest = to(s.rest, restFor(front, s.dive > 0 || mode === 'flat'), dt * 0.15); s.run = to(s.run, swing ? 1 : 0, dt / 0.8)
  s.up = to(s.up, swing || s.dive > 0 ? 0 : 1, dt / 0.35)
  if (s.dive === 0) s.off = to(s.off, fitted ? 0 : 1, dt / 1.1) // it cannot be reached under the front seat
  // the seatback swings only once the front seat and the head restraint are out of the way
  if (!swing || (s.run === 1 && s.up === 0 && (s.off === 0 || s.off === 1))) step(s, mode, dt)
}
/** What the card says about positions the user asked for and cannot have. */
export function limitNote(front: Record<Side, number>, mode: Record<Side, Mode>) {
  const out = (['L', 'R'] as const).filter(k => mode[k] === 'flat' && front[k] < FRONT.flat).map(k => `The ${k === 'L' ? 'passenger' : 'driver'}'s seat stops ${Math.round((FRONT.flat - front[k]) * 1000)} mm short of where it was: the folded rear seat's head restraint is in the way.`)
  return out.join(' ')
}
export const HEAD_NOTE = 'Honda says the rear head restraints can stay on when the seats fold, at their lowest setting. Click one to lift it out, and again to refit it.'
