/** Exhaust side: shape of the pressed heat shield, and the heat stain on the pipe. Built on another thread. Millimetres, upright powertrain axes. */
import * as THREE from 'three'
import type { V2 } from '../../geo/mech'

/** Light heat tint: straw at the ports, fading to plain steel by the collector. */
export function stain(g: THREE.BufferGeometry) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color('#9a8264'), b = new THREE.Color('#bdaa8c'), d = new THREE.Color('#bcbdbd'), o = new THREE.Color()
  for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.max(0, Math.max((-p.getX(i) - 0.115) / 0.11, (0.2 - p.getY(i)) / 0.04))); if (t < 0.4) o.lerpColors(a, b, t / 0.4); else o.lerpColors(b, d, (t - 0.4) / 0.6); o.toArray(c, i * 3) }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g
}

/**
 * One ribbed pressing over the whole manifold, tapering to a nose at the rear, with an oval hole on top.
 * The nose is drawn in about 3 cm from Fig. 2 to clear the toe board and the steering motor.
 * Side profile from the end view and plan from the top view of Honda's Fig. 2 (1.65 and 2.63 px/mm in the enlargements), good to about 1 cm.
 */
// station: 0 at the head, 1 at the nose. Outer skin (x, y), lower edge (x, y), plan centre z, half width
const S: [number, V2, V2, number, number][] = [
  [0, [-126, 262], [-126, 212], 16, 152], [0.12, [-146, 288], [-138, 206], 16, 154], [0.28, [-188, 297], [-158, 196], 14, 146], [0.42, [-222, 288], [-178, 184], 10, 124],
  [0.56, [-250, 256], [-198, 166], 2, 98], [0.7, [-271, 212], [-218, 146], -8, 74], [0.84, [-287, 178], [-234, 130], -16, 56], [0.94, [-280, 152], [-245, 120], -20, 46], [1, [-261, 133], [-252, 114], -20, 38],
]
const HOLE = { v: 0.35, z: 16, a: 40, b: 0.085 }
export function shieldGeo() {
  const at = (v: number) => { let i = 0; while (i < S.length - 2 && S[i + 1][0] < v) i++; const g = (k: number, f: (s: typeof S[0]) => number) => f(S[Math.min(S.length - 1, Math.max(0, k))]), t = (v - S[i][0]) / (S[i + 1][0] - S[i][0])
    const cr = (f: (s: typeof S[0]) => number) => { const a = g(i - 1, f), b = g(i, f), c = g(i + 1, f), d = g(i + 2, f); return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) }
    return { tx: cr(s => s[1][0]), ty: cr(s => s[1][1]), bx: cr(s => s[2][0]), by: cr(s => s[2][1]), z: cr(s => s[3]), w: cr(s => s[4]) } }
  const NV = 110, NU = 150, p: number[] = [], ix: number[] = [], inHole: boolean[] = [], sg = (x: number, e: number) => Math.sign(x) * Math.abs(x) ** e
  for (let i = 0; i <= NV; i++) for (let j = 0; j <= NU; j++) {
    let v = i / NV, u = Math.cos((j / NU) * Math.PI); const q0 = at(v)
    // pull points inside the hole out to its rim, so the edge is clean
    let zz = q0.z + q0.w * sg(u, 0.75), up = Math.abs(Math.sin((j / NU) * Math.PI)) ** 0.6
    const e = Math.hypot((zz - HOLE.z) / HOLE.a, (v - HOLE.v) / HOLE.b), hole = e < 1 && up > 0.5
    if (hole && e > 0.001) { v = HOLE.v + (v - HOLE.v) / e; zz = HOLE.z + (zz - HOLE.z) / e }
    inHole.push(hole); const q = at(v), n = Math.hypot(q.tx - q.bx, q.ty - q.by), nx = (q.tx - q.bx) / n, ny = (q.ty - q.by) / n
    // pressed ribs run from the head to the nose and die out at the edges and round the hole; short cross ribs on the nose
    const fade = Math.min(1, v / 0.1) * Math.min(1, (1 - v) / 0.08) * up, near = Math.min(1, Math.max(0, (e - 1.15) / 0.5))
    const rib = 4.6 * Math.max(0, Math.cos(((zz - q.z) / q.w) * Math.PI * 5)) ** 1.5 * fade * near * (v < 0.72 ? 1 : 0.3) + 3 * Math.max(0, Math.sin(v * 95)) ** 2 * fade * (v > 0.7 ? 1 : 0)
    const lip = e < 1.35 && up > 0.5 ? 4 * Math.max(0, 1 - Math.abs(e - 1.08) / 0.27) : 0, o = up * n + rib + lip
    p.push((q.bx + nx * o) / 1000, (q.by + ny * o) / 1000, zz / 1000)
  }
  for (let i = 0; i < NV; i++) for (let j = 0; j < NU; j++) { const a = i * (NU + 1) + j, b = a + NU + 1; if (inHole[a] && inHole[a + 1] && inHole[b] && inHole[b + 1]) continue; ix.push(a, b, a + 1, b, b + 1, a + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g
}
