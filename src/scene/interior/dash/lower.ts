/**
 * Closed lower panel on the driver's side: the sloping back wall of the open tray, from under the grey casing down to the tray's floor. It hides the column, the pedal
 * brackets and the fuse box. At each end of the tray the lip turns a rounded corner and runs up into the vent pod.
 * PHOTO: the back seat and the driver's door, two photos solved together on the lip's rear edge (within 1 px and 4 px): the lip, its corner, the line where the wall meets
 * the floor, and the finger slot. EST: the removable part's outline (taken as the stretch that has the slot), the wall's slope and the housing behind it.
 * No source was found for how the cover opens on a right-hand-drive car.
 */
import * as THREE from 'three'
import { cyl, merge, rbox } from '../../chassis/geo'
import { DRIVER_Z, type P2 } from './anchors'
import { grid, LIP, LIP_Y, lipX } from './build'
import { face, faceX, lerp, rowAt, shade, smooth, ss, type V3 } from './form'

/** The removable part, the row where it starts, and its slot, 50 mm long. */
export const COVER = { z0: 0.42, z1: 0.655, row: 2, slot: [0.7385, 0.6495, 0.462] as V3 }
/** Starts just inside the side of the heater knobs' casing. */
const IN = 0.09, K = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
const wall = smooth(K, [[0.662, 0.672, 0.682, 0.692, 0.702, 0.712, 0.7215, 0.729, 0.735, 0.739, 0.742, 0.744], [0.77, 0.756, 0.742, 0.73, 0.715, 0.7, 0.685, 0.672, 0.66, 0.649, 0.638, 0.626]])
/** Row 0 starts behind the grey casing and the pod, above the casing's turned-in edge, so nothing shows between the two; beside the column it starts lower, under the shroud. */
function at(k: number, z: number): P2 {
  if (k >= 2) return wall(k) as P2
  const col = ss(0.085, 0.06, Math.abs(z - DRIVER_Z)), y0 = lerp(0.817, 0.778, col), top = face(rowAt(0.802, z), z)[0] + lerp(0.018, 0.03, col), b = wall(2), t = k / 2
  return [lerp(lerp(top, b[0], col * 0.75), b[0], t), lerp(y0, b[1], t)]
}
function part(z0: number, z1: number, k0: number, k1: number, rim: [number, number]) {
  const zs: number[] = [z0]; for (let z = z0; z < z1 - 1e-4;) { const fine = Math.abs(Math.abs(z - DRIVER_Z) - 0.072) < 0.02 ? 0.004 : 0.018; z = Math.min(z1, z + fine); zs.push(z) }
  const ks = Array.from({ length: Math.round((k1 - k0) / 0.25) + 1 }, (_, i) => lerp(k0, k1, i / Math.round((k1 - k0) / 0.25)))
  return grid(ks.map(k => { const r = zs.map(z => { const [x, y] = at(k, z); return [x, y, z] as V3 }), a = r[0], b = r[r.length - 1]; return [[a[0] + rim[0], a[1], a[2]] as V3, ...r, [b[0] + rim[1], b[1], b[2]] as V3] }))
}
/**
 * The lip's two ends: its section turns a rounded corner and runs up into the foot of the vent pod, getting thinner on the way. PHOTO for the corner and the line it takes;
 * how far it leans towards the seats is EST.
 */
function uprights() {
  const R = 0.016, z0 = 0.651, rows: V3[][] = [], foot = faceX(0.785, 0.655) + 0.02
  const add = (z: number, y: number, a: number) => { const c = Math.cos(a), s = Math.sin(a), t = ss(0.636, 0.78, y), x = lerp(lipX(Math.min(z, 0.668)), foot, t), k = lerp(1, 0.32, ss(0, 1, a / (Math.PI / 2))); rows.push(LIP.map(([p, q]) => [x + p, y + q * k * c, z - q * k * s] as V3)) }
  for (const z of [0.638, 0.645]) add(z, LIP_Y, 0)
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); add(z0 + R * Math.sin(a), LIP_Y + R * (1 - Math.cos(a)), a) }
  for (let i = 1; i <= 12; i++) add(z0 + R + 0.002 * (i / 12), lerp(LIP_Y + R, 0.783, i / 12), Math.PI / 2)
  // the pocket's cheek, from the upright back past the wall
  const cheek = grid([0.622, 0.65, 0.7, 0.75, 0.792].map(y => [0, 1].map(i => [i ? 0.79 : lerp(lipX(0.66), foot, ss(0.636, 0.78, y)) + 0.012, y, 0.6695] as V3)))
  const mirror = (g: THREE.BufferGeometry) => { const m = g.clone().scale(1, 1, -1), ix = m.index!.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t } m.computeVertexNormals(); return m }
  const g = merge([grid(rows, true), cheek].flatMap(q => [q, mirror(q)])), p = g.attributes.position, c = new Float32Array(p.count * 3)
  // as shiny as the lip where they meet, then falling into the pod's shadow
  for (let i = 0; i < p.count; i++) c.fill(lerp(1, 0.22, ss(0.64, 0.664, Math.abs(p.getZ(i)) + Math.max(0, p.getY(i) - LIP_Y) * 0.4)), i * 3, i * 3 + 3)
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g
}
const capsule = (w: number, h: number) => { const s = new THREE.Shape(), r = h / 2, a = w / 2 - r; s.absarc(a, 0, r, -Math.PI / 2, Math.PI / 2, false); s.absarc(-a, 0, r, Math.PI / 2, Math.PI * 1.5, false); return new THREE.ShapeGeometry(s, 12) }
export function buildLower() {
  const { z0, z1, row, slot } = COVER, gap = 0.0009
  const clip = (z: number) => rbox(0.012, 0.018, 0.009, 0.0015).translate(0.777, 0.66, z)
  return {
    panel: shade(merge([part(IN, z0 - gap, 0, 11, [0.07, 0.012]), part(z0 + gap, z1, 0, row, [0.012, 0.004]), part(z0 - 0.006, z1, row - 0.15, row + 0.3, [0, 0]).translate(0.004, 0.0015, 0)])),
    cover: shade(part(z0 + gap, z1 - gap, row + 0.06, 11, [0.01, 0.006])),
    upright: uprights(),
    slot: capsule(0.05, 0.0075).rotateY(-Math.PI / 2).rotateZ(0.33).translate(slot[0] - 0.0012, slot[1], slot[2]),
    clips: merge([clip(z0 + 0.03), clip(z1 - 0.03)]),
    // dark housing round the fuse box, so neither it nor the bulkhead shows from below or from the side
    well: merge([rbox(0.095, 0.003, z1 - z0 + 0.03, 0.001).translate(0.808, 0.617, (z0 + z1) / 2), rbox(0.09, 0.15, 0.003, 0.001).translate(0.812, 0.692, z0 - 0.012), rbox(0.003, 0.15, z1 - z0 + 0.03, 0.001).translate(0.857, 0.692, (z0 + z1) / 2), cyl(0.004, 0.012, 14).rotateZ(Math.PI / 2).translate(0.852, 0.74, z0 + 0.02)]),
  }
}
