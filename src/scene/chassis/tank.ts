import * as THREE from 'three'
import { HUMP, HUMP_Z, SPINE, type V3 } from './geo'
import { CHART_BASE } from './ride'

/**
 * Fuel tank: one moulded tank (page 28501, drawing KBAD01): high front, two low shelves at the rear, a raised spine down the middle with the pump ring,
 * and the filler stub low in the rear face. 42 litres is Honda's figure.
 * PHOTO (underside of a 2007 US car, camera fit, about 10 mm): it lies between the side rails, x 0.39 to about -0.10, ahead of the cross member; the cover plate seen there (2007 US car) runs on under that member to -0.16. The manual's drawing for this car shows straps and no plate, so no plate is drawn.
 * CHART: the pump opening (x 0.192 on the centre line) and the floor's height above it. ESTIMATED: corner radii, shelf shape, underside and wall,
 * sized so that the volume comes out right: see tank.test.ts.
 */
const up = (h: number) => CHART_BASE + h
export const TANK = {
  x: [-0.098, 0.39] as [number, number], half: 0.41, corner: 0.075,
  top: up(0.093), bottom: up(-0.084), air: 0.012, round: 0.036, // y; `air` to the floor above
  wall: 0.0045, fuel: 42, // litres
  pump: { x: 0.192, z: 0, r: 0.066 }, port: [-0.098, up(-0.022), -0.03] as V3,
}
const ease = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const T = TANK, CX = (T.x[0] + T.x[1]) / 2, HX = (T.x[1] - T.x[0]) / 2
/** The front corners draw in with the side rails. 1 where the tank has its full width. */
const draw = (x: number) => Math.min(1, (HUMP_Z(x) - 0.03) / T.half)
/** Distance inside the outline (negative outside). */
export const within = (x: number, z: number) => { const qx = Math.abs(x - CX) - HX + T.corner, qz = Math.abs(z) / draw(x) - T.half + T.corner; return T.corner - Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) - Math.min(Math.max(qx, qz), 0) }
/** Straps: closer together at the front than at the rear (DRAWING). */
export const strapZ = (x: number) => 0.31 - (0.13 * (x - T.x[0])) / (T.x[1] - T.x[0])
export function tankTop(x: number, z: number) {
  const a = Math.abs(z), side = ease(0.055, 0.1, a), q = x + 0.012
  let y = up(Math.min(SPINE(x), 0.108) * (1 - side) + Math.min(HUMP(q), HUMP(x - 0.012)) * side) - T.air
  y -= 0.024 * side * ease(0.13, 0.07, x) * ease(-0.09, -0.03, x) // low shelf at the rear
  y -= 0.01 * side * ease(0.06, 0.04, Math.abs(x - 0.23)) * ease(0.37, 0.31, a) // channel across the high part
  y += 0.004 * (1 - ease(0.03, 0.036, Math.max(Math.abs(x - 0.02), Math.abs(a - 0.26) * 0.8))) // raised pad on each shelf
  if (Math.hypot(x - T.pump.x, z - T.pump.z) < T.pump.r + 0.02) y = T.top - 0.004
  return Math.max(y, T.bottom + 0.045)
}
export function tankBottom(x: number, z: number) {
  const a = Math.abs(z)
  return T.bottom + 0.008 * (1 - ease(0.02, 0.05, Math.abs(a - strapZ(x)))) + 0.02 * ease(0.32, 0.385, x) + 0.012 * ease(-0.045, -0.095, x) // groove for each strap, ends turned up
}
/** Closed shell. Rings run from the middle out to the outline; the rounded edge joins top and bottom. */
export function tankGeo(inset = 0) {
  const p: number[] = [], uv: number[] = [], idx: number[] = [], N = 220, K = 64, E = 9
  const edge = (t: number): [number, number] => { // walk the rounded rectangle
    const sx = HX - T.corner, sz = T.half - T.corner, arc = (Math.PI / 2) * T.corner, L = 4 * (sx + sz + arc); let s = ((t % 1) + 1) % 1 * L
    for (const [ax, az, dx, dz, len, a0] of [[HX, -sz, 0, 1, 2 * sz, 0], [sx, T.half, -1, 0, 2 * sx, 1], [-HX, sz, 0, -1, 2 * sz, 2], [-sx, -T.half, 1, 0, 2 * sx, 3]] as const) {
      if (s <= len) return [CX + ax + dx * s, az + dz * s]; s -= len
      if (s <= arc) { const c = a0 * (Math.PI / 2) + s / T.corner, ex = a0 === 0 || a0 === 3 ? sx : -sx, ez = a0 < 2 ? sz : -sz; return [CX + ex + Math.cos(c) * T.corner, ez + Math.sin(c) * T.corner] } s -= arc
    }
    return [CX + HX, -sz]
  }
  const rows = 2 * (K + E)
  for (let i = 0; i <= N; i++) {
    const [ex, ez] = edge(i / N)
    for (let j = 0; j <= rows; j++) {
      const up = j <= rows / 2, m = up ? j : rows - j // 0 at the middle, K + E at the seam
      const e = Math.max(0, m - K) / E, flat = Math.min(1, m / K), c = Math.sin((e * Math.PI) / 2)
      // the flat part ends `round` inside the outline, then a quarter turn carries it to the seam
      const len = Math.hypot(ex - CX, ez), k = (len - T.round) / len, r = (flat ** 0.8) * k + (1 - k) * c, x = CX + (ex - CX) * r, z = ez * r * draw(x)
      const a = tankTop(x, z), b = tankBottom(x, z), mid = (a + b) / 2, h = ((up ? a : b) - mid) * (e ? Math.sqrt(Math.max(0, 1 - c * c)) * 0.55 + 0.45 * (1 - e ** 6) : 1)
      p.push(x, mid + h - Math.sign(h) * inset, z); uv.push(x, z)
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < rows; j++) { const a = i * (rows + 1) + j, b = a + rows + 1; idx.push(a, b, a + 1, b, b + 1, a + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g
}
/** Volume in litres and surface in square metres of a closed mesh. */
export function measure(g: THREE.BufferGeometry) {
  const p = g.attributes.position, ix = g.index!, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); let v = 0, s = 0
  for (let i = 0; i < ix.count; i += 3) { a.fromBufferAttribute(p, ix.getX(i)); b.fromBufferAttribute(p, ix.getX(i + 1)); c.fromBufferAttribute(p, ix.getX(i + 2)); v += a.dot(b.clone().cross(c)) / 6; s += b.clone().sub(a).cross(c.clone().sub(a)).length() / 2 }
  return { litres: v * 1000, area: s }
}
export { within as tankInside }
