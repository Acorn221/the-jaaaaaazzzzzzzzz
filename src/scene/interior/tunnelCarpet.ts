import * as THREE from 'three'
import { cut, polySD, round, toGeometry } from '../../geo/body'
import { floorGeo, floorTop, merge } from '../chassis/geo'

/**
 * Opening in the carpet over the tunnel, where the handbrake's bracket and the cables' guide stand on the steel; the console covers it. DRAWING (SAA2E00J26200016101KBAD02): with the console out
 * the lever stands in an open patch, and the page takes the carpet out with the lever in place. Its outline is not clear there: EST, a few millimetres round the feet and the guide and inside the console's lower edge (interior/console/brake.ts).
 */
export const BRAKE_GAP = round([[0.1, -0.0705], [0.1, 0.02], [0.02, 0.05], [-0.126, 0.05], [-0.126, -0.05], [-0.06, -0.0705]], 0.012)
const PILE_H = 0.012
/** Cabin carpet with that opening */
export function tunnelCarpet() {
  const g = floorGeo(PILE_H, false, -0.95), o = toGeometry(cut({ p: Array.from(g.attributes.position.array), n: Array.from(g.attributes.normal.array), i: Array.from(g.index!.array) }, (x, _, z) => (Math.abs(x) > 0.2 || Math.abs(z) > 0.15 ? 1 : polySD(BRAKE_GAP, x, z))).outside)
  const p = o.attributes.position, uv = o.attributes.uv; for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k), p.getZ(k)) // as floorGeo lays it
  // cut edge, down to the steel
  const q: number[] = [], t: number[] = [], n = BRAKE_GAP.length, at = (i: number, up: number) => { const [x, z] = BRAKE_GAP[i % n]; q.push(x, floorTop(x, z) + up, z); t.push(x + z, up) }
  for (let i = 0; i < n; i++) { at(i, PILE_H); at(i, 0.0004); at(i + 1, PILE_H); at(i + 1, PILE_H); at(i, 0.0004); at(i + 1, 0.0004) }
  const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); e.computeVertexNormals()
  return merge([o, e])
}
