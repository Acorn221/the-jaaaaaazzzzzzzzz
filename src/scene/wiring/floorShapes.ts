/**
 * Floor harness (Honda 32107-SAA): both sills, the branch across the floor, the plugs at the front seats and at the feet of the centre pillars, earth points G501 and G502.
 * Car axes, millimetres; right side positive. DRAWING = Honda's wiring location drawings of the right-hand drive car: which way it runs, where it branches, where the earth points are.
 * RELATED = Honda's drawings of the American car, mirrored: number of ways. EST = every size, height and exact place, fitted into the room this model has between the trims and the steel.
 * The rear end over the wheel arches, the tailgate and the lamps are not here yet.
 */
import * as THREE from 'three'
import { floorTop, rest } from '../chassis/geo'
import type { V3 } from '../../geo/mech'
import { buildLinkWires } from './linkShapes'
import { conduit, curve, note, pack, plug, ring, stand, taped, tint, wire } from './kit'
type G = THREE.BufferGeometry

/** In the channel between the sill trim's inner leg (z 640.5) and the sill's steel wall (655), against the wall, so that the leads to the centre pillar can pass on its inner side. */
const Z = 650
/** [x, y, z, half height] along one sill, front to back. Right and left differ behind x -240, where the floor is higher on the right over the exhaust. */
const SILL_R: number[][] = [[790, 276, Z, 13], [600, 278, Z, 13], [420, 282, Z, 13], [355, 300, Z, 13], [300, 305, Z, 13], [-80, 305, Z, 13], [-160, 304, Z, 13], [-250, 310, Z, 11], [-340, 317, Z, 9], [-420, 328, Z, 8], [-500, 344.5, 650, 7], [-555, 356, 650, 6], [-600, 361.5, 650, 5.5], [-660, 377, 650, 7], [-715, 391, 650.5, 8]]
const SILL_L: number[][] = [[480, 267, Z, 12], [355, 298, Z, 12], [300, 303, Z, 12], [-80, 303, Z, 12], [-160, 296, Z, 12], [-250, 296, Z, 12], [-340, 306, Z, 10], [-420, 322, Z, 8], [-500, 344.5, 650, 7], [-555, 356, 650, 6], [-600, 361.5, 650, 5.5], [-660, 377, 650, 7], [-715, 391, 650.5, 8]]
/** Flat taped run standing on edge: `t` half its thickness. */
function flat(p: number[][], t: number): G {
  const c = curve(p.map(q => [q[0], q[1], q[2]])), n = Math.ceil(c.getLength() / 24), m = 8, v = new THREE.Vector3(), d = new THREE.Vector3(), pos: number[] = [], ix: number[] = []
  for (let i = 0; i <= n; i++) {
    const u = c.getUtoTmapping(i / n, 0), k = Math.min(p.length - 2, Math.floor(u * (p.length - 1))), f = u * (p.length - 1) - k, h = p[k][3] + (p[k + 1][3] - p[k][3]) * f
    c.getPoint(u, v); c.getTangent(u, d); const l = Math.hypot(d.x, d.y), nx = -d.y / l * Math.sign(d.x), ny = Math.abs(d.x) / l, e = Math.min(t, h) * 0.6
    for (const [a, b] of [[t, h - e], [t - e, h], [e - t, h], [-t, h - e], [-t, e - h], [e - t, -h], [t - e, -h], [t, e - h]]) pos.push(v.x + nx * b, v.y + ny * b, v.z + a)
    if (i) for (let j = 0; j < m; j++) { const a = (i - 1) * m + j, b = (i - 1) * m + (j + 1) % m; ix.push(a, a + m, b, b, a + m, b + m) }
  }
  for (const i of [0, n]) for (let j = 1; j < m - 1; j++) ix.push(i * m, ...(i ? [i * m + j + 1, i * m + j] : [i * m + j, i * m + j + 1]))
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return tint(g, '#1d1e21')
}
const xyz = (p: number[][]): V3[] => p.map(q => [q[0], q[1], q[2]])

/** Leads of the crossing, just ahead of the front seats' feet (their covers end at x 428) and of the front bolts of the gear lever's housing (461), side by side because a bundle would lift the carpet. x of the first, spacing, radius. */
const CROSS = { x: 467.5, step: 4.3, n: 5, r: 0.75 }
/** Leads of the side airbags and belt tensioners from dash/sensors.ts, [x, z]: where ours cross them, ours go over. */
const SRS: [number, number][] = [[722, 200], [300, 500]]
const offSrs = (x: number, z: number) => { const [[ax, az], [bx, bz]] = SRS, l = Math.hypot(bx - ax, bz - az); return Math.abs((bx - ax) * (Math.abs(z) - az) - (bz - az) * (x - ax)) / l }
/** On the steel floor under the carpet at x, z. */
const lie = (x: number, z: number, r: number): V3 => { const o = offSrs(x, z), up = o < 26 ? 6.6 * Math.min(1, (26 - o) / 18) : 0; return [x, rest(x / 1000, z / 1000, r / 1000, 1) * 1000 + 0.4 + up, z] }
/** Gap between a lead of the crossing and the steel: the drawn floor is made of flat faces and stands up to 0.9 mm proud of its own formula at the tunnel's shoulders. */
const LIFT = 0.6
/** Along z at one x, square to the steel: beside the tunnel the floor is so steep that a height alone would push a lead through the carpet. */
const across = (x: number, r: number, from: number, to: number): V3[] => {
  const n = Math.round(Math.abs(to - from) / 1.5), out: V3[] = [], h = (z: number) => floorTop(x / 1000, z / 1000) * 1000; let last: V3 | null = null
  for (let i = 0; i <= n; i++) {
    const z = from + (to - from) * i / n, k = (h(z + 0.7) - h(z - 0.7)) / 1.4, l = Math.hypot(1, k), q: V3 = [x, h(z) + (r + LIFT) / l + lie(x, z, r)[1] - rest(x / 1000, z / 1000, r / 1000, 1) * 1000 - 0.4, z - k * (r + LIFT) / l]
    if (!last || i === n || Math.hypot(q[1] - last[1], q[2] - last[2]) > (Math.abs(z) > 78 && Math.abs(z) < 135 ? 2.5 : 14)) { out.push(q); last = q }
  }
  return out
}

/** A lead with one ring of vertices at each point given, so that long flat stretches cost nothing. */
class Points extends THREE.Curve<THREE.Vector3> {
  constructor(readonly v: THREE.Vector3[]) { super() }
  override getPoint(t: number, o = new THREE.Vector3()) { const k = t * (this.v.length - 1), i = Math.min(this.v.length - 2, Math.floor(k)); return o.lerpVectors(this.v[i], this.v[i + 1], k - i) }
  override getPointAt(t: number, o?: THREE.Vector3) { return this.getPoint(t, o) }
  override getTangentAt(t: number, o = new THREE.Vector3()) { const n = this.v.length - 1, i = Math.round(t * n); return o.subVectors(this.v[Math.min(n, i + 1)], this.v[Math.max(0, i - 1)]).normalize() }
}
const lead = (p: V3[], r: number) => tint(new THREE.TubeGeometry(new Points(p.map(q => new THREE.Vector3(...q))), p.length - 1, r, 4), '#85888b') // grey: colours not known

export function buildFloorWires() {
  const s: G[] = [], m: G[] = [], yellow = '#f0c419'
  // from the fuse box under the dash, down behind the kick panel, into the right sill
  const down: V3[] = [[808, 606, 582], [830, 550, 640], [842, 480, 664], [835, 430, 664], [830, 370, 657], [827, 318, 648.1], [816, 284, 648.1], [804, 278, 648.1], [790, 276, 648.1]] // inside the bonnet release's moulding: behind its inner leg (z 638), ahead of its face, clear of the wheel housing from x 855
  s.push(taped(down, 6.5)); note('sill right', [...down.slice(0, -1), ...xyz(SILL_R)]); note('sill left', xyz(SILL_L).reverse().map(([x, y, z]): V3 => [x, y, -z]))
  s.push(flat(SILL_R, 4)); s.push(flat(SILL_L.map(q => [q[0], q[1], -q[2], q[3]]), 4)); 
  // across the floor under the carpet
  const { x, step, n, r } = CROSS
  for (let i = 0; i < n; i++) { const a = x + i * step; s.push(lead([[a - 2, 266, Z], [a - 1, 252, 648], ...across(a, r, 643.5, -643.5), [a - 1, 252, -648], [a - 2, 258, -Z]], r)) }
  const mid = across(x + 2 * step, r, 630, -630); note('floor crossing', [[472, 280, Z], ...mid.filter((_, i) => i % 3 === 0 || i === mid.length - 1), [472, 262, -Z]])
  const up: V3 = [500, 395, -14]; s.push(wire([lie(x + n * step, -14, r), [495, 372, -14], [499, 385, -14], up], 'NEUTRAL', r, 8, 4))
  for (const g of plug(2, '#26282b')) s.push(tint(g, '#fff').applyMatrix4(stand([500, 407, -14], [0, -1, 0], [1, 0, 0]))); note('console plug', [[476, 365, -14], [495, 372, -14], [499, 385, -14], up], [500, 407, -14])
  for (const k of [1, -1] as const) {
    const R = k > 0, name = R ? 'right' : 'left', z0 = k * Z, sill = R ? SILL_R : SILL_L
    // to the front seat: forward from the crossing, then up through the carpet to two plugs
    for (const [id, z, ways, hex, codes] of [['seat airbag ', 452, 2, yellow, ['NEUTRAL', 'NEUTRAL']], ['seat buckle ', 300, 3, '#d9d8cf', R ? ['BLU/RED', 'BLK', 'NEUTRAL'] : ['NEUTRAL', 'NEUTRAL', 'NEUTRAL']]] as const) {
      const at: V3 = [531, 268, k * z], back = [490, 498, 506, 514].map(v => lie(v, k * z, 2)), run: V3[] = [...back, [520, 262, k * z], [525, 268, k * z]]
      codes.forEach((c, i) => { const o = (i - (codes.length - 1) / 2) * 3.6; s.push(wire(run.map(([a, b, d]) => [a, b, d + o]), c, 1.4, 12, c.includes('/') ? 6 : 4)) })
      const M = stand(at, [-1, 0, 0], [0, 1, 0]); for (const g of plug(ways, hex)) s.push(g.scale(0.72, 0.72, 0.72).applyMatrix4(M)); note(id + name, [[476, back[0][1], k * z], ...run, at], at, [...codes])
    }
    // foot of the centre pillar: on from the loose ends of the airbag control unit's leads, over the sill to the belt tensioner and along it to the side crash sensor
    const over: V3[] = [[-200, 230.3, k * 640], [-201, 236, k * 642.6], [-201, 262, k * 643.4], [-203, 290, k * 643.4], [-214, 312, k * 643.9], [-226, 322, k * 645.5], [-233, 333, k * 652], [-248, 336.5, k * 669]] // up inside the trim, over the sill under its top, and in behind the pillar's cover through the notches in interior/Shell.tsx
    const ten: V3[] = [...over, [-276, 350, k * 684], [-291, 359, k * 687], [-291, 366, k * 688]], // the sensor is low on the sill's inner wall (interior/dash/sensors.ts SIDE), its plug to the front on the right and to the rear on the left
      sen: V3[] = R ? [[-193, 230.3, 640], [-189, 236, 643.5], [-186, 252, 646], [-190, 270, 648], [-199, 278, 648.5], [-207, 279, 648.5]] : [[-193, 230.3, -640], [-205, 234, -643], [-225, 236, -645.5], [-262, 236, -646.5], [-285, 240, -647.5], [-296, 251, -648.5], [-292, 261, -648.5], [-283, 262, -648.5]]
    for (const p of [ten, sen]) s.push(tint(new THREE.TubeGeometry(curve(p), 30, 2.2, 5), yellow))
    note('tensioner ' + name, ten, ten[ten.length - 1]); note('crash sensor ' + name, sen, sen[sen.length - 1])
    // earth point behind the pillar: ringed sleeve on the harness, eyelets on one bolt in the sill's inner wall
    const gx = R ? -345 : -330, gy = R ? 293 : 262, w = R ? 3 : 5, tap = sill.find(q => q[0] <= gx)!, [h1, h2] = [-250, -340].map(v => sill.find(q => q[0] === v)![1])
    s.push(conduit([[gx + 62, h1 + 2, z0], [gx + 40, h1 + 4, z0], [gx + 22, h2 - 1, z0]], 4.6, 7))
    for (let i = 0; i < w; i++) {
      const a = (w === 3 ? [0.15, Math.PI - 0.5, Math.PI + 0.1] : [0.1, 0.75, Math.PI / 2, Math.PI - 0.75, Math.PI - 0.1])[i], out: V3 = [Math.cos(a), Math.sin(a), 0], e = ring([gx, gy, k * (654.6 - 1.45 * i)], [0, 0, -k], out, 4.4, '#1b1c1f', i === w - 1)
      m.push(...e.m); s.push(...e.s); s.push(wire([e.end, [e.end[0] + out[0] * 9, e.end[1] + out[1] * 7 + 3, k * 647.5], [tap[0] + 40 + i * 9, tap[1] - 5, z0]], 'BLK', 1.1, 7, 4))
    }
    note(R ? 'G502' : 'G501', [[gx, gy, k * 652], [gx + 14, gy + 10, z0], [gx + 30, h2, z0]], [gx, gy, k * 652])
  }
  return { s: pack(s), m: pack(m), links: buildLinkWires() }
}
