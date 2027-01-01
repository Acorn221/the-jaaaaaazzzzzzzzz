/**
 * What holds the doors to the pillars, right-hand side: hinge leaves, check straps, wiring boots and strikers. Only shapes and
 * positions, so that the whole swing can be checked away from the page.
 * PHOTO 2008: leaf with a bolt above and below; striker, a plated diamond with a screw above and below and a square wire loop.
 * DRAWING: the check strap is a rod pinned to the pillar that slides through a box in the door.
 * EST: every size and position, chosen so that nothing touches between shut and fully open, and agreed with the pads in frame/layout.ts.
 */
import * as THREE from 'three'
import { round, SIDE, sideZ } from '../../../geo/body'
import { clamp, lerp, loft, merge, plate, shape, turn, type P2, type V3 } from '../geom'
import { AXIS, LEAN, pinZ } from '../hinges'
import { edgeX, STEEL_SPEC } from './steel'

type W = 'F' | 'R'
const HP = Math.PI / 2, OUTLINE = { F: SIDE.frontDoor, R: SIDE.rearDoor }, KEY = { F: 'front', R: 'rear' } as const
/** Each leaf seen from above, lower hinge first: x ahead of the pin, then z of its middle in the car; it starts at the pin itself. */
const LEAF: Record<W, [P2[], P2[]]> = {
  F: [[[0, 0.77], [0.002, 0.7615], [0.007, 0.7555], [0.0145, 0.7538], [0.0205, 0.7518], [0.031, 0.7466], [0.05, 0.7465], [0.093, 0.7465]], [[0, 0.7665], [0.0015, 0.7568], [0.006, 0.7502], [0.0135, 0.747], [0.022, 0.7465], [0.034, 0.7465], [0.05, 0.7465], [0.093, 0.7465]]],
  R: [[[0, 0.764], [0.002, 0.7535], [0.008, 0.7455], [0.0165, 0.7422], [0.0265, 0.7418], [0.0345, 0.7365], [0.0415, 0.728], [0.049, 0.723], [0.089, 0.723]], [[0, 0.764], [0.002, 0.7535], [0.008, 0.747], [0.0165, 0.7437], [0.0275, 0.7432], [0.0365, 0.7382], [0.0435, 0.7295], [0.051, 0.723], [0.089, 0.723]]],
}
/** Pillar bolts, and pillar ends of the strap and boot: x and z in the car. */
const BOLT = { F: 0.845, R: -0.2 }, PAD = { F: 0.748, R: 0.7245 }, STRAP: Record<W, P2> = { F: [0.807, 0.7462], R: [-0.222, 0.733] }, BOOT: Record<W, P2> = { F: [0.823, 0.7445], R: [-0.222, 0.733] }
/** Curve of the check arm, per metre: enough to keep its free end inside the shut door, between skin and trim. */
const BEND = { F: 1.5, R: 3.4 }, ROD = { F: 0.052, R: 0.061 }

export function pillarParts() {
  const flat: THREE.BufferGeometry[] = [], bright: THREE.BufferGeometry[] = [], paint: THREE.BufferGeometry[] = []
  for (const w of ['F', 'R'] as const) {
    const S = STEEL_SPEC[w], px = S.pin, bx = BOLT[w], pad = PAD[w], [sx, sz] = STRAP[w], T = 0.0015
    const bolt = (r: number) => merge([turn([[r * 1.7, 0], [r * 1.7, 0.001], [r * 1.1, 0.002], [0, 0.002]], 12), new THREE.CylinderGeometry(r, r, 0.004, 6).rotateX(HP).translate(0, 0, 0.0035)])
    S.hinges.forEach((h, n) => {
      const pz = pinZ(w, h), P: P2[] = [[0, pz], ...LEAF[w][n]], side = (s: number): V3[] => P.map(([x, z], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [px + x - (s * T * (b[1] - a[1])) / l, 0, z + (s * T * (b[0] - a[0])) / l] }), high = P.map(([x]) => lerp(0.0095, 0.026, clamp((x - 0.016) / 0.022))), A = side(1), C = side(-1)
      paint.push(loft(A.map((p, i): V3[] => [[p[0], h - high[i], p[2]], [p[0], h + high[i], p[2]], [C[i][0], h + high[i], C[i][2]], [C[i][0], h - high[i], C[i][2]]])).toNonIndexed(), new THREE.CylinderGeometry(0.004, 0.004, 0.0185, 16).translate(px, h, pz))
      flat.push(new THREE.CylinderGeometry(0.003, 0.003, 0.05, 12).translate(px, h, pz)); for (const d of [-0.014, 0.014]) flat.push(bolt(0.0052).translate(bx, h + d, pad))
    })
    // check strap bracket
    paint.push(...[-1, 1].map(s => new THREE.BoxGeometry(0.012, 0.0025, 0.012).translate(sx, S.strap + s * 0.0075, sz)), new THREE.BoxGeometry(0.034, 0.036, 0.003).translate(bx, S.strap, pad - 0.0015), ...[-1, 1].map(s => new THREE.BoxGeometry(bx - sx, 0.0025, 0.008).translate((bx + sx) / 2, S.strap + s * 0.0075, (sz + pad) / 2 + 0.001)))
    flat.push(bolt(0.005).translate(bx + 0.007, S.strap, pad), new THREE.CylinderGeometry(0.003, 0.003, 0.02, 12).translate(sx, S.strap, sz))
    // striker, facing out of the car
    const [cx] = S.slot, cy = w === 'F' ? 0.672 : 0.8, z = sideZ(cx, cy) - 0.069, wire = new THREE.CatmullRomCurve3([[-0.0115, 0], [-0.0115, 0.028], [-0.0095, 0.0335], [-0.005, 0.0355], [0.005, 0.0355], [0.0095, 0.0335], [0.0115, 0.028], [0.0115, 0]].map(([x, d]) => new THREE.Vector3(cx + x, cy, z + d)), false, 'centripetal')
    bright.push(plate(shape(round([[-0.024, 0], [-0.011, -0.03], [0.011, -0.03], [0.024, 0], [0.011, 0.03], [-0.011, 0.03]], 0.011)), 0.003, 0.0009, 1).translate(cx, cy, z), new THREE.TubeGeometry(wire, 26, 0.0036, 8), ...[-0.0195, 0.0195].map(d => turn([[0.0064, 0], [0.006, 0.001], [0.0034, 0.0014], [0.0022, 0.0002], [0, 0.0002]], 14).translate(cx, cy + d, z + 0.003)))
  }
  return { flat: merge(flat), bright: merge(bright), paint: merge(paint) }
}

/** Where a point of the shut door stands once the door has swung by an angle. */
export function swung(w: W, a: number, p: V3): V3 {
  const [x, y, z] = AXIS[KEY[w]], t = LEAN[KEY[w]]
  return new THREE.Vector3(p[0] - x, p[1] - y, p[2] - z).applyAxisAngle(new THREE.Vector3(1, 0, 0), t).applyAxisAngle(new THREE.Vector3(0, 1, 0), a).applyAxisAngle(new THREE.Vector3(1, 0, 0), -t).add(new THREE.Vector3(x, y, z)).toArray()
}
const onWall = (w: W, y: number, depth: number, off = 0): V3 => { const x = edgeX(OUTLINE[w], y, 1, 0.017); return [x + off, y, sideZ(x, y) - depth] }

export function strapRod(w: W) {
  const L = ROD[w], bend = (q: THREE.BufferGeometry) => { const a = q.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, a.getZ(i) - BEND[w] * a.getX(i) ** 2); q.computeVertexNormals(); return q }
  return merge([bend(new THREE.BoxGeometry(L - 0.004, 0.009, 0.004, 10, 1, 1).translate(-(L - 0.004) / 2, 0, 0)), new THREE.CylinderGeometry(0.005, 0.005, 0.01, 16), bend(new THREE.BoxGeometry(0.006, 0.013, 0.008).translate(0.003 - L, 0, 0))])
}
export function strapPose(w: W, a: number) {
  const S = STEEL_SPEC[w], [sx, sz] = STRAP[w], s = swung(w, a, onWall(w, S.strap, S.strapIn)), far = Math.hypot(s[0] - sx, s[2] - sz)
  return { at: [sx, S.strap, sz] as V3, turn: Math.atan2(s[2] - sz, sx - s[0]) + Math.asin(Math.min(0.9, BEND[w] * far)), far } // the arm's curve, not its chord, passes through the box
}

/** The rear boot is flattened, to pass between the door's edge and the centre pillar. */
const RINGS = 50, ROUND = 12, FLAT = { F: 1, R: 0.55 }
export function bootShape() {
  const g = new THREE.BufferGeometry(), ix: number[] = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((RINGS + 1) * (ROUND + 1) * 3), 3))
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < ROUND; j++) { const a = i * (ROUND + 1) + j, b = a + ROUND + 1; ix.push(a, b, a + 1, b, b + 1, a + 1) }
  g.setIndex(ix); return g
}
/** PHOTO 2008: eight round pleats between a collar on the pillar and a wider round cup on the door. EST: sizes. The pleated boot leaves the pillar straight outwards and the door at right angles to its shut face, and flexes between them. */
export function bendBoot(g: THREE.BufferGeometry, w: W, a: number) {
  const S = STEEL_SPEC[w], [bx, bz] = BOOT[w], v = (p: V3) => new THREE.Vector3(...p), A = v([bx, S.boot, bz]), D = v(swung(w, a, onWall(w, S.boot, S.bootIn, 0.002))), D2 = v(swung(w, a, onWall(w, S.boot, S.bootIn, 0.022))), L = A.distanceTo(D)
  const c = new THREE.CubicBezierCurve3(A, A.clone().add(new THREE.Vector3(-0.38 * L, 0, (w === 'F' ? 0.1 : 0.3) * L)), D2.sub(D).normalize().multiplyScalar(0.4 * L).add(D), D), P = g.attributes.position, t = new THREE.Vector3(), up = new THREE.Vector3(), out = new THREE.Vector3(), q = new THREE.Vector3()
  for (let i = 0; i <= RINGS; i++) {
    const u = i / RINGS, r = u > 0.86 ? (w === 'F' ? 0.0142 : 0.0122) - 0.002 * ((u - 0.93) / 0.07) ** 2 : u < 0.08 ? 0.0125 : 0.0088 + 0.0034 * Math.sqrt(Math.abs(Math.sin(((u - 0.08) / 0.78) * Math.PI * 8))); c.getPoint(u, q); c.getTangent(u, t); out.crossVectors(t, up.set(0, 1, 0)).normalize(); up.crossVectors(out, t)
    for (let j = 0; j <= ROUND; j++) { const h = (j / ROUND) * Math.PI * 2, x = Math.cos(h) * r * FLAT[w], y = Math.sin(h) * r; P.setXYZ(i * (ROUND + 1) + j, q.x + out.x * x + up.x * y, q.y + out.y * x + up.y * y, q.z + out.z * x + up.z * y) }
  }
  P.needsUpdate = true; g.computeVertexNormals(); return g
}
