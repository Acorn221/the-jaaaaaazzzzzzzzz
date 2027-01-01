/**
 * Lines of the car's side, in x and y: door shut lines, the black window band and its glass. The panels are cut along them (body.ts) and
 * the trim is swept along them (scene/body/doors/frames.ts), so paint, rubber and trim share one curve.
 * PHOTO: smoothing splines through the points traced from the 2008 facelift photos, within 5.5 mm of each, which is about how well they were traced.
 * PHOTO (blue 2008 SE, side): the black frames reach up to the doors' shut line, with no paint between; along the belt the front door runs on under the small window, as high as its surround.
 */
export type P2 = [number, number]
export interface Station { /** radius, on a corner */ r?: number; p: P2; /** to the left of the way it runs: into the panel */ n: P2 }
const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
export const lift = (y: number) => 0.0075 * ss(1.02, 1.35, y)
const up = (l: P2[]): P2[] => l.map(([x, y]) => [x, y + lift(y)])

/** Uniform cubic B-spline, carried on straight by 0.35 m at both ends for the corners to trim. */
function spline(c: P2[], k = 24): P2[] {
  const out: P2[] = []
  for (let i = 0; i < c.length - 3; i++) for (let j = i ? 1 : 0; j <= k; j++) {
    const t = j / k, u = 1 - t, w = [u * u * u, 3 * t * t * t - 6 * t * t + 4, 3 * u * u * u - 6 * u * u + 4, t * t * t]
    out.push([0, 1].map(a => (w[0] * c[i][a] + w[1] * c[i + 1][a] + w[2] * c[i + 2][a] + w[3] * c[i + 3][a]) / 6) as P2)
  }
  return long(out)
}
function long(l: P2[], by = 0.35): P2[] {
  const n = l.length, go = (a: P2, b: P2): P2 => { const s = by / Math.hypot(b[0] - a[0], b[1] - a[1]); return [b[0] + (b[0] - a[0]) * s, b[1] + (b[1] - a[1]) * s] }
  return [go(l[1], l[0]), ...l, go(l[n - 2], l[n - 1])]
}
const line = (a: P2, b: P2) => long([a, b])
const rev = (l: P2[]) => l.slice().reverse()
const move = (l: P2[], dx: number): P2[] => l.map(([x, y]) => [x + dx, y])
const normals = (l: P2[]) => l.map((_, i): P2 => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], s = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / s, (b[0] - a[0]) / s] })
/** The same line, `d` to its left. */
const beside = (l: P2[], d: number): P2[] => { const n = normals(l); return l.map((p, i) => [p[0] + n[i][0] * d, p[1] + n[i][1] * d]) }
/** Where two lines cross, as index and fraction along each. They can meet twice (roof and belt line do, far behind the car): the last place along `a` counts, as the outline turns off there. */
function cross(a: P2[], b: P2[]): [number, number] {
  for (let i = a.length - 1; i > 0; i--) for (let j = 1; j < b.length; j++) {
    const [ax, ay] = a[i - 1], [bx, by] = b[j - 1], ux = a[i][0] - ax, uy = a[i][1] - ay, vx = b[j][0] - bx, vy = b[j][1] - by, d = ux * vy - uy * vx
    if (Math.abs(d) < 1e-14) continue
    const s = ((bx - ax) * vy - (by - ay) * vx) / d, t = ((bx - ax) * uy - (by - ay) * ux) / d
    if (s >= 0 && s <= 1 && t >= 0 && t <= 1) return [i - 1 + s, j - 1 + t]
  }
  throw new Error('side lines do not meet')
}
const at = (l: P2[], f: number): P2 => { const i = Math.min(l.length - 2, Math.floor(f)), t = f - i; return [l[i][0] + (l[i + 1][0] - l[i][0]) * t, l[i][1] + (l[i + 1][1] - l[i][1]) * t] }
interface Arc { c: P2; r: number; a: number; /** angle turned, positive to the left */ turn: number }
/** Runs of an outline, going round with the panel on the left, and the arc before each (none before the first of an open one). */
export interface Loop { runs: P2[][]; arcs: Arc[] }
/** Join lines with true arcs; `r[i]` is the radius of the corner before line `i`. An open path runs from the line `ends[0]` to `ends[1]`. */
function loop(ls: P2[][], r: number[], ends?: [P2[], P2[]]): Loop {
  const n = ls.length, from: number[] = [], to: number[] = [], arcs: Arc[] = []
  if (ends) { from[0] = cross(ls[0], ends[0])[0]; to[n - 1] = cross(ls[n - 1], ends[1])[0] }
  for (let i = ends ? 1 : 0; i < n; i++) {
    const h = (i + n - 1) % n, A = ls[h], B = ls[i], [u, v] = cross(A, B), nA = normals(A)[Math.min(A.length - 1, Math.round(u))], nB = normals(B)[Math.min(B.length - 1, Math.round(v))]
    const s = nA[0] * nB[1] - nA[1] * nB[0] > 0 ? 1 : -1, a_ = beside(A, s * r[i]), [f, g] = cross(a_, beside(B, s * r[i])), c = at(a_, f), a = at(A, f), b = at(B, g)
    const a0 = Math.atan2(a[1] - c[1], a[0] - c[0]); let turn = Math.atan2(b[1] - c[1], b[0] - c[0]) - a0; while (turn * s < 0) turn += s * 2 * Math.PI; while (turn * s > 2 * Math.PI) turn -= s * 2 * Math.PI
    arcs[i] = { c, r: r[i], a: a0, turn }; to[h] = f; from[i] = g
  }
  return { arcs, runs: ls.map((l, i) => [at(l, from[i]), ...l.filter((_, k) => k > from[i] + 1e-6 && k < to[i] - 1e-6), at(l, to[i])]) }
}
const onArc = ({ c, r, a, turn }: Arc, t: number): Station => { const x = Math.cos(a + turn * t), y = Math.sin(a + turn * t), s = turn > 0 ? -1 : 1; return { r: turn > 0 ? r : undefined, p: [c[0] + r * x, c[1] + r * y], n: [s * x, s * y] } }
/** Even steps along a line, `n` of them. */
function even(l: P2[], n: number): Station[] {
  const nn = normals(l), len = [0]; for (let i = 1; i < l.length; i++) len.push(len[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]))
  let i = 0; return Array.from({ length: n + 1 }, (_, k) => { const s = (k / n) * len[l.length - 1]; while (i < l.length - 2 && s > len[i + 1]) i++; const f = i + (s - len[i]) / (len[i + 1] - len[i] || 1), N = at(nn, f), q = Math.hypot(N[0], N[1]); return { p: at(l, f), n: [N[0] / q, N[1] / q] } })
}
/** Points along an outline for sweeping: `steps[i]` along run `i`, `turn` round each corner. Paths with as many runs get matching points. */
export function stations({ runs, arcs }: Loop, steps: number[], turn: number): Station[] {
  return runs.flatMap((l, i) => [...(arcs[i] ? Array.from({ length: turn - 1 }, (_, k) => onArc(arcs[i], (k + 1) / turn)) : []), ...even(l, steps[i])])
}
/** As a polygon, with points only as close as the bends ask: within 0.05 mm of the curve. */
function polygon({ runs, arcs }: Loop): P2[] {
  const thin = (l: P2[], a = 0, b = l.length - 1): P2[] => {
    let far = 0, m = -1; const ux = l[b][0] - l[a][0], uy = l[b][1] - l[a][1], s = Math.hypot(ux, uy) || 1
    for (let i = a + 1; i < b; i++) { const d = Math.abs((l[i][0] - l[a][0]) * uy - (l[i][1] - l[a][1]) * ux) / s; if (d > far) { far = d; m = i } }
    return far < 5e-5 ? [l[a], l[b]] : [...thin(l, a, m).slice(0, -1), ...thin(l, m, b)]
  }
  return runs.flatMap((l, i) => { const n = Math.max(2, Math.ceil(Math.abs(arcs[i].turn) / (2 * Math.acos(1 - Math.min(0.5, 6e-5 / arcs[i].r))))); return [...Array.from({ length: n - 1 }, (_, k) => onArc(arcs[i], (k + 1) / n).p), ...thin(l)] })
}

// ---------- the lines, each going round its panel with the panel on the left ----------
/** Upper edge of the band, running rearwards. */
const top = up(rev(spline([[-1.7338, 1.3021], [-1.2927, 1.3834], [-0.8352, 1.4324], [-0.3611, 1.4558], [0.1011, 1.4484], [0.508, 1.2768], [0.8994, 1.0096], [1.2925, 0.6913]])))
/** Lower edge: the belt line, running forwards. */
const low = up(rev(spline([[1.6452, 0.9337], [0.9044, 0.904], [0.1666, 0.9657], [-0.5735, 0.9877], [-1.3115, 1.0537], [-1.9802, 1.5075]])))
const back = up(rev(spline([[-1.148, 0.9927], [-1.399, 1.1393], [-1.3562, 1.38], [-1.2043, 1.5126]])))
/** The shut line on the centre pillar, running down. */
const pillar = up(spline([[-0.3271, 1.7725], [-0.3465, 1.454], [-0.3173, 1.16], [-0.2222, 0.8881], [-0.2256, 0.6005], [-0.245, 0.3032], [-0.2753, 0.0037]]))
const quarterPost = up(spline([[-0.9357, 1.5561], [-0.9746, 1.4369], [-1.0174, 1.2769], [-1.0794, 1.0819], [-1.1449, 0.8729], [-1.1387, 0.7055], [-1.0356, 0.6442], [-0.9155, 0.5515], [-0.8372, 0.3447], [-0.8054, 0.02]]))
const nose = move(spline([[0.7294, 0.0551], [0.7973, 0.3319], [0.8217, 0.6271], [0.8118, 0.9213], [0.649, 1.179]]), -0.0022) // set back: the traced line stood into the hinges when the door is fully open
const post = up(line([0.67, 0.944], [0.612, 1.2])), foot = line([-1, 0.303], [0.8, 0.303])
/** Height of the belt moulding and of the small window's surround. PHOTO: about 22 and 18 mm. */
export const TRIM = { belt: 0.0215, sail: 0.018 }
const ahead = 0.0019 // the rear door's front edge lies this far inside the front door's rear edge, so the two gaps overlap into one even shut line
const ledge = beside(low, TRIM.belt)

export const LINES = {
  band: loop([low, top, back], [0.09, 0.034, 0.034]),
  /** front edge, ledge under the small window, post, top, rear edge, foot */
  frontDoor: loop([nose, rev(ledge), post, top, pillar, foot], [0.045, 0.003, 0.004, 0.008, 0.007, 0.02]),
  rearDoor: loop([rev(move(pillar, ahead)), top, quarterPost, foot], [0.02, 0.007, 0.009, 0.03]),
  /* the black frames inside their doors: front edge, top, rear edge, belt */
  frontFrame: loop([post, top, pillar, low], [0.004, 0.008, 0.007, 0.004]),
  rearFrame: loop([rev(move(pillar, ahead)), top, quarterPost, low], [0.004, 0.007, 0.009, 0.004]),
  frontGlass: loop([up(line([0.602, 0.957], [0.567, 1.18])), beside(top, 0.034), up(line([-0.27, 1.414], [-0.19, 0.988])), beside(low, 0.026)], [0.012, 0.03, 0.014, 0.012]),
  rearGlass: loop([up(line([-0.34, 1.01], [-0.385, 1.41])), beside(top, 0.034), up(rev(bend([-0.945, 1.046], [-0.955, 1.2], [-0.91, 1.393], 0.25))), beside(low, 0.026)], [0.012, 0.014, 0.016, 0.012]),
  sail: loop([beside(top, 0.036), up(line([0.672, 1.122], [0.7, 0.957])), beside(low, 0.034)], [0.016, 0.022, 0.024]),
  quarter: loop([up(line([-1.108, 1.094], [-1.045, 1.374])), beside(top, 0.034), beside(back, 0.024), beside(low, 0.033)], [0.018, 0.022, 0.03, 0.06]),
  /** the printed border of the small window, inside its surround and behind the door's edge */
  sailPane: loop([beside(top, TRIM.sail), rev(beside(post, -0.0005)), beside(low, TRIM.belt + 0.0015)], [0.004, 0.002, 0.002]),
}
/** The strips laid along the band, as paths at a distance `d` inside its edge. Their ends follow the shut lines, `gap` clear of them. */
export const STRIPS = {
  /** belt moulding of the front door, on under the small window */
  beltF: (d: number) => loop([beside(low, d)], [], [beside(pillar, 0.0029), beside(nose, 0.0029)]),
  /** and of the rear door, from the rear corner of its glass. PHOTO: behind that the pillar's cover reaches down to the paint */
  beltR: (d: number) => loop([beside(low, d)], [], [line([-0.957, 1], [-0.957, 1.1]), beside(move(pillar, ahead), -0.0029)]),
  sail: (d: number) => loop([beside(low, d), beside(top, d)], [0, 0.034 - d], [beside(nose, -0.0008), beside(post, -0.0008)]),
  quarter: (d: number) => loop([beside(top, d), beside(back, d), beside(low, d)], [0, 0.034 - d, 0.09 - d], [beside(quarterPost, -0.0008), beside(quarterPost, -0.0008)]),
  /** shut lines: all of a door but the centre pillar, and the pillar's, which both doors share */
  shutF: (d: number) => loop([foot, nose, rev(ledge), post, top].map(l => beside(l, d)), [0, 0.045 - d, Math.max(0.0005, 0.003 - d), 0.004 + d, 0.008 - d], [pillar, pillar]),
  shutR: (d: number) => loop([top, quarterPost, foot].map(l => beside(l, d)), [0, 0.009 - d, 0.03 - d], [pillar, pillar]),
  shutP: (d: number) => loop([beside(pillar, d)], [], [beside(top, 0.002), beside(foot, 0.002)]),
}
/** belt line under the small window, from the door's post forwards */
export const sillLine = (): P2[] => stations(loop([low], [], [beside(post, -0.0008), line([0.858, 0.8], [0.858, 1])]), [26], 1).map(q => q.p)
/** Two straight lines with a gentle bend between them. */
function bend(a: P2, b: P2, c: P2, r: number): P2[] {
  const A = line(a, b), B = line(b, c), s = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > 0 ? 1 : -1, oa = beside(A, s * r), ob = beside(B, s * r), [f, g] = cross(oa, ob), o = at(oa, f), p = at(A, f), q = at(B, g)
  const a0 = Math.atan2(p[1] - o[1], p[0] - o[0]); let t = Math.atan2(q[1] - o[1], q[0] - o[0]) - a0; if (Math.abs(t) > Math.PI) t -= Math.sign(t) * 2 * Math.PI
  return [A[0], ...Array.from({ length: 13 }, (_, i): P2 => [o[0] + r * Math.cos(a0 + (t * i) / 12), o[1] + r * Math.sin(a0 + (t * i) / 12)]), B[B.length - 1]]
}
export const OUTLINES = Object.fromEntries((['frontDoor', 'rearDoor', 'band', 'frontGlass', 'rearGlass', 'sail', 'quarter'] as const).map(k => [k, polygon(LINES[k])])) as Record<'frontDoor' | 'rearDoor' | 'band' | 'frontGlass' | 'rearGlass' | 'sail' | 'quarter', P2[]>
