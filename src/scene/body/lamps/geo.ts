/**
 * Lamp internals for the facelift Jazz (2005-2008). Shapes: PHOTO = Honda UK brochure p.13 (headlamp), p.15 (front), and
 * photographs of a facelift car's tail lamp. Everything is laid out from the lens panels, so it follows the body's openings.
 * The headlamp's reflector and indicator were triangulated from two photos of facelift cars with recovered cameras (one a
 * 2007 UK 1.4 SE), and the tail lamp's window was projected from a third onto the lens surface.
 * Depths inside the housings cannot be seen in any source: EST.
 */
import * as THREE from 'three'
import { cut, flange, join, normalAt, noseX, refine, tailX, trace, type Mesh } from '../../../geo/body'
import { BOWL, CHAMBER, clamp, lerp, SIZE, ss } from './maps'

const smax = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25 }
type V3 = [number, number, number]

/** Distance from a point to the free edge of a panel. */
export function edgeDistance(m: Mesh) {
  const nv = m.p.length / 3, open = new Map<number, [number, number]>()
  for (let k = 0; k < m.i.length; k += 3) for (let e = 0; e < 3; e++) {
    const a = m.i[k + e], b = m.i[k + ((e + 1) % 3)], key = Math.min(a, b) * nv + Math.max(a, b)
    if (open.has(key)) open.delete(key); else open.set(key, [a, b])
  }
  const seg = [...open.values()].map(([a, b]) => [...m.p.slice(a * 3, a * 3 + 3), ...m.p.slice(b * 3, b * 3 + 3)])
  const at = (x: number, y: number, z: number) => {
    let d = Infinity
    for (const s of seg) {
      const ex = s[3] - s[0], ey = s[4] - s[1], ez = s[5] - s[2], wx = x - s[0], wy = y - s[1], wz = z - s[2]
      const t = clamp((wx * ex + wy * ey + wz * ez) / (ex * ex + ey * ey + ez * ez || 1)), a = wx - ex * t, b = wy - ey * t, c = wz - ez * t
      d = Math.min(d, a * a + b * b + c * c)
    }
    return Math.sqrt(d)
  }
  return { seg, at }
}

/** Indexed mesh to geometry with fresh normals, facing the way the lens faces. */
export function geo(m: Mesh, colour?: (x: number, y: number, z: number) => number) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(m.p, 3)); g.setIndex(m.i)
  if (colour) {
    const c = new Float32Array(m.p.length)
    for (let k = 0; k < c.length; k += 3) c.fill(colour(m.p[k], m.p[k + 1], m.p[k + 2]), k, k + 3)
    g.setAttribute('color', new THREE.BufferAttribute(c, 3))
  }
  g.computeVertexNormals(); return g
}
const move = (m: Mesh, f: (x: number, y: number, z: number, n: V3) => V3): Mesh => {
  const p = m.p.slice()
  for (let k = 0; k < p.length; k += 3) { const q = f(p[k], p[k + 1], p[k + 2], [m.n[k], m.n[k + 1], m.n[k + 2]]); p[k] = q[0]; p[k + 1] = q[1]; p[k + 2] = q[2] }
  return { p, n: m.n, i: m.i }
}

/** Reflector bowl, opening along +x with its rim at x = 0. The uv is a flat view of the bowl, for `bowlNormals`. */
export function bowl(R: number, F: number, hole = 0.012, seg = 64, rings = 9) {
  const p: number[] = [], n: number[] = [], uv: number[] = [], idx: number[] = [], depth = (R * R) / (4 * F)
  for (let i = 0; i <= rings; i++) for (let j = 0; j <= seg; j++) {
    const r = hole + (R - hole) * (i / rings), a = (j / seg) * Math.PI * 2, y = Math.sin(a) * r, z = Math.cos(a) * r, v = new THREE.Vector3(1, -y / (2 * F), -z / (2 * F)).normalize()
    p.push((r * r) / (4 * F) - depth, y, z); n.push(v.x, v.y, v.z); uv.push(0.5 + z / R / 2, 0.5 + y / R / 2)
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1) }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx)
  return g
}
/** Tapered tube from `a` to `b` with rounded ribs along it, closed at the far end. */
export function ribbed(a: V3, b: V3, pts: [number, number][], ribs: number, high: number, seg: number) {
  const A = new THREE.Vector3(...a), X = new THREE.Vector3(...b).sub(A), Z = new THREE.Vector3(0, 0, 1), Y = Z.clone().cross(X).normalize(), p: number[] = [], i: number[] = []; Z.copy(X).cross(Y).normalize()
  pts.forEach(([t, r], k) => { for (let j = 0; j < seg; j++) {
    const q = (j / seg) * Math.PI * 2, R = r + (ribs ? high * Math.abs(Math.cos((q * ribs) / 2)) * Math.min(1, r / 0.01) : 0), v = A.clone().addScaledVector(X, t).addScaledVector(Y, Math.sin(q) * R).addScaledVector(Z, Math.cos(q) * R); p.push(v.x, v.y, v.z)
    if (k) { const n = (j + 1) % seg, c = (k - 1) * seg; i.push(c + j, c + n, c + seg + j, c + seg + j, c + n, c + seg + n) }
  } })
  return geo({ p, n: [], i })
}
/**
 * The main reflector: a mirror whose axis is level and points straight ahead, as its beam must, cut off on the slant of the lens. Between
 * the mirror and the slanted rim stands a ribbed wall, wide towards the grille and the ground and all but gone on the outer side.
 * PHOTO: the socket's place in three photos puts it 95 mm behind the middle of the rim. `rim(a)` is the rim, measured from that middle.
 */
export function reflector(rim: (a: number) => V3, F: number, depth: number, R: number, ribs = 80) {
  const seg = ribs * 4, rings = 8, hole = 0.0125, out = { p: [] as number[], n: [] as number[], uv: [] as number[], i: [] as number[] }, wall = { p: [] as number[], i: [] as number[] }, back = -depth
  const sheet = (i: number[], rows: number, wide = seg) => { for (let k = 0; k < rows; k++) for (let j = 0; j < wide; j++) { const a = k * (wide + 1) + j, b = a + wide + 1; i.push(a, a + 1, b, b, a + 1, b + 1) } }
  const edge = Array.from({ length: seg + 1 }, (_, j) => { const q = rim((j / seg) * Math.PI * 2), r = Math.hypot(q[1], q[2]), m = r * 0.955; return { q, r, cy: q[1] / r, cz: q[2] / r, m, x: Math.min(back + (m * m) / (4 * F), q[0] - 0.003) } })
  for (let k = 0; k <= rings; k++) for (const e of edge.filter((_, j) => j % 2 === 0)) {
    const full = Math.min(e.m, Math.sqrt(4 * F * (e.x - back))), r = hole + (full - hole) * (k / rings), y = e.cy * r, z = e.cz * r, l = Math.hypot(1, y / (2 * F), z / (2 * F))
    out.p.push(back + (r * r) / (4 * F), y, z); out.n.push(1 / l, -y / (2 * F) / l, -z / (2 * F) / l); out.uv.push(0.5 + z / R / 2, 0.5 + y / R / 2)
  }
  sheet(out.i, rings, seg / 2)
  for (let k = 0; k <= 2; k++) edge.forEach((e, j) => { // rounded ribs
    const full = Math.min(e.m, Math.sqrt(4 * F * (e.x - back))), t = k / 2, r = lerp(full, e.r * 0.985, t) - 0.0009 * Math.abs(Math.sin((j / 4) * Math.PI)); wall.p.push(lerp(e.x, e.q[0] - 0.0004, t), e.cy * r, e.cz * r)
  })
  sheet(wall.i, 2)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(out.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(out.uv, 2)); g.setIndex(out.i)
  return { mirror: g, wall: geo({ p: wall.p, n: [], i: wall.i }) }
}
/** Band swept round a rim: for each [x, out] pair a line that far ahead of it and that far outside it. */
export function sweep(rim: (a: number) => V3, pts: [number, number][], seg = 144, room: (a: number) => number = () => 1, deep: (a: number) => number = () => 1) {
  const p: number[] = [], i: number[] = []
  pts.forEach(([x, o], k) => { for (let j = 0; j < seg; j++) { const a = (j / seg) * Math.PI * 2, q = rim(a), r = Math.hypot(q[1], q[2]), m = (r + Math.min(o, 0.002) + Math.max(0, o - 0.002) * room(a)) / r; p.push(q[0] + x * deep(a), q[1] * m, q[2] * m); if (k) { const n = (j + 1) % seg, c = (k - 1) * seg; i.push(c + j, c + n, c + seg + j, c + seg + j, c + n, c + seg + n) } } })
  return geo({ p, n: [], i })
}
/** Turned shape about the x axis from [x, r] points. */
export const spin = (pts: [number, number][], seg = 64, from = 0, arc = Math.PI * 2) => new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(r, x)), seg, from, arc).rotateZ(-Math.PI / 2)

const span = (m: Mesh) => {
  let z0 = 9, z1 = 0, y0 = 9, y1 = 0
  for (let k = 0; k < m.p.length; k += 3) { const z = Math.abs(m.p[k + 2]), y = m.p[k + 1]; z0 = Math.min(z0, z); z1 = Math.max(z1, z); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  return { z0, z1, y0, y1, at: (u: number, v: number): [number, number] => [z0 + (z1 - z0) * u, y0 + (y1 - y0) * v] }
}
/** Furthest out along x (dir +1 forwards, -1 rearwards) that a round rim can sit and stay `gap` behind the lens. */
const seat = (surf: (y: number, z: number) => number, z: number, y: number, R: number, dir: number, gap: number, yaw = 0, pitch = 0) => {
  let x = Infinity
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2, u = R * Math.sin(a), w = R * Math.cos(a)
    const back = u * Math.sin(pitch) * Math.cos(yaw) + w * Math.sin(yaw)
    x = Math.min(x, dir * surf(y + u * Math.cos(pitch), z + w * Math.cos(yaw) - u * Math.sin(pitch) * Math.sin(yaw)) + back)
  }
  return dir * (x - gap)
}

/**
 * Closed housing behind a lens: walls start just inside its edge and run back along the surface normals, as the folded edges
 * of the panels round it do, so they stay the same distance apart; past those edges they run straight back. Depths are EST.
 */
function box(lens: Mesh, E: ReturnType<typeof edgeDistance>, inset: (x: number, y: number, z: number) => number, fold: (x: number, y: number, z: number) => number, deep: (x: number, y: number, z: number) => number = () => 0, from = 0.009): Mesh {
  const m = cut(lens, (x, y, z) => inset(x, y, z) - E.at(x, y, z)).inside, w = flange(m, 1, true), p: number[] = [], i: number[] = []
  const mid = (o: V3, n: V3): V3 => { const f = fold(...o); return [o[0] - n[0] * f, o[1] - n[1] * f, o[2] - n[2] * f] }
  const far = (o: V3, n: V3): V3 => { const q = mid(o, n), d = deep(...q); return [q[0] - d, q[1], q[2]] }
  // flange() writes each free edge as a, b, then b and a moved in by one metre
  for (let k = 0; k < w.p.length; k += 12) {
    const a = w.p.slice(k, k + 3) as V3, b = w.p.slice(k + 3, k + 6) as V3, na = a.map((v, q) => v - w.p[k + 9 + q]) as V3, nb = b.map((v, q) => v - w.p[k + 6 + q]) as V3, n = p.length / 3
    p.push(...(a.map((v, q) => v - na[q] * from)), ...(b.map((v, q) => v - nb[q] * from)), ...mid(b, nb), ...mid(a, na), ...far(b, nb), ...far(a, na))
    i.push(n, n + 2, n + 3, n, n + 1, n + 2, n + 3, n + 4, n + 5, n + 3, n + 2, n + 4) // facing the same way as the back
  }
  return join(move(m, (x, y, z, n) => far([x, y, z], n)), { p, n: p, i })
}
const flat = (m: Mesh) => { const g = geo(m).toNonIndexed(); g.computeVertexNormals(); return g }

/**
 * Pushes a point clear of the panels round an opening. Their edges are folded in along the surface normals, so for each
 * stretch of the edge that is a plane; `gap` is measured from it and may depend on the depth below the lens. Only points nearer the surface than `reach` move.
 */
export function clearance(lens: Mesh, gap: number | ((depth: number) => number), reach: number, fade = 0) {
  const w = flange(lens, 1, true), F: { a: V3; d: V3; n: V3; t: V3 }[] = []
  for (let k = 0; k < w.p.length; k += 12) {
    const a = w.p.slice(k, k + 3) as V3, b = w.p.slice(k + 3, k + 6), q = w.p.slice(k + 9, k + 12)
    F.push({ a, d: [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n: [a[0] - q[0], a[1] - q[1], a[2] - q[2]], t: w.n.slice(k, k + 3) as V3 })
  }
  const mid = [0, 1, 2].map(q => F.reduce((v, f) => v + f.a[q], 0) / F.length)
  const flip = F.reduce((v, f) => v + (mid[0] - f.a[0]) * f.t[0] + (mid[1] - f.a[1]) * f.t[1] + (mid[2] - f.a[2]) * f.t[2], 0) < 0 ? -1 : 1
  return (p: THREE.Vector3) => {
    let best = Infinity, hit = F[0], off = 0, depth = 0
    for (const f of F) {
      const x = p.x - f.a[0], y = p.y - f.a[1], z = p.z - f.a[2], h = x * f.n[0] + y * f.n[1] + z * f.n[2]
      if (h < -reach) continue
      const u = clamp((x * f.d[0] + y * f.d[1] + z * f.d[2]) / (f.d[0] ** 2 + f.d[1] ** 2 + f.d[2] ** 2 || 1))
      const d = (x - f.d[0] * u) ** 2 + (y - f.d[1] * u) ** 2 + (z - f.d[2] * u) ** 2 - h * h
      if (d < best) { best = d; hit = f; depth = -h; off = (x * f.t[0] + y * f.t[1] + z * f.t[2]) * flip }
    }
    const g = typeof gap === 'number' ? gap : gap(depth)
    if (best < 1 && off < g) p.addScaledVector(new THREE.Vector3(...hit.t), (g - off) * flip * (fade ? ss(reach, reach - fade, depth) : 1))
    return p
  }
}

/** Draws a round part in evenly, angle by angle, wherever the folded panel edges would come nearer than `gap`. */
export function squash(lens: Mesh, q: { x: number; y: number; z: number; R: number; yaw: number; pitch: number }, gap: number, most: (cy: number, cz: number) => number = () => 9) {
  const N = 120, push = clearance(lens, gap, 0.05), M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, -q.yaw, q.pitch, 'YZX')).setPosition(q.x, q.y, q.z), v = new THREE.Vector3(), w = new THREE.Vector3()
  const within = (p: THREE.Vector3) => { const y = p.y - q.y, z = p.z - q.z, r = Math.hypot(y, z) || 1; return r < most(y / r, z / r) - 0.004 }
  let s = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2; let k = 1
    for (; k > 0.7; k -= 0.01) if ([0, -0.01, -0.02, -0.03].every(x => push(v.set(x, Math.sin(a) * q.R * k, Math.cos(a) * q.R * k).applyMatrix4(M).clone()).distanceTo(w.copy(v)) < 1e-6 && (x || within(v)))) break
    return k
  })
  const near = (f: (l: number[]) => number, d: number) => { s = s.map((_, i) => f(Array.from({ length: 2 * d + 1 }, (_, k) => s[(i + k - d + N) % N]))) }
  near(l => Math.min(...l), 5); near(l => l.reduce((a, b) => a + b) / l.length, 5); near(l => l.reduce((a, b) => a + b) / l.length, 8)
  const at = (y: number, z: number) => { const t = ((Math.atan2(y, z) / Math.PI / 2 + 1) % 1) * N, i = Math.floor(t); return lerp(s[i % N], s[(i + 1) % N], t - i) }
  return { at, s, geo: (g: THREE.BufferGeometry) => { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const k = at(a.getY(i), a.getZ(i)); a.setXYZ(i, a.getX(i), a.getY(i) * k, a.getZ(i) * k) } return g } }
}
/** Strip round a lens, from just under its edge outwards by `out` and `deep` below the surface: its lip and the rubber seal in the gap. */
export function gasket(lens: Mesh, out: (x: number, y: number, z: number) => number, deep: number, under = 0.0015) {
  const w = flange(lens, 1, true), at = new Map<string, { a: V3; n: V3; t: V3 }>(), key = (v: number[]) => v.map(q => q.toFixed(5)).join(), ends: string[] = [], c = [0, 1, 2].map(q => { let t = 0; for (let k = q; k < w.p.length; k += 12) t += w.p[k]; return t / (w.p.length / 12) })
  for (let k = 0; k < w.p.length; k += 12) for (const [e, f] of [[0, 9], [3, 6]]) {
    const a = w.p.slice(k + e, k + e + 3) as V3, id = key(a), o = at.get(id) ?? { a, n: [0, 0, 0] as V3, t: [0, 0, 0] as V3 }
    for (let q = 0; q < 3; q++) { o.n[q] += a[q] - w.p[k + f + q]; o.t[q] += w.n[k + e + q] } at.set(id, o); ends.push(id)
  }
  const flip = [...at.values()].reduce((v, o) => v + o.t.reduce((u, t, q) => u + t * (o.a[q] - c[q]), 0), 0) < 0 ? -1 : 1, p: number[] = [], i: number[] = []
  for (let k = 0; k < ends.length; k += 2) {
    const b = p.length / 3; for (const id of [ends[k], ends[k + 1]]) { const o = at.get(id)!, n = new THREE.Vector3(...o.n).normalize(), t = new THREE.Vector3(...o.t).normalize().multiplyScalar(flip); const f = t.clone().multiplyScalar(0.01), wide = out(o.a[0] + f.x, o.a[1] + f.y, o.a[2] + f.z); for (const s of [-under, wide]) p.push(...new THREE.Vector3(...o.a).addScaledVector(n, -deep).addScaledVector(t, s).toArray()) }
    i.push(b, b + 1, b + 2, b + 2, b + 1, b + 3)
  }
  return geo({ p, n: [], i })
}
/** Length of the bright barrel behind the main reflector's rim, EST. */
export const BARREL = 0.034
/** Right-hand headlamp; the left one is its mirror image. */
export function headlamp(lens: Mesh) {
  const b = span(lens), E = edgeDistance(lens)
  // PHOTO, in car metres: the rims' middles and slants, fitted to three solved photos (UK SEs of 2007 and 2008 and a third car) to about 5 pixels, 8 mm, while staying round, behind the lens and clear of the bonnet's edge
  const main = { z: 0.6, y: 0.724, x: 1.614, R: SIZE.main, yaw: 0.045, pitch: 0.38, depth: 0.097 }, turn = { z: 0.492, y: 0.672, x: 1.774, R: SIZE.turn, yaw: 0.04, pitch: 0.33 }
  main.x = Math.min(main.x, seat(noseX, main.z, main.y, main.R, 1, 0.001, main.yaw, main.pitch)); turn.x = Math.min(turn.x, seat(noseX, turn.z, turn.y, turn.R * 0.8, 1, 0.004, turn.yaw, turn.pitch))
  const tip = (z: number) => ss(0.448, 0.462, Math.abs(z))
  /* The panels inside the lens are laid out as seen square on to it, along `N`. Seen from the front the lens is so slanted that the
     reflector's rim reaches past its edge under the bonnet. */
  const N = new THREE.Vector3(); for (let k = 0; k < lens.n.length; k += 3) N.add(new THREE.Vector3(...lens.n.slice(k, k + 3))); N.normalize()
  const U = new THREE.Vector3(0, 0, 1).addScaledVector(N, -N.z).normalize(), W = N.clone().cross(U), flat2 = (q: readonly number[]) => { const o = new THREE.Vector3(q[0] - main.x, q[1] - main.y, q[2] - main.z); return [o.dot(U), o.dot(W)] }
  const border = E.seg.map(q => [...flat2(q), ...flat2(q.slice(3, 6))])
  /** From the middle of the main reflector to the lens edge in the direction (cu, cw) of that view. */
  const reach = (cu: number, cw: number) => {
    let r1 = 0
    for (const [u0, w0, u1, w1] of border) {
      const du = u1 - u0, dw = w1 - w0, det = du * cw - dw * cu; if (Math.abs(det) < 1e-9) continue
      const t = (w0 * cu - u0 * cw) / det, r = (u0 + du * t) * cu + (w0 + dw * t) * cw; if (t >= -1e-6 && t <= 1 + 1e-6 && r > r1) r1 = r
    }
    return r1
  }
  const toMain = (y: number, z: number) => Math.hypot(z - main.z, y - main.y) - main.R, sm = squash(lens, main, 0.0045), st = squash(lens, turn, 0.0045)
  // the indicator's clear barrel runs 150 mm back beside the bowl (PHOTO: its end was triangulated from the same two photos)
  const end = { x: 1.63, y: 0.68, z: 0.5, R: 0.015 }
  const axis: V3 = [Math.cos(main.pitch) * Math.cos(main.yaw), Math.sin(main.pitch), Math.cos(main.pitch) * Math.sin(main.yaw)]
  const ahead = (q: { x: number; y: number; z: number }, x: number, y: number, z: number) => (x - q.x) * axis[0] + (y - q.y) * axis[1] + (z - q.z) * axis[2]
  // back to just behind the reflector in the middle, shallow at the top corner and at the tip, which lies over the radiator support
  const deep = (x: number, y: number, z: number) => {
    const t = toMain(y, z), bowl = ss(0.004, -0.03, t)
    const r = Math.hypot(z - main.z, y - main.y), core = (x - (main.x - main.depth - 0.018 + r * r / (4 * BOWL.main.F))) * ss(main.R + 0.016, main.R + 0.002, r) // round the mirror, which looks straight ahead
    return tip(z) * Math.max(0.018, core, (x - end.x + 0.018) * ss(0.039, 0.026, Math.hypot(y - end.y, z - end.z)), Math.min(ahead(main, x, y, z) + 0.014 + 0.066 * bowl, 0.055 + 0.15 * ss(0.05, 0.01, t)))
  }
  const floor = (y: number, z: number) => { const x = noseX(y, z), f = lerp(0.011, 0.026, tip(z)), n = normalAt(x, y, z); return x - n[0] * f - deep(x - n[0] * f, y, z) + 0.009 }
  // both inner panels are one grid of rays from the reflector's rim to the lens edge, so their creases follow both outlines
  const NA = 144, NR = 32, P: V3[] = [], calm: [V3 | null, number][] = [], within: number[] = [], tone: number[] = [], bright: number[] = [], dark: number[] = [], rim = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, -main.yaw, main.pitch, 'YZX')), v = new THREE.Vector3()
  // the bright chamber lies outboard of and above the bowl and runs to the lens edge; towards the grille is the smoky bezel
  const outer = (a: number) => Math.cos(a) * 0.93 + Math.sin(a) * 0.36 + 0.05, chamber = (j: number) => outer((j / NA) * Math.PI * 2) > 0
  // the housing's walls lean in under the bonnet; the panels line them instead of passing behind, and reach the lens edge in front of them
  const push = clearance(lens, d => 0.0008 + 0.0047 * ss(0.004, 0.01, d), 0.045, 0.018), inside = (q: V3) => { const v = push(new THREE.Vector3(...q)); return [Math.max(v.x, floor(v.y, v.z)), v.y, v.z] as V3 }
  const edge = (a: number) => { const k = main.R * sm.at(Math.sin(a), Math.cos(a)); return new THREE.Vector3(0, Math.sin(a) * k, Math.cos(a) * k).applyMatrix4(rim).toArray() as V3 }
  /** How far the barrel behind the rim may flare out before it meets the lens edge. */
  const room = (a: number) => { const q = edge(a), [cu, cw] = flat2([main.x + q[0], main.y + q[1], main.z + q[2]]), l = Math.hypot(cu, cw); return ss(0.012, 0.035, reach(cu / l, cw / l) - l) * ss(0, 0.45, outer(a)) }
  /** How far the barrel runs back behind the rim, as a share of BARREL: all the way on the outer side, hardly at all where the bonnet's edge or the bezel is close by. */
  const depth = (a: number) => { const q = edge(a), [cu, cw] = flat2([main.x + q[0], main.y + q[1], main.z + q[2]]), l = Math.hypot(cu, cw); return lerp(0.15, 1, ss(0, 0.7, outer(a)) * ss(0.002, 0.045, reach(cu / l, cw / l) - l)) }
  for (let j = 0; j < NA; j++) {
    const a = (j / NA) * Math.PI * 2, ch = chamber(j), q0 = edge(a), l0 = Math.hypot(q0[1], q0[2]), out = ch ? 0.002 + 0.007 * room(a) : 0, back = BARREL * depth(a)
    const ring: V3 = [main.x + q0[0] - back, main.y + q0[1] * (1 + out / l0), main.z + q0[2] * (1 + out / l0)], [u0, w0] = flat2(ring), l = Math.hypot(u0, w0), cu = u0 / l, cw = w0 / l, r1 = Math.max(reach(cu, cw) - 0.0004, l + 0.001); let shift: V3 = [0, 0, 0], fade = 0.05
    for (let k = 0; k <= NR; k++) {
      const s = (r1 - l) * (1 - (1 - k / NR) ** 1.7), at = new THREE.Vector3(main.x, main.y, main.z).addScaledVector(U, cu * (l + s)).addScaledVector(W, cw * (l + s)).addScaledVector(N, 0.15), [x, y, z] = trace(at.x, at.y, at.z, -N.x, -N.y, -N.z)!, n = normalAt(x, y, z), e = E.at(x, y, z)
      tone.push(lerp(0.4, 1, ss(0.004, 0.0095, e))) // PHOTO: the silver stops short of the lens edge, inside a plain grey border
      // near the lens edge the panels fold steeply to clear the bodywork, and the folds would show as bright creases: there the silver is shaded with
      // the lens's own curve, and the bezel as it is a little further in, because with the lens's curve it mirrors the sky and turns pale (PHOTO: dark)
      calm.push(ch ? [[n[0], n[1], n[2]], ss(0.045, 0.015, e) * ss(0.1, 0.6, Math.sin(a))] : [null, ss(0.012, 0.006, e) * ss(0.485, 0.465, Math.abs(z))]); if (!k || e > 0.012) within[j] = k
      // sunk along the normals, and near the bowl drawn back to its rim, or on the outer side to the end of its barrel; the chamber's ledge and steps are in `chamberMaps`
      const w = 0.003 + (ch ? 0.013 * ss(0.0005, 0.006, e) : lerp(0.005, 0.02, tip(z)) * ss(0.001, 0.01, e)), q: V3 = [x - n[0] * w, y - n[1] * w, z - n[2] * w]
      if (!k) { shift = [ring[0] - q[0], ring[1] - q[1], ring[2] - q[2]]; fade = clamp(0.03 + 1.1 * Math.hypot(...shift), 0.04, 0.15) }
      // level with the reflector's rim beside it, and behind the indicator's, whose barrel comes forward out of it
      const f = k ? ss(fade, 0, s) * ss(0, Math.min(0.014, 0.8 * (r1 - l)), r1 - l - s) : 1, o: V3 = [q[0] + shift[0] * f, q[1] + shift[1] * f, q[2] + shift[2] * f], side = ss(-0.02, 0.026, o[2] - turn.z); if (ch) { P.push(k ? inside(o) : o); continue }
      const pod = Math.max(0, ahead(turn, ...o) + lerp(0.02, 0.135, side)) * ss(0.026, 0.002, Math.hypot(o[2] - turn.z, o[1] - turn.y) - turn.R) * ss(0.004, 0.012, e) * tip(z) // not at the tip, where the housing is shallow
      P.push(k ? inside([Math.min(o[0], Math.max(o[0] - pod / axis[0], end.x - 0.01)), o[1], o[2]]) : o)
    }
  }
  // keeping clear of the bonnet's edge, point by point, crumples the corner above the bowl: even it out there, but leave both outlines alone
  for (let t = 0; t < 40; t++) for (let j = 0; j < NA; j++) {
    const a = (j / NA) * Math.PI * 2, o = outer(a), w = Math.sin(a) > 0 ? 0.6 * ss(-0.25, 0, o) * ss(1.045, 0.8, o) : 0, L = ((j + NA - 1) % NA) * (NR + 1), M = j * (NR + 1), R = ((j + 1) % NA) * (NR + 1)
    if (w) for (let k = 1; k < NR; k++) for (let q = 0; q < 3; q++) P[M + k][q] = lerp(P[M + k][q], (P[L + k][q] + P[R + k][q] + P[M + k - 1][q] + P[M + k + 1][q]) / 4, w)
  }
  for (let j = 0; j < NA; j++) for (let k = 0; k < NR; k++) {
    const i = (j + 1) % NA, A = j * (NR + 1) + k, B = i * (NR + 1) + k; (chamber(i) && chamber(j) ? bright : dark).push(A, B, A + 1, A + 1, B, B + 1) // the bezel closes the step between them
  }
  const panel = (i: number[]) => {
    const g = geo({ p: P.flat(), n: [], i }), m = g.attributes.normal, t = new THREE.Vector3()
    const own = within.map((k, j) => t.fromBufferAttribute(m, j * (NR + 1) + k).toArray() as V3) // read before anything is changed
    calm.forEach(([n, w], k) => {
      if (!w || t.fromBufferAttribute(m, k).lengthSq() < 0.5) return
      if (n) v.set(...n); else { v.set(0, 0, 0); const j = Math.floor(k / (NR + 1)); for (let d = -3; d <= 3; d++) { const q = own[(j + d + NA) % NA]; if (!chamber((j + d + NA) % NA)) v.x += q[0], v.y += q[1], v.z += q[2] } v.normalize() }
      t.multiplyScalar(1 - w).addScaledVector(v, w).normalize(); m.setXYZ(k, t.x, t.y, t.z)
    })
    return g
  }, uv = (g: THREE.BufferGeometry) => g.setAttribute('color', new THREE.Float32BufferAttribute(tone.flatMap(t => [t, t, t]), 3)).setAttribute('uv', new THREE.Float32BufferAttribute(P.flatMap(q => [(q[2] - main.z) / CHAMBER.w + 0.5, (q[1] - main.y) / CHAMBER.w + 0.5]), 2))
  return { y0: b.y0, main, turn, end, sm, st, box: flat(box(lens, E, () => 0.004, (_x, _y, z) => lerp(0.011, 0.026, tip(z)), deep, 0.014)), dark: panel(dark), bright: uv(panel(bright)), edge, room, depth }
}

/** Right-hand tail lamp; the left one is its mirror image. */
export function taillamp(lens: Mesh) {
  const E = edgeDistance(lens), b = span(lens)
  // the clear window's height was read from the photos, not taken from the lens, whose lower edge may still move
  const yc = SIZE.mid, y0 = yc - SIZE.half, y1 = yc + SIZE.half
  const inner = (y: number) => { // inboard edge of the opening at this height
    let z = 9
    for (const q of E.seg) if ((q[1] - y) * (q[4] - y) <= 0) z = Math.min(z, Math.abs((q[2] + q[5]) / 2))
    return z > 8 ? b.z0 : z
  }
  // PHOTO: the window's inboard edge is a straight slant
  const za = inner(y0), zb = inner(y1), zi = (y: number) => lerp(za, zb, (y - y0) / (y1 - y0))
  let front = -9 // forward-most point of the lamp at mid window: the window stops short of it
  for (const q of E.seg) if (Math.abs(q[1] - yc) < 0.03) front = Math.max(front, q[0])
  const win = (x: number, y: number, z: number) => smax(Math.abs(y - yc) - (y1 - y0) / 2, smax(x - front + 0.041, zi(y) + lerp(0.0195, 0.0175, clamp((y - y0) / (y1 - y0))) - Math.abs(z), 0.008), 0.014)
  const w = cut(refine(lens, () => true, 1), win), red = w.outside, clear = w.inside
  const zc = zi(yc), xc = tailX(yc, zc), ruby = geo(red), uv: number[] = [], edge: number[] = []
  for (let k = 0; k < red.p.length; k += 3) { const [x, y, z] = red.p.slice(k, k + 3); uv.push(z - zc + Math.max(0, x - xc), y - yc); edge.push(Math.min(E.at(x, y, z), Math.max(0, win(x, y, z)) + 0.002)) }
  ruby.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ruby.setAttribute('edge', new THREE.Float32BufferAttribute(edge, 1))
  // reverse lamp inboard, indicator beside it: 79 mm cylinders 67 mm apart, so the inner one covers the edge of the other (PHOTO)
  const R = SIZE.cup, yaw = 0.12
  const cups = [0, 1].map(i => { const z = zi(yc) + 0.0535 + i * 0.0665; return { z, y: yc, x: seat(tailX, z, yc, R, -1, 0.004, yaw), R, yaw } })
  // outboard of the indicator the chrome is a barrel lying along the surface, as far as the window's border
  const well = box(clear, E, () => -1, (x, y, z) => {
    const v = clamp((y - yc) / R, -1, 1), bar = 0.007 + R * 0.75 * (1 - Math.sqrt(1 - v * v)), k = ss(cups[1].z + R * 0.9, cups[1].z + R * 1.15, z + Math.max(0, x - cups[1].x) * 0.4)
    return 0.0525 + (Math.min(bar, 0.03) - 0.0525) * k
  }, undefined, 0)
  return {
    half: (y1 - y0) / 2, // the lens overlaps the painted flange of the boot opening, so the housing starts well inside its edge, though never in front of the window
    box: flat(box(lens, E, (x, y, z) => lerp(0.01, 0.015, ss(0, 0.012, win(x, y, z))), (x, y, z) => 0.025 + 0.03 * ss(0.022, 0.004, win(x, y, z)))), red: ruby, clear: geo(clear), frame: gasket(clear, () => 0.0003, 0.0012, 0.0016), well: geo(well), cups }
}
