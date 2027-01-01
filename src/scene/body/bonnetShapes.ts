import * as THREE from 'three'
import { cut, emboss, FIELDS, flange, join, normalAt, noseX, offset, polySD, round, topY, toGeometry, type Mesh } from '../../geo/body'
import { facing, merge, rbox, ss, turn, type P2, type V3 } from './geom'
import { bonnetArm } from './bonnetArm'
import { COWL, MARK } from './marks'
import { HOLE } from './stay'

/* Underside, DRAWING: the manual's "Hood Insulator" and "Hood Seal": a stamped frame with four arched pockets, two shallow panels either side of
   a ribbed bracket that carries the striker, a flat folded seal on ten clips along the front edge, and a pad moulded into the outer pockets on
   clips. "Hood Adjustment": rubber edge cushions at the front corners. Layout is read off those drawings by eye; depths and clip sizes are EST. */
const POCKETS: P2[][] = [[[0.03, 1.12], [0.29, 1.08], [0.27, 1.44], [0.21, 1.5], [0.1, 1.5], [0.05, 1.45]], [[0.34, 1.07], [0.56, 0.98], [0.5, 1.33], [0.44, 1.39], [0.36, 1.4], [0.32, 1.35]]].map(p => round(p as P2[], 0.05))
/** Middle of the striker's bar when shut: just under the hook of the lock (bay/front.ts). */
const STRIKER_Y = 0.7155
const FRONT = round([[0.09, 1.6], [0.33, 1.56], [0.29, 1.68], [0.09, 1.72]], 0.025), PADCLIPS: P2[] = [[0.53, 1.41], [0.3, 1.45], [0.53, 1.27], [0.19, 1.26], [0, 1.3]], SEALCLIPS = [0, 0.11, 0.22, 0.34, 0.4]

/** Made from the finished bonnet panel, by bonnet.worker.ts. */
export function bonnetUnder(bonnet: Mesh) {
  // the stampings are drawn for a bonnet from 1.21 to 1.85 m and scaled to where its back edge really is
  const nose = noseX(0.68, 0), k = 0.64 / (nose - MARK.bonnetBack), U = (x: number) => 1.21 + (x - MARK.bonnetBack) * k, X = (u: number) => MARK.bonnetBack + (u - 1.21) / k
  const crease = (m: Mesh, f: (x: number, y: number, z: number) => number, at: number[]) => at.reduce((q, l) => { const c = cut(q, (x, y, z) => f(x, y, z) - l); return join(c.inside, c.outside) }, m)
  const deep = (list: P2[][]) => (x: number, _y: number, z: number) => Math.min(...list.map(q => polySD(q, Math.abs(z), U(x))))
  const all = deep([...POCKETS, FRONT]), outer = deep([POCKETS[1]]), RAMP = [-0.014, -0.0095, -0.004, 0.001, 0.006], press = (f: typeof all, d: number) => (x: number, y: number, z: number) => d * ss(0.006, -0.014, f(x, y, z))
  // the bracket is a raised pan with a rib down each side, from the pad to the seal; the seal is a flat strip behind the front edge
  const lip = (z: number) => noseX(0.7 + 0.12 * z * z, z) - 0.045, end = lip(0), pan = (x: number, z: number) => ss(X(1.5), X(1.53), x) * ss(end - 0.016, end - 0.032, x)
  // PHOTO (r54 and a white car, bonnet up): the rear edge is a thin hem; the frame comes down from it in two steps. Widths of the steps EST
  const back = Array.from({ length: 67 }, (_, i) => { const z = i / 100; let x = COWL.step - 0.4 * z * z; while (x < 1.4 && FIELDS.bonnet(x, topY(x, z), z) > 0.0035) x += 0.001; return x })
  const behind = (x: number, _y: number, z: number) => { const a = Math.min(65.99, Math.abs(z) * 100), i = Math.floor(a), run = back[i + 1] - back[i]; return (x + 0.0065 - back[i] - run * (a - i)) / Math.hypot(1, run * 100) }
  // the same along both sides: a flat flange, then the wall that the stay hooks through
  const beside = (x: number, y: number, z: number) => -FIELDS.bonnet(x, y, z), flat = (x: number) => ss(1.215, 1.24, x) * ss(1.62, 1.56, x)
  const hem = (x: number, y: number, z: number) => { const e = behind(x, y, z), f = Math.abs(z) > 0.45 ? flat(x) : 0; return Math.max(0.02 - 0.01 * ss(0.004, 0.008, e) - 0.01 * ss(0.011, 0.016, e), f ? 0.02 * f * ss(0.027, 0.022, beside(x, y, z)) : 0) }
  const inner = emboss(crease(crease(crease(crease(offset(bonnet, -0.024), behind, [0.004, 0.006, 0.008, 0.011, 0.0135, 0.016]), beside, [0.022, 0.0235, 0.0255, 0.027]), all, RAMP), (_x, _y, z) => Math.abs(z), [0.028, 0.033, 0.038, 0.043, 0.05]), (x, y, z) => { const a = Math.abs(z); const h = hem(x, y, z); return h + press(all, 0.012)(x, y, z) * (1 - h / 0.02) - pan(x, z) * (0.004 * ss(0.05, 0.043, a) + 0.007 * ss(0.028, 0.033, a) * ss(0.043, 0.038, a)) })
  const rim = flange(bonnet, 0.024, true); rim.p = rim.p.slice(); for (let i = 0; i < rim.p.length; i += 3) { const [x, y, z] = [rim.p[i], rim.p[i + 1], rim.p[i + 2]]; if (topY(x, z) - y > 0.012) { const h = hem(x, y, z), n = normalAt(x, topY(x, z), z); for (let k = 0; k < 3; k++) rim.p[i + k] += n[k] * h } }
  const strap = cut(offset(bonnet, -0.0295), (x, y, z) => (Math.abs(z) > 0.5 ? 1 : Math.max(Math.abs(x - lip(z)) - 0.014, Math.abs(z) - 0.47))).inside
  // front edge of the pad: a wave that runs forward beside the bracket and dips in the middle
  const front = (z: number) => { const a = Math.abs(z); return 1.505 + 0.045 * ss(0.05, 0.22, a) - 0.1 * ss(0.3, 0.56, a) }, edge = (x: number, y: number, z: number) => Math.max(FIELDS.bonnet(x, y, z) + 0.05, (U(x) - front(z)) / k)
  const pad = emboss(crease(cut(offset(bonnet, -0.029), edge).inside, outer, RAMP), press(outer, 0.01))
  const under = (x: number, z: number, d: number): { p: V3; n: V3 } => { const y = topY(x, z), n = normalAt(x, y, z); return { p: [x - n[0] * d, y - n[1] * d, z - n[2] * d], n: [-n[0], -n[1], -n[2]] } }
  const stand = (q: THREE.BufferGeometry, x: number, z: number, d: number) => { const u = under(x, z, d); return q.applyQuaternion(facing(u.n)).translate(...u.p) }
  const button = (r: number) => turn([[0, 0.003], [r * 0.6, 0.0027], [r, 0.0008], [r, 0]], 18), both = [-1, 1]
  const lx = 1.735 /* over the lock, bay/front.ts */, ly = topY(lx, 0) - 0.03
  const hinge = bonnetArm()
  return {
    inner: merge([toGeometry(inner), hinge.arm]), rim: toGeometry(rim), pad: toGeometry(pad), padRim: toGeometry(flange(pad, -0.006, true)),
    seal: merge([toGeometry(strap), toGeometry(flange(strap, -0.0055, true)), ...both.map(s => stand(turn([[0, 0], [0.009, 0], [0.009, 0.012], [0.007, 0.016], [0, 0.016]], 20), X(1.66), s * 0.47, 0.024))]),
    clips: merge([turn([[0, 0.0006], [0.0052, 0.0006], [0.0052, 0.0012], [0.0074, 0.0012], [0.0078, 0]], 22).applyQuaternion(facing([0, 0, -1])).translate(HOLE.x, topY(HOLE.x, -HOLE.z) - HOLE.h, HOLE.z - 0.001), ...both.flatMap(s => PADCLIPS.map(([z, u]) => stand(button(0.011), X(u), s * z, 0.0285 + 0.0002))), ...both.flatMap(s => SEALCLIPS.map(z => { return stand(button(0.007), lip(z), s * z, 0.0293) }))]),
    striker: merge([hinge.bolts, rbox(0.05, 0.004, 0.05, 0.001).translate(lx - 0.005, ly - 0.0005, 0), new THREE.TorusGeometry(0.014, 0.004, 10, 24, Math.PI).rotateZ(Math.PI).translate(lx, STRIKER_Y + 0.014, 0), ...both.map(s => new THREE.CylinderGeometry(0.004, 0.004, ly - STRIKER_Y - 0.014, 10).translate(lx + s * 0.014, (ly + STRIKER_Y + 0.014) / 2, 0))]),
  }
}
