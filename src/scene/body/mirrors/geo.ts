/**
 * Door mirror, built for the car's right side (outboard = +z) and mirrored for the left. Car axes, metres.
 * FIT = least-squares fit of head, glass and foot to outlines traced in photos of cars with this mirror (repeater in the
 * shell): a 2007 SE from front and rear, a facelift car from front and rear, and Honda's side view, all with solved cameras,
 * plus Honda's mirror close-up. BROCHURE = 1878 mm over the mirrors, a hard limit in the fit. EST = judged.
 */
import * as THREE from 'three'
import { cut, flange, polySD, refine, sideZ, type Mesh } from '../../../geo/body'
import { END, HIGH, LOW, lower, upper } from './repeater'

type P2 = [number, number]
type P3 = [number, number, number]
export const TIP = 1.878 / 2 // BROCHURE
const CZ = 0.845, NT = 72
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const sp = (v: number, n: number) => Math.sign(v) * Math.abs(v) ** (2 / n)

/** Rounded four-sided outline: corners [y, z] in-low, in-high, out-low, out-high; corner exponents inboard and outboard; bulge of the outer side. */
type Quad = { c: [P2, P2, P2, P2]; n: P2; bulge: number }
const HEAD: Quad = { c: [[0.941, 0.722], [1.0832, 0.7362], [0.9608, 0.8952], [1.0821, 0.9007]], n: [4.92, 6.16], bulge: 0.041 } // FIT, widest outline
const GLASS: Quad = { c: [[0.9575, 0.7314], [1.0739, 0.7611], [0.9717, 0.8839], [1.0694, 0.8797]], n: [5.58, 4.72], bulge: -0.002 } // FIT
/** A closed curve given by angle, resampled to n points an equal distance apart. */
function even<T extends number[]>(f: (t: number) => T, n: number): T[] {
  const M = 1500, q = Array.from({ length: M + 1 }, (_, k) => f((k / M) * Math.PI * 2)), l = [0]
  for (let k = 1; k <= M; k++) l.push(l[k - 1] + Math.hypot(...q[k].map((v, i) => v - q[k - 1][i])))
  let j = 1
  return Array.from({ length: n }, (_, k) => { const a = (k / n) * l[M]; while (l[j] < a) j++; const t = (a - l[j - 1]) / (l[j] - l[j - 1] || 1); return q[j].map((v, i) => lerp(q[j - 1][i], v, t)) as T })
}
const quad = (q: Quad) => even((t): P2 => {
  const c = Math.cos(t), n = lerp(q.n[0], q.n[1], (c + 1) / 2), u = sp(c, n), v = sp(Math.sin(t), n)
  const B = (i: 0 | 1) => ((1 - u) * (1 - v) * q.c[0][i] + (1 - u) * (1 + v) * q.c[1][i] + (1 + u) * (1 - v) * q.c[2][i] + (1 + u) * (1 + v) * q.c[3][i]) / 4
  return [B(0), B(1) + (q.bulge * (1 - v * v) * (u + 1)) / 2]
}, NT)
const mean = (o: P2[]): P2 => [o.reduce((s, q) => s + q[0], 0) / o.length, o.reduce((s, q) => s + q[1], 0) / o.length]

/** The opening is flat and turned towards the driver. */
const YAW = 0.3453, RIM = 0.5486, LIP = 0.012, SET = 0.012 // FIT; LIP and SET EST
const outline = quad(HEAD), pane = quad(GLASS), cp = mean(pane)
/** How far the head reaches from the middle of the glass in the direction of (y, z). */
const reach = (y: number, z: number) => {
  const a = Math.atan2(y, z), t = outline.map(q => Math.atan2(q[0] - cp[0], q[1] - cp[1])), d = outline.map(q => Math.hypot(q[0] - cp[0], q[1] - cp[1]))
  for (let k = 0; k < NT; k++) { const j = (k + 1) % NT, w = (x: number) => ((x + 3 * Math.PI) % (2 * Math.PI)) - Math.PI, u = w(a - t[k]), v = w(t[j] - t[k]); if (u >= 0 && u <= v) return lerp(d[k], d[j], u / v) }
  return Infinity
}
const room = pane.map(([y, z]) => reach(y - cp[0], z - cp[1]))
/** Ring round the glass, `outset` outside it but always a little inside the shell. */
const rim = (outset: number, dx: number): P3[] => pane.map(([y, z], i) => {
  const h = Math.hypot(y - cp[0], z - cp[1]), k = 1 + (outset * Math.min(1, (room[i] - 0.0035 - h) / LIP)) / h, Z = cp[1] + (z - cp[1]) * k
  return [RIM + dx - (Z - CZ) * YAW, cp[0] + (y - cp[0]) * k, Z]
})

/** Height of the soft shoulder that runs just below the indicator. FIT, close-up. */
const RIDGE = 1.018
const head = (() => {
  const w = outline.map((q): P2 => [q[0], q[1]]), max = Math.max(...w.map(q => q[1])), m = mean(w)
  m[0] = RIDGE // the ridge runs through the pole, along two columns of the net, so it shades as one clean line
  for (const o of [1, -1]) { let k = -1; w.forEach((q, j) => { if ((q[1] - m[1]) * o > 0 && (k < 0 || Math.abs(q[0] - RIDGE) < Math.abs(w[k][0] - RIDGE))) k = j }); w[k][0] = RIDGE }
  for (const q of w) q[1] += (TIP - max) * Math.max(0, (q[1] - m[1]) / (max - m[1]))
  const x1 = w.map(([, z]) => { const u = (z - CZ) / 0.09; return 0.5497 - 0.0324 * u + 0.0034 * Math.max(0, u) ** 3 }) // FIT
  const edge = rim(LIP, 0), rows: P3[][] = []
  for (let k = 0; k < 10; k++) { // from the opening out to the widest outline, arriving there head-on however far back the tip sits
    const t = k / 10, a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t
    rows.push(edge.map(([x, y, z], i) => [a * x + b * Math.min(x, x1[i] - 0.007) + c * x1[i], a * y + (b + c) * w[i][0], a * z + (b + c) * w[i][1]]))
  }
  const NF = 28
  for (let k = 0; k <= NF; k++) { // over the front
    const r = k === NF ? 0.002 : Math.cos((k / NF) * (Math.PI / 2)), s = (1 - r ** (2 / 0.5896)) ** (1.814 / 2) // FIT
    rows.push(w.map(([Y, Z], i) => {
      const y = m[0] + (Y - m[0]) * r, z = m[1] + (Z - m[1]) * r
      // the face sweeps back outboard, and leans back above and below a soft ridge (height and softness from the close-up: 6 mm higher and tighter than before, the rest of the face within 1.3 mm)
      const face = 0.7061 + 0.0926 * (z - CZ) - 2.2546 * Math.max(0, z - 0.77) ** 2 - 0.0476 * (y - RIDGE) - 0.3004 * (Math.hypot(y - RIDGE, 0.01) - 0.01)
      return [x1[i] + 0.01 * Math.log1p(Math.exp((face - x1[i]) / 0.01)) * s, y, z] // never drops behind the widest outline
    }))
  }
  return rows
})()

function finish(p: number[], i: number[]): Mesh {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(i); g.computeVertexNormals()
  return { p, n: Array.from(g.attributes.normal.array), i }
}
/** Skin closed rings of equal length. */
function skin(rows: number[][][]): Mesh {
  const w = rows[0].length, p = rows.flat(2), i: number[] = []
  for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < w; c++) {
    const a = r * w + c, b = r * w + ((c + 1) % w), d = a + w, e = b + w
    i.push(a, d, b, b, d, e)
  }
  return finish(p, i)
}
/** Turn a lump so that it faces away from a point inside it. */
function outward(m: Mesh, C: P3): Mesh {
  let v = 0
  const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), O = new THREE.Vector3(...C)
  for (let k = 0; k < m.i.length; k += 3) v += A.fromArray(m.p, m.i[k] * 3).sub(O).dot(B.fromArray(m.p, m.i[k + 1] * 3).sub(O).cross(D.fromArray(m.p, m.i[k + 2] * 3).sub(O)))
  if (v > 0) return m
  const i = m.i.slice(); for (let k = 0; k < i.length; k += 3) { const t = i[k + 1]; i[k + 1] = i[k + 2]; i[k + 2] = t }
  return { p: m.p, n: m.n.map(x => -x), i }
}
const add = (...m: Mesh[]): Mesh => { const o: Mesh = { p: [], n: [], i: [] }; for (const q of m) { const k = o.p.length / 3; for (const v of q.p) o.p.push(v); for (const v of q.n) o.n.push(v); for (const v of q.i) o.i.push(v + k) } return o }
function toGeo(m: Mesh, uv: (x: number, y: number, z: number) => P2 = (x, y, z) => [z - x, y]) {
  const g = new THREE.BufferGeometry(), t: number[] = []
  for (let k = 0; k < m.p.length; k += 3) t.push(...uv(m.p[k], m.p[k + 1], m.p[k + 2]))
  g.setAttribute('position', new THREE.Float32BufferAttribute(m.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(m.n, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(m.i); return g
}

/** Lens position: the angle about an upright axis inside the outer end, read as length along the shell at lens height (see repeater.ts). */
const turn = (x: number, z: number) => Math.atan2(x - 0.555, z - 0.875), INNER = (81.38 * Math.PI) / 180
type At = { a: number; p: P3; n: P3 }
/** Where the indicator sits on the shell: its cut-out, the dark seat and the lens with its bevelled edge. */
function repeater(shell: Mesh) {
  const near: number[] = []
  for (let k = 0; k < shell.i.length; k += 3) {
    const v = [0, 1, 2].map(j => shell.i[k + j] * 3), y = v.map(j => shell.p[j + 1])
    if (Math.max(...y) > 1.019 && Math.min(...y) < 1.054 && v.some(j => shell.p[j + 2] > 0.868)) near.push(k)
  }
  /** The shell's section at a height, in order of angle. */
  const section = (y: number): At[] => {
    const o: At[] = []
    for (const k of near) for (let e = 0; e < 3; e++) {
      const i = shell.i[k + e], j = shell.i[k + ((e + 1) % 3)], a = shell.p[i * 3 + 1], b = shell.p[j * 3 + 1]
      if (i > j || (a > y) === (b > y)) continue
      const t = (y - a) / (b - a), mix = (q: number[]) => [0, 1, 2].map(c => lerp(q[i * 3 + c], q[j * 3 + c], t)) as P3, p = mix(shell.p); o.push({ a: turn(p[0], p[2]), p, n: mix(shell.n) })
    }
    return o.sort((p, q) => p.a - q.a)
  }
  const find = (q: At[], a: number) => { let k = 1; while (k < q.length - 1 && q[k].a < a) k++; return [k, (a - q[k - 1].a) / (q[k].a - q[k - 1].a || 1)] }
  const mid = section(1.0345), len = [0]
  for (let k = 1; k < mid.length; k++) len.push(len[k - 1] + Math.hypot(mid[k].p[0] - mid[k - 1].p[0], mid[k].p[2] - mid[k - 1].p[2]))
  const along = (a: number) => { const [k, t] = find(mid, a); return lerp(len[k - 1], len[k], t) }, zero = along(INNER)
  const angle = (s: number) => { const l = zero - s; let k = 1; while (k < mid.length - 1 && len[k] < l) k++; return lerp(mid[k - 1].a, mid[k].a, (l - len[k - 1]) / (len[k] - len[k - 1] || 1)) }
  const seen = new Map<number, At[]>()
  /** The point `out` metres off the shell at (s, y). */
  const at = (s: number, y: number, out: number): P3 => {
    const key = Math.round(y * 2e4); let q = seen.get(key); if (!q) seen.set(key, (q = section(key / 2e4)))
    const [k, t] = find(q, angle(s)), n = q[k].n.map((v, i) => lerp(q[k - 1].n[i], v, t)), h = Math.hypot(...n)
    return q[k].p.map((v, i) => lerp(q[k - 1].p[i], v, t) + (n[i] / h) * out) as P3
  }
  // outline: along the lower edge, up the rear edge, back along the upper one. The first column is the inner tip
  const J = 40, R = 4, col = Array.from({ length: J + 1 }, (_, j) => END * (j / J) ** 1.7), end = Array.from({ length: R - 1 }, (_, r) => lerp(lower(END), upper(END), (r + 1) / R))
  const loop: P2[] = [[0, lower(0)], ...col.slice(1).map((s): P2 => [s, lower(s)]), ...end.map((y): P2 => [END, y]), ...col.slice(1).reverse().map((s): P2 => [s, upper(s)])], N = loop.length
  const inset = loop.map((q, k): P2 => {
    const a = loop[(k + N - 1) % N], b = loop[(k + 1) % N], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], hu = Math.hypot(...u), hv = Math.hypot(...v), n = [-(u[1] / hu + v[1] / hv), u[0] / hu + v[0] / hv], w = 2 / (n[0] ** 2 + n[1] ** 2)
    return [n[0] * w, n[1] * w]
  })
  const move = (d: number) => loop.map((q, k): P2 => [q[0] + inset[k][0] * d, q[1] + inset[k][1] * d]), ring = (d: number, out: number) => move(d).map(q => at(q[0], q[1], out))
  const C: P3 = [0.56, 1.035, 0.86]
  const lid = move(0.0013), p: number[] = [], uv: number[] = [], i: number[] = []
  const put = (q: P2, out: number) => { p.push(...at(q[0], q[1], out)); uv.push(q[0] / END, (q[1] - LOW) / (HIGH - LOW)) }
  // the lens: side wall, bevel, then the face in upright strips
  const edge: [number, number][] = [[0.00045, -0.0012], [0.00045, -0.0003], [0.0008, 0.0001], [0.0013, 0.0003]]
  for (const [d, out] of edge) for (const q of move(d)) put(q, out)
  for (let r = 0; r < edge.length - 1; r++) for (let k = 0; k < N; k++) { const a = r * N + k, b = r * N + ((k + 1) % N); i.push(a, a + N, b, b, a + N, b + N) }
  const base = (edge.length - 1) * N, top = (j: number) => N - j, id: number[][] = [Array(R + 1).fill(base)]
  for (let j = 1; j <= J; j++) id.push(Array.from({ length: R + 1 }, (_, r) => {
    if (r === 0) return base + j
    if (r === R) return base + top(j)
    if (j === J) return base + J + r
    put([lerp(lid[j][0], lid[top(j)][0], r / R), lerp(lid[j][1], lid[top(j)][1], r / R)], 0.0003); return p.length / 3 - 1
  }))
  for (let j = 0; j < J; j++) for (let r = 0; r < R; r++) { const [a, b, c, d] = [id[j][r], id[j + 1][r], id[j][r + 1], id[j + 1][r + 1]]; if (a !== c) i.push(a, b, c); i.push(c, b, d) }
  return {
    field: (x: number, y: number, z: number) => { const s = z < 0.86 && x < 0.6 ? 1 : zero - along(turn(x, z)); return polySD(loop, s, y) },
    /** Close to the outline, where the cut needs small triangles. */
    close: (x: number, y: number, z: number) => z > 0.878 && y > 1.015 && y < 1.057 && Math.abs(polySD(loop, zero - along(turn(x, z)), y)) < 0.005,
    tip: (x: number, y: number, z: number) => z > 0.878 && z < 0.9 && x > 0.62 && Math.abs(polySD(loop, zero - along(turn(x, z)), y)) < 0.003,
    seat: outward(skin([ring(-0.0002, -0.0007), ring(0.0012, -0.0007)]), C), lens: outward(finish(p, i), C), uv,
  }
}

/**
 * Foot: flat front, outer and rear faces between straight creases. Top and bottom value of each. FIT: outlines in four photos
 * and the creases themselves in three of them (about 1 px mean on the creases).
 */
const Y0 = 0.944, Y1 = 0.86
const CREASE = { fx: [0.6387, 0.6834], fz: [0.7991, 0.7721], rx: [0.5918, 0.5909], rz: [0.7957, 0.7809] }
const DOOR_REAR = [0.5825, 0.6272], DOOR_FRONT = [0.6505, 0.668, 0.6745], KINK = 0.912, FREE = 0.0227 // FREE: gap between foot and door at the top
const EDGE = 0.0125, FILLET = 0.0025 // EDGE: the creases show as broad soft highlights in the close-up; size and FILLET EST
/** The fold joint slopes down towards the outside and the rear (PHOTO, close-up). */
const tilt = (x: number, z: number) => -0.1 * (z - 0.775) + 0.08 * (x - 0.59)

/** Lowest point of the shell above (x, z), with its normal. */
function under(m: Mesh, x: number, z: number): { y: number; n: P3 } | null {
  let best: { y: number; n: P3 } | null = null
  for (let k = 0; k < m.i.length; k += 3) {
    const [a, b, c] = [m.i[k] * 3, m.i[k + 1] * 3, m.i[k + 2] * 3], p = m.p
    if (p[a + 1] > 0.99) continue
    const d = (p[b] - p[a]) * (p[c + 2] - p[a + 2]) - (p[c] - p[a]) * (p[b + 2] - p[a + 2]); if (Math.abs(d) < 1e-12) continue
    const u = ((x - p[a]) * (p[c + 2] - p[a + 2]) - (p[c] - p[a]) * (z - p[a + 2])) / d, v = ((p[b] - p[a]) * (z - p[a + 2]) - (x - p[a]) * (p[b + 2] - p[a + 2])) / d
    if (u < 0 || v < 0 || u + v > 1) continue
    const y = p[a + 1] + u * (p[b + 1] - p[a + 1]) + v * (p[c + 1] - p[a + 1])
    if (!best || y < best.y) best = { y, n: [0, 1, 2].map(i => (1 - u - v) * m.n[a + i] + u * m.n[b + i] + v * m.n[c + i]) as P3 }
  }
  return best
}

export function buildMirror() {
  // the door under the foot as a smooth quadratic, so the tracing steps of the shell do not print through
  const door = (() => {
    const at = (x: number, y: number) => { try { return sideZ(x, y) } catch { return 0.75 } }, X = [0.58, 0.63, 0.68], Y = [0.856, 0.9, 0.944], v = X.map(x => Y.map(y => at(x, y)))
    const L = (p: number[], q: number, i: number) => p.reduce((m, o, j) => (j === i ? m : (m * (q - o)) / (p[i] - o)), 1)
    return (x: number, y: number) => X.reduce((s, _, i) => s + Y.reduce((q, _, j) => q + v[i][j] * L(X, x, i) * L(Y, y, j), 0), 0)
  })()
  /** Cross-section at a height; `grow` moves the visible sides outwards. */
  const section = (y: number, grow = 0): P3[] => {
    const t = (Y0 - y) / (Y0 - Y1), at = (q: number[]) => lerp(q[0], q[1], t), free = FREE * Math.max(0, (y - KINK) / (Y0 - KINK)) ** 1.3
    const Y = [Y0, KINK, Y1], fx = DOOR_FRONT.reduce((q, v, i) => q + v * Y.reduce((m, o, j) => (j === i ? m : (m * (y - o)) / (Y[i] - o)), 1), 0), rx = at(DOOR_REAR)
    const a: P2 = [rx - grow, door(rx, y) + free - grow], b: P2 = [fx + grow, door(fx, y) + free - grow], R: P2 = [at(CREASE.rx) - grow, at(CREASE.rz) + grow], F: P2 = [at(CREASE.fx) + grow, at(CREASE.fz) + grow]
    const mix = (p: P2, q: P2, k: number): P2 => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)], to = (p: P2, q: P2, d: number) => mix(p, q, Math.min(0.45, d / Math.hypot(q[0] - p[0], q[1] - p[1])))
    const bend = (p: P2, c: P2, q: P2) => [0, 0.25, 0.5, 0.75, 1].map(k => mix(mix(p, c, k), mix(c, q, k), k)), run = (p: P2, q: P2) => [0.2, 0.4, 0.6, 0.8].map(k => mix(p, q, k))
    const fil = FILLET * Math.max(0, 1 - free / 0.004), out = Math.max(fil, 1e-4), a0: P2 = [a[0] - out, a[1] - 5e-4], b0: P2 = [b[0] + out, b[1] - 5e-4]
    const a1 = to(a, R, FILLET), b1 = to(b, F, FILLET), r0 = to(R, a, EDGE), r1 = to(R, F, EDGE), f0 = to(F, R, EDGE), f1 = to(F, b, EDGE), hide = fil > 0 ? 0.004 : 0
    const o = [...bend(a0, a, a1), ...run(a1, r0), ...bend(r0, R, r1), ...run(r1, f0), ...bend(f0, F, f1), ...run(f1, b1), ...bend(b1, b, b0)]
    for (const k of [0.02, 0.35, 0.65, 0.98]) { const q = mix(b0, a0, k); o.push([q[0], q[1] - hide]) }
    const lean = THREE.MathUtils.smoothstep(y, KINK, Y0)
    return o.map(([x, z]): P3 => [x, y + tilt(x, z) * lean, z])
  }
  const N = section(Y0).length
  const squash = (s: P3[], k: number, dy: number, kz = k): P3[] => { const c = [0, 1, 2].map(i => s.reduce((q, p) => q + p[i], 0) / N); return s.map(p => [lerp(c[0], p[0], k), p[1] + dy, lerp(c[2], p[2], kz)]) }
  const top = (dy: number, grow: number) => section(Y0, grow).map(([x, y, z]): P3 => [x, y + dy, z])
  const foot: P3[][] = [squash(top(0, 0), 0.05, 0), top(0, -0.0012), top(-0.0004, -0.0004)]
  for (let k = 0; k <= 20; k++) foot.push(k ? section(lerp(Y0, Y1 + 0.006, k / 20)) : top(-0.0014, 0))
  for (const [k, d] of [[0.985, 0.0022], [0.93, 0.0056], [0.83, 0.0085], [0.68, 0.0104], [0.05, 0.0114]]) foot.push(squash(foot[23], k, -d, lerp(k, 1, 0.3)))
  const shell = outward(skin(head), [0.6, 1.015, 0.83]), rep = repeater(shell), c = cut(refine(refine(shell, rep.close), rep.tip), rep.field)
  const inside: P3 = [0.63, 0.91, 0.765]
  // the head runs straight down to the parting line: a fillet that leaves the joint upright and lands flush on the shell
  const J = top(0.0009, 0), mid = [0, 2].map(i => J.reduce((q, p) => q + p[i], 0) / N)
  const dir = J.map(([x, , z]) => { const h = Math.hypot(x - mid[0], z - mid[1]); return [(x - mid[0]) / h, (z - mid[1]) / h] })
  const far = J.map((p, k) => { for (let d = 0.02; d > -0.012; d -= 0.0008) { const q = under(shell, p[0] + dir[k][0] * d, p[2] + dir[k][1] * d); if (q && q.y - p[1] < 0.03 && d <= Math.max(0.004, (q.y - p[1]) * 1.5)) return d } return -0.012 })
  const reach2 = far.map((_, k) => { let q = 0, w = 0; for (let j = -4; j <= 4; j++) { q += Math.min(far[k], far[(k + j + N) % N]); w++ } return q / w })
  const land = J.map((p, k) => { const x = p[0] + dir[k][0] * reach2[k], z = p[2] + dir[k][1] * reach2[k], q = under(shell, x, z); return { p: [x, (q?.y ?? p[1] + 0.012) + 0.0002, z] as P3, n: q?.n } })
  const neckRows: P3[][] = [top(0.0009, -0.0012), top(0.001, -0.0003)]
  for (let t = 0; t <= 9; t++) { const k = t / 9; neckRows.push(J.map((p, i) => { const q = land[i].p, c = [p[0], lerp(p[1], q[1], 0.75), p[2]]; return [0, 1, 2].map(a => (1 - k) ** 2 * p[a] + 2 * k * (1 - k) * c[a] + k * k * q[a]) as P3 })) }
  const neck = outward(skin(neckRows), [0.62, 0.952, 0.77])
  for (let row = 2; row < 12; row++) for (let k = 0; k < N; k++) { // shade it into the shell
    const n = land[k].n; if (!n) continue
    const o = (row * N + k) * 3, w = THREE.MathUtils.smoothstep(row, 2, 9), v = [0, 1, 2].map(a => lerp(neck.n[o + a], n[a], w)), h = Math.hypot(...v) || 1
    for (let a = 0; a < 3; a++) neck.n[o + a] = v[a] / h
  }
  // the ring faces look backwards, away from a point ahead of the car
  const rings = (r: [number, number][]) => { const m = skin(r.map(q => rim(...q))); let nx = 0; for (let k = 0; k < m.n.length; k += 3) nx += m.n[k]; return nx < 0 ? m : { p: m.p, n: m.n.map(v => -v), i: m.i.flatMap((_, k) => (k % 3 ? [] : [m.i[k], m.i[k + 2], m.i[k + 1]])) } }
  const glassAt: P3 = [RIM + SET, 1.017, CZ], stretch = Math.hypot(1, YAW)
  const glass = new THREE.ShapeGeometry(new THREE.Shape(rim(0.0005, 0).map(q => new THREE.Vector2((q[2] - CZ) * stretch, q[1] - glassAt[1]))))
  const pin = [top(-0.004, -0.0016), top(0.004, -0.0016)]
  return {
    paint: toGeo(add(flange(c.outside, 0.0018), rings([[LIP, 0], [LIP - 0.0008, -0.0008], [LIP - 0.002, -0.0008], [LIP - 0.003, 0.0004]]), outward(skin(foot), inside), neck)),
    black: toGeo(add(rings([[LIP - 0.003, 0.0004], [LIP - 0.004, 0.004], [0.0015, SET - 0.001], [-0.004, SET + 0.001]]), rep.seat, outward(skin(pin), inside))),
    lens: (() => { const g = toGeo(rep.lens); g.setAttribute('uv', new THREE.Float32BufferAttribute(rep.uv, 2)); return g })(),
    glass, yaw: Math.atan(YAW), glassAt,
  }
}
