/**
 * The Jazz bodyshell. The outer skin is one implicit surface (side profile, plan width and front section
 * blended together), meshed once and then cut into real panels along the shut lines.
 * Traced from the side, front and rear views in Honda (UK)'s 2005 brochure. The side photo's camera was recovered from
 * the wheelbase and tyre size, then rectified to metres. Widths come from solving the cameras of four more photos together
 * with it (30 body points, mostly within 5 px); the overlay check is described in the README.
 * Axes: x forward, y up, z to the car's right. Metres, ground at y = 0, middle of the wheelbase at x = 0.
 */
import * as THREE from 'three'
import { CAR } from '../data/spec'
import { lift, OUTLINES } from './sideLines'

type P2 = [number, number]
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** Monotone cubic interpolation through control points. */
function curve(pts: P2[]) {
  const n = pts.length, d: number[] = [], m: number[] = []
  for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]))
  m[0] = d[0]; m[n - 1] = d[n - 2]
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])
  return (x: number) => {
    if (x <= pts[0][0]) return pts[0][1]
    if (x >= pts[n - 1][0]) return pts[n - 1][1]
    let i = 0; while (x > pts[i + 1][0]) i++
    const h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h, t2 = t * t, t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * pts[i + 1][1] + (t3 - t2) * h * m[i + 1]
  }
}
/** Straight lines through control points, for creases that have to stay sharp. */
const lines = (pts: P2[]) => (x: number) => {
  let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++
  return lerp(pts[i][1], pts[i + 1][1], clamp((x - pts[i][0]) / (pts[i + 1][0] - pts[i][0])))
}
/** Signed distance to a closed polygon, negative inside. */
export function polySD(p: P2[], x: number, y: number) {
  let d = Infinity, inside = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const ax = p[j][0], ay = p[j][1], bx = p[i][0], by = p[i][1]
    const ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay
    const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey))
    const qx = wx - ex * t, qy = wy - ey * t
    d = Math.min(d, qx * qx + qy * qy)
    if (ay > y !== by > y && x < (ex * (y - ay)) / ey + ax) inside = !inside
  }
  return (inside ? -1 : 1) * Math.sqrt(d)
}
/** The same distance with the bounding box checked first. Far outside it returns a lower bound, which is all a cut needs. */
function poly(p: P2[]) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  return (x: number, y: number) => {
    const d = Math.max(x0 - x, x - x1, y0 - y, y - y1)
    return d > 0.04 ? d : polySD(p, x, y)
  }
}
/** Round polygon corners with quadratic arcs of roughly radius r. */
/** Smooth curve through points; closed, or open with its ends kept. */
export function smooth(q: P2[], closed = true): P2[] {
  const N = q.length, at = (i: number) => (closed ? q[(i + N) % N] : q[Math.max(0, Math.min(N - 1, i))])
  const out = q.slice(0, closed ? N : N - 1).flatMap((b, i) => {
    const a = at(i - 1), c = at(i + 1), d = at(i + 2)
    return [0, 0.2, 0.4, 0.6, 0.8].map(t => [0, 1].map(k => b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])))) as P2)
  })
  return closed ? out : [...out, q[N - 1]]
}
export function round(p: P2[], r: number, seg = 5): P2[] {
  const out: P2[] = [], n = p.length
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n]
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1])
    const ta = Math.min(0.48, r / la), tc = Math.min(0.48, r / lc)
    const s: P2 = [lerp(b[0], a[0], ta), lerp(b[1], a[1], ta)], e: P2 = [lerp(b[0], c[0], tc), lerp(b[1], c[1], tc)]
    for (let k = 0; k <= seg; k++) {
      const t = k / seg, u = 1 - t
      out.push([u * u * s[0] + 2 * u * t * b[0] + t * t * e[0], u * u * s[1] + 2 * u * t * b[1] + t * t * e[1]])
    }
  }
  return out
}

// ---------- the outer skin ----------
/** Honda's side photo puts the roof and window tops a little higher than the first trace: 7.5 mm at the roof, fading out below the waist. */
const raise = (p: P2[]) => p.map(([x, y]): P2 => [x, y + lift(y)])
/** Side profile on the centreline, clockwise from the front underside. */
const PROFILE: P2[] = raise(round([
  [1.72, 0.2], [1.82, 0.205], [1.892, 0.262], [1.925, 0.302], [1.916, 0.36], [1.92, 0.42], [1.938, 0.465], [1.944, 0.525], [1.932, 0.59],
  [1.9, 0.645], [1.858, 0.69], [1.757, 0.783], [1.68, 0.843], [1.595, 0.895], [1.515, 0.934], [1.44, 0.965], [1.32, 1.003], [1.2, 1.032],
  [1.1, 1.072], [0.985, 1.13], [0.77, 1.246], [0.555, 1.356], [0.35, 1.445], [0.215, 1.482], [0, 1.51],
  [-0.26, 1.523], [-0.525, 1.5255], [-0.84, 1.519], [-1.155, 1.5], [-1.365, 1.474], [-1.5, 1.45], [-1.562, 1.42],
  [-1.68, 1.22], [-1.8, 1.035], [-1.826, 0.97], [-1.828, 0.86], [-1.815, 0.75], [-1.855, 0.7], [-1.892, 0.65], [-1.902, 0.585],
  [-1.902, 0.48], [-1.888, 0.385], [-1.835, 0.315], [-1.7, 0.27], [-1.5, 0.24], [-1.2, 0.225], [0, 0.2], [1.4, 0.2],
], 0.05, 4))

const bow = curve([[-1.9, -0.25], [-1.6, -0.22], [-0.8, 0], [0, 0], [0.35, 0.1], [1.2, 0.4], [1.5, 0.36], [1.8, 0.27], [2, 0.27]])
const crown = (x: number) => 0.075 * ss(0.5, 0.0, Math.abs(x + 0.35) - 0.7) + 0.035
/** Map a body point onto the centreline profile: the nose, screen and tail are bowed in plan. */
export const warp = (x: number, y: number, z: number): P2 => [x + bow(x) * z * z, y + crown(x) * z * z]

const raise2 = (p: P2[]) => p.map(([y, w]): P2 => [y + lift(y), w])
/** Half width of the doors by height; the arches flare out from this to the full 1675 mm. */
const widthY = curve(raise2([[0.15, 0.735], [0.225, 0.757], [0.3, 0.788], [0.4, 0.779], [0.5, 0.784], [0.62, 0.791], [0.76, 0.793], [0.868, 0.785], [0.95, 0.747], [0.99, 0.729], [1.05, 0.706], [1.2, 0.65], [1.35, 0.592], [1.5, 0.53]]))
const widthX = curve([[-1.92, -0.115], [-1.65, -0.055], [-1.35, -0.012], [-0.9, -0.004], [0, 0], [0.8, -0.006], [1.2, -0.01], [1.45, -0.03], [1.75, -0.075], [2.0, -0.14]])
const upperX = curve([[-1.75, 0.0], [-1.4, -0.008], [-1.0, -0.012], [-0.5, -0.004], [0.35, 0.008], [0.9, -0.022], [1.4, -0.03]])
/** The shoulder crease that runs from the tail lamp through the door handles to the headlamp. */
const shoulder = curve([[-1.6, 0.927], [-1, 0.906], [-0.5, 0.895], [0, 0.868], [0.5, 0.845], [1, 0.815], [1.4, 0.785]])
/** Wheel arch openings: centre x, centre y, radius */
/** Wheel arch cut-outs: centre x, y and radius. PHOTO: the front one is a circle fitted to its edge on Honda's side photo, measured from the hub. */
export const ARCHES: [number, number, number][] = [[1.226, 0.312, 0.353], [-1.221, 0.3, 0.345]]
function halfWidth(x: number, y: number) {
  const crease = shoulder(x)
  // the section is described at the middle of the car (crease at y 0.868) and slides with the crease
  let w = widthY(y + (0.868 - crease) * ss(0.45, 0.8, y) * ss(1.3, 0.95, y)) + widthX(x) + upperX(x) * ss(0.85, 1.15, y)
  // the hollow over the crease is shallow and soft behind the rear door. PHOTO: only so does the fuel flap's outline come out without a dent in three photos
  const soft = ss(-1, -1.15, x) * ss(-1.545, -1.47, x)
  w -= lerp(0.006, 0.002, soft) * ss(lerp(-0.004, -0.008, soft), lerp(0.016, 0.032, soft), y - crease) * ss(0.12, 0.03, y - crease) * ss(1.5, 1.2, x)
  for (const [cx, cy, r] of ARCHES) { const d = Math.hypot(x - cx, y - cy) - r; w += (0.046 * ss(0.26, -0.03, d) + 0.007 * ss(0.045, 0.0, d)) * ss(1.0, 0.72, y) * (Math.abs(x) < Math.abs(cx) ? ss(0.22, 0.56, y) : 1) }
  return w
}

let grid: Float32Array | null = null
const GX = -2.05, GY = 0.0, GS = 0.006, GW = 720, GH = 280
function buildGrid() {
  grid = new Float32Array(GW * GH).fill(NaN)
}
/** One point of the table, worked out the first time it is asked for. All of them take a phone about a second, and most callers need a few dozen. */
function spot(g: Float32Array, k: number) {
  if (g[k] !== g[k]) g[k] = polySD(PROFILE, GX + (k % GW) * GS, GY + Math.floor(k / GW) * GS)
  return g[k]
}
function profile(x: number, y: number) {
  const fx = clamp((x - GX) / GS, 0, GW - 1.001), fy = clamp((y - GY) / GS, 0, GH - 1.001)
  const i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, g = grid!, k = j * GW + i
  return (spot(g, k) * (1 - u) + spot(g, k + 1) * u) * (1 - v) + (spot(g, k + GW) * (1 - u) + spot(g, k + GW + 1) * u) * v
}
function skin(x: number, y: number, z: number) {
  z = Math.abs(z)
  const q = warp(x, y, z)
  const a = profile(q[0], q[1]), b = z - halfWidth(x, y)
  // tighter radius along the roof rails and waist, broader over the bonnet and bumper corners
  const k = lerp(0.05, 0.13, Math.max(ss(1.1, 1.6, x), 0.12 * ss(-1.3, -1.6, x))) * lerp(1, 0.6, ss(0.45, 0.25, y))
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.max(a, b) + h * h * k * 0.25
}

export interface Mesh { p: number[]; n: number[]; i: number[] }

/** Surface nets over a voxel grid, then every vertex is pulled exactly onto the surface. */
export function buildSkin(s = 0.0145): Mesh {
  if (!grid) buildGrid()
  const x0 = -1.96, y0 = 0.1, z0 = -s * 1.5
  const nx = Math.ceil(4.0 / s), ny = Math.ceil(1.48 / s), nz = Math.ceil(0.92 / s)
  const f = new Float32Array(nx * ny * nz)
  const id = (i: number, j: number, k: number) => (k * ny + j) * nx + i
  // blocks of 4 cells whose centre is far from the surface cannot contain it, so they only need the sign
  const B = 4, reach = B * s * 1.35
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const h = (B - 1) / 2, c = skin(x0 + (i + h) * s, y0 + (j + h) * s, z0 + (k + h) * s), far = Math.abs(c) > reach
    for (let c2 = k; c2 < Math.min(nz, k + B); c2++) for (let b = j; b < Math.min(ny, j + B); b++) for (let a = i; a < Math.min(nx, i + B); a++)
      f[id(a, b, c2)] = far ? c : skin(x0 + a * s, y0 + b * s, z0 + c2 * s)
  }
  const vert = new Int32Array(nx * ny * nz).fill(-1)
  const m: Mesh = { p: [], n: [], i: [] }
  const co = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1]
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = id(i, j, k); let mask = 0
    for (let q = 0; q < 8; q++) if (f[c + co[q]] < 0) mask |= 1 << q
    if (mask === 0 || mask === 255) continue
    let sx = 0, sy = 0, sz = 0, cnt = 0
    for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) {
      if (a & bit) continue
      const fa = f[c + co[a]], fb = f[c + co[a | bit]]
      if (fa < 0 === fb < 0) continue
      const t = fa / (fa - fb)
      sx += (a & 1) + (bit === 1 ? t : 0); sy += ((a >> 1) & 1) + (bit === 2 ? t : 0); sz += ((a >> 2) & 1) + (bit === 4 ? t : 0); cnt++
    }
    vert[c] = m.p.length / 3
    let x = x0 + (i + sx / cnt) * s, y = y0 + (j + sy / cnt) * s, z = z0 + (k + sz / cnt) * s
    if (k === 1) z = 0.0
    const e = 0.004; let gx = 0, gy = 0, gz = 0
    for (let it = 0; it < 4; it++) {
      const v = skin(x, y, z); if (Math.abs(v) < 2e-5) break
      gx = (skin(x + e, y, z) - skin(x - e, y, z)) / (2 * e); gy = (skin(x, y + e, z) - skin(x, y - e, z)) / (2 * e)
      gz = k === 1 ? 0 : (skin(x, y, z + e) - skin(x, y, z - e)) / (2 * e)
      const g2 = Math.max(0.2, gx * gx + gy * gy + gz * gz); const st = clamp(v / g2, -s, s)
      x -= gx * st; y -= gy * st; z -= gz * st
    }
    // normals over a wider stencil keep the reflections smooth
    const w = 0.014
    gx = skin(x + w, y, z) - skin(x - w, y, z); gy = skin(x, y + w, z) - skin(x, y - w, z); gz = k === 1 ? 0 : skin(x, y, z + w) - skin(x, y, z - w)
    const l = Math.hypot(gx, gy, gz) || 1
    m.p.push(x, y, z); m.n.push(gx / l, gy / l, gz / l)
  }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return
    if (flip) m.i.push(a, c, b, a, d, c); else m.i.push(a, b, c, a, c, d)
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const c = id(i, j, k), v = f[c] < 0
    if (v !== f[c + 1] < 0 && k > 1) quad(vert[c - nx - nx * ny], vert[c - nx * ny], vert[c], vert[c - nx], !v)
    if (v !== f[c + nx] < 0 && k > 1) quad(vert[c - 1 - nx * ny], vert[c - 1], vert[c], vert[c - nx * ny], !v)
    if (v !== f[c + nx * ny] < 0) quad(vert[c - 1 - nx], vert[c - nx], vert[c], vert[c - 1], !v)
  }
  return m
}

export function mirror(m: Mesh): Mesh {
  const p = m.p.slice(), n = m.n.slice(), i: number[] = []
  for (let k = 2; k < p.length; k += 3) { p[k] = -p[k]; n[k] = -n[k] }
  for (let k = 0; k < m.i.length; k += 3) i.push(m.i[k], m.i[k + 2], m.i[k + 1])
  return { p, n, i }
}
export function join(a: Mesh, b: Mesh): Mesh {
  const o = a.p.length / 3
  return { p: a.p.concat(b.p), n: a.n.concat(b.n), i: a.i.concat(b.i.map(v => v + o)) }
}

type Field = (x: number, y: number, z: number) => number
/**
 * Keep the part of a mesh where field < 0, adding vertices exactly on the cut. `gap` moves the cut sideways by that many
 * metres measured along the surface, so a shut line keeps its width where the panel turns away from the drawing plane.
 */
export function cut(m: Mesh, field: Field, gap = 0): { readonly inside: Mesh; readonly outside: Mesh } {
  const nv = m.p.length / 3, f = new Float32Array(nv), w = gap ? new Float32Array(nv).fill(1) : null
  for (let v = 0; v < nv; v++) {
    const x = m.p[v * 3], y = m.p[v * 3 + 1], z = m.p[v * 3 + 2]; let q = field(x, y, z)
    if (w) {
      if (Math.abs(q) < 0.03) {
        const e = 0.002, gx = field(x + e, y, z) - q, gy = field(x, y + e, z) - q, gz = field(x, y, z + e) - q
        const a = m.n[v * 3], b = m.n[v * 3 + 1], c = m.n[v * 3 + 2], d = gx * a + gy * b + gz * c
        w[v] = clamp(Math.hypot(gx - d * a, gy - d * b, gz - d * c) / e, 0.12, 1.2)
      }
      q += gap * w[v]
    }
    f[v] = q
  }
  const make = (sg: number): Mesh => {
    const o: Mesh = { p: [], n: [], i: [] }, map = new Int32Array(nv).fill(-1), edge = new Map<number, number>()
    const V = (v: number) => {
      if (map[v] < 0) { map[v] = o.p.length / 3; o.p.push(m.p[v * 3], m.p[v * 3 + 1], m.p[v * 3 + 2]); o.n.push(m.n[v * 3], m.n[v * 3 + 1], m.n[v * 3 + 2]) }
      return map[v]
    }
    const Ed = (a: number, b: number) => {
      const lo = Math.min(a, b), hi = Math.max(a, b), key = lo * nv + hi
      let r = edge.get(key)
      if (r === undefined) {
        const A = lo * 3, B = hi * 3, p = m.p, n = m.n, neg = f[lo] < 0; let u = 0, h = 1, t = f[lo] / (f[lo] - f[hi])
        for (let it = 0; it < 11; it++) { // refine, the field is not linear along the edge
          let fv = field(lerp(p[A], p[B], t), lerp(p[A + 1], p[B + 1], t), lerp(p[A + 2], p[B + 2], t))
          if (w) fv += gap * lerp(w[lo], w[hi], t)
          if (Math.abs(fv) < 2e-5) break
          if (fv < 0 === neg) u = t; else h = t
          t = (u + h) / 2
        }
        r = o.p.length / 3
        o.p.push(lerp(p[A], p[B], t), lerp(p[A + 1], p[B + 1], t), lerp(p[A + 2], p[B + 2], t))
        const nx = lerp(n[A], n[B], t), ny = lerp(n[A + 1], n[B + 1], t), nz = lerp(n[A + 2], n[B + 2], t), l = Math.hypot(nx, ny, nz) || 1
        o.n.push(nx / l, ny / l, nz / l); edge.set(key, r)
      }
      return r
    }
    for (let k = 0; k < m.i.length; k += 3) {
      const a = m.i[k], b = m.i[k + 1], d = m.i[k + 2], sa = f[a] * sg < 0, sb = f[b] * sg < 0, sd = f[d] * sg < 0, c = +sa + +sb + +sd
      if (c === 0) continue
      if (c === 3) { o.i.push(V(a), V(b), V(d)); continue }
      const one = c === 1, l = sa === one && sb !== one && sd !== one ? 0 : sb === one && sd !== one ? 1 : 2
      const A = l === 0 ? a : l === 1 ? b : d, B = l === 0 ? b : l === 1 ? d : a, D = l === 0 ? d : l === 1 ? a : b
      const e1 = Ed(A, B), e2 = Ed(A, D)
      if (one) o.i.push(V(A), e1, e2); else o.i.push(e1, V(B), V(D), e1, V(D), e2)
    }
    return o
  }
  let i: Mesh | undefined, u: Mesh | undefined
  return { get inside() { return (i ??= make(1)) }, get outside() { return (u ??= make(-1)) } }
}

/** Rebuild triangles after some edges got a new vertex; `E` gives it, or -1. */
function divide(tri: number[], E: (a: number, b: number) => number, out: number[]) {
  for (let k = 0; k < tri.length; k += 3) {
    let a = tri[k], b = tri[k + 1], c = tri[k + 2], ab = E(a, b), bc = E(b, c), ca = E(c, a)
    const count = +(ab >= 0) + +(bc >= 0) + +(ca >= 0)
    if (!count) { out.push(a, b, c); continue }
    if (count === 3) { out.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca); continue }
    // turn the triangle until the split edges come first
    while (!(count === 1 ? ab >= 0 : ab >= 0 && bc >= 0)) { [a, b, c] = [b, c, a]; [ab, bc, ca] = [bc, ca, ab] }
    if (count === 1) out.push(a, ab, c, ab, b, c); else out.push(ab, b, bc, a, ab, bc, a, bc, c)
  }
}
/** Split every edge whose middle lies in a region, `levels` times over, without leaving cracks at its border. */
export function refine(m: Mesh, region: (x: number, y: number, z: number) => boolean, levels = 1): Mesh {
  const o: Mesh = { p: m.p.slice(), n: m.n.slice(), i: m.i }
  for (let l = 0; l < levels; l++) {
    const nv = o.p.length / 3, mid = new Map<number, number>(), out: number[] = [], p = o.p, n = o.n
    const E = (a: number, b: number) => {
      const lo = Math.min(a, b), hi = Math.max(a, b), key = lo * nv + hi; let r = mid.get(key)
      if (r === undefined) {
        const A = lo * 3, B = hi * 3, x = (p[A] + p[B]) / 2, y = (p[A + 1] + p[B + 1]) / 2, z = (p[A + 2] + p[B + 2]) / 2
        if (!region(x, y, z)) r = -1
        else { r = p.length / 3; const a0 = n[A] + n[B], b0 = n[A + 1] + n[B + 1], c0 = n[A + 2] + n[B + 2], q = Math.hypot(a0, b0, c0) || 1; p.push(x, y, z); n.push(a0 / q, b0 / q, c0 / q) }
        mid.set(key, r)
      }
      return r
    }
    divide(o.i, E, out)
    o.i = out
  }
  return o
}
/** Put the points of a region back on the skin, with the skin's own normals: halved triangles are still flat. */
function settle(m: Mesh, region: (x: number, y: number, z: number) => boolean): Mesh {
  const p = m.p.slice(), n = m.n.slice()
  for (let k = 0; k < p.length; k += 3) {
    if (!region(p[k], p[k + 1], p[k + 2])) continue
    const N = normalAt(p[k], p[k + 1], p[k + 2], 0.003), v = skin(p[k], p[k + 1], p[k + 2])
    if (Math.abs(v) < 0.002) for (let c = 0; c < 3; c++) { p[k + c] -= N[c] * v; n[k + c] = N[c] }
  }
  return { p, n, i: m.i }
}
/** Press a pattern into a mesh along its normals (positive is outwards) and tilt the normals to match. */
export function emboss(m: Mesh, d: Field): Mesh {
  const p = m.p.slice(), n = m.n.slice(), e = 0.0007
  for (let k = 0; k < p.length; k += 3) {
    const x = m.p[k], y = m.p[k + 1], z = m.p[k + 2], h = d(x, y, z)
    let gx = (d(x + e, y, z) - d(x - e, y, z)) / (2 * e), gy = (d(x, y + e, z) - d(x, y - e, z)) / (2 * e), gz = (d(x, y, z + e) - d(x, y, z - e)) / (2 * e)
    if (!h && !gx && !gy && !gz) continue
    const a = n[k], b = n[k + 1], c = n[k + 2], t = gx * a + gy * b + gz * c
    gx = a - gx + t * a; gy = b - gy + t * b; gz = c - gz + t * c
    const l = Math.hypot(gx, gy, gz)
    p[k] += a * h; p[k + 1] += b * h; p[k + 2] += c * h; n[k] = gx / l; n[k + 1] = gy / l; n[k + 2] = gz / l
  }
  return { p, n, i: m.i }
}

/**
 * Put edges of the mesh exactly on the lines `f = level`, so that a rim or groove along them comes out clean without a fine mesh.
 * `near` is below zero where this is wanted.
 */
function score(m: Mesh, f: Field, levels: number[], near: Field): Mesh {
  const o: Mesh = { p: m.p.slice(), n: m.n.slice(), i: m.i }, p = o.p, n = o.n, v: number[] = []
  for (let k = 0; k < p.length; k += 3) v.push(near(p[k], p[k + 1], p[k + 2]) < 0 ? f(p[k], p[k + 1], p[k + 2]) : NaN)
  for (const L of levels) {
    const nv = v.length, mid = new Map<number, number>(), out: number[] = []
    const E = (a: number, b: number) => {
      const lo = Math.min(a, b), hi = Math.max(a, b), fa = v[lo] - L, fb = v[hi] - L
      if (!(fa * fb < 0) || Math.min(Math.abs(fa), Math.abs(fb)) < 0.0001) return -1 // a corner this close already lies on the line
      const key = lo * nv + hi; let r = mid.get(key)
      if (r === undefined) {
        const A = lo * 3, B = hi * 3, at = (t: number, c: number) => lerp(p[A + c], p[B + c], t); let u = 0, h = 1, t = fa / (fa - fb)
        for (let it = 0; it < 12; it++) { const q = f(at(t, 0), at(t, 1), at(t, 2)) - L; if (Math.abs(q) < 2e-5) break; if (q < 0 === fa < 0) u = t; else h = t; t = (u + h) / 2 }
        const N = [0, 1, 2].map(c => lerp(n[A + c], n[B + c], t)), l = Math.hypot(N[0], N[1], N[2]) || 1
        r = v.length; p.push(at(t, 0), at(t, 1), at(t, 2)); n.push(N[0] / l, N[1] / l, N[2] / l); v.push(L); mid.set(key, r)
      }
      return r
    }
    divide(o.i, E, out); o.i = out
  }
  return o
}

/**
 * `emboss` tilts normals as if the skin were flat, which is too rough where a tight corner moves a long way. There they are
 * found from the moved surface itself: neighbouring points on the skin are moved the same way and the normal taken across them.
 */
function trueNormals(before: Mesh, m: Mesh, d: Field, region: (x: number, y: number, z: number) => boolean) {
  const e = 0.002, q = before.p, at = (x: number, y: number, z: number) => { const n = normalAt(x, y, z), h = d(x, y, z); return [x + n[0] * h, y + n[1] * h, z + n[2] * h] }
  for (let k = 0; k < q.length; k += 3) {
    const x = q[k], y = q[k + 1], z = q[k + 2]; if (!region(x, y, z)) continue
    const N = normalAt(x, y, z), l = Math.hypot(N[0], N[2]) || 1, u = [-N[2] / l, 0, N[0] / l], v = [N[1] * u[2], N[2] * u[0] - N[0] * u[2], -N[1] * u[0]]
    const [a, b, c, f] = [[u, e], [u, -e], [v, e], [v, -e]].map(([t, s]) => at(...([0, 1, 2].map(i => q[k + i] + (t as number[])[i] * (s as number)) as [number, number, number])))
    const U = a.map((w, i) => w - b[i]), V = c.map((w, i) => w - f[i]), o = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]]
    const s = Math.sign(o[0] * N[0] + o[1] * N[1] + o[2] * N[2]) / (Math.hypot(o[0], o[1], o[2]) || 1)
    for (let i = 0; i < 3; i++) m.n[k + i] = o[i] * s
  }
}

/** First point where a ray meets the outer skin, or null. */
export function trace(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, far = 2.5): [number, number, number] | null {
  if (!grid) buildGrid()
  let t = 0
  for (let k = 0; k < 160 && t < far; k++) {
    const v = skin(ox + dx * t, oy + dy * t, oz + dz * t)
    if (Math.abs(v) < 1e-5) break
    t += v * 0.75
  }
  return t < far ? [ox + dx * t, oy + dy * t, oz + dz * t] : null
}
export const noseX = (y: number, z: number) => trace(2.2, y, z, -1, 0, 0)![0]
export const tailX = (y: number, z: number) => trace(-2.2, y, z, 1, 0, 0)![0]
export const sideZ = (x: number, y: number) => trace(x, y, 1.1, 0, 0, -1)![2]
export const topY = (x: number, z: number) => trace(x, 1.8, z, 0, -1, 0)![1]
export function normalAt(x: number, y: number, z: number, e = 0.006): [number, number, number] {
  const a = skin(x + e, y, z) - skin(x - e, y, z), b = skin(x, y + e, z) - skin(x, y - e, z), c = skin(x, y, z + e) - skin(x, y, z - e), l = Math.hypot(a, b, c) || 1
  return [a / l, b / l, c / l]
}

/** Fold every free edge inwards, so panels have a visible return flange. */
export function flange(m: Mesh, depth: number, only = false): Mesh {
  const nv = m.p.length / 3, open = new Map<number, [number, number]>()
  for (let k = 0; k < m.i.length; k += 3) for (let e = 0; e < 3; e++) {
    const a = m.i[k + e], b = m.i[k + ((e + 1) % 3)], key = Math.min(a, b) * nv + Math.max(a, b)
    if (open.has(key)) open.delete(key); else open.set(key, [a, b])
  }
  const o: Mesh = only ? { p: [], n: [], i: [] } : { p: m.p.slice(), n: m.n.slice(), i: m.i.slice() }
  for (const [a, b] of open.values()) {
    const A = m.p.slice(a * 3, a * 3 + 3), B = m.p.slice(b * 3, b * 3 + 3), Na = m.n.slice(a * 3, a * 3 + 3), Nb = m.n.slice(b * 3, b * 3 + 3)
    if (Math.abs(A[2]) < 1e-4 && Math.abs(B[2]) < 1e-4) continue
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]]
    const n = [d[1] * Na[2] - d[2] * Na[1], d[2] * Na[0] - d[0] * Na[2], d[0] * Na[1] - d[1] * Na[0]], l = Math.hypot(...n) || 1
    const s = o.p.length / 3
    o.p.push(...A, ...B, B[0] - Nb[0] * depth, B[1] - Nb[1] * depth, B[2] - Nb[2] * depth, A[0] - Na[0] * depth, A[1] - Na[1] * depth, A[2] - Na[2] * depth)
    for (let q = 0; q < 4; q++) o.n.push(n[0] / l, n[1] / l, n[2] / l)
    o.i.push(s, s + 3, s + 2, s, s + 2, s + 1)
  }
  return o
}
export const offset = (m: Mesh, d: number): Mesh => ({ p: m.p.map((v, i) => v + m.n[i] * d), n: m.n, i: m.i })
export function toGeometry(m: Mesh) {
  const g = new THREE.BufferGeometry(), uv = new Float32Array((m.p.length / 3) * 2)
  for (let k = 0, j = 0; k < m.p.length; k += 3) { uv[j++] = m.p[k + 2]; uv[j++] = m.p[k + 1] }
  g.setAttribute('position', new THREE.Float32BufferAttribute(m.p, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(m.n, 3))
  // flat projection, used by the honeycomb mesh in the grilles
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.setIndex(m.i)
  return g
}

// ---------- shut lines ----------
export const SIDE = {
  ...OUTLINES, // doors, window band and glass: sideLines.ts
  /* bottom edge: PHOTO, two solved cameras (a facelift rear view and the 2007 UK SE) agree to about 3 mm */
  lamp: round([[-1.96, 0.66], [-1.762, 0.7295], [-1.7385, 0.738], [-1.712, 0.748], [-1.67, 0.7595], [-1.625, 0.771], [-1.596, 0.79], [-1.575, 0.86], [-1.553, 0.96], [-1.547, 1.035], [-1.57, 1.072], [-1.625, 1.09], [-1.96, 1.09]], 0.02),
}
/* Outlines seen from the front and rear, as half width against height. The lamps, grilles and tailgate glass were read off
   three to five facelift photos with solved cameras and projected onto this skin; the photos agree to about 10 mm. */
const HEAD_EDGE: P2[][] = [[[0.427, 0.643], [0.446, 0.692], [0.476, 0.729], [0.514, 0.776], [0.58, 0.845], [0.624, 0.888]], [[0.624, 0.888], [0.66, 0.873], [0.694, 0.842], [0.722, 0.8], [0.737, 0.76], [0.741, 0.72], [0.736, 0.688], [0.714, 0.664], [0.665, 0.655], [0.55, 0.643], [0.45, 0.634]]]
/** Smooth between its three corners, which keep their 12 mm rounding: the curve's points start 25 mm away from them. */
export const HEAD = (() => {
  const near = (e: P2[], q: P2) => [e[0], e[e.length - 1]].some(c => Math.hypot(q[0] - c[0], q[1] - c[1]) < 0.025), corner = new Set<P2>([HEAD_EDGE[0][0], HEAD_EDGE[1][0], HEAD_EDGE[1][10]])
  const line = HEAD_EDGE.flatMap(e => [e[0], ...smooth(e, false).filter(q => !near(e, q)), ...(e === HEAD_EDGE[1] ? [e[e.length - 1]] : [])]), soft = round(line, 0.012)
  return line.flatMap((q, i) => (corner.has(q) ? soft.slice(i * 6, i * 6 + 6) : [q]))
})()
/** The lower corner is one wide curve, traced in SE07_rear and fl_rear and averaged left and right. */
export const TAILGATE = round([...smooth([[0, 0.596], [0.2, 0.596], [0.35, 0.597], [0.41, 0.601], [0.447, 0.612], [0.475, 0.634], [0.496, 0.665], [0.51, 0.7], [0.5225, 0.76]], false), [0.5625, 0.88], [0.5815, 0.932], [0.599, 0.97], [0.6215, 1.02], [0.645, 1.085], [0.625, 1.135], [0.585, 1.22], [0.557, 1.278], [0.525, 1.336], [0.493, 1.373], [0.452, 1.402], [0.456, 1.424], [0.4, 1.436], [0.3, 1.447], [0.1, 1.458], [0, 1.46], [-0.4, 1.4], [-0.4, 0.594]], 0.012, 4)
/** The glass runs right to the tailgate's edge at the sides, so there the outline is drawn past it. */
export const REAR_GLASS = round([[0, 1.02], [0.36, 1.022], [0.64, 1.02], [0.665, 1.085], [0.64, 1.14], [0.6, 1.225], [0.572, 1.285], [0.54, 1.345], [0.505, 1.384], [0.437, 1.397], [0.391, 1.405], [0.29, 1.418], [0.1, 1.433], [0, 1.437], [-0.4, 1.4], [-0.4, 1.02]], 0.012, 4)
/** Clear part of the tailgate glass inside its printed border. */
export const REAR_CLEAR = round([[0, 1.051], [0.2, 1.051], [0.47, 1.051], [0.522, 1.085], [0.521, 1.141], [0.486, 1.218], [0.43, 1.318], [0.36, 1.352], [0.11, 1.367], [0, 1.369], [-0.4, 1.36], [-0.4, 1.05]], 0.035, 5)
export const GRILLE = round([[0, 0.583], [0.09, 0.586], [0.2, 0.602], [0.265, 0.619], [0.33, 0.643], [0.36, 0.664], [0.35, 0.669], [0.2, 0.67], [0, 0.671], [-0.2, 0.67], [-0.2, 0.6]], 0.008)
/** Painted dish the upper grille sits in. */
const DISH = round([[0, 0.557], [0.15, 0.566], [0.285, 0.596], [0.355, 0.628], [0.4, 0.664], [0.404, 0.678], [0, 0.681], [-0.4, 0.68], [-0.4, 0.56]], 0.01)
export const INTAKE = round([[0, 0.292], [0.36, 0.295], [0.41, 0.306], [0.435, 0.326], [0.451, 0.354], [0.466, 0.412], [0, 0.414], [-0.3, 0.41], [-0.3, 0.295]], 0.015)
/** Panel under the rear glass that carries the badge (Honda calls it the licence trim), and the plate recess below it. */
export const LICENCE = round([[-0.4, 1.06], [0.432, 1.06], [0.425, 1.01], [0.35, 0.908], [-0.4, 0.908]], 0.008)
/** Rim of the number plate recess, traced in SE07_rear and fl_rear, then narrowed 12 to 20 mm a side to match them when rendered. The inner edge of its lip is 15 mm further in. */
export const RECESS = [[-0.4, 0.98], ...smooth([[0.366, 0.98], [0.345, 0.9], [0.32, 0.8], [0.305, 0.76], [0.278, 0.733], [0.23, 0.719], [0.12, 0.715], [0, 0.714]], false), [-0.4, 0.714]] as P2[]
/** Pocket either side of the lower intake: a straight crease along its top, and one wide soft curve round its outer end that runs out below the intake. PHOTO (fl_front); its depth and how wide the slopes are JUDGED. */
const POCKET = { z: 0.4, y: 0.43, w: 0.268, h: 0.16, depth: 0.015, step: 0.009 }
/** Distance below the crease. */
const crease: Field = (_, y, z) => 0.418 + 0.035 * (Math.abs(z) - 0.46) - y
const pocket: Field = (x, y, z) => {
  const a = Math.abs(z), t = crease(x, y, z); if (x < 1.4 || t < 0 || y < 0.25 || a < 0.36 || a > 0.68) return 0
  return POCKET.depth * ss(0, POCKET.step, t) * ss(1, 0.45, Math.hypot(Math.max(0, a - POCKET.z) / POCKET.w, (y - POCKET.y) / POCKET.h)) * ss(0.36, 0.43, a)
}
/** Door handles, from the side photo: middle of the 210 mm grip. */
export const HANDLES = { F: [-0.036, 0.888], R: [-0.965, 0.923] } as const
/** Half width of the bonnet by height: along the inner edge of the headlamp, then straight on to the scuttle. */
export const bonnetEdge = curve([[0.6, 0.395], [0.646, 0.416], [0.692, 0.443], [0.729, 0.473], [0.776, 0.511], [0.845, 0.577], [0.888, 0.622], [0.92, 0.65], [0.96, 0.668], [1.0, 0.655], [1.05, 0.62]])
/** Fuel flap outline (car's left side): one smooth egg, 142 x 134 mm, given by its distance from the middle in each direction. PHOTO: solved together in three photos (2008 UK SE twice, one older Jazz), worst miss 2 px in the close-up; each photo alone gives the same edges to about 5 mm. */
export const FLAP: P2[] = Array.from({ length: 120 }, (_, i) => {
  const t = (i / 120) * Math.PI * 2, c = Math.cos, s = Math.sin
  const h = 0.0691 + 0.0021 * c(2 * t) + 0.0026 * s(2 * t) - 0.0007 * c(3 * t) + 0.0009 * s(3 * t), d = 2 * (0.0026 * c(2 * t) - 0.0021 * s(2 * t)) + 3 * (0.0009 * c(3 * t) + 0.0007 * s(3 * t))
  return [-1.3596 + h * c(t) - d * s(t), 0.9175 + h * s(t) + d * c(t)]
})
/** Finger scoop at its rear edge, a little below the middle: 1 on the rim, 0 at the deepest point, which lies on the edge itself. PHOTO (the same 2008 SE, close up): 32 mm tall, reaching 30 mm in; the depth is estimated. */
const pinch = (x: number, y: number) => Math.hypot((x + 1.4304) / 0.0295, (y - 0.8968) / 0.0163)
/** Press of the flap and the edge round it: both sides of the shut line roll over by 0.9 mm (EST), and the scoop is let into the flap only. */
const flapPress: Field = (x, y, z) => {
  if (z > -0.4 || Math.abs(x + 1.36) > 0.1 || Math.abs(y - 0.916) > 0.09) return 0
  const f = P.FLAP(x, y), roll = (t: number) => 0.0009 * clamp(t) ** 2
  return f < -0.001 ? -roll((f + 0.0062) / 0.0035) - 0.0125 * ss(1, 0.25, pinch(x, y)) : -roll((0.0043 - f) / 0.0035)
}
/** Seam between the wing and the windscreen pillar, from the front quarter window up to the glass. */
const SEAM: P2[] = [[0.86, 0.982], [0.94, 1.11]] // PHOTO 05: straight
/** The sill stands proud of the doors with a stepped top edge. PHOTO (2006 UK S, two 2007 cars): a hairline joint runs from `front` at the top down to the skin's lower edge, slanting forward by `slant` (EST, about 60 mm in all); ahead of it the step fades out.
 * One faint line runs low down (`groove`) as far as the arch; Honda's side view shows it, the corner photos hardly do. EST: 0.5 mm deep, 17 mm wide, soft enough not to shimmer from a few metres. */
const SILL = { top: 0.3, rear: -0.95, front: 0.743, slant: 0.75, groove: 0.242 }
/** Distance ahead of the sill's front joint. */
const sillJoint = (x: number, y: number) => x - SILL.front - SILL.slant * Math.max(0, SILL.top - y)
/** Shut lines come out at GAP plus 0.8 mm: 3.5 mm, as the photos suggest. */
const GAP = 0.0027
/** The bumpers' seams with the wings and sides are finer: 1.8 mm. JUDGED from four photos with solved cameras (0.8 to 2.1 mm). */
export const SEAM_GAP = 0.001
const P = Object.fromEntries(Object.entries({ HEAD, TAILGATE, REAR_GLASS, GRILLE, INTAKE, LICENCE, RECESS, REAR_CLEAR, DISH, FLAP, LAMP: SIDE.lamp }).map(([k, p]) => [k, poly(p)])) as Record<string, (x: number, y: number) => number>
const F: Record<string, Field> = {
  arches: (x, y, z) => Math.max(Math.min(...ARCHES.map(([cx, cy, r]) => Math.hypot(x - cx, y - cy) - r)), 0.45 - Math.abs(z)),
  floor: (x, y, z) => Math.max(y - (x < -0.9 && x > -1.7 && Math.abs(z) < 0.5 ? 0.3 : 0.223), Math.abs(z) - 0.775, -1.78 - x, x - 1.72),
  windscreen: (x, y, z) => { const q = warp(x, y, z)[0]; return Math.max(0.335 - q, q - 1.334, Math.abs(z) - lerp(0.665, 0.56, clamp((y - 0.98) / 0.44)), 0.9 - y) },
  // the rear corners have a small radius (EST): bonnet and wing follow the same line, so the gap stays even round them
  bonnet: (x, y, z) => { const a = 1.338 - warp(x, y, z)[0], b = Math.abs(z) - bonnetEdge(y), h = Math.max(0.014 - Math.abs(a - b), 0) / 0.014; return Math.max(Math.max(a, b) + h * h * 0.0035, 0.689 - y, 0.9 - x) },
  head: (x, y, z) => Math.max(P.HEAD(Math.abs(z), y), 1.15 - x),
  grille: (x, y, z) => Math.max(P.GRILLE(Math.abs(z), y), 1.4 - x),
  intake: (x, y, z) => Math.max(P.INTAKE(Math.abs(z), y), 1.4 - x),
  tailgate: (x, y, z) => Math.max(P.TAILGATE(Math.abs(z), y), x + 1.30),
  rearGlass: (x, y, z) => Math.max(P.REAR_GLASS(Math.abs(z), y), x + 1.42),
  rearClear: (x, y, z) => Math.max(P.REAR_CLEAR(Math.abs(z), y), x + 1.42),
  tail: (x, y, z) => Math.max(P.LAMP(x, y), 0.45 - Math.abs(z)),
  bumperF: (x, y) => Math.max(y - Math.min(0.689, 0.61 + (x - 1.42) * 0.46), 1.25 - x),
  bumperR: (x, y) => Math.max(y - Math.min(0.788, 0.635 + (-1.27 - x) * 0.46), x + 1.15),
  licence: (x, y, z) => Math.max(P.LICENCE(Math.abs(z), y), x + 1.42),
  cowl: (x, y, z) => 1.2 - warp(x, y, z)[0],
  flap: (x, y, z) => Math.max(P.FLAP(x, y), z + 0.4),
  seam: (x, y, z) => {
    let d = 9; for (let k = 1; k < SEAM.length; k++) { const [ax, ay] = SEAM[k - 1], [bx, by] = SEAM[k], ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)); d = Math.min(d, Math.hypot(x - ax - ex * t, y - ay - ey * t)) }
    return Math.max(d - 0.0016, 0.4 - Math.abs(z))
  },
}
for (const k of ['frontDoor', 'rearDoor', 'frontGlass', 'rearGlass', 'sail', 'quarter', 'band'] as const) {
  const f = poly(SIDE[k])
  F['side_' + k] = (x, y, z) => (Math.abs(z) < 0.4 ? 1 : f(x, y))
}

/**
 * Lower corners of the bumpers. Points were triangulated from three or four facelift photos with solved cameras (mostly
 * within 3 px) and agree with Honda's side photo. `s` runs round the corner from the wheel arch, in metres. The skin turns
 * out at `top`, stands `out` proud at the sharp crease, then tucks in to `foot` at the lower edge.
 */
const corner = {
  R: {
    s: (x: number, a: number) => Math.max(0, -x - 1.574) + Math.max(0, 0.76 - a),
    top: curve([[0, 0.434], [0.154, 0.43], [0.35, 0.42], [0.6, 0.402]]), crease: lines([[0, 0.432], [0.158, 0.381], [0.6, 0.4]]),
    out: curve([[0, 0], [0.09, 0.025], [0.158, 0.04], [0.3, 0.032], [0.45, 0.016], [0.68, 0]]), foot: curve([[0, -0.022], [0.05, -0.022], [0.146, -0.036], [0.33, -0.024], [0.55, -0.004], [0.7, 0]]),
    edge: curve([[0, 0.284], [0.05, 0.288], [0.146, 0.303], [0.33, 0.321], [0.55, 0.34], [0.8, 0.339]]),
  },
  F: {
    s: (x: number, a: number) => Math.max(0, x - 1.566) + Math.max(0, 0.76 - a),
    top: curve([[0, 0.374], [0.169, 0.351], [0.41, 0.317], [0.55, 0.306]]), crease: lines([[0, 0.371], [0.175, 0.312], [0.55, 0.303]]),
    out: lines([[0, 0], [0.175, 0.025], [0.55, 0]]), foot: () => 0,
    edge: () => 0.225,
  },
}
/** Where the flare starts to leave the skin. It always has room to rise gently, also where the crease runs up to the arch. */
const flareTop = (c: typeof corner.R | typeof corner.F, s: number) => Math.max(c.top(s), c.crease(s) + 0.035) + 0.008
const ledge = (x: number, y: number, a: number) => {
  if (y > 0.5 || y < 0.18 || a < 0.05 || Math.abs(x) < 1.5) return 0
  const c = x > 0 ? corner.F : corner.R, s0 = c.s(x, a); if (s0 > 0.7) return 0
  // averaged over 20 mm of height and 50 mm along the bumper: the photos show soft shoulders and a rounded tip, not edges
  let sum = 0
  for (const ds of [-0.025, -0.0125, 0, 0.0125, 0.025]) {
    const s = Math.abs(s0 + ds), T = flareTop(c, s), K = c.crease(s), E = c.edge(s), h = c.out(s), f = c.foot(s)
    for (const dy of [-0.01, -0.006, -0.002, 0.002, 0.006, 0.01]) { const v = y + dy; sum += v >= T ? 0 : v > K ? h * ((T - v) / (T - K)) ** 1.6 : lerp(h, f, clamp((K - v) / (K - E))) }
  }
  return sum / 30
}
const onLedge = (x: number, y: number, a: number) => { const c = x > 0 ? corner.F : corner.R, s = c.s(x, a); return s < 0.7 && y < flareTop(c, s) + 0.012 && y > c.edge(s) - 0.03 }
/** The rear bumper stops at a sharp lower edge and is open underneath. */
const underRear: Field = (x, y, z) => (x > -1.3 ? x + 1.3 : y - corner.R.edge(corner.R.s(x, Math.abs(z))))
/** `sideZ`, but following the bumper corners where they tuck in below the crease. */
export const panelZ = (x: number, y: number) => { const z = sideZ(x, y); return z + Math.min(0, ledge(x, y, z)) }
/** Plate recess: a soft 15 mm lip at the sides and bottom, a crisp ledge under the garnish. Its depth is EST: 17 mm at the top, 12 at the bottom. */
const recess = (a: number, y: number) => Math.max(P.RECESS(a, y) * 0.6, 4 * (y - 0.908)) // the wall slopes over 25 mm, measured on the lower lip in S06_rear
/**
 * Ledge round the bottom of the tailgate. The shut line and the bumper's edge were solved in 3D from fl_rear, SE07_rear and S06_rear
 * (mostly within 2 px): the tailgate's lower edge lies about 20 mm further in than the skin, and the bumper's rounded edge runs
 * 26 mm below it, narrowing towards the lamp, and stands about 26 mm proud round the corner.
 */
const shelfWidth = curve([[0.55, 0.026], [0.61, 0.026], [0.66, 0.019], [0.71, 0.01], [0.8, 0.01]])
const shelfAt = (a: number, y: number) => polySD(TAILGATE, a, y) / shelfWidth(y) // exact: P only gives a lower bound further out, which would show as steps
const shelf = (x: number, y: number, a: number) => {
  if (x > -1.5 || y < 0.4 || y > 0.765 || a > 0.76) return 0
  const t = shelfAt(a, y), deep = 0.021 * ss(0.76, 0.6, y); if (t < 0) return -deep
  const proud = 0.026 * ss(0.15, 0.5, a) * ss(0.76, 0.5, a) * ss(0.4, 0.61, y) * ss(0.75, 0.64, y) // the whole face stands out, then leans in to the lamp
  const rise = t < 0.7 ? t : t < 1.3 ? 1 - (1.3 - t) ** 2 / 1.2 : 1
  return lerp(-deep, proud, rise)
}
/** Outer ends of the dish round the grille: zero on the line where its upper and lower slope meet, in metres across it. The valley is rounded there. */
const dishValley = (a: number, y: number) => (a < 0.335 || a > 0.41 ? 1 : y - 0.678 - (0.628 + (a - 0.355) * 0.8 - y) * 0.7809)
/** Relief pressed into the panels: handle cups, plate recess, intake blades and the bumper ledges. */
const relief: Field = (x, y, z) => {
  const a = Math.abs(z); let d = ledge(x, y, a) + shelf(x, y, a)
  if (x < -1.7 && y > 0.6 && y < 1 && a < 0.4) d -= 0.017 * ss(0, -0.015, recess(a, y)) * lerp(0.7, 1, ss(0.72, 0.865, y))
  d -= pocket(x, y, z)
  if (x > 1.4 && y > 0.54) { const m = dishValley(a, y), k = 0.008; d -= 0.012 * ss(0, -0.022, P.DISH(a, y) + (Math.abs(m) < k ? (k - Math.abs(m)) ** 2 / (4 * k) : 0)) }
  if (a > 0.6 && y > 0.75) for (const [hx, hy] of [HANDLES.F, HANDLES.R]) { const w = y - hy + 0.045; d -= 0.019 * ss(1, 0.72, Math.hypot((x - hx - 0.003) / 0.072, w / (w < 0 ? 0.041 : 0.033))) }
  return d
}
/** Stepped sill under the doors. Pressed after the seals are made, so that they stay behind the door's own surface. */
const sill: Field = (x, y, z) => {
  if (y >= 0.31 || Math.abs(z) < 0.6 || x < SILL.rear || x > 0.9) return 0
  let d = 0
  const fade = ss(0.86, SILL.front, x)
  d += 0.007 * clamp((SILL.top + 0.001 - y) / 0.0035) * fade
  d -= 0.0005 * ss(0.0085, 0, Math.abs(y - SILL.groove))
  d -= 0.0009 * ss(0.0016, 0.0003, Math.abs(sillJoint(x, y))) * ss(SILL.top + 0.001, SILL.top - 0.002, y)
  return d
}
/** Distance across a handle scoop from its middle: 1 at the rim, in units that make 0.04 of it a metre. */
const scoop = ([hx, hy]: readonly [number, number]): Field => (x, y) => { const w = y - hy + 0.045; return 0.04 * Math.hypot((x - hx - 0.003) / 0.072, w / (w < 0 ? 0.041 : 0.033)) }
/** Lines along which the relief bends, each with its levels and where it applies. */
const RIMS: [Field, number[], Field][] = [
  [(_, y, z) => shelfAt(Math.abs(z), y) * 0.02, [-0.0002, 0.0002, 0.014, 0.018, 0.022, 0.026], (x, y, z) => (x < -1.5 && y > 0.5 && y < 0.75 && Math.abs(z) < 0.62 ? -1 : 1)],
  ...[HANDLES.F, HANDLES.R].map((h): [Field, number[], Field] => [scoop(h), [1.045, 1, 0.93, 0.86, 0.79, 0.72, 0.675].map(v => v * 0.04), (x, y, z) => (Math.abs(z) > 0.6 && Math.abs(x - h[0]) < 0.1 && Math.abs(y - h[1] + 0.045) < 0.065 ? -1 : 1)]),
  [(_, y, z) => P.DISH(Math.abs(z), y), [0, -0.0055, -0.011, -0.0165, -0.022], (x, y, z) => (x > 1.4 && y > 0.53 && y < 0.71 && Math.abs(z) < 0.44 ? -1 : 1)],
  [(_, y, z) => dishValley(Math.abs(z), y), [-0.008, -0.004, 0, 0.004, 0.008], (x, y, z) => (x > 1.4 && y > 0.6 && y < 0.69 && Math.abs(z) > 0.337 && Math.abs(z) < 0.408 ? -1 : 1)],
  [crease, [-0.0025, 0, 0.0015, 0.003, 0.0045, 0.006, 0.0075, 0.009, 0.0115], (x, y, z) => (x > 1.4 && y > 0.39 && y < 0.45 && Math.abs(z) > 0.35 && Math.abs(z) < 0.69 ? -1 : 1)],
  [(_, y, z) => recess(Math.abs(z), y), [0, -0.0025, -0.005, -0.0075, -0.01, -0.0125, -0.015], (x, y, z) => (x < -1.7 && y > 0.58 && y < 0.95 && Math.abs(z) < 0.42 ? -1 : 1)],
]
const bySill: Field = (x, y, z) => (y < 0.32 && x > SILL.rear - 0.03 && x < 0.9 && Math.abs(z) > 0.6 ? -1 : 1)
/** Rolled lip round the wheel arches: its bend is as narrow as three triangles of the basic mesh, whose highlight came out as a sawtooth. */
const onArch = (x: number, y: number, z: number) => Math.abs(z) > 0.6 && ARCHES.some(([cx, cy, R]) => { const d = Math.hypot(x - cx, y - cy) - R; return d > -0.02 && d < 0.065 })
/** Outer ends of the painted dish round the grille: its slope is 22 mm wide and bends tightly there. */
const dishTip = (x: number, y: number, z: number) => { const a = Math.abs(z); if (x < 1.7 || a < 0.33 || a > 0.42 || y < 0.6 || y > 0.69) return false; const d = P.DISH(a, y); return d > -0.026 && d < 0.006 }
/** The pockets beside the lower intake. */
const onPocket = (x: number, y: number, z: number) => { const a = Math.abs(z); return x > 1.4 && y > 0.255 && a > 0.355 && a < 0.69 && crease(x, y, z) > -0.0026 }
/** Round the bonnet's rear corners. */
const bonnetCorner = (w: number) => (x: number, y: number, z: number) => x > 1.1 && x < 1.24 && y > 0.94 && Math.abs(warp(x, y, z)[0] - 1.338) < w && Math.abs(Math.abs(z) - bonnetEdge(y)) < w
/** Tight curves, where the mesh is first halved so that the lines come out round. */
const tight = (x: number, y: number, z: number) => {
  const a = Math.abs(z)
  if (a > 0.6 && y > 0.75) return [HANDLES.F, HANDLES.R].some(h => scoop(h)(x, y, z) < 0.047)
  return x > 1.4 && y > 0.25 && y < 0.71 && ((a > 0.35 && a < 0.69 && y < 0.435) || (a > 0.3 && Math.abs(P.DISH(a, y)) < 0.014))
}

/**
 * Black lip under the front bumper. Both of its edges were solved in 3D from fl_front and SE07_front (mostly within 1.5 px); heights are
 * good to about 5 mm. It hangs nearly straight down, then runs back underneath to x 1.72, where the splash shield takes over.
 */
const LIP = {
  top: curve([[0, 0.245], [0.2, 0.242], [0.6, 0.242], [0.69, 0.245], [0.75, 0.25], [0.8, 0.252]]),
  low: curve([[0, 0.204], [0.2, 0.2], [0.41, 0.194], [0.59, 0.197], [0.7, 0.206], [0.76, 0.214]]),
  back: curve([[0, 0.201], [0.2, 0.2], [0.3, 0.198], [0.4, 0.197], [0.5, 0.197], [0.6, 0.201], [0.76, 0.214]]), end: 0.735,
}
function lipMesh(): Mesh {
  const N = 48, o: Mesh = { p: [], n: [], i: [] }, W = 7
  for (let k = 0; k <= N + 1; k++) { // the last row turns inwards and closes the end
    const z = LIP.end * Math.sin((Math.min(k, N) / N) * Math.PI / 2), yt = LIP.top(z), u = clamp((z - LIP.end + 0.02) / 0.02), yl = lerp(LIP.low(z), yt, 0.45 * (1 - Math.sqrt(1 - u * u))), turn = k > N ? 0.05 : 0, x = noseX(yt, z), n = normalAt(x, yt, z), h = relief(x, yt, z)
    const l = Math.hypot(n[0], n[2]), ox = n[0] / l, oz = n[2] / l, X = x + n[0] * h, Z = z + n[2] * h, at = (d: number, y: number) => [X - ox * (d + turn), y, k ? Z - oz * (d + turn) : 0]
    const xb = Math.min(1.72, X - 0.045), rows = [at(0.003, yt + 0.004), at(0.003, yt), at(0.007, lerp(yt, yl, 0.5)), at(0.01, yl + 0.007), at(0.012, yl + 0.002), at(0.018, yl), [xb, z < 0.65 ? LIP.back(z) : Math.max(LIP.back(z), yl), k ? Z - 0.004 - turn : 0]]
    for (const q of rows) o.p.push(...q)
  }
  for (let k = 0; k <= N; k++) for (let j = 0; j < W - 1; j++) { const a = k * W + j, b = a + W; o.i.push(a, a + 1, b, b, a + 1, b + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setIndex(o.i); g.computeVertexNormals()
  const n = g.attributes.normal; for (let k = 0; k < n.count; k++) o.n.push(n.getX(k), n.getY(k), k < W ? 0 : n.getZ(k))
  return o
}

/**
 * Normals of the lower tailgate, found again once it is cut out. Its edge would otherwise share normals with the ledge beside it, and
 * the 6 mm grid behind the skin would ripple the reflections, so the skin's own normal is taken across 40 mm here.
 */
function evenTailgate(m: Mesh) {
  const e = 0.0007, d = relief
  for (let k = 0; k < m.p.length; k += 3) {
    const x = m.p[k], y = m.p[k + 1], z = m.p[k + 2], w = x < -1.5 ? ss(0.93, 0.82, y) : 0; if (!w) continue
    const [a, b, c] = normalAt(x, y, z, 0.02), g = [(d(x + e, y, z) - d(x - e, y, z)) / (2 * e), (d(x, y + e, z) - d(x, y - e, z)) / (2 * e), (d(x, y, z + e) - d(x, y, z - e)) / (2 * e)], t = g[0] * a + g[1] * b + g[2] * c
    const q = [a, b, c].map((v, i) => v - g[i] + t * v), l = Math.hypot(q[0], q[1], q[2]), o = q.map((v, i) => lerp(m.n[k + i], v / l, w)), L = Math.hypot(o[0], o[1], o[2])
    for (let i = 0; i < 3; i++) m.n[k + i] = o[i] / L
  }
}
/** PHOTO: along the bottom the tailgate's shut line is 6 mm wide in fl_rear and 4 mm in S06_rear, so it is 5 mm there instead of 3.5. */
const tailgateEdge: Field = (x, y, z) => F.tailgate(x, y, z) + 0.0015 * ss(0.74, 0.66, y) * ss(-1.5, -1.6, x)

/** Edge of the tailgate opening where the rubber seal meets the paint: x, y, z of one half from the sill to the roof, solved from three photos with the tailgate up. Good to about 6 mm in width, 15 mm in height and only 30 mm in depth.
    So below y 1.06 the depth is not the measured one: it is the smoothest line that leaves the shut tailgate its room, up to 36 mm ahead of the measurement. The photos show one even curve there. */
const OPENING: [number, number, number][] = [[-1.837, 0.605, 0], [-1.834, 0.605, 0.039], [-1.829, 0.605, 0.08], [-1.824, 0.605, 0.123], [-1.8151, 0.604, 0.169], [-1.8088, 0.602, 0.218], [-1.7978, 0.604, 0.272], [-1.7813, 0.613, 0.327], [-1.7603, 0.635, 0.378], [-1.738, 0.671, 0.42], [-1.718, 0.716, 0.459], [-1.7065, 0.766, 0.484], [-1.6997, 0.813, 0.504], [-1.6923, 0.86, 0.523], [-1.6814, 0.907, 0.542], [-1.6648, 0.957, 0.56], [-1.6435, 1.009, 0.575], [-1.62, 1.064, 0.577], [-1.597, 1.117, 0.568], [-1.575, 1.169, 0.551], [-1.556, 1.219, 0.528], [-1.543, 1.266, 0.498], [-1.536, 1.31, 0.463], [-1.534, 1.346, 0.422], [-1.533, 1.375, 0.375], [-1.533, 1.391, 0.321], [-1.532, 1.399, 0.267], [-1.53, 1.402, 0.215], [-1.53, 1.403, 0.167], [-1.529, 1.404, 0.122], [-1.528, 1.404, 0.08], [-1.528, 1.404, 0.04], [-1.528, 1.404, 0]]
/** Point on the tailgate's shut line, `off` outside it and `deep` under the pressed surface, seen at angle `t` from the middle of the opening. */
const MID = 1.0
const byAngle = (pts: [number, number][]) => { const q = pts.map(([z, y]): P2 => [Math.atan2(y - MID, z), Math.hypot(z, y - MID)]).sort((a, b) => a[0] - b[0]); return lines(q) }
const gateRadius = byAngle((() => { const o = TAILGATE, out: P2[] = []; for (let i = 1; i < o.length; i++) for (let k = 0; k < 8; k++) { const z = lerp(o[i - 1][0], o[i][0], k / 8), y = lerp(o[i - 1][1], o[i][1], k / 8); if (z >= 0 && (z > 1e-6 || y < 0.7 || y > 1.3)) out.push([z, y]) } return out })())
function onShut(t: number, off: number, deep: number): V3 {
  const r = gateRadius(t) + off, z = r * Math.cos(t), y = MID + r * Math.sin(t), x = tailX(y, z), n = normalAt(x, y, z), h = shelf(x, y, z) < 0 ? -0.021 * ss(0.76, 0.6, y) : 0
  return [x + n[0] * (h - deep), y + n[1] * (h - deep), z + n[2] * (h - deep)]
}
/** Rearward face of the body at a height and width after pressing: `tailX` with the tailgate's inset and the bumper's ledge. */
export const tailFace = (y: number, z: number) => { const x = tailX(y, z); return x + normalAt(x, y, z)[0] * relief(x, y, z) }
type V3 = [number, number, number]
/** Rows of points round one half of the opening, joined into a sheet. */
function ring(rows: ((t: number) => V3)[], N = 136): Mesh {
  // three times closer together round the four corners, which even steps of 17 mm cut off: there the headlining showed past the channel
  const M = 720, sum = [0]; for (let k = 0; k < M; k++) { const t = lerp(-Math.PI / 2, Math.PI / 2, (k + 0.5) / M); sum.push(sum[k] + 1 + 2 * ss(0.3, 0.16, Math.abs(Math.abs(t) - 0.74))) }
  const turn = (k: number) => { const q = (sum[M] * k) / N; let i = 0; while (i < M - 1 && sum[i + 1] < q) i++; return lerp(-Math.PI / 2, Math.PI / 2, (i + (q - sum[i]) / (sum[i + 1] - sum[i])) / M) }
  const o: Mesh = { p: [], n: [], i: [] }, W = rows.length
  for (let k = 0; k <= N; k++) for (const f of rows) { const q = f(turn(k)); o.p.push(q[0], q[1], k === 0 || k === N ? 0 : q[2]) }
  for (let k = 0; k < N; k++) for (let j = 0; j < W - 1; j++) { const a = k * W + j, b = a + W; o.i.push(a, b, a + 1, a + 1, b, b + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setIndex(o.i); g.computeVertexNormals()
  const n = g.attributes.normal; for (let k = 0; k < n.count; k++) { const end = k < W || k >= N * W, l = end ? Math.hypot(n.getX(k), n.getY(k)) || 1 : 1; o.n.push(n.getX(k) / l, n.getY(k) / l, end ? 0 : n.getZ(k)) }
  return o
}
/** Push a point inwards (or straight ahead, with `ahead` = 1) until it lies at least `d` under the pressed surface, clear of the closed tailgate. */
const sunk = ([x, y, z]: V3, d: number, ahead = 0): V3 => { if (!grid) buildGrid(); const need = d + 0.021 * ss(0.76, 0.6, y); for (let k = 0; k < 12; k++) { const v = skin(x, y, z) + need; if (v < 0.0002) break; const n = normalAt(x, y, z); const s = 1 - ahead; x += lerp(-n[0], 1 / Math.max(0.4, -n[0]), ahead) * v; y -= n[1] * v * s; z -= z ? n[2] * v * s : 0 } return [x, y, z] }
/**
 * Painted body flange seen with the tailgate up: a channel wall 42 mm deep behind the shut line, then a band in to the seal's edge, which
 * turns forward. The measured edge is pushed in where the closed tailgate needs the room. The channel's depth is an estimate.
 */
export const openingAt = (() => {
  let f: ((t: number) => V3) | undefined
  return (t: number): V3 => {
    if (!f) { const q = OPENING.map(([x, y, z]): V3 => [Math.atan2(y - MID, z), Math.hypot(z, y - MID), x]).sort((a, b) => a[0] - b[0]), R = curve(q.map((v): P2 => [v[0], v[1]])), X = curve(q.map((v): P2 => [v[0], v[2]]))
      f = u => { const r = R(u), z = Math.max(0, r * Math.cos(u)), y = MID + r * Math.sin(u); return sunk([X(u), y, z], lerp(0.054, 0.043, ss(1.0, 1.06, y)), ss(1.3, 1.2, y)) } } // height and width were measured far better than depth, so only the depth gives way, except under the flat roof
    return f(t)
  }
})()
const gateMesh = () => {
  const wall = (d: number) => (t: number) => onShut(t, 0.0006 + (0.0015 + 0.12 * d) * ss(1.28, 1.36, MID + gateRadius(t) * Math.sin(t)), d), band = (u: number, back = 0) => (t: number): V3 => { const a = onShut(t, -0.008, 0.042), b = openingAt(t); const q = sunk([lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], lerp(0.042, lerp(0.054, 0.043, ss(1.0, 1.06, b[1])), clamp(u * 2.5))); return [q[0] + back, q[1], q[2]] }
  return ring([wall(0.0004), wall(0.003), wall(0.012), wall(0.024), wall(0.034), t => onShut(t, -0.001, 0.0395), t => onShut(t, -0.004, 0.042), band(0), band(0.33), band(0.66), band(0.9), band(0.97, 0.0015), band(1, 0.005), band(1, 0.018)])
}
/**
 * Slots in the channel's front wall that the tailgate hinges pass through, one each side. The 2008 open-boot photo shows the 50 mm brackets
 * at z 0.295, but not the slots: their size is an estimate. The top 3 mm under the skin's edge stays whole.
 */
const hingeSlot: Field = (x, y, z) => Math.max(Math.abs(Math.abs(z) - 0.295) - 0.032, 1.413 - y, y - 1.446, -1.492 - x, skin(x, y, z) + 0.003)
/** Along the bottom it reaches to the tailgate's edge, 6 mm in, or the painted channel shows past it from low down. Dark lining of the shut line. It moves with the tailgate, so the gap is black when shut and the body's edge shows its paint when open. */
const liningMesh = () => { const edge = (t: number) => -0.0021 - 0.0042 * ss(0.74, 0.66, MID + gateRadius(t) * Math.sin(t)); return ring([t => onShut(t, 0, 0.003), t => onShut(t, 0, 0.015), t => onShut(t, edge(t), 0.015), t => onShut(t, edge(t), 0.003)]) }

export type PanelName =
  | 'shell' | 'lip' | 'gate' | 'lining' | 'bumperF' | 'bumperR' | 'bonnet' | 'tailgate' | 'windscreen' | 'rearGlass' | 'grille' | 'intake' | 'flap' | 'licence' | 'cowl'
  | `${'doorF' | 'doorR' | 'glassF' | 'glassR' | 'sail' | 'quarter' | 'head' | 'tail'}${'L' | 'R'}`
export type Panels = Record<PanelName | 'seals' | 'sealsT' | 'chrome' | FritName, Mesh>
export type FritName = `frit${'F' | 'R' | 'Q'}${'L' | 'R'}` | 'fritB'

export { F as FIELDS }

export function buildPanels(res?: number): Panels {
  const half = buildSkin(res)
  let body = cut(settle(refine(half, onArch, 1), onArch), F.floor).outside
  body = cut(body, F.arches).outside
  body = refine(body, (x, y, z) => Math.abs(x) > 1.5 && onLedge(x, y, Math.abs(z)), 1) // the bumper corners bend too tightly for the basic mesh
  body = refine(body, (x, y, z) => Math.abs(x) > 1.5 && ledge(x, y, Math.abs(z)) > 0.004, 1)
  body = refine(body, tight, 1)
  body = refine(body, dishTip, 1)
  body = refine(refine(body, bonnetCorner(0.022), 1), bonnetCorner(0.012), 2) // or the coarse mesh cuts the corner off on a slant, and the gap opens to a V
  for (const [f, levels, near] of RIMS) body = score(body, f, levels, near)
  const flat = body
  body = emboss(body, relief); trueNormals(flat, body, relief, (x, y, z) => Math.abs(x) > 1.5 && (onLedge(x, y, Math.abs(z)) || (x < 0 && y > 0.4 && y < 0.76 && shelfAt(Math.abs(z), y) > -0.01) || onPocket(x, y, z)))
  body = cut(body, underRear).outside
  const out: Partial<Panels> = {}
  /** Take a panel out of the body, leaving a shut line of the given width. */
  const take = (src: Mesh, f: Field, gap = GAP): [Mesh, Mesh] => {
    const inside = cut(src, f, gap).inside
    const rest = (gap ? cut(src, f, -0.0008) : cut(src, (x, y, z) => f(x, y, z) + 0.0002)).outside
    return [inside, rest]
  }
  const both = (m: Mesh) => join(m, mirror(m))
  // (none at the tailgate, whose gap has its own `lining`)
  // dark strips behind the shut lines: weatherstrip when a door is open, shadow gap when shut
  const shuts = [F.side_frontDoor, F.side_rearDoor, F.bonnet, F.head, F.bumperF, F.bumperR, F.grille, F.intake, F.seam]
  const strip = cut(body, (x, y, z) => { let d = 1; for (const f of shuts) d = Math.min(d, Math.abs(f(x, y, z))); return Math.max(d - 0.011, 0.0125 - F.tailgate(x, y, z)) }).inside
  out.seals = both(offset(strip, -0.013))
  body = score(body, (_, y) => y, [SILL.top + 0.0017, SILL.top + 0.0004, SILL.top - 0.0017, SILL.top - 0.0032, ...[-0.0085, -0.0057, -0.0028, 0, 0.0028, 0.0057, 0.0085].map(d => SILL.groove + d)], bySill)
  // the outermost lines lie beyond the reach of `emboss`, or the joint's tilt spreads over the large triangles beside it
  body = emboss(score(score(body, x => x, [SILL.rear], bySill), sillJoint, [-0.0024, -0.0016, -0.0008, 0, 0.0008, 0.0016, 0.0024], bySill), sill)
  /** Black ceramic border and rubber round a window. */
  const frit = (g: Mesh, f: Field, w: number) => { const c = cut(g, (x, y, z) => f(x, y, z) + w); return [c.inside, c.outside] }
  const pair = (n: string, m: Mesh) => { const o = out as Record<string, Mesh>; o[n + 'R'] = m; o[n + 'L'] = mirror(m) }
  let p: Mesh, g: Mesh
  ;[p, body] = take(body, F.windscreen); { const c = cut(p, F.cowl); out.cowl = both(c.inside); out.windscreen = both(c.outside) }
  ;[p, body] = take(body, F.head); pair('head', p)
  ;[p, body] = take(body, F.grille, 0); { const c = cut(p, (x, y, z) => Math.max(-0.007 - F.grille(x, y, z), 0.661 - y, Math.abs(z) - 0.345)); out.chrome = both(c.inside); out.grille = both(c.outside) }
  ;[p, body] = take(body, F.bonnet); out.bonnet = both(p)
  ;[p, body] = take(body, F.tailgate); p = cut(p, tailgateEdge, GAP).inside; evenTailgate(p); [g, p] = take(p, F.rearGlass); { const [a, b] = frit(g, F.rearClear, 0); out.rearGlass = both(a); out.fritB = both(b) }
  out.sealsT = both(offset(cut(p, (x, y, z) => Math.abs(F.licence(x, y, z)) - 0.009).inside, -0.007))
  ;[g, p] = take(p, F.licence, 0.0012); out.licence = both(g); out.tailgate = both(p)
  ;[p, body] = take(body, F.tail); pair('tail', p)
  /** Split a side panel into paint, glass and the black band between them. */
  const glaze = (m: Mesh, glass: Field) => {
    const band = cut(m, F.side_band), g = cut(band.inside, glass)
    return { paint: band.outside, glass: g.inside, black: g.outside }
  }
  let w: ReturnType<typeof glaze>
  ;[p, body] = take(body, F.side_frontDoor); w = glaze(p, F.side_frontGlass); pair('doorF', w.paint); pair('glassF', w.glass); pair('fritF', w.black)
  ;[p, body] = take(body, F.side_rearDoor); w = glaze(p, F.side_rearGlass); pair('doorR', w.paint); pair('glassR', w.glass); pair('fritR', w.black)
  w = glaze(body, F.side_sail); body = w.paint; pair('sail', w.glass)
  w.black && ([g, p] = [cut(w.black, F.side_quarter).inside, cut(w.black, F.side_quarter).outside]); pair('quarter', g); pair('fritQ', p)
  ;[p, body] = take(body, F.intake, 0); out.intake = both(p)
  ;[p, body] = take(body, F.bumperF, SEAM_GAP); out.bumperF = both(cut(p, (_, y, z) => y - LIP.top(Math.abs(z))).outside); out.lip = both(lipMesh()); out.gate = both(cut(gateMesh(), hingeSlot).outside); out.lining = both(liningMesh())
  ;[p, body] = take(body, F.bumperR, SEAM_GAP); out.bumperR = both(cut(p, (x, y) => Math.max(-1.3 - x, y - 0.4)).outside) // open underneath, ahead of `underRear` too
  body = cut(refine(body, (x, y, z) => F.seam(x, y, z) < 0.012, 3), F.seam).outside
  const byFlap: Field = (x, y, z) => (z < -0.4 && Math.abs(x + 1.36) < 0.1 && Math.abs(y - 0.916) < 0.09 ? -1 : 1)
  let full = refine(both(body), (x, y, z) => byFlap(x, y, z) < 0 && (Math.abs(P.FLAP(x, y)) < 0.016 || pinch(x, y) < 1.5), 1)
  full = score(full, (x, y) => P.FLAP(x, y), [-0.0082, -0.0062, -0.0046, -0.0036, 0.0017, 0.0027, 0.0043, 0.0063], byFlap)
  full = score(full, (x, y) => pinch(x, y) * 0.02, [1.09, 1, 0.88, 0.76, 0.64, 0.5, 0.3].map(v => v * 0.02), (x, y, z) => (byFlap(x, y, z) < 0 && P.FLAP(x, y) < 0 ? -1 : 1))
  full = emboss(full, flapPress)
  ;[p, g] = take(full, F.flap); out.flap = p; out.shell = g
  return out as Panels
}
