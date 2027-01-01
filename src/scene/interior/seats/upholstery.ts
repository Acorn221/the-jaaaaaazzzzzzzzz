import * as THREE from 'three'
export type P2 = [number, number]
export type V3 = [number, number, number]
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
/** Smooth closed curve through points, evenly spaced along its length. */
export const smooth = (p: P2[], n: number, tension = 0.5): P2[] => new THREE.CatmullRomCurve3(p.map(([a, b]) => new THREE.Vector3(a, 0, b)), true, 'catmullrom', tension).getSpacedPoints(n).slice(0, n).map(v => [v.x, v.z])
/** Both sides of a symmetrical outline, from half widths listed along the length: [along, half width]. */
export const mirrored = (half: P2[], off = 0): P2[] => [...half.map(([a, b]): P2 => [a, off + b]), ...[...half].reverse().filter(([, b]) => b > 0).map(([a, b]): P2 => [a, off - b])]
/** Rounded rectangle, long side along the first axis. */
export function box(a0: number, a1: number, b0: number, b1: number, r: number): P2[] {
  const o: P2[] = [], c: [number, number, number][] = [[a1 - r, b1 - r, 0], [a0 + r, b1 - r, 1], [a0 + r, b0 + r, 2], [a1 - r, b0 + r, 3]]
  for (const [x, y, q] of c) for (let i = 0; i <= 5; i++) { const t = (q + i / 5) * Math.PI / 2; o.push([x + r * Math.cos(t), y + r * Math.sin(t)]) }
  return o
}

/**
 * A foam pad: a flat outline given thickness, with rounded edges and any relief on the seating face.
 * Lies in x (along) and z (across); the seating face is +y, or -y when `flip` is set.
 */
export class Pad {
  private R = new Float32Array(1441); private out: P2[]
  constructor(outline: P2[], private c: P2, private top: number, private bot: number, private o: { shape?: (a: number, b: number) => number; under?: (a: number, b: number) => number; flip?: boolean; n?: number; m?: number; seg?: number; tension?: number } = {}) {
    this.out = smooth(outline, o.seg ?? 92, o.tension)
    // where the ray in each of 1440 directions leaves the outline, so that surfaces and seams near the edge stay smooth
    const fine = smooth(outline, 2400, o.tension), turn = ([a, b]: P2) => ((Math.atan2(b - c[1], a - c[0]) / (2 * Math.PI) + 1) % 1) * 1440
    fine.forEach((p, q) => {
      const w = fine[(q + 1) % fine.length], t = turn(p); let d = turn(w) - t; if (d > 720) d -= 1440; else if (d < -720) d += 1440
      const [x, y, u, v] = [p[0] - c[0], p[1] - c[1], w[0] - c[0], w[1] - c[1]]
      for (let i = Math.ceil(Math.min(t, t + d)); i <= Math.max(t, t + d); i++) { const e = (i / 1440) * 2 * Math.PI, X = Math.cos(e), Y = Math.sin(e), k = X * (v - y) - Y * (u - x), r = k ? (x * v - y * u) / k : 0, j = ((i % 1440) + 1440) % 1440; if (r > this.R[j]) this.R[j] = r }
    })
    this.R[1440] = this.R[0]
  }
  private rho(a: number, b: number) {
    const x = a - this.c[0], y = b - this.c[1], t = ((Math.atan2(y, x) / (2 * Math.PI) + 1) % 1) * 1440, i = Math.floor(t)
    return Math.hypot(x, y) / (this.R[i] * (1 - t + i) + this.R[Math.min(1440, i + 1)] * (t - i))
  }
  /** Height of the seating face (side 1) or underside (-1) above the middle plane. */
  h(a: number, b: number, side = 1, r = this.rho(a, b)) {
    const { shape, under, flip, n = 5, m = 2.3 } = this.o, e = Math.max(0, 1 - Math.min(1, r) ** n) ** (1 / m)
    const v = side > 0 ? this.top * e + (shape ? shape(a, b) * ss(1, 0.9, r) : 0) : -this.bot * e + (under ? under(a, b) * ss(1, 0.9, r) : 0)
    return flip ? -v : v
  }
  geo(rings = 15) {
    let seat = 0
    const n = this.out.length, p: number[] = [], idx: number[] = [], f = this.o.flip, tri = (a: number, b: number, c: number) => (f ? idx.push(a, c, b) : idx.push(a, b, c))
    const face = (side: number) => {
      const s = p.length / 3; p.push(this.c[0], this.h(this.c[0], this.c[1], side, 0), this.c[1])
      for (let k = 1; k <= rings; k++) { const r = Math.sin((k / rings) * Math.PI / 2); for (const [a, b] of this.out) { const x = this.c[0] + (a - this.c[0]) * r, z = this.c[1] + (b - this.c[1]) * r; p.push(x, this.h(x, z, side, r), z) } }
      return s
    }
    const area = this.out.reduce((t, [a, b], i) => { const [c, d] = this.out[(i + 1) % n]; return t + a * d - c * b }, 0) > 0
    const up = face(1), dn = face(-1), V = (s: number, k: number, i: number) => (k === 0 ? s : (k === rings ? up : s) + 1 + (k - 1) * n + (i % n))
    for (const [s, w] of [[up, !area], [dn, area]] as const) for (let i = 0; i < n; i++) for (let k = 0; k < rings; k++) {
      const a = V(s, k, i), b = V(s, k + 1, i), c = V(s, k + 1, i + 1), d = V(s, k, i + 1)
      if (w) { tri(a, b, c); if (k) tri(a, c, d) } else { tri(a, c, b); if (k) tri(a, d, c) }
      if (s === up && i === n - 1 && k === rings - 1) seat = idx.length
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.userData.seat = seat; return done(g)
  }
  /** A panel sewn onto the pad: tucked in at its edge, standing `lift` proud and swelling by `puff` in the middle. */
  patch(outline: P2[], c: P2, { side = 1, lift = 0.0035, puff = 0.004, seg = 72, rings = 9, tension = 0.5 } = {}) {
    const o = smooth(outline, seg, tension), p: number[] = [], idx: number[] = [], sg = (this.o.flip ? -1 : 1) * side
    const at = (r: number, a: number, b: number) => { const x = c[0] + (a - c[0]) * r, z = c[1] + (b - c[1]) * r; p.push(x, this.h(x, z, side) + sg * (lift * Math.sqrt(Math.max(0, 1 - r ** 14)) - (r > 0.999 ? 0.003 : 0) + puff * (1 - r * r)), z) }
    at(0, c[0], c[1]); for (let k = 1; k <= rings; k++) for (const [a, b] of o) at(Math.sin((k / rings) * Math.PI / 2), a, b)
    const area = o.reduce((t, [a, b], i) => { const [q, d] = o[(i + 1) % seg]; return t + a * d - q * b }, 0) > 0, w = area !== sg > 0
    for (let i = 0; i < seg; i++) for (let k = 0; k < rings; k++) { const V = (q: number, j: number) => (q === 0 ? 0 : 1 + (q - 1) * seg + (j % seg)), a = V(k, i), b = V(k + 1, i), d = V(k + 1, i + 1), e = V(k, i + 1); if (w) { idx.push(a, b, d); if (k) idx.push(a, d, e) } else { idx.push(a, d, b); if (k) idx.push(a, e, d) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); return done(g)
  }
  /** Sewing line along the pad's outer edge, between two points near it. The surface is upright there, so its height cannot be looked up from a position. */
  edge(from: P2, to: P2, r = 0.0012) {
    const n = this.out.length, near = (q: P2) => this.out.reduce((m, p, i) => (Math.hypot(p[0] - q[0], p[1] - q[1]) < Math.hypot(this.out[m][0] - q[0], this.out[m][1] - q[1]) ? i : m), 0), i = near(from), j = near(to), f = (j - i + n) % n, d = f <= n / 2 ? 1 : -1, k = f <= n / 2 ? f : n - f
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: k + 1 }, (_, q) => { const [a, b] = this.out[(i + d * q + n) % n]; return new THREE.Vector3(a, 0, b) })), k * 3, r, 5)
  }
  /** Sewing line along the surface. */
  seam(pts: P2[], { side = 1, off = 0.0004, r = 0.0014, closed = false, n = closed ? 44 : 14 }: { side?: number; off?: number; r?: number; closed?: boolean; n?: number } = {}) {
    const c = new THREE.CatmullRomCurve3(pts.map(([a, b]) => new THREE.Vector3(a, 0, b)), closed).getSpacedPoints(n), sg = (this.o.flip ? -1 : 1) * side
    if (closed) c.pop()
    for (const v of c) v.y = this.h(v.x, v.z, side) + sg * off
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c, closed), Math.round(n * 1.5), r, 4, closed)
  }
}
/** A pad with a rounded-rectangle outline. Meshed as a grid with a rolled border, so corners stay clean and creases can have their own grid lines. */
export class BoxPad extends Pad {
  private i: [number, number, number, number]
  constructor(a0: number, a1: number, b0: number, b1: number, private r: number, private t: number, private u: number, private q: { shape: (a: number, b: number) => number; flip?: boolean; lines?: number[]; rows?: number[] }) {
    super(box(a0, a1, b0, b1, r), [(a0 + a1) / 2, (b0 + b1) / 2], t, u, { flip: q.flip, seg: 8 })
    this.i = [a0 + r, a1 - r, b0 + r, b1 - r]
  }
  h(a: number, b: number, side = 1) {
    const [a0, a1, b0, b1] = this.i, s = Math.min(1, Math.hypot(Math.max(a0 - a, a - a1, 0), Math.max(b0 - b, b - b1, 0)) / this.r)
    const e = (1 - s ** 2.4) ** (1 / 2.4), v = side > 0 ? this.t * e + this.q.shape(a, b) * ss(1, 0.5, s) : -this.u * e
    return this.q.flip ? -v : v
  }
  geo() {
    const [a0, a1, b0, b1] = this.i, line = (lo: number, hi: number, step: number, extra: number[] = []) => {
      const n = Math.ceil((hi - lo) / step), v = Array.from({ length: n + 1 }, (_, k) => lo + ((hi - lo) * k) / n)
      const near = extra.filter(x => x > lo + 0.002 && x < hi - 0.002); return [...v.filter((x, k) => k === 0 || k === n || !near.some(y => Math.abs(x - y) < 0.006)), ...near].sort((x, y) => x - y)
    }
    const A = line(a0, a1, 0.026, this.q.rows), B = line(b0, b1, 0.026, this.q.lines), na = A.length, nb = B.length, p: number[] = [], idx: number[] = []
    // walk round the inner rectangle; corners appear once per step of their arc
    const rim: [number, number, number][] = [], arc = (i: number, j: number, from: number) => { for (let k = 0; k <= 6; k++) rim.push([i, j, from + (k / 6) * Math.PI / 2]) }
    for (let j = 1; j < nb - 1; j++) rim.push([na - 1, j, 0]); arc(na - 1, nb - 1, 0)
    for (let i = na - 2; i > 0; i--) rim.push([i, nb - 1, Math.PI / 2]); arc(0, nb - 1, Math.PI / 2)
    for (let j = nb - 2; j > 0; j--) rim.push([0, j, Math.PI]); arc(0, 0, Math.PI)
    for (let i = 1; i < na - 1; i++) rim.push([i, 0, 1.5 * Math.PI]); arc(na - 1, 0, 1.5 * Math.PI)
    const K = 7, n = rim.length; let edge = -1, seat = 0
    for (const side of [1, -1]) {
      const tri = (a: number, b: number, c: number) => { if (a !== b && b !== c && a !== c) { if (side > 0 !== !!this.q.flip) idx.push(a, b, c); else idx.push(a, c, b) } }
      const s = p.length / 3; for (const a of A) for (const b of B) p.push(a, this.h(a, b, side), b)
      for (let i = 1; i < na; i++) for (let j = 1; j < nb; j++) { const v = s + i * nb + j; tri(v, v - 1, v - nb); tri(v - 1, v - nb - 1, v - nb) }
      const first = p.length / 3
      for (let k = 1; k <= K; k++) { if (k === K && side < 0) break; if (k === K) edge = p.length / 3; const d = this.r * Math.sin((k / K) * Math.PI / 2); for (const [i, j, t] of rim) { const a = A[i] + d * Math.cos(t), b = B[j] + d * Math.sin(t); p.push(a, k === K ? 0 : this.h(a, b, side), b) } }
      const V = (k: number, m: number) => { m %= n; return k === 0 ? s + rim[m][0] * nb + rim[m][1] : k === K ? edge + m : first + (k - 1) * n + m }
      for (let k = 0; k < K; k++) for (let m = 0; m < n; m++) { tri(V(k, m), V(k + 1, m + 1), V(k + 1, m)); tri(V(k, m), V(k, m + 1), V(k + 1, m + 1)) }
      if (side > 0) seat = idx.length
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.userData.seat = seat; return done(g)
  }
}
function done(g: THREE.BufferGeometry) { g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g }
/** Flat plate in the x-y plane, `t` thick, centred on z. */
export function plate(pts: P2[], t: number, z = 0, bevel = 0.002) {
  const s = new THREE.Shape(pts.map(q => new THREE.Vector2(...q)))
  return new THREE.ExtrudeGeometry(s, { depth: Math.max(0.0005, t - bevel * 2), bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, z - t / 2 + bevel)
}

/** Signed distance to a closed outline in the pad's plane, negative inside. */
export function within(outline: P2[], n = 180) {
  const o = smooth(outline, n)
  return (a: number, b: number) => {
    let d = Infinity, odd = false
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const [x, y] = o[i], [u, v] = o[j], ex = u - x, ey = v - y, t = clamp(((a - x) * ex + (b - y) * ey) / (ex * ex + ey * ey))
      d = Math.min(d, Math.hypot(a - x - ex * t, b - y - ey * t)); if (y > b !== v > b && a < (ex * (b - y)) / ey + x) odd = !odd
    }
    return odd ? -d : d
  }
}
/** Cuts a pad's seating face in two along f = 0, for two cloths sewn edge to edge. Returns [inside, everything else]. The cloth keeps the pad's own surface, so it can run over an edge. */
export function split(g: THREE.BufferGeometry, f: (a: number, b: number) => number): [THREE.BufferGeometry, THREE.BufferGeometry] {
  const P = g.attributes.position, N = g.attributes.normal, I = g.index!, seat = g.userData.seat as number, V = Float32Array.from({ length: P.count }, (_, i) => f(P.getX(i), P.getZ(i)))
  const half = (inner: boolean) => {
    const p: number[] = [], q: number[] = [], idx: number[] = [], seen = new Map<number, number>(), sign = inner ? -1 : 1; let face = 0
    const vert = (i: number, j = i) => {
      const lo = Math.min(i, j), hi = Math.max(i, j), key = lo * P.count + hi, old = seen.get(key); if (old !== undefined) return old
      const t = lo === hi ? 0 : V[lo] / (V[lo] - V[hi]), mix = (A: typeof P) => [0, 1, 2].map(c => A.getComponent(lo, c) * (1 - t) + A.getComponent(hi, c) * t)
      p.push(...mix(P)); q.push(...mix(N)); seen.set(key, p.length / 3 - 1); return p.length / 3 - 1
    }
    for (let k = 0; k < I.count; k += 3) {
      const t = [I.getX(k), I.getX(k + 1), I.getX(k + 2)]
      if (k >= seat) { if (!inner) idx.push(...t.map(i => vert(i))); continue }
      const poly: number[] = []
      t.forEach((i, e) => { const j = t[(e + 1) % 3], a = V[i] * sign > 0, b = V[j] * sign > 0; if (a) poly.push(vert(i)); if (a !== b) poly.push(vert(i, j)) })
      for (let e = 2; e < poly.length; e++) idx.push(poly[0], poly[e - 1], poly[e])
      face = idx.length
    }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); o.setIndex(idx); o.userData.seat = face; return o
  }
  return [half(true), half(false)]
}
