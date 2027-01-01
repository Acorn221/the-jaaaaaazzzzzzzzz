/** Lower and rear steel, joined for drawing. `parts` keeps every member apart for the frame view. */
import * as THREE from 'three'
import { ARCHES, cut, join, mirror, sideZ, type Mesh } from '../../geo/body'
import { floorSheet, floorWelds, heelMember, normal, railEnd, seatMounts, tankFront, tankRear } from './floor'
import { frontRails } from './rail'
import { detailWelds, gusset, gussetBolts, outrigger, smallWeld, trim } from './details'
import { fold, stops, type P2 } from './fold'
import { SILL } from './layout'
import { housingWall } from '../chassis/arch'
import { floorTop } from '../chassis/geo'
import { finish, weldMatrices, weldShape } from './mesh'
import { damperBox, housing, housingOuter, rearRail, rearWelds, seatBackMember, wellJoint, wellMember } from './rear'
/** The engine bay draws the rails ahead of this. */
const BAY_RAIL = 1.59
const two = (f: (s: 1 | -1) => Mesh) => join(f(1), f(-1))
/** Named members. The sheet itself is apart, because the car always shows it. */
export const parts = () => ({
  tankFront: join(tankFront(), two(outrigger)), tankRear: tankRear(), heelMember: two(heelMember), railEnd: two(railEnd), gusset: two(gusset), archFront: two(s => (s > 0 ? housingWall(0) : mirror(housingWall(0)))), seatMounts: two(seatMounts),
  rearRail: two(rearRail), seatBackMember: seatBackMember(), wellMember: wellMember(), damperBox: two(damperBox), wellJoint: wellJoint(), housing: two(housing),
})
export type LowerPart = keyof ReturnType<typeof parts>
export const lowerWelds = () => [...floorWelds(), ...rearWelds(), ...detailWelds()]
/** Texture coordinates in metres seen from above, as the floor's material expects. */
export function drawn(m: Mesh, angle = 0.5) {
  const g = finish(m, angle), p = g.attributes.position, uv = new Float32Array(p.count * 2)
  for (let k = 0; k < p.count; k++) { uv[k * 2] = p.getX(k); uv[k * 2 + 1] = p.getZ(k) + p.getY(k) }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g
}
/** Sills as the normal car shows them, plain folded sheets on the outline in layout.ts. The frame view draws the real ones (side.ts). */
function plainSills(): Mesh {
  const S = SILL, at = stops(S.front, S.rear, 0.2)
  return two(s => fold('x', at.map(x => ({ at: x, pts: ([[S.inner, S.top], [S.inner, S.floor + 0.008], [S.pinch - 0.004, S.seam], [S.pinch, S.low], [S.pinch + 0.002, S.seam], [0.722, 0.216], [0.732, 0.245]] as P2[]).map(([z, y]) => [z * s, y] as P2) })), 0.004))
}
/** EST: a dark strip just above the sills' outer lips, across to the skin. Without it the pale lip and a line of daylight show from the front seats, past the edge of the shut door. */
const sillShade = () => two(s => fold('x', stops(SILL.front, SILL.rear, 0.2).map(x => ({ at: x, pts: [0.7, sideZ(x, 0.25) - 0.012].map(z => [z * s, 0.25] as P2) })), 0.004))
/** Everything the car draws of it, built on another thread (perf/builders.ts). */
/** Dark underseal on the rear rails inside the wheel arches. PHOTO: no pale steel shows in the rear arches of 2005 to 2008 cars. EST: where it ends. */
const SEAL = { r: ARCHES[1][2] + 0.05, z: 0.44 }
const FRONT_SEAL = { r: ARCHES[0][2] + 0.1, z: 0.4, x: 0.935 } // PHOTO: the rail is body coloured behind the plate's front end
const split = (g: THREE.BufferGeometry) => { const m = { p: [...g.attributes.position.array], n: [...g.attributes.normal.array], i: [...g.index!.array] }; return cut(m, (x, y, z) => Math.max(Math.hypot(x - ARCHES[0][0], y - ARCHES[0][1]) - FRONT_SEAL.r, FRONT_SEAL.z - Math.abs(z), FRONT_SEAL.x - x)) }
const sealed = (x: number, y: number, z: number) => Math.max(Math.hypot(x - ARCHES[1][0], y - ARCHES[1][1]) - SEAL.r, SEAL.z - Math.abs(z))
/** Normals taken from the pressing itself where a point lies on it, so that small relief is smooth however the triangles fall. Edges turned up along the sills keep theirs. */
function smooth(g: THREE.BufferGeometry) {
  const at = g.attributes.position, nor = g.attributes.normal
  let up = 0; for (let k = 0; k < at.count; k++) up += nor.getY(k)
  up = Math.sign(up) // very thin triangles have no direction of their own
  for (let k = 0; k < at.count; k++) {
    const x = at.getX(k), z = at.getZ(k); if (Math.abs(at.getY(k) - floorTop(x, z)) > 2e-4 || Math.abs(z) > 0.65) continue
    const v = normal(x, z), l = Math.hypot(...v), d = (v[0] * nor.getX(k) + v[1] * nor.getY(k) + v[2] * nor.getZ(k)) / l; { const s = (Math.abs(d) > 0.6 ? Math.sign(d) : up) / l; nor.setXYZ(k, v[0] * s, v[1] * s, v[2] * s) }
  }
  return g
}
/** The finished sheet in four lengths, so that what is out of view is left out. Normals are kept, so no joint shows. */
function pieces(g: THREE.BufferGeometry) {
  const at = g.attributes.position, uv = g.attributes.uv, nor = g.attributes.normal, ix = g.index!.array, cutAt = [0.45, -0.25, -0.79]
  const sets: number[][] = [[], [], [], []]; for (let k = 0; k < ix.length; k += 3) { const x = (at.getX(ix[k]) + at.getX(ix[k + 1]) + at.getX(ix[k + 2])) / 3; sets[cutAt.filter(c => x < c).length].push(ix[k], ix[k + 1], ix[k + 2]) }
  return sets.map(s => {
    const id = new Map<number, number>(), p: number[] = [], n: number[] = [], t: number[] = [], i = s.map(v => { let q = id.get(v); if (q === undefined) { q = id.size; id.set(v, q); p.push(at.getX(v), at.getY(v), at.getZ(v)); n.push(nor.getX(v), nor.getY(v), nor.getZ(v)); t.push(uv.getX(v), uv.getY(v)) } return q })
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); o.setIndex(i); return o
  })
}
export function buildLower() {
  const all = parts(), rr = cut(all.rearRail, sealed), fr = split(frontRails(undefined, BAY_RAIL)), named = { ...all, rearRail: rr.outside }, w = weldMatrices(lowerWelds()), welds = new Float32Array(w.length * 16); w.forEach((q, i) => q.toArray(welds, i * 16))
  return {
    floor: pieces(smooth(drawn(floorSheet(), 0.6))), parts: Object.fromEntries(Object.entries(named).map(([k, m]) => [k, drawn(m, k === 'housing' ? 0.7 : 0.5)])) as Record<LowerPart, THREE.BufferGeometry>,
    seal: drawn(rr.inside, 0.5), rails: drawn(fr.outside, 0.5), railSeal: drawn(fr.inside, 0.5), arches: drawn(join(two(q => housingOuter(q)), sillShade()), 0.7), sills: drawn(plainSills()), weld: smallWeld(), welds, trim: trim(), bolts: gussetBolts(),
  }
}
export const weldsMesh = () => { const m = weldMatrices(lowerWelds()), g = new THREE.InstancedMesh(weldShape(), undefined, m.length); m.forEach((q, i) => g.setMatrixAt(i, q)); return g }
