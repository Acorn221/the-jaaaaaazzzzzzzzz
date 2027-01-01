import { DIFFERENTIAL_SHIMS, differentialShim, GROUPS, type Direction, type Figure, type GroupId, type Limit, type PartRef, type Phase, type Shim, type Step } from '../../data/rebuild'

/* Works out, from the steps alone, what is still together at each one and which way its parts leave. No drawing here. */

/** Car axes: x forward, y up, z towards the clutch end. */
export type V3 = [number, number, number]
/** Which assembly lies on the bench in each phase. */
export type Bench = 'case' | 'main' | 'counter' | 'diff' | 'lever'
const BENCH: Record<Phase, Bench> = {
  removal: 'case', drain: 'case', stripdown: 'case', 'mainshaft-strip': 'main', 'countershaft-strip': 'counter', 'differential-strip': 'diff', 'lever-strip': 'lever', inspection: 'case',
  'bearings-seals': 'case', 'countershaft-build': 'counter', 'mainshaft-build': 'main', 'differential-build': 'diff', 'differential-shim': 'diff', 'mainshaft-shim': 'main', 'lever-build': 'lever',
  casing: 'case', clutch: 'case', hydraulics: 'case', driveshafts: 'case', refit: 'case', fluid: 'case', checks: 'case',
}
export const benchOf = (p: Phase) => BENCH[p]
export const PHASES: Record<Phase, string> = {
  removal: 'Take the gearbox out', drain: 'Drain the oil', stripdown: 'Open the gearbox', 'mainshaft-strip': 'Strip the mainshaft', 'countershaft-strip': 'Strip the countershaft', 'differential-strip': 'Strip the differential', 'lever-strip': 'Strip the change lever', inspection: 'Inspect and measure',
  'bearings-seals': 'Bearings and seals', 'countershaft-build': 'Build the countershaft', 'mainshaft-build': 'Build the mainshaft', 'differential-build': 'Build the differential', 'differential-shim': 'Choose the differential shim', 'mainshaft-shim': 'Choose the mainshaft shim', 'lever-build': 'Build the change lever',
  casing: 'Close the gearbox', clutch: 'Clutch release', hydraulics: 'Slave cylinder', driveshafts: 'Driveshafts', refit: 'Put the gearbox back', fluid: 'Fill with oil', checks: 'Final checks',
}
const DOWN = new Set<Phase>(['removal', 'drain', 'stripdown', 'mainshaft-strip', 'countershaft-strip', 'differential-strip', 'lever-strip', 'inspection'])
export type Half = 'down' | 'up'
export const halfOf = (p: Phase): Half => (DOWN.has(p) ? 'down' : 'up')

const list = (s: string) => s.split(' ') as PartRef[]
/** What lies on the bench while one assembly is being worked on. */
const ASSEMBLY: Record<Exclude<Bench, 'case'>, PartRef[]> = { main: GROUPS.mainshaftAssembly.items, counter: GROUPS.countershaftAssembly.items, diff: GROUPS.differentialAssembly.items, lever: GROUPS.shiftLeverAssembly.items }
/** What travels with a part when that part is lifted out, unless a step took it off before. */
const CARRY: Partial<Record<PartRef, PartRef[]>> = {
  transmissionHousing: list('gbGutter gbOilGuideM gbShimMain gbShimDiff gbSealDiffL gbFiller gbWasher20 gbDrain gbWasher14 gbWasher18 gbMountStud gbHanger gbSealingScrew gbSetScrew gbWasher12 gbBall gbBallSpring gbSnapRing gbDowel8 gbJointBolt'),
  gbSlaveBody: list('gbSlaveSpring gbSlaveCup gbSlavePiston gbSlaveBoot gbPushRod gbSlaveUnion gbSlaveORing gbRollPin gbBleeder gbBleederCap'),
  gbFluidBracket: list('gbFluidDamper gbFluidBolt gbBanjoBolt gbBanjoWasher'),
  gbCableBracket: list('gbCableClip gbHarnessStay'),
  gbHanger: list('gbPipeClip'), // it clips on the hanger
}
/** On the car and not on the gearbox, so never shown unless a step names them. */
const ON_CAR = new Set<PartRef>([...GROUPS.driveshafts.items, ...list('gbHeatCover gbHeatCoverBolt gbPilotBearing gbFlywheelPin gbLowerPlate gbLowerPlateBolt gbCableWasher gbCotterPin')])

type Dir = 'off' | 'on'
const refs = (s: Step, d: Dir) => (d === 'off' ? s.removes : s.fits) ?? []
const groups = (s: Step, d: Dir): GroupId[] => (d === 'off' ? s.groupsOff : s.groupsOn) ?? []
/** The step's moving parts with whatever they carry, one unit for each thing that moves by itself, innermost first. */
function units(s: Step, d: Dir, bench: Bench, there: (p: PartRef) => boolean): PartRef[][] {
  const named = new Set(refs(s, d)), sets = groups(s, d).map(g => (GROUPS[g].items as PartRef[]).filter(there)), inSet = new Set(sets.flat())
  // both shafts travel in mesh with each other, with the forks in their sleeves
  const joined = inSet.has('gbMainshaft') && inSet.has('gbCountershaft') ? [sets.flat()] : sets
  const single = refs(s, d).filter(p => !inSet.has(p) && there(p)).map(p => [p, ...(bench === 'case' ? CARRY[p] ?? [] : []).filter(c => !named.has(c) && !inSet.has(c) && there(c))])
  // the first to come off is the outermost, and the last to go on
  const seen = new Set<PartRef>(), all = [...single, ...joined].map(u => u.filter(p => !seen.has(p) && seen.add(p))).filter(u => u.length)
  return d === 'off' ? all.reverse() : all
}
export interface Scene {
  /** In place, or about to be moved. */ shown: Set<PartRef>
  /** What moves in this step, innermost first; each travels as one. */ moves: PartRef[][]
  /** 1: comes off, -1: goes on, 0: nothing moves */ sense: 1 | -1 | 0
  hot: Set<PartRef>; bench: Bench
  /** The parts lie on the bench by themselves. */ aside: boolean
}
/** Every step's picture, worked out once. */
export function scenes(steps: Step[], all: PartRef[]): Scene[] {
  const out: Scene[] = new Array(steps.length)
  for (const half of ['down', 'up'] as Half[]) for (const b of ['case', 'main', 'counter', 'diff', 'lever'] as Bench[]) {
    const d: Dir = half === 'down' ? 'off' : 'on'
    const idx = steps.map((_, i) => i).filter(i => halfOf(steps[i].phase) === half && benchOf(steps[i].phase) === b)
    const universe = new Set<PartRef>(b === 'case' ? all.filter(p => !ON_CAR.has(p)) : ASSEMBLY[b]), gone = new Set<PartRef>(), rides = new Map<PartRef, PartRef>()
    // coming apart runs forwards from everything together; going together runs backwards from the finished assembly
    for (const i of half === 'down' ? idx : [...idx].reverse()) {
      // old seals come out between taking apart and putting together: they leave although the rest is on its way back
      const s = steps[i], other: Dir = d === 'on' && !refs(s, 'on').length && !groups(s, 'on').length && refs(s, 'off').length ? 'off' : d, mine = refs(s, other), there = (p: PartRef) => !gone.has(p)
      // work on something that is away on the bench by itself: it left inside a larger piece, or never was part of this one
      const aside = !!s.trial || (mine.length > 0 && !mine.some(p => (there(p) || (other !== d && !rides.has(p))) && (b === 'case' || universe.has(p)))) || (mine.length === 0 && groups(s, other).length === 0 && s.phase === 'inspection')
      if (aside) {
        const moves = s.trial ? [] : units(s, other, 'lever', () => true), shown = new Set<PartRef>([...s.items, ...moves.flat()])
        for (const p of moves.flat()) if (rides.has(p)) shown.add(rides.get(p)!)
        if (s.phase === 'driveshafts') for (const p of GROUPS.driveshafts.items) shown.add(p)
        out[i] = { shown, moves, sense: !moves.length ? 0 : other === 'off' ? 1 : -1, hot: new Set(moves.length ? moves.flat() : s.items), bench: b, aside: true }
        continue
      }
      const moves = units(s, other, b, p => there(p) || (mine.includes(p) && (rides.has(p) || other !== d))), shown = new Set([...universe].filter(there)); for (const p of moves.flat()) shown.add(p); if (!moves.length) for (const p of s.items) shown.add(p)
      for (const p of moves.flat()) if (gone.has(p) && rides.has(p)) shown.add(rides.get(p)!)
      const hot = new Set<PartRef>(moves.length ? moves.map(u => u[0]) : s.items); for (const g of moves.length ? groups(s, other) : []) for (const p of GROUPS[g].items) hot.add(p)
      out[i] = { shown, moves, sense: !moves.length ? 0 : other === 'off' ? 1 : -1, hot, bench: b, aside: false }
      for (const u of moves) for (const p of u) { if (!gone.has(p) && u[0] === 'transmissionHousing' && p !== u[0]) rides.set(p, u[0]); gone.add(p) }
    }
  }
  return out
}

/** Which way a part leaves in the model, where Honda does not say. */
export type Path = 'clutch' | 'outer' | 'lever' | 'leverIn' | 'arm' | 'top' | 'under' | 'detent' | 'sensor' | 'sensorIn' | 'fork' | 'pin' | 'sideA' | 'sideB' | 'apart'
const WAYS: [Path, PartRef[]][] = [
  ['clutch', list('gbSealInput gbSealDiffR gbBearingDiffR gbSpeedoGear gbFinalBolt gbFinalGear gbReleaseBearing gbReleaseFork gbReleaseForkBolt gbReleaseSpring gbDowelEngine gbOilGuideM gbShimMain gbShimDiff gbGutter gbSlaveBody')],
  ['detent', list('gbBall gbBallSpring gbWasher12 gbSetScrew')], ['sensor', list('gbVssBody gbVssRing gbVssBolt gbWasher18')], ['sensorIn', list('gbVssGear gbVssSpring gbVssWasher gbVssERing')],
  ['lever', list('gbShiftCover gbShiftLever gbDustCover gbSealShift gbRoller gbRollerBolt gbShiftCoverBolt gbDowel8 gbBreather gbBreatherPlug gbBreatherClamp gbCableWasher gbCotterPin')],
  ['leverIn', list('gbSelectSpringCollar gbSelectSpring gbSelectSpringPlate gbInterlock gbShiftArm')], ['arm', list('gbWasherArm gbBoltArm gbSelectLever gbDustSeal gbShiftLeverCover')],
  ['top', list('gbCableBracket gbCableBracketBolt gbHarnessStay gbCableClip gbBreatherBracket gbBreatherBracketBolt gbBreatherClip gbMountStud gbFluidDamper gbFluidBracket gbFluidBolt gbBanjoBolt gbBanjoWasher')],
  ['under', list('gbLowerPlate gbLowerPlateBolt gbHeatCover gbHeatCoverBolt')], ['fork', list('gbForkBoot')], ['pin', list('gbPinionShaft')], ['sideA', list('gbSideGear gbWasher8 gbBolt8')], ['sideB', list('gbPinion')],
  ['apart', GROUPS.driveshafts.items],
]
const WAY = new Map(WAYS.flatMap(([w, l]) => l.map(p => [p, w] as const)))
export const pathOf = (p: PartRef): Path => WAY.get(p) ?? 'outer'
/** The gearbox is still in the car, or back in it, and so drawn the way it sits there. */
const FITTED = new Set<Phase>(['drain', 'removal', 'hydraulics', 'driveshafts', 'refit', 'fluid'])
export type Stand = 'car' | 'clutch down' | 'clutch up'
/** How the work lies: on its clutch housing by default, and over on the other side for what leaves that way. */
export function standOf(s: Step, way: Path | null, bench: Bench): Stand {
  if (FITTED.has(s.phase) || s.phase === 'checks' || bench === 'lever') return 'car'
  return way === 'clutch' ? 'clutch up' : 'clutch down'
}

// ---------- words ----------
const n = (x: number, u: string) => { const s = String(x); return u === 'mm' && s.includes('.') && s.split('.')[1].length < 2 ? x.toFixed(2) : s }
/** A figure in words, or null when it is not known. */
export function say(f: Figure): string | null {
  if (!f.known) return null
  const u = ' ' + f.unit
  if (f.value !== undefined) return n(f.value, f.unit) + u
  if (f.min !== undefined && f.max !== undefined) return `${n(f.min, f.unit)} to ${n(f.max, f.unit)}${u}`
  return f.max !== undefined ? `up to ${n(f.max, f.unit)}${u}` : f.min !== undefined ? `at least ${n(f.min, f.unit)}${u}` : null
}
/** What a person typed: a comma counts as a decimal point. Null if it is not a plain positive number. */
export function readNumber(s: string): number | null {
  const t = s.trim().replace(',', '.'); if (!/^\d+(\.\d+)?$|^\.\d+$/.test(t)) return null
  const v = Number(t); return Number.isFinite(v) ? v : null
}
export type Verdict = 'empty' | 'not a number' | 'within standard' | 'within limit' | 'beyond limit' | 'outside standard' | 'limit not known' | 'zero gap'
export function judge(l: Pick<Limit, 'standard' | 'limit' | 'limitIs'> & { id?: string }, typed: string): Verdict {
  if (!typed.trim()) return 'empty'
  const v = readNumber(typed); if (v === null) return 'not a number'
  if (l.id === 'diffClear' && Math.round(v * 1000) === 0) return 'zero gap'
  const s = l.standard, lim = l.limit?.known ? l.limit : null, edge = lim ? lim.value ?? (l.limitIs === 'max' ? lim.max : lim.min) : undefined
  if (edge !== undefined && l.limitIs && (l.limitIs === 'max' ? v > edge : v < edge)) return 'beyond limit'
  // a single printed value is a nominal size: there is no range to be inside
  const lo = s.known ? s.min : undefined, hi = s.known ? s.max : undefined, known = lo !== undefined || hi !== undefined
  if (known && (lo === undefined || v >= lo) && (hi === undefined || v <= hi)) return 'within standard'
  if (edge !== undefined && l.limitIs) return 'within limit'
  // with no service limit there is only the standard to go by
  return known && l.limit === null ? 'outside standard' : 'limit not known'
}
/** What to do about the differential shim. Honda's standard starts at 0, but a gap of nought looks the same as a shim that is too thick and loads the bearings. */
export type DiffShim = { do: 'ask'; why: string } | { do: 'keep'; shim: Shim } | { do: 'zero'; shim: Shim; thinner: Shim | null } | { do: 'try'; choices: { shim: Shim; clearance: number }[] }
export function diffShim(fitted: number, gap: number): DiffShim {
  const r = differentialShim(fitted, gap); if (!r.known) return { do: 'ask', why: r.reason }
  if (!r.keep) { const choices = r.choices.filter(c => Math.round(c.clearance * 1000) > 0); return choices.length ? { do: 'try', choices } : { do: 'ask', why: 'No shim in Honda’s chart leaves a gap that can be measured. Measure again.' } }
  if (Math.round(gap * 1000) > 0) return { do: 'keep', shim: r.shim }
  return { do: 'zero', shim: r.shim, thinner: DIFFERENTIAL_SHIMS.filter(s => s.thickness < r.shim.thickness - 1e-6).sort((a, b) => b.thickness - a.thickness)[0] ?? null }
}
export const ZERO_GAP = 'Zero cannot be told apart from a shim that is too thick, and that loads the bearings. Fit the next thinner shim and see whether a gap appears.'
/** A left-hand thread, said for what the person does in this step: undoing it or tightening it. */
export const leftHand = (p: Phase) => 'Left-hand thread: ' + (halfOf(p) === 'down' ? 'undo it clockwise' : 'tighten it anticlockwise')
/** An end of a shaft in a sentence. */
export const place = (end: string) => (/ (end|side)$/.test(end) ? 'the ' : '') + end
export const faces = (step: Step, all: Direction[]) => (step.directions ?? []).map(id => all.find(d => d.id === id)).filter(d => !!d)

/** What the closed housings hide from outside: everything still there once the transmission housing is off, and what is fixed inside that housing. */
export function hiddenInside(all: Scene[]): Set<PartRef> {
  const s = all.find(x => x.sense > 0 && x.moves.some(u => u[0] === 'transmissionHousing')); if (!s) return new Set()
  const lid = s.moves.find(u => u[0] === 'transmissionHousing')!, gone = new Set(s.moves.flat())
  return new Set([...[...s.shown].filter(p => !gone.has(p) && p !== 'clutchHousing'), ...lid.filter(p => p !== 'transmissionHousing' && p !== 'gbSealDiffL')])
}
/** Honda gives the direction itself only where every moving part leaves along the shafts as the step says; the rest is read off the model. */
export const wayFrom = (s: Step, moves: PartRef[][]): 'honda' | 'part' | 'model' => {
  if (!s.move) return 'model'
  if (s.move.way === 'out') return 'part'
  const along = moves.filter(u => { const p = pathOf(u[0]); return p === 'clutch' || p === 'outer' }).length
  return along === moves.length ? 'honda' : along ? 'part' : 'model'
}
/** The way a part leaves by. Honda gives the way the part travels in the step, so on the way back it left by the other. */
export function leaves(p: PartRef, s: Step, sense: 1 | -1 | 0): Path {
  const path = pathOf(p), way = s.move?.way; if ((path !== 'clutch' && path !== 'outer') || !way || way === 'out') return path
  return sense < 0 ? (way === 'clutch' ? 'outer' : 'clutch') : way
}
/** What to point at: a housing only where the step is about the housings themselves. */
export function pointAt(s: Step, x: Scene): Set<PartRef> {
  const small = [...x.hot].filter(p => p !== 'clutchHousing' && p !== 'transmissionHousing')
  return x.sense || s.move || !small.length ? x.hot : new Set(small)
}
/** What moves in a step, in the order it is done: the outermost comes off first and goes on last. */
export const inTurn = (x: Scene): PartRef[] => { const l = x.moves.map(u => u[0]); return x.sense > 0 ? l.reverse() : l }
/** From this many parts on, the order needs numbers. */
export const MANY = 4
/** How far away a part is, 0 at home and 1 away, while parts take turns: `turn` is its place, `now` the one moving, `t` how far that one is away. */
export const share = (turn: number, now: number, t: number, sense: 1 | -1 | 0) => (turn === now ? t : (turn < now) === sense > 0 ? 1 : 0)
