import * as THREE from 'three'
import { floorTop, merge, rbox, tube, type V3 } from '../chassis/geo'
import { clamp, lerp, smooth, ss } from './dash/form'

/**
 * Moulding on the sill beside the driver's door: flat along the sill, then sweeping up in front to the bonnet release, which sits in a dark recess.
 * PHOTO: outline, seam, recess and lever from a 2008 1.4 SE seen from the back seat, on the solved camera (see dash/form.ts). One view fixes a direction only,
 * so the distance out is EST: the inner edge at z 0.655 and the seam beside the door at 0.703, which put the seam on the line of the shut door; low down the door seal is in the way, so there the edge stops short of it.
 * EST also: the depth of the recess, the lever's shape behind its tip. Its cable runs behind the dash to the bulkhead and meets the one in bay/Bay.tsx (CABLE) there; the route between is EST.
 */
const IN = 0.655, OUT = 0.703, K = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
/** Outer edge at row k: along the sill it stops at the inside of the open door's seal, further up at the seam. EST */
const edge = (k: number) => lerp(0.6795, OUT, ss(3.8, 7, k))
/** The rear end goes in under the sill trim (interior/Shell.tsx `cap`): the height just below that trim's top, and how far the end has sunk to it at row k. EST */
const under = (z: number) => 0.3465 - Math.max(0, z - 0.655) * 0.436, sink = (k: number) => ss(1.6, 0.2, k)
const line = smooth(K, [
  [0.664, 0.685, 0.712, 0.74, 0.763, 0.78, 0.7925, 0.802, 0.809, 0.814, 0.817], [0.358, 0.3585, 0.36, 0.3635, 0.371, 0.383, 0.398, 0.414, 0.432, 0.46, 0.5],
  [0.664, 0.682, 0.704, 0.727, 0.746, 0.761, 0.771, 0.779, 0.785, 0.79, 0.794], [0.361, 0.3645, 0.3705, 0.381, 0.395, 0.41, 0.4235, 0.438, 0.455, 0.48, 0.515],
])
const LEVER: V3 = [0.8, 0.4385, 0.684]
/** PICTURE (Honda's parts drawing): the passenger's side has a panel of its own without the release. EST: that its outline mirrors the driver's. */
/** The recess: rows 6.1 to 8.1 of the line and most of the width, with rounded corners; 0 outside, 1 inside. */
const sunk = (k: number, w: number) => { const a = Math.abs(k - 7.1) / 1.0, b = Math.abs(w - 0.49) / 0.36; return ss(1.0, 0.86, (a ** 5 + b ** 5) ** 0.2) }
function shell(rows: number, cols: number, recess: number) {
  const p: number[] = [], c: number[] = [], ix: number[] = []
  for (let i = 0; i <= rows; i++) {
    const k = (i / rows) * 10, [cx, cy, sx, sy] = line(k), [ax, ay] = line(Math.max(0, k - 0.05)), [bx, by] = line(Math.min(10, k + 0.05)), l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l, ny = (bx - ax) / l
    for (let j = 0; j <= cols + 8; j++) {
      const w = clamp((j - 6) / (cols - 6)), out = edge(k), over = Math.max(0, j - cols) / 8
      let x = lerp(cx, sx, w), y = lerp(cy, sy, w), z = lerp(IN, out, w)
      // full rounded inner edge, 14 mm, and a small one at the seam; the middle is slightly crowned
      const e = Math.max(0, 1 - (w * (out - IN)) / 0.014), f = Math.max(0, 1 - ((1 - w) * (out - IN)) / 0.005), r = 0.014 * (1 - Math.sqrt(1 - e * e)) + 0.005 * (1 - Math.sqrt(1 - f * f)) - 0.0015 * Math.sin(Math.PI * w), d = recess * sunk(k, w)
      x -= nx * (r + 0.024 * d); y -= ny * (r + 0.024 * d)
      if (j < 6) { const t = 1 - j / 6, foot = Math.min(cy - 0.02, floorTop(cx, 0.64) + 0.006), g = ss(5.5, 8, k); z = lerp(IN, 0.638, ss(0, 0.5, t)); y = lerp(y, lerp(foot, cy - 0.03, g), t); x += 0.03 * g * t }
      if (over) { x -= nx * 0.02 * over; y -= ny * 0.02 * over }
      y = lerp(y, Math.min(y, under(z)), sink(k)); p.push(x, y, z); c.push(...Array(3).fill(lerp(1, 0.12, d)))
      if (i && j) { const q = i * (cols + 9) + j, u = q - cols - 9; ix.push(u - 1, u, q - 1, u, q, q - 1) }
    }
  }
  const body = new THREE.BufferGeometry(); body.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); body.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); body.setIndex(ix); body.computeVertexNormals(); return body
}
export function buildKick() {
  const [x, y, z] = LEVER
  return { body: shell(110, 44, 1), plain: shell(40, 14, 0), lever: merge([rbox(0.03, 0.0065, 0.021, 0.0028, 4).rotateZ(-0.3).translate(x + 0.004, y, z)]), cable: tube([[x + 0.016, y - 0.004, z], [0.86, 0.455, 0.676], [0.93, 0.56, 0.655], [1.02, 0.72, 0.61], [1.085, 0.83, 0.53], [1.128, 0.861, 0.48]], 0.0032, 80, 8) }
}
