/**
 * Spare wheel lying in its well, dish side up. Metres, wheel axes: z up out of the well, 0 in the middle of the tyre.
 * PHOTO: boot of a 2008 UK 1.4 i-DSI SE (automatic): the tyre's side reads T115/70 D14 88M, Bridgestone Tracompa-3, "temporary use only"; the rim is painted
 * gold-yellow, its barrel steps down twice to a pressed disc with a wavy welded edge and one round hole, and a zinc-plated screw with a bail and a cup holds it.
 * Diameter and width follow from the size (14 in rim, 115 mm, 70 %). EST: the barrel's steps, the disc's depth, the hold-down's sizes, the number of tread blocks.
 */
import * as THREE from 'three'
import { cyl, latheZ, merge, tube, type V3 } from '../chassis/geo'
const PI = Math.PI
/** Side facing down in the well is plain: nothing shows it. */
const S = { r: 0.258, rim: 0.178 }
const DISC: [number, number][] = [[0.1538, -0.004], [0.1534, -0.012], [0.1505, -0.02], [0.145, -0.026], [0.137, -0.0285], [0.13, -0.0265], [0.118, -0.0165], [0.107, -0.0065], [0.097, 0.0005], [0.086, 0.004], [0.034, 0.004], [0.028, 0], [0.028, -0.004]]
const onDisc = (r: number) => { let i = 1; while (i < DISC.length - 1 && r < DISC[i][0]) i++; const [a, p] = DISC[i - 1], [b, q] = DISC[i]; return p + ((q - p) * (r - a)) / (b - a) }

/** Tread and shoulder: slanted grooves between blocks, cut in over the edge of the side wall. */
function tread() {
  const n = 360, blocks = 60, rows: [number, number, number][] = [[-0.008, 0.049, 0], [-0.005, 0.0465, 0.7], [-0.0022, 0.0415, 0.9], [-0.0008, 0.035, 1], [-0.0002, 0.026, 1], [0, 0.0185, 1], [-0.004, 0.0165, 0], [-0.004, 0.0115, 0], [0, 0.0095, 0.7], [0, -0.004, 0]], p: number[] = [], ix: number[] = []
  rows.forEach(([d, z, cut], k) => { for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI, f = ((((a * blocks) / (2 * PI) + z * 26) % 1) + 1) % 1, r = S.r + d - (f < 0.24 ? 0.0062 * cut : 0); p.push(r * Math.cos(a), r * Math.sin(a), z); if (k && i) { const B = k * (n + 1) + i, A = B - n - 1; ix.push(A - 1, B - 1, A, A, B - 1, B) } } })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); return g
}
function disc() {
  const g = latheZ(DISC, 96), p = g.attributes.position // the welded edge rises and falls between its four spot-welded lands
  for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); if (r > 0.1525) p.setZ(i, p.getZ(i) + (r > 0.1536 ? 0.0075 : 0.002) * Math.tanh(2.4 * Math.sin(4 * Math.atan2(p.getY(i), p.getX(i)) + 0.6))) }
  g.computeVertexNormals(); return g
}
/** Dark opening that follows the disc's slope. */
function hole(angle: number, at = 0.1185, r = 0.0105) {
  const p: number[] = [], ix: number[] = [], n = 32, put = (u: number, v: number) => { const x = at + u, q = Math.hypot(x, v), a = angle + Math.atan2(v, x); p.push(q * Math.cos(a), q * Math.sin(a), onDisc(q) + 0.0006) }
  for (let k = 0; k <= 5; k++) for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI, q = (k / 5) * r; put(q * Math.cos(a) * 0.76, q * Math.sin(a)); if (k && i) { const B = k * (n + 1) + i, A = B - n - 1; ix.push(A - 1, B - 1, A, A, B - 1, B) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g
}
export function spareWheel() {
  const cone: [number, number][] = [[0, 0.0215], [0.0075, 0.0215], [0.0095, 0.0195], [0.0105, 0.0125], [0.0155, 0.0115], [0.025, 0.0098], [0.0345, 0.0082], [0.0365, 0.006], [0.0355, 0.0043]]
  const bail: V3[] = [[-0.0085, 0, 0.017], [-0.0095, 0.004, 0.024], [-0.0075, 0.012, 0.0305], [0, 0.0165, 0.033], [0.0075, 0.012, 0.0305], [0.0095, 0.004, 0.024], [0.0085, 0, 0.017]]
  return {
    tyre: merge([latheZ([[S.rim, 0.047], [S.rim + 0.013, 0.0535], [S.rim + 0.016, 0.0552], [S.rim + 0.0185, 0.0548], [S.rim + 0.03, 0.0572], [S.r - 0.035, 0.0575], [S.r - 0.02, 0.0555], [S.r - 0.008, 0.049]].reverse() as [number, number][], 96), tread(), latheZ([[S.r, -0.004], [S.r - 0.001, -0.036], [S.r - 0.008, -0.049], [S.r - 0.03, -0.0575], [S.rim + 0.012, -0.054], [S.rim, -0.05]], 64)]),
    rim: merge([latheZ([[S.rim + 0.0115, 0.0485], [S.rim + 0.0125, 0.0525], [S.rim + 0.0105, 0.0556], [S.rim + 0.0072, 0.0562], [S.rim + 0.003, 0.0535], [S.rim + 0.0005, 0.0485], [S.rim - 0.0025, 0.0445], [S.rim - 0.0035, 0.033], [S.rim - 0.0055, 0.0295], [S.rim - 0.0085, 0.028], [S.rim - 0.0095, 0.024], [S.rim - 0.0105, 0.0165], [S.rim - 0.014, 0.0125], [S.rim - 0.02, 0.01], [S.rim - 0.0225, 0.0065], [S.rim - 0.0235, 0], [S.rim - 0.024, -0.022]], 96), disc()]),
    hole: hole(2.2),
    hold: merge([latheZ([...cone].reverse(), 48), cyl(0.0052, 0.05, 14).rotateX(PI / 2).translate(0, 0, -0.018), tube(bail, 0.0021, 32, 10), ...Array.from({ length: 4 }, (_, i) => latheZ([[0.0062, 0.0042], [0.0085, 0.0047]], 24).translate(0.05 * Math.cos((i * PI) / 2 + 0.78), 0.05 * Math.sin((i * PI) / 2 + 0.78), 0))]),
  }
}
