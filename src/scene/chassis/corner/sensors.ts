import * as THREE from 'three'
import { CAR } from '../../../data/spec'
import { bevelled, cyl, latheZ, merge, rbox, tube, type V3 } from '../geo'
import { LEAD, LEAD_R } from './hose'

import { PIVOT, RW } from './kin'

/**
 * The four wheel speed sensors, their magnetic rings and leads. Right side; the left is its mirror image.
 * MANUAL  Honda workshop manual for this body (2002 on): magnetic encoder front and rear, 0.5 to 1.5 mm air gap, one 6 mm bolt; the front encoder is a brown ring in the wheel bearing, on the knuckle side.
 * DRAWING its pages SAA2E06D106...KBAD01 and 02 (the rear one has drum brakes): how the leads run, two sleeves with a free loop between them at each wheel, holders, a grommet in the body.
 * PHOTO   rear leads 57470- and 57475-SAA-003 as sold by Bremi and Japanparts: blade and eye with a brass bush, stiff channel, holders, tapered sleeves, round grommet, orange plug with a dark red clip.
 * EST: every place to a centimetre or two, all sizes not named above, the front sensor's shape (taken to be like the rear one) and the front plug.
 */
const PI = Math.PI, R = LEAD.radius, X = new THREE.Vector3(1, 0, 0), UP = new THREE.Vector3(0, 1, 0)
type G = THREE.BufferGeometry
const v = (p: V3) => new THREE.Vector3(...p), a3 = (p: THREE.Vector3): V3 => [p.x, p.y, p.z]
/** Turns a shape built along +y so that it points along `d`, and puts its origin at `p` */
const along = (g: G, p: V3 | THREE.Vector3, d: V3 | THREE.Vector3) => { const q = Array.isArray(p) ? v(p) : p, t = Array.isArray(d) ? v(d) : d.clone(); return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, t.normalize())).translate(q.x, q.y, q.z) }
/** Middle of the gap between magnetic ring and blade: 1 mm, inside the manual's 0.5 to 1.5 mm */
const GAP = 0.001
const m6 = () => merge([cyl(0.0068, 0.0014, 22).translate(0, 0.0007, 0), cyl(0.0052, 0.0052, 6).translate(0, 0.004, 0), cyl(0.0028, 0.016, 12).translate(0, -0.008, 0)])

/** Tapered rubber sleeve that ends at `p`, where the free loop starts along `d`, with the collar that a holder grips */
const sleeve = (p: THREE.Vector3, d: THREE.Vector3) => along(merge([cyl(0.0056, 0.024, 16, 0.0036).translate(0, -0.012, 0), cyl(0.0062, 0.014, 16).translate(0, -0.031, 0), ...[-0.0385, -0.0235].map(y => cyl(0.0076, 0.002, 18).translate(0, y, 0))]), p, d)
/** Open clip round a sleeve's collar, `out` pointing to what it is fixed to */
function grip(p: THREE.Vector3, d: THREE.Vector3, out: V3, reach: number) {
  const c = p.clone().addScaledVector(d, -0.031), o = v(out); o.addScaledVector(d, -o.dot(d)).normalize()
  const m = new THREE.Matrix4().makeBasis(o, d.clone(), new THREE.Vector3().crossVectors(o, d)).setPosition(c)
  return merge([rbox(0.003, 0.012, 0.018, 0.0008, 1).translate(0.0078, 0, 0), ...[-1, 1].map(s => rbox(0.013, 0.012, 0.0024, 0.0008, 1).translate(0.0022, 0, s * 0.0078)), rbox(reach - 0.0075, 0.011, 0.007, 0.001, 1).translate(0.0075 + (reach - 0.0075) / 2, 0, 0)]).applyMatrix4(m)
}
/** Disc of rubber that closes the hole in the body; +y is the inside */
const grommet = () => merge([cyl(0.0145, 0.003, 28, 0.0135).translate(0, -0.0025, 0), cyl(0.0112, 0.004, 28).translate(0, 0.0008, 0), cyl(0.0128, 0.0022, 28, 0.0118).translate(0, 0.0038, 0), cyl(0.0052, 0.012, 16, 0.0036).translate(0, -0.0095, 0)])
/** Two-pin plug, the sensor's half: it starts at its wires and opens along +y; the mouth is 12.9 x 9.6 mm and 10 mm deep, for the harness's half, with a slot for its catch. Sizes scaled on the photo's 5.6 mm lead */
const plug = () => ({
  body: merge([rbox(0.0135, 0.0135, 0.0105, 0.0012, 2).translate(0, 0.007, 0), ...[-1, 1].flatMap(k => [rbox(0.0013, 0.0112, 0.0122, 0.0005, 1).translate(k * 0.0071, 0.0184, 0), ...(k < 0 ? [rbox(0.0155, 0.0112, 0.0013, 0.0005, 1).translate(0, 0.0184, -0.00545)] : [-1, 1].map(q => rbox(0.0049, 0.0112, 0.0013, 0.0005, 1).translate(q * 0.0053, 0.0184, 0.00545)))]), rbox(0.006, 0.0075, 0.003, 0.0008, 1).translate(0, 0.0095, 0.0062)]),
  clip: merge([rbox(0.0165, 0.004, 0.005, 0.0008, 1).translate(0, 0.0125, -0.005), cyl(0.003, 0.004, 12).rotateX(PI / 2).translate(0, 0.0125, -0.0085)]),
})

/** Open snap hook, `w` wide along x, back on z = 0, opening upwards beside the channel */
const HOOK = -1
const hook = (w: number) => { const g = bevelled(([[0, -0.0035], [0.0092, -0.0035], [0.0108, -0.0018], [0.0108, 0.0066], [0.0094, 0.0084], [0.0076, 0.0058], [0.0084, 0.0044], [0.0084, 0.0006], [0.007, -0.0008], [0.0038, -0.0008], [0.0024, 0.0006], [0.0024, 0.0044], [0.0032, 0.0058], [0.0014, 0.0084], [0, 0.0066]] as [number, number][]).map(([a, y]) => [HOOK * a, y]), w - 0.0008, 0.0004); g.computeBoundingBox(); const c = g.boundingBox!.getCenter(new THREE.Vector3()).z; return g.translate(0, 0, -c).rotateY(-PI / 2) }
/** Smooth magnetic ring: thin rubber face on a steel carrier; no teeth. `z` is the face, `s` the side it looks to */
const encoder = (r0: number, r1: number, z: number, s: number) => ({ face: latheZ(s > 0 ? [[r0, z - 0.001], [r0, z], [r1, z], [r1, z - 0.001]] : [[r1, z + 0.001], [r1, z], [r0, z], [r0, z + 0.001]], 72), carrier: latheZ(s > 0 ? [[r1, z - 0.0002], [r1 + 0.0007, z - 0.0002], [r1 + 0.0007, z - 0.005]] : [[r1 + 0.0007, z + 0.005], [r1 + 0.0007, z + 0.0002], [r1, z + 0.0002]], 72) })

/** Bearing's inner end in wheel axes (corner/geo.ts, `bearing`), and the ring in it */
const F_FACE = -0.0089, F_AT = 2.12, F_Z = F_FACE - GAP
/** Inner end of the rear hub's barrel (corner/geo.ts, `hub`) */
const R_FACE = -0.0465
export const ENCODER = { front: { r: [0.0272, 0.0345], z: F_FACE }, rear: { r: [0.0298, 0.0392], z: R_FACE } } as const

/** Front plug: where its wires go in, and the direction in which it opens. Body axes */
const PLUG_F: V3 = [1.378, 0.655, 0.5325], PLUG_F_OUT = a3(v([0.044, -0.003, 0.016]).normalize()), PLUG_L = 0.024
const ROLL_R = -PI / 2, PLUG_R: V3 = [-0.972, 0.4465, 0.597], PLUG_R_OUT: V3 = [1, 0, 0]
/** Where the car's harness meets the sensors' plugs (right side; mirror z for the left): the open end of each plug and the direction in which it opens. Body axes */
export const SENSOR_PLUGS = { front: { at: a3(v(PLUG_F).addScaledVector(v(PLUG_F_OUT), PLUG_L)), dir: PLUG_F_OUT }, rear: { at: a3(v(PLUG_R).addScaledVector(v(PLUG_R_OUT), PLUG_L)), dir: PLUG_R_OUT } }

export function buildSensors() {
  // ----- front, in wheel axes: built standing on the axle along +y, then turned to its place -----
  const turn = (g: G) => g.rotateZ(F_AT - PI / 2), tail = new THREE.Vector3(-0.003, 0.0735, -0.0255).applyAxisAngle(new THREE.Vector3(0, 0, 1), F_AT - PI / 2)
  const fBody = turn(merge([rbox(0.0076, 0.02, 0.0072, 0.0012, 2).translate(0, 0.0395, F_Z - 0.0036), along(cyl(0.0062, 0.018, 18), [0, 0.053, -0.0172], [0, 1, -0.28]),
    bevelled([[-0.0085, -0.0085], [0.004, -0.0085], [0.02, -0.0055], [0.0225, 0], [0.02, 0.0055], [0.004, 0.0085], [-0.0085, 0.0085]], 0.0045, 0.0008).rotateX(-PI / 2).translate(0, 0.0603, -0.0196), along(cyl(0.0056, 0.012, 16, 0.0042), [-0.002, 0.0685, -0.022], [-0.2, 1, -0.6])]))
  const fBoss = turn(merge([rbox(0.017, 0.006, 0.013, 0.0025).translate(0, 0.0572, -0.0196), cyl(0.0062, 0.008, 20).translate(0.0155, 0.0562, -0.0196)]))
  const fBush = turn(cyl(0.0046, 0.0052, 20).translate(0.0155, 0.0628, -0.0196)), fBolt = turn(m6().translate(0.0155, 0.0654, -0.0196))
  const S = LEAD.start, D = LEAD.out, back = (d: number, p = S, q = D): V3 => a3(p.clone().addScaledVector(q, -d))
  const fLead = tube([a3(tail), [-0.056, 0.078, -0.036], [-0.074, 0.094, -0.05], back(0.045), back(0.025), a3(S)], R, 56, 8)
  // ----- front, body side, body axes: down out of its sleeve, round, and up the wall to the grommet -----
  // PHOTO (kolesa m_12): an orange plug lies on the arch ahead of the strut tower, taken to be this one. DRAWING: the hole is high in the wall beside the strut. So the lead goes round the front of the tower; the 1150 mm listed for it fits.
  const E = LEAD.end, B = LEAD.back, gf: V3 = [1.2, 0.6, 0.4585], fg = v([0, 0.1, -1]).normalize()
  const pf = { at: PLUG_F, dir: PLUG_F_OUT }
  const fUp = tube([a3(E), back(0.03, E, B), back(0.044, E, B), [E.x + 0.021, E.y - 0.053, 0.494], [E.x + 0.036, E.y - 0.046, 0.4945], [E.x + 0.045, E.y - 0.022, 0.4915], [E.x + 0.047, 0.508, 0.4835], [E.x + 0.048, 0.529, 0.4668], [1.196, 0.56, 0.4637], [1.199, 0.588, 0.472], [gf[0], gf[1], 0.468], [gf[0], gf[1] + 0.0015, 0.445], [1.2005, 0.605, 0.424], [1.206, 0.611, 0.4135], [1.225, 0.616, 0.4115], [1.262, 0.622, 0.4125], [1.288, 0.628, 0.43], [1.312, 0.636, 0.468], [1.328, 0.646, 0.502], [1.343, 0.6575, 0.515], [1.361, 0.6585, 0.526], pf.at], R, 210, 8)
  const wall = (x: number, y: number) => merge([rbox(0.012, 0.009, 0.0085, 0.0015, 1).translate(x, y, 0.4625), rbox(0.008, 0.016, 0.0018, 0.0006, 1).translate(x, y, 0.4572)])
  const fClips = merge([wall(E.x + 0.048, 0.532), wall(1.1955, 0.556)])
  // ----- rear sensor, wheel axes: pushed outwards through the hub's plate, its blade facing the ring on the hub's inner end -----
  const x0 = 0.004, y0 = 0.0408, yf = 0.0492, rBody = merge([rbox(0.0078, 0.0148, 0.021, 0.0012, 2).translate(x0, y0 + 0.0015, R_FACE - GAP - 0.0105),
    bevelled([[-0.0082, -0.0082], [0.004, -0.0085], [0.0185, -0.0055], [0.021, 0], [0.0185, 0.0055], [0.004, 0.0085], [-0.0082, 0.0085]], 0.0045, 0.0008).translate(x0, yf, -0.0752), rbox(0.0135, 0.0125, 0.013, 0.0025, 2).translate(x0, yf, -0.0805), along(cyl(0.0048, 0.012, 16, 0.0036), [x0 - 0.001, yf + 0.0085, -0.0815], [0.3, 1, -0.1])])
  const rBush = cyl(0.0046, 0.0052, 20).rotateX(PI / 2).translate(x0 + 0.0145, yf, -0.0729), rBolt = along(m6(), [x0 + 0.0145, yf, -0.0755], [0, 0, -1])
  // lug at the top of the hub's plate that the bolt goes into (KBAD02 shows one there)
  const rBoss = merge([cyl(0.0085, 0.0095, 24).rotateX(PI / 2).translate(x0 + 0.0145, yf, -0.06575), rbox(0.024, 0.014, 0.0095, 0.002).translate(x0 + 0.008, yf - 0.005, -0.06575)])
  // ----- rear lead on the arm, arm axes -----
  const hx = CAR.rearX - PIVOT[0], hy = RW[1] - PIVOT[1], hz = CAR.trackR / 2 - PIVOT[2], T = LEAD_R.start, TD = LEAD_R.out
  const rLead = tube([[hx + x0 + 0.0003, hy + yf + 0.0125, hz - 0.082], [hx + x0 + 0.006, hy + yf + 0.0195, hz - 0.0835], [hx + x0 + 0.018, hy + yf + 0.0235, hz - 0.085], [hx + 0.037, hy + 0.0635, 0.0503], [-0.308, 0.0585, 0.048], [-0.285, 0.0605, 0.038], [-0.265, 0.0605, 0.031], [-0.2, 0.0675, 0.0285], [-0.15, 0.0705, 0.0275], back(0.046, T, TD), back(0.025, T, TD), a3(T)], R, 110, 8)
  // stiff channel that carries the lead along the top of the arm, open upwards, with a holder at each end
  const run: V3[] = [[-0.262, 0.0573, 0.0305], [-0.2, 0.0643, 0.0285], [-0.152, 0.0672, 0.0275]], stick = (p: V3, q: V3, w: number, h: number, dy: number, dz: number) => { const c = v(p).add(v(q)).multiplyScalar(0.5), d = v(q).sub(v(p)); return rbox(d.length() + 0.002, h, w, 0.0005, 1).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(X, d.normalize())).translate(c.x, c.y + dy, c.z + dz) }
  const channel = merge([...run.slice(1).flatMap((q, i) => [stick(run[i], q, 0.0092, 0.0014, -0.0006, 0), ...[-1, 1].map(s => stick(run[i], q, 0.0014, 0.0068, 0.0024, s * 0.0042))]),
    ...[run[0], run[2]].map(p => merge([rbox(0.013, 0.0085, 0.0115, 0.001, 1).translate(p[0], p[1] + 0.002, p[2]), rbox(0.01, 0.004, 0.009, 0.0008, 1).translate(p[0], p[1] - 0.0045, p[2])])),
    // PHOTO (57470-, 57475-SAA-003): a square open holder at the sensor's end, two open hooks side by side at the other. EST: which way they open and what they grip
    hook(0.0095).translate(run[0][0], run[0][1] + 0.0035, run[0][2] + HOOK * 0.0052), ...[-0.0045, 0.0045].map(d => hook(0.0032).translate(run[2][0] + d - 0.002, run[2][1] + 0.0035, run[2][2] + HOOK * 0.0052))])
  // ----- rear, body side, body axes: back from the sleeve to the grommet in the floor, plug just above it -----
  const E2 = LEAD_R.end, B2 = LEAD_R.back, gr: V3 = [-0.985, 0.4245, 0.597], pr = { at: PLUG_R, dir: PLUG_R_OUT }
  const rUp = tube([a3(E2), back(0.03, E2, B2), back(0.044, E2, B2), [gr[0] - 0.0005, 0.4095, gr[2] - 0.001], gr, [gr[0] - 0.001, 0.438, gr[2]], [gr[0] + 0.003, 0.4455, gr[2]], pr.at], R, 70, 8)
  const pl = [plug(), plug()]; for (const g of Object.values(pl[1])) g.rotateY(ROLL_R) // catch upwards
  const put = (g: G, p: { at: V3; dir: V3 }) => along(g, p.at, p.dir)
  const ef = encoder(ENCODER.front.r[0], ENCODER.front.r[1], F_FACE, -1), er = encoder(ENCODER.rear.r[0], ENCODER.rear.r[1], R_FACE, -1)
  return {
    front: { body: fBody, boss: fBoss, bush: fBush, bolt: fBolt, lead: merge([fLead, sleeve(S, D)]), grip: grip(S, D, [0.055 + S.x + 0.02, 0, -0.02], 0.02), ring: ef.face, carrier: ef.carrier },
    frontBody: { lead: merge([fUp, sleeve(E, B), along(grommet(), gf, fg)]), clips: merge([fClips, grip(E, B, [0, 0, -1], E.z - 0.4565)]), plug: put(pl[0].body, pf), clip: put(pl[0].clip, pf) },
    rear: { boss: rBoss, body: rBody, bush: rBush, bolt: rBolt, ring: er.face, carrier: er.carrier },
    rearArm: { lead: merge([rLead, sleeve(T, TD)]), channel: merge([channel, grip(T, TD, [0, -1, 0], 0.0115)]) },
    rearBody: { lead: merge([rUp, sleeve(E2, B2), along(grommet(), gr, [0, 1, 0])]), clips: grip(E2, B2, [0, 1, 0], 0.424 - E2.y), plug: put(pl[1].body, pr), clip: put(pl[1].clip, pr) },
  }
}
