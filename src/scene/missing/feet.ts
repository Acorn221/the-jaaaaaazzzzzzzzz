/**
 * Moulded covers over the bolted feet of the front seat rails, four for each seat. Metres, seat axes: x forward from the seat's own origin, height above the ground, z outboard.
 * DRAWING: Honda workshop manual, front seat removal: each cover is a hollow tongue that comes down off the rail's end, spreads over the bolt and ends in a round toe on the carpet.
 * PHOTO: 2008 UK 1.4 SE, rear footwell: low, smooth black tongues behind the seat, domed and round-ended.
 * EST: sizes. Places are those of the feet in interior/seats/build.ts.
 */
import * as THREE from 'three'
import { floorTop } from '../chassis/geo'
import { DIM } from '../interior/seats/build'
import { done, type V2 } from './shapes'
import { rbox } from '../../geo/mech'
type G = THREE.BufferGeometry
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const along = (p: V2[], t: number) => { let i = 1; while (i < p.length - 1 && t > p[i][0]) i++; const [a, u] = p[i - 1], [b, v] = p[i], k = Math.min(1, Math.max(0, (t - a) / (b - a))); return mix(u, v, k * k * (3 - 2 * k)) }
/** Floor under one place: the highest nearby, because the carpet's steps are sharper than the moulding. */
const floor = (x: number, z: number) => { let y = 0; for (const a of [-0.006, 0, 0.006]) for (const b of [-0.006, 0, 0.006]) y = Math.max(y, floorTop(x + DIM.front[0] + a, DIM.z + z + b)); return y + 0.0015 }

/** One cover from its toe (t 0) to the rail (t 1). */
function tongue(toe: number, rail: number, top: number, z0: number, half: V2[], rise: V2[]): G {
  const nt = 26, na = 18, p: number[] = [], ix: number[] = [], dir = Math.sign(rail - toe)
  for (let i = 0; i <= nt; i++) {
    const t = (i / nt) ** 1.35, x = mix(toe, rail, t), L = Math.abs(rail - toe) * t, R = along(half, t), round = L < R ? Math.sqrt(Math.max(0, 1 - (1 - L / R) ** 2)) : 1, w = Math.max(0.0008, R * round), k = along(rise, t), dome = Math.min(1, 0.25 + 0.75 * round)
    for (let j = 0; j <= na; j++) {
      const a = Math.PI * (j / na), c = Math.cos(a), s = Math.sin(a), z = z0 + Math.sign(c) * Math.abs(c) ** 0.55 * w, f = floor(x, z), crown = mix(floor(x, z0), top, k)
      p.push(x, i === 0 ? f : f + (Math.max(crown, f + 0.004) - f) * Math.abs(s) ** 0.42 * dome, z)
      if (i && j) { const B = i * (na + 1) + j, A = B - na - 1; dir > 0 ? ix.push(A - 1, B - 1, A, A, B - 1, B) : ix.push(A - 1, A, B - 1, A, B, B - 1) }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g
}
/** Covers and the steel legs inside them for the right-hand seat; the left one is its mirror image. */
export function buildSeatFeet() {
  const cover: G[] = [], leg: G[] = []
  for (const s of [-1, 1]) {
    const z = s * 0.19, out = s > 0
    // rear: low dome over the bolt, then up to the rail. The outer one is a little longer (DRAWING)
    cover.push(tongue(out ? -0.018 : -0.006, 0.108, 0.392, z, [[0, 0.026], [0.35, 0.0285], [1, 0.026]], [[0, 0.16], [0.3, 0.4], [0.55, 0.5], [1, 1]]))
    // front: steeper, broader at the toe
    cover.push(tongue(out ? 0.498 : 0.49, 0.402, 0.386, z, [[0, 0.027], [0.4, 0.0295], [1, 0.0265]], [[0, 0.12], [0.3, 0.3], [0.6, 0.62], [1, 1]]))
    // the steel leg shows only as a dark end under the rail
    for (const x of [0.104, 0.406]) { const b = floor(x, z); leg.push(rbox(0.01, 0.383 - b, 0.036, 0.002, [x, (0.383 + b) / 2, z])) }
  }
  return { cover: done(cover), leg: done(leg) }
}
