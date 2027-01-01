/**
 * Shapes of the parts in internals.tsx. They are worked out on another thread (perf/builders.ts), so nothing imported here may need the page.
 *  [M] stated, counted or drawn in the manual   [E] estimated size
 */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { ENGINE } from '../../data/spec'
import { bar, bolt, box, circle, cyl, ext, extY, fin, hole, poly, stud, tube, type V2, type V3 } from '../../geo/mech'
import { CX, CZ, DK, HEAD, OX } from './dims'

type G = THREE.BufferGeometry
const PI = Math.PI
/** Part of a turned ring about z. Angle 0 is straight down, so the upper half is PI/2 to 3PI/2. */
export const arcZ = (p: V2[], from = 0, len = PI * 2, seg = 48): G => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), seg, from, len).rotateX(PI / 2)
/** Curved panel about the y axis, between angles a0 and a1 measured from +x towards +z. */
export function sector(r0: number, r1: number, a0: number, a1: number, y0: number, y1: number): G {
  const s = new THREE.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); s.closePath(); return extY(s, y0, y1)
}

/** Ring grooves below the crown: widths from the manual's limits, positions scaled from its piston drawing [M] */
export const GROOVE = { top: 5.4, second: 9.6, oil: 12.6, w: [ENGINE.ringTop * 1000, ENGINE.ringSecond * 1000, ENGINE.ringOil * 1000] }
/** Rings with their real end gaps: 0.15-0.30 top, 0.35-0.50 second, 0.20-0.70 oil rails [M]. Gap positions are staggered [E]. */
export function ringGeo(crown: number) {
  const R = 36.47
  const ring = (y: number, p: V2[], gap: number, at: number) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(q[0], y + q[1])), 90, at + gap / R / 2, PI * 2 - gap / R)
  const t = crown - GROOVE.top - GROOVE.w[0] + 0.03, s = crown - GROOVE.second - GROOVE.w[1] + 0.02, o = crown - GROOVE.oil - GROOVE.w[2]
  const rail = (y: number, at: number) => ring(y, [[34, 0], [R, 0], [R, 0.42], [34, 0.42], [34, 0]], 0.45, at)
  return {
    top: fin([ring(t, [[34, 0], [R - 0.12, 0], [R, 0.3], [R, 0.7], [R - 0.12, 0.97], [34.4, 0.97], [34, 0.6], [34, 0]], 0.22, 0.5)]), // inner bevel at the top edge
    second: fin([ring(s, [[34, 0], [35.7, 0], [35.7, 0.35], [R, 0.35], [R - 0.15, 1.18], [34, 1.18], [34, 0]], 0.42, 0.5 + 2.1)]), // taper face with a scraper step
    oil: fin([rail(o + 0.03, 0.9), rail(o + 1.53, 0.5 + 4.2)]),
    expander: fin(Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * PI * 2; return new THREE.BoxGeometry(1.9, 0.5, 3.2).translate(35, o + (i % 2 ? 0.72 : 1.26), 0).rotateY(a) })),
  }
}

/** Main journals, each with its width in the block. No. 1 is at the chain end. */
export const MAINS: [number, number][] = [[-170, -146], [-90, -70], [-10, 10], [70, 90], [146, 170]]
export const SHELL = { t: 2, w: 8.5 } // [E]
function shells() {
  const r = ENGINE.mainJournalD * 500 + 0.03, o = ENGINE.mainJournalD * 500 + SHELL.t, w = SHELL.w
  const plain: V2[] = [[r, -w], [o, -w], [o, w], [r, w], [r, -w]], grooved: V2[] = [[r, -w], [o, -w], [o, w], [r, w], [r, 1.9], [r + 0.9, 1.5], [r + 0.9, -1.5], [r, -1.9], [r, -w]]
  const mid = MAINS.map(([a, b]) => (a + b) / 2)
  return {
    upper: fin(mid.flatMap(z => [arcZ(grooved, PI / 2, PI).translate(0, 0, z), box(1.6, 2.4, 4, [-o - 0.2, 1.4, z + 5])])),
    lower: fin(mid.flatMap(z => [arcZ(plain, -PI / 2, PI).translate(0, 0, z), box(1.6, 2.4, 4, [o + 0.2, -1.4, z + 5])])),
    // two half washers beside journal No. 4 [M]
    thrust: fin([-92, -70].map(z => arcZ([[27.4, 0], [33.5, 0], [33.5, 2], [27.4, 2], [27.4, 0]], PI / 2 + 0.06, PI - 0.12).translate(0, 0, z))),
    holes: fin(mid.map(z => bar([0, o - 1.4, z], [0, o - 0.85, z], 2.2, 2.2, 16))),
  }
}

/** Bolt lines for the ten head bolts, one pair at each main bearing [M] */
export const HEADBOLT = 58
function gasket() {
  const outline = (d: number) => {
    const s: V2[] = [], w = 63 - d
    for (const k of [1, -1]) for (let i = 0; i <= 80; i++) { const z = k * (-171 + d + (i / 80) * (342 - 2 * d)); s.push([OX + k * (w - 3.2 * Math.abs(Math.sin(((z + 160) / 80) * PI))), z]) }
    return s
  }
  // twenty points are plenty for a 5 to 9 mm hole; `circle` would give it eighty
  const small = (x: number, z: number, r: number) => hole(Array.from({ length: 20 }, (_, i): V2 => [x + r * Math.cos((-i / 10) * PI), z + r * Math.sin((-i / 10) * PI)]))
  const slots = CZ.flatMap(z => [-1, 1].flatMap(s => [-16, 0, 16].map(o => small(OX + s * 45.5, z + o, 2.6))))
  const layer = (d: number, y0: number, y1: number) => extY(poly(outline(d), [...CZ.map(z => circle(OX, z, 37.4)), ...slots, ...[-158, -80, 0, 80, 158].flatMap(z => [-1, 1].map(s => small(OX + s * 55, z, 4.6)))]), y0, y1)
  const bead = CZ.map(z => { const s = new THREE.Shape(); s.absarc(OX, z, 38.9, 0, PI * 2, false); s.holes.push(circle(OX, z, 36.9)); return extY(s, DK + 0.02, DK + 0.62) })
  return { layers: fin([layer(0, DK + 0.01, DK + 0.18), layer(0, DK + 0.42, DK + 0.59)]), core: fin([layer(0.7, DK + 0.18, DK + 0.42)]), bead: fin(bead) }
}
/** Below this height the bores are notched on both sides for the swinging rods [E] */
export const FOOT = 86
function honedBores() {
  const g = mergeGeometries(CZ.map(z => new THREE.CylinderGeometry(36.52, 36.52, DK - FOOT, 72, 1, true).translate(OX, (DK + FOOT) / 2, z)))!
  const ix = g.index!, n = g.attributes.normal // face inwards
  for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a) }
  for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i))
  return g.scale(0.001, 0.001, 0.001)
}
/** Trochoid pump: 11 lobes inside 12, both counted from the exploded view [M]; radii, lobe height and offset [E] */
export const LOBES = 11, OFF = 1.2
const A = 2.4, R1 = 26.5, R2 = R1 + 1.5 * A
/** Flats on the crankshaft nose that turn the inner rotor [M], scaled from the crank end view */
export const NOSE = { r: 20, flat: 17.2 }
export const nosePath = (grow = 0): V2[] => { const r = NOSE.r + grow, f = NOSE.flat + grow, a = Math.acos(f / r), p: V2[] = []; for (const k of [0, PI]) for (let i = 0; i <= 24; i++) { const t = k + a + (i / 24) * (PI - 2 * a); p.push([r * Math.cos(t), r * Math.sin(t)]) } return p }
function pump() {
  const wave = (r: number, n: number): V2[] => Array.from({ length: n * 20 }, (_, i) => { const t = (i / (n * 20)) * PI * 2, q = r + A * Math.cos(n * t); return [q * Math.cos(t), q * Math.sin(t)] })
  // outline: the union of the rotor housing, bolt lugs, relief valve body and inlet, seen from the chain end
  const lugs: V3[] = [[38, 28, 7.5], [-37, 25, 7.5], [-44, -20, 7.5], [14, 45, 7.5], [47, -8, 9]], discs: V3[] = [[-OFF, 0, 42], ...lugs, [30, -28, 13], [36, -36, 9], [-14, -48, 14], [-14, -56, 13]]
  const outline: V2[] = Array.from({ length: 240 }, (_, i) => {
    const t = (i / 240) * PI * 2, c = Math.cos(t), s = Math.sin(t); let r = 0
    for (const [x, y, q] of discs) { const b = x * c + y * s, d = b * b - (x * x + y * y - q * q); if (d >= 0) r = Math.max(r, b + Math.sqrt(d)) }
    return [r * c, r * s]
  })
  const bore = () => circle(0, 0, 20.6)
  return {
    inner: fin([ext(poly(wave(R1, LOBES), [hole(nosePath(0.1).reverse())]), 172.1, 178, 0.2)]),
    outer: fin([ext((() => { const s = new THREE.Shape(); s.absarc(0, 0, 37, 0, PI * 2, false); s.holes.push(hole(wave(R2, LOBES + 1).reverse())); return s })(), 172.1, 178, 0.2)]),
    plate: fin([ext(poly(outline, [bore()]), 170.3, 172)]),
    body: fin([ext(poly(outline, [circle(-OFF, 0, 37.15)]), 172, 178.1), ext(poly(outline, [circle(0, 0, 24.5)]), 178.1, 179.2), cyl(7.4, 34, 'y', [36, -46, 177.6]), cyl(8.2, 7, 'y', [36, -60, 177.6]), box(36, 5, 13, [-14, -67, 176.6])]),
    bolts: fin([...lugs.flatMap(([x, y]) => bolt([x, y, 179.2], 'z', 4.5)), cyl(6.6, 5, 'y', [36, -66, 177.6], 6.6, 6), ...[-28, 0].flatMap(x => stud([x, -75, 176.6], '-y', 4.5))]),
    gasket: fin([box(37, 0.8, 14, [-14, -69.9, 176.6])]),
  }
}
/** Strainer tube from the pan up to the pump inlet flange [M] */
export const PICKUP: G[] = [tube([[15, -146, 100], [14, -118, 108], [2, -98, 130], [-12, -86, 158], [-14, -80, 172], [-14, -70, 176.6]], 8), box(37, 4, 14, [-14, -72.4, 176.6])]

export const buildInternals = () => ({
  gaskets: { ...gasket(), cover: fin([extY(poly([[CX - 74, -170], [CX + 74, -170], [CX + 74, 212], [CX - 74, 212]], [hole([[CX - 65, -164], [CX + 65, -164], [CX + 65, 206], [CX - 65, 206]])]), DK + HEAD - 0.1, DK + HEAD + 0.7)]) },
  bearings: { ...shells(), bores: honedBores() }, pump: pump(),
})
