import { FIELDS, noseX, tailX, topY } from '../../geo/body'

/* Where the panel outlines in geo/body.ts currently run, measured on the skin. Attached parts are placed from these,
   so they follow when an outline moves. */
type F = (x: number, y: number, z: number) => number
/** First and last value of `v` in a range for which a field, sampled on the skin, is inside. */
function span(from: number, to: number, inside: (v: number) => boolean): [number, number] {
  // steps of 1/400 of the range; a coarse search and then halving finds the same first and last step with far fewer traces
  const n = 400, at = (i: number) => from + ((to - from) * i) / n, ok = (i: number) => inside(at(i)); let first = -1, last = -1
  for (let i = 0; i <= n; i += 10) if (ok(i)) { if (first < 0) first = i; last = i }
  const edge = (i: number, o: number) => { if (o < 0 || o > n) return i; while (Math.abs(i - o) > 1) { const m = Math.round((i + o) / 2); if (ok(m)) i = m; else o = m } return i }
  const a = first < 0 ? NaN : at(edge(first, first - 10)), b = first < 0 ? NaN : at(edge(last, last + 10))
  if (Number.isNaN(a)) throw new Error('outline not found on the centreline')
  return [a, b]
}
const front = (f: F) => span(0.25, 0.75, y => f(noseX(y, 0), y, 0) < 0), rear = (f: F, a: number, b: number) => span(a, b, y => f(tailX(y, 0), y, 0) < 0)
const top = (f: F, a: number, b: number) => span(a, b, x => f(x, topY(x, 0), 0) < 0)

/** Mesh areas: from a square-on photo of a left-hand-drive car, mirrored, and checked against a right-hand-drive one; about 15 mm. The inner one dips
    under the passenger's wiper pivot and the outer one tapers towards the driver's.
    Black moulding under the windscreen, measured on the 2007 SE, 2006 S and a left-hand-drive car. Positions run along the car's
    centreline as `warp` gives them; the two photos of UK cars put the driver's pivot 0.59 m and the passenger's 0.11 m right of centre. */
export const COWL = { step: 1.274, drop: 0.013, mesh: [1.283, 1.336], meshW: [-0.22, 0.27], rib: [-0.04, 0.045], dip: [0.03, 0.245, 0.022], patch: [0.45, 0.548], slots: [[0.26, 0.35], [0.415, 0.5]], slotX: [1.226, 1.244] /* PHOTO r54: both small grilles show whole behind the panel's step */, domes: [-0.2, 0.19], domeX: 1.318, pivots: [[1.3125, 0.59] /* EST x: a right-hand-drive photo shows the spindle well behind the front lip, not how far */, [1.285, 0.11]] } as const

export const MARK = (() => {
  const grille = front(FIELDS.grille), intake = front(FIELDS.intake), glass = rear(FIELDS.rearGlass, 0.9, 1.47), licence = rear(FIELDS.licence, 0.75, 1.03), gate = rear(FIELDS.tailgate, 0.4, 0.8)
  const ym = (intake[0] + intake[1]) / 2, iw = span(0, 0.7, z => FIELDS.intake(noseX(ym, z), ym, z) < 0)[1]
  return {
    grille, intake, intakeW: iw, rearGlass: glass, bodyLine: licence[0], sill: gate[0],
    /** along the centreline: foot of the windscreen glass and back edge of the bonnet */
    glassFoot: top(FIELDS.cowl, 0.9, 1.5)[0], bonnetBack: top(FIELDS.bonnet, 1.0, 1.6)[0],
  }
})()
