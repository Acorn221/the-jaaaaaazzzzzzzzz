export type FixingKind = 'clip' | 'screw' | 'bolt' | 'nut' | 'stud' | 'plug'
/** One clip, screw, bolt, nut, stud or plug. Car axes, metres: x forward, y up, z the car's right. */
export interface Fixing {
  id: string; kind: FixingKind; name: string
  /** part id in PARTS, or an entry of ui/find/spots.ts */ holds: string
  /** other parts that cannot come off while this is in; their cards list it too */ also?: string[]
  at: [number, number, number]
  /** direction it comes out */ out: [number, number, number]
  tool?: string; torque?: string
  /** how to release it */ how?: string
  evidence: { level: 'sourced' | 'derived' | 'estimated'; note: string }
}
/** The door or lid that a fixing swings with. Ids that start with gate- are on the tailgate. */
export const ridesOn = (f: Fixing) => /^bonnet-(seal|pad|hinge)-/.test(f.id) ? 'bonnet' as const : /^gate-/.test(f.id) ? 'boot' as const : (/^(hinge-door|handle-outer)-/.test(f.id) || ['doorTrim', 'doorLatch', 'windowRegulator', 'mirrors'].includes(f.holds) ? (`${f.at[0] > -0.225 ? 'F' : 'R'}${f.at[2] > 0 ? 'R' : 'L'}` as const) : null)
/** The bolts that hold a window's glass go up and down with it. */
export const onGlass = (f: Fixing) => f.id.startsWith('glass-')
export type V3 = [number, number, number]
type Same = { also?: string[]; tool?: string; torque?: string; how?: string; level: Fixing['evidence']['level']; note: string }
/** Fixings of one kind that share everything but their place. Ids that end in -L or -R are on the car's left or right. */
export const set = (kind: FixingKind, name: string, holds: string, { level, note, ...same }: Same, list: [id: string, at: V3, out: V3][]): Fixing[] =>
  list.map(([id, at, out]) => ({ id, kind, name: name + (id.endsWith('-L') ? ', left' : id.endsWith('-R') ? ', right' : ''), holds, at, out, ...same, evidence: { level, note } }))
/** For what holds a door on: each mark goes on the card of its own door. */
export const ofItsDoor = (l: Fixing[]) => l.map(f => ({ ...f, holds: `door${f.at[0] > 0.2 ? 'F' : 'R'}${f.at[2] > 0 ? 'R' : 'L'}` }))
