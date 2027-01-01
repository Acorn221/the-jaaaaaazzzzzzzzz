import { ENGINE as E } from '../data/spec'
const R = E.stroke / 2, L = E.rod, O = E.cylOffset
export const DEG = Math.PI / 180
export const mod = (a: number, n: number) => ((a % n) + n) % n

/** Crank angle at which the pin and rod line up: true TDC with an offset bore. */
export const TDC = Math.asin(O / (L + R))
export const pinY = (phi: number) => R * Math.cos(phi) + Math.sqrt(L * L - (R * Math.sin(phi) - O) ** 2)
export const PIN_TOP = pinY(TDC)
/** Deck height above the crank axis: piston crown is flush at TDC. */
export const DECK = PIN_TOP + E.pinToCrown

/** Cylinder i fires at this crank angle (degrees) in the 720 degree cycle. */
export const FIRE_AT = [0, 540, 180, 360]
/** Local cycle angle of cylinder i: 0 = firing TDC. */
export const cycleOf = (i: number, crankDeg: number) => mod(crankDeg - FIRE_AT[i], 720)
/** Physical throw angle of cylinder i relative to the crank. */
export const THROW = [0, Math.PI, Math.PI, 0]

export const pistonY = (i: number, crankDeg: number) => pinY(crankDeg * DEG + TDC + THROW[i])
export function rodAngle(i: number, crankDeg: number) {
  const phi = crankDeg * DEG + TDC + THROW[i]
  return Math.asin((R * Math.sin(phi) - O) / L)
}

function lift(deg: number, open: number, close: number, max: number) {
  const t = mod(deg - open, 720) / (close - open)
  if (t >= 1) return 0
  const s = Math.sin(Math.PI * t)
  return max * s * s * (1 + 0.35 * (1 - s * s))
}
export const intakeLift = (c: number) => lift(c, E.IVO, E.IVC, LIFT.in.valve)
export const exhaustLift = (c: number) => lift(c, E.EVO, E.EVC, LIFT.ex.valve)

export type Stroke = 'Power' | 'Exhaust' | 'Intake' | 'Compression'
export const strokeOf = (c: number): Stroke => (c < 180 ? 'Power' : c < 360 ? 'Exhaust' : c < 540 ? 'Intake' : 'Compression')

const AREA = (Math.PI * E.bore * E.bore) / 4
export const DISPLACEMENT = AREA * E.stroke * 4
const VC = (AREA * E.stroke) / (E.compression - 1)
export const volume = (c: number) => VC + AREA * (PIN_TOP - pinY(c * DEG + TDC))

/** Simple ideal-ish cylinder pressure in bar, for display only. */
export function pressure(c: number, load: number) {
  const pin = 0.35 + 0.63 * load
  const vIvc = volume(E.IVC)
  const comp = (cc: number) => pin * (vIvc / volume(cc)) ** 1.32
  if (c >= E.IVC) return comp(c)
  if (c >= E.IVO) return pin
  if (c >= E.EVO) { // blowdown
    const p = burnt(E.EVO)
    return 1.05 + (p - 1.05) * Math.exp(-(c - E.EVO) / 18)
  }
  return burnt(c)
  function burnt(x: number) {
    const burn = 1 - Math.exp(-5 * Math.min(1, (x + 17) / 50) ** 2.6)
    const base = pin * (vIvc / volume(x)) ** 1.3
    return base * (1 + (1.2 + 1.6 * load) * burn)
  }
}

// ---------- ignition ----------
type Pt = readonly [number, number]
function table(t: readonly Pt[], x: number) {
  if (x <= t[0][0]) return t[0][1]
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return t[i - 1][1] + ((t[i][1] - t[i - 1][1]) * (x - t[i - 1][0])) / (t[i][0] - t[i - 1][0])
  return t[t.length - 1][1]
}
/**
 * Honda's L13A paper, degrees before top dead centre. Negative means after it.
 * Full load is read off Fig. 14 to about 0.3 degrees. The intake line there ends at 3500 rpm, where it joins the line for
 * simultaneous ignition; from there on only the exhaust plug is held back.
 */
export const FULL_LOAD = {
  intake: [[1000, -4], [1500, 3], [2000, 8], [2500, 9], [2800, 11], [3000, 13.5], [3500, 11.5], [4000, 12], [4500, 13], [5000, 14.5], [5500, 16.5], [6000, 16.5]],
  exhaust: [[1000, -9], [1500, -2], [2000, 2], [2500, 1], [2800, 3], [3000, 5.5], [3500, 4.5], [4000, 5], [4500, 6], [5000, 10.5], [5500, 16.5], [6000, 16.5]],
} as const
/** Fig. 15: below about 82 % of full torque both plugs fire together above this speed. */
export const TOGETHER = 3560
const PART_TOP = 0.82
/** Light load. Known points: 8 degrees at idle (workshop manual) and 20 / 17 at 1500 rpm and 176 kPa (Fig. 8). The rest is estimated. */
const LIGHT: readonly Pt[] = [[650, 8], [1500, 20], [3500, 28], [6000, 32]], LIGHT_TORQUE = 0.176
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Share of full torque for a throttle opening, the same curve as the engine model uses. */
export const torqueShare = (load: number) => (1 - Math.exp(-3.2 * load)) / (1 - Math.exp(-3.2))
export const loadFor = (share: number) => -Math.log(1 - share * (1 - Math.exp(-3.2))) / 3.2
/** Spark timing in degrees BTDC [intake plug, exhaust plug]. The intake plug never fires second. */
export function sparkTiming(rpm: number, load: number): [number, number] {
  const q = torqueShare(Math.min(1, Math.max(0, load))), full = table(FULL_LOAD.intake, rpm), gap = full - table(FULL_LOAD.exhaust, rpm)
  const w = Math.min(1, Math.max(0, (q - LIGHT_TORQUE) / (1 - LIGHT_TORQUE))), intake = table(LIGHT, rpm) * (1 - w) + full * w
  // both plugs fire together at idle (workshop manual); where the gap opens above idle is estimated
  const part = (3 + (gap - 3) * w) * smooth(750, 1300, rpm) * (1 - smooth(TOGETHER - 160, TOGETHER, rpm)), high = smooth(PART_TOP, 0.9, q)
  return [intake, intake - (part + (gap - part) * high)]
}
/**
 * Radius of each flame front in millimetres, `after` degrees of crank angle past its spark. Set so that, with Honda's
 * 20 / 17 degree timing, the fronts nearly meet at top dead centre and fill the chamber 17 degrees after it (Fig. 9).
 * The exhaust side burns a little faster because it is hotter.
 */
export const flameRadius = (after: number, exhaust: boolean) => (after < 0 ? -99 : (0.8 + 1.19 * after) * (exhaust ? 1.12 : 1))

// ---------- valve gear (2D, metres, relative to the deck on the cylinder centreline) ----------
// Measured from the L13A cylinder head section in Honda's paper (Fig. 4), scaled on the 32 and 28 mm valve heads.
// The rocker shaft sits above the camshaft and the arms cross: the intake arm (tip at +x) runs its roller on the -x side of the cam.
// Two corrections: the cam height is set by the timing chain (126 links of 6.35 mm on 23 and 46 teeth), and the valves stand 5 mm nearer the middle than
// Fig. 4 reads, because Fig. 6 shows them 12 mm along the crank from the bore centre, where a 32 mm head would otherwise foul the bore.
export const VG = {
  axisX: 0.0017,
  cam: [0, 0.0863] as const, shaft: [0, 0.132] as const, shaftR: 0.0117,
  rollerR: 0.0131, baseR: 0.0152,
  tip: [0.0465, 0.1261] as const, valveLength: 0.1237,
}
const rollerRest = (() => {
  const d = VG.rollerR + VG.baseR, a = (180 - 52) * DEG
  return [VG.cam[0] + d * Math.cos(a), VG.cam[1] + d * Math.sin(a)] as const
})()
export const ROLLER = rollerRest
/** Rocker angle (positive = opening) for a given valve lift, intake side. */
export function rockerAngle(lft: number) {
  const tx = VG.tip[0] - VG.shaft[0], ty = VG.tip[1] - VG.shaft[1]
  const ax = Math.sin(E.valveHalfAngle), ay = Math.cos(E.valveHalfAngle)
  let d = lft / (tx * ay - ty * ax)
  for (let k = 0; k < 4; k++) {
    const x = tx * Math.cos(d) + ty * Math.sin(d), y = -tx * Math.sin(d) + ty * Math.cos(d)
    const got = -((x - tx) * ax + (y - ty) * ay)
    d += (lft - got) / (x * ay - y * ax)
  }
  return d
}
/** Roller centre relative to the cam centre for a rocker angle. */
export function rollerAt(d: number): [number, number] {
  const x = rollerRest[0] - VG.shaft[0], y = rollerRest[1] - VG.shaft[1]
  return [VG.shaft[0] + x * Math.cos(d) + y * Math.sin(d) - VG.cam[0], VG.shaft[1] - x * Math.sin(d) + y * Math.cos(d) - VG.cam[1]]
}
/** Valve lift that a lobe of the manual's height gives through the rocker, less the cold valve clearance. */
function liftFromLobe(height: number, clearance: number) {
  let lo = 0, hi = 0.015
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2
    if (VG.baseR + Math.hypot(...rollerAt(rockerAngle(m))) - VG.rollerR < height) lo = m; else hi = m
  }
  return { cam: lo, valve: lo - clearance }
}
export const LIFT = { in: liftFromLobe(E.lobeIn, 0.00017), ex: liftFromLobe(E.lobeEx, 0.00028) }

/**
 * Conjugate cam profile: the exact lobe that produces the lift curve through the rocker and roller.
 * Points are in the cam frame at cycle angle 0; the cam turns clockwise (seen from +z) at half speed.
 */
export function camProfile(kind: 'in' | 'ex', n = 360): [number, number][] {
  const f = kind === 'in' ? intakeLift : exhaustLift, scale = LIFT[kind].cam / LIFT[kind].valve, s = kind === 'in' ? 1 : -1
  const pitch: [number, number][] = []
  for (let i = 0; i < n; i++) {
    const c = (i / n) * 720, a = (c / 2) * DEG
    const [rx, ry] = rollerAt(rockerAngle(f(c) * scale))
    const x = rx * s
    pitch.push([x * Math.cos(a) - ry * Math.sin(a), x * Math.sin(a) + ry * Math.cos(a)])
  }
  return pitch.map((p, i) => {
    const a = pitch[(i + n - 1) % n], b = pitch[(i + 1) % n]
    let nx = b[1] - a[1], ny = -(b[0] - a[0]); const l = Math.hypot(nx, ny); nx /= l; ny /= l
    if (nx * p[0] + ny * p[1] > 0) { nx = -nx; ny = -ny }
    return [p[0] + nx * VG.rollerR, p[1] + ny * VG.rollerR]
  })
}
