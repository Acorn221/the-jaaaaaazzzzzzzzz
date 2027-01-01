/**
 * Fuel flap, the painted pocket behind it, and the filler neck and cap. MANUAL (Honda, "Fuel Fill Door Replacement"): flap and pocket are
 * one assembly held by one screw at the rear edge; Honda's list of openers has no release for it, so it only pulls open by its finger scoop; the flap hangs on two curved arms joined by a plate; the neck stands a little towards the
 * rear; the cap has a ribbed rim, a straight grip and a key lock, and no strap is drawn. Depths, the drain and all small sizes are EST.
 * Everything is built flat, in a frame on the skin at the middle of the flap: x rearwards, y up, z outwards.
 */
import * as THREE from 'three'
import { FLAP, normalAt, offset, sideZ, toGeometry, type Mesh } from '../../geo/body'
import { lerp, loft, merge, plate, rbox, rrect, shape, ss, turn, type P2, type V3 } from './geom'

const V = (p: V3) => new THREE.Vector3(...p), PI = Math.PI
const onSkin = (x: number, y: number): V3 => [x, y, -sideZ(x, y)]
/** Middle of the opening. */
const MID: P2 = [-1.36, 0.9165]
/** Neck: from the end of the filler pipe (chassis/Underbody.tsx) to the pocket's floor. EST: it leans and the pocket is shallow so that both clear the boot's side trim. */
export const NECK = { end: [-1.352, 0.868, -0.668] as V3, floor: [-1.349, 0.905, -0.712] as V3 }
const LONG = V(NECK.floor).distanceTo(V(NECK.end)), OUT = V(NECK.floor).sub(V(NECK.end)).normalize()
/** Angle the flap swings through, EST from the manual's drawing. */
export const SWEEP = -1.72

export function buildFiller(flap: Mesh) {
  const o = V(onSkin(...MID)), n0 = normalAt(MID[0], MID[1], -o.z), N = V([n0[0], n0[1], -n0[2]]), up = V([0, 1, 0]).addScaledVector(N, -N.y).normalize(), back = up.clone().cross(N)
  const frame = new THREE.Matrix4().makeBasis(back, up, N).setPosition(o), home = frame.clone().invert(), axis = OUT.clone().transformDirection(home)
  const rim = FLAP.map(([x, y]) => V(onSkin(x, y)).applyMatrix4(home)), front = rim.reduce((a, b) => (b.x < a.x ? b : a))
  /** Hinge pin: ahead of the opening and under the skin, so that the flap's front edge swings clear of the paint. */
  const pin = new THREE.Vector3(front.x - 0.02, 0, front.z - 0.0125)
  const P = V(NECK.floor).applyMatrix4(home), DEEP = -P.z, k = DEEP / 0.06 // where the neck comes through the floor
  const turnTo = new THREE.Quaternion().setFromUnitVectors(V([0, 0, 1]), axis), square = (x: number, y: number, d: number) => new THREE.Vector3(x, y, d).applyQuaternion(turnTo).add(P) // square to the neck, which leans

  // pocket: rings that follow the opening inwards, widen under the front edge for the arms, and close on the neck
  const ring = (s: number, depth: number, toNeck = 0) => rim.map((q): V3 => {
    const under = ss(0.004, 0.013, depth) * ss(DEEP + 0.004, DEEP - 0.012, depth) * (q.x < -0.02 ? ss(0.045, 0.034, Math.abs(q.y)) : 0)
    let x = q.x * s, y = q.y * s, z = lerp(q.z, 0, ss(0.01, DEEP, depth)) - depth
    x = lerp(x, front.x - 0.0255, under * ss(-0.045, -0.07, q.x))
    const a = Math.atan2(q.y, q.x); const c = square(0.0272 * Math.cos(a), 0.0272 * Math.sin(a), 0.007 * toNeck); x = lerp(x, c.x, toNeck); y = lerp(y, c.y, toNeck); z = lerp(z, c.z, toNeck)
    return [x, y, z]
  })
  const pocket = loft([ring(1.07, 0.0035), ring(1.015, 0.0035), ring(0.995, 0.0042), ring(0.985, 0.006), ring(0.98, 0.011), ring(0.965, 0.0128), ring(0.945, 0.0134), ring(0.93, 0.015), ring(0.92, 0.021 * k), ring(0.9, 0.03 * k), ring(0.87, 0.041 * k), ring(0.82, 0.049 * k), ring(0.74, 0.0555 * k), ring(0.64, DEEP - 0.0005), ring(0.6, DEEP, 0.4), ring(0.6, DEEP, 0.75), ring(0.6, DEEP, 0.92), ring(0.6, DEEP, 1)])
  /** Dark strip in the shut line; hidden as soon as the flap moves. */
  const gap = loft([ring(1.05, 0.0026), ring(1.012, 0.0016), ring(0.955, 0.0016), ring(0.94, 0.0024)])

  const at = (g: THREE.BufferGeometry, d: number) => g.applyQuaternion(turnTo).translate(P.x + axis.x * d, P.y + axis.y * d, P.z + axis.z * d)
  const collar = at(turn([[0.0268, -0.004], [0.0285, 0.005], [0.0282, 0.0085], [0.0268, 0.0095], [0.0235, 0.009], [0.0222, 0.0075]], 64), 0)
  const neck = at(turn([[0.0155, -LONG], [0.0155, -0.022], [0.0215, -0.008], [0.0222, 0.0105], [0.0208, 0.0113], [0.0195, 0.0105], [0.0195, -0.007], [0.0135, -0.021], [0.0135, -LONG]], 64), 0)
  // cap: ribbed rim, stepped face, straight grip with the lock in its middle
  const R = 0.0365, ribs = 40, gear: P2[] = Array.from({ length: ribs * 8 }, (_, i) => { const a = (i / (ribs * 8)) * 2 * PI, r = R - 0.0011 * (0.5 + 0.5 * Math.cos(a * ribs)); return [r * Math.cos(a), r * Math.sin(a)] })
  const seat = 0.0125, grip = 0.35
  const cap = merge([
    at(plate(shape(gear), 0.0085, 0.0012, 3), seat),
    at(turn([[0.033, 0.008], [0.0325, 0.0098], [0.031, 0.0105], [0.0285, 0.0104], [0.027, 0.0095], [0.012, 0.0095], [0, 0.0095]], 72), seat),
    at(turn([[0.0255, 0.0005], [0.0255, -0.0015], [0.0188, -0.0015], [0.0185, -0.014], [0, -0.014]], 48), seat),
    at(rbox(0.055, 0.0145, 0.014, 0.0034).rotateZ(grip).translate(0, 0, 0.0135), seat),
    at(turn([[0.0112, 0.008], [0.0112, 0.0206], [0.0104, 0.0215], [0.0085, 0.0215]], 48), seat),
  ])
  const lock = merge([at(turn([[0.0086, 0.02], [0.0084, 0.0209], [0, 0.0209]], 40), seat)])
  const slot = at(rbox(0.0082, 0.0022, 0.0004, 0.0008).rotateZ(grip + PI / 2).translate(0, 0, 0.02115), seat)

  // on the pocket's rear wall: screw plate and catch pin; at its lowest point the drain
  const rear = rim.reduce((a, b) => (b.x > a.x ? b : a)), wall = (y: number, d: number): V3 => [rear.x * 0.9 - 0.001, y, rear.z * 0.8 - d]
  const face = (g: THREE.BufferGeometry, p: V3) => g.rotateY(-PI / 2 + 0.35).translate(...p)
  const screwAt = wall(-0.022, 0.024), pinAt = wall(0.012, 0.021)
  const screw = merge([face(turn([[0.0042, 0], [0.0042, 0.001], [0.0034, 0.0022], [0.0014, 0.0027], [0, 0.0027]], 28), screwAt), face(turn([[0.0066, -0.002], [0.0066, 0.0002], [0.004, 0.0004]], 32), screwAt)])
  const catchPin = merge([face(turn([[0.0032, -0.004], [0.0032, 0.005], [0.0024, 0.0065], [0, 0.0068]], 28), pinAt)])
  const plug = face(turn([[0.0075, -0.004], [0.0075, 0.0012], [0.0065, 0.002], [0.0032, 0.002]], 32), pinAt)
  const low = rim.reduce((a, b, i) => (b.y < rim[a].y ? i : a), 0), wa = ring(0.87, 0.041 * k)[low], wb = ring(0.82, 0.049 * k)[low], tilt = -Math.atan2(wa[2] - wb[2], wb[1] - wa[1]) // set square on the wall between two of its rings
  const D: V3 = [(wa[0] + wb[0]) / 2, (wa[1] + wb[1]) / 2 - 0.0004 * Math.sin(tilt), (wa[2] + wb[2]) / 2 + 0.0004 * Math.cos(tilt)]
  const drain = turn([[0.0055, -0.001], [0.0055, 0.0009], [0.0046, 0.0014], [0.0036, 0.0009], [0.0034, -0.004]], 28).rotateX(tilt).translate(...D), drainHole = turn([[0.0036, 0.0002], [0, 0.0002]], 24).rotateX(tilt).translate(...D)
  const drainPipe = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(D), V([D[0], D[1] - 0.004, D[2] - 0.007]), V([D[0], D[1] - 0.02, D[2] - 0.01]), V([D[0] + 0.004, D[1] - 0.075, D[2] - 0.012])]), 24, 0.0045, 12)

  // flap, in the same frame
  const local = (m: Mesh) => { const g = toGeometry(m).applyMatrix4(home); return g }
  const skin = local(flap), inner = local(offset(flap, -0.0035))
  const hem = (() => { // rolled edge between the two skins
    const f = rim.map(q => { const k = 1 - 0.0029 / Math.hypot(q.x, q.y); return V([q.x * k, q.y * k, q.z]) })
    return loft([0.0009, 0.0018, 0.0034, 0.0046, 0.0046].map((d, i) => f.map((q): V3 => { const k = i === 4 ? 0.965 : i === 3 ? 0.995 : 1; return [q.x * k, q.y * k, q.z - d] })))
  })()
  // arms: arcs about the pin, so they pass round the edge of the opening as the flap swings
  const rA = 0.0295, arc: P2[] = [[pin.x + 0.048, front.z - 0.0062], [pin.x + 0.036, front.z - 0.0072], ...Array.from({ length: 15 }, (_, i): P2 => { const a = -0.02 - (i / 14) * 1.42; return [pin.x + rA * Math.cos(a), pin.z + rA * Math.sin(a)] }), [pin.x - 0.002, pin.z - 0.019], [pin.x - 0.002, pin.z]]
  const band = (c: P2[], t: number) => { const L: P2[] = [], Q: P2[] = []; c.forEach((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * t, ny = ((b[0] - a[0]) / l) * t; L.push([p[0] + nx, p[1] + ny]); Q.unshift([p[0] - nx, p[1] - ny]) }); return shape([...L, ...Q]) }
  const flat = (s: THREE.Shape, w: number, y: number) => plate(s, w, 0.0006).translate(0, 0, -w / 2).rotateX(PI / 2).translate(0, y, 0)
  const pinY = 0.02
  const arms = merge([flat(band(arc, 0.0018), 0.009, pinY), flat(band(arc, 0.0018), 0.009, -pinY), flat(band(arc.slice(5, 14), 0.0011), pinY * 2 - 0.006, 0), flat(band([[pin.x + 0.028, front.z - 0.0058], [pin.x + 0.054, front.z - 0.0058]], 0.0013), 0.056, 0),
    turn([[0.0042, -pinY - 0.006], [0.0042, pinY + 0.006]], 24).rotateX(PI / 2).translate(pin.x, 0, pin.z)])
  const rod = turn([[0, -pinY - 0.014], [0.0022, -pinY - 0.014], [0.0022, pinY + 0.014], [0, pinY + 0.014]], 20).rotateX(PI / 2).translate(pin.x, 0, pin.z)
  // catch bracket inside the rear edge
  const hook = merge([rbox(0.003, 0.016, 0.014, 0.0012).translate(rear.x * 0.8, 0.0125, rear.z * 0.8 - 0.012), rbox(0.011, 0.0025, 0.012, 0.001).translate(rear.x * 0.8 - 0.005, 0.0197, rear.z * 0.8 - 0.01), rbox(0.011, 0.0025, 0.012, 0.001).translate(rear.x * 0.8 - 0.005, 0.0053, rear.z * 0.8 - 0.01)])
  return { frame, pin, pocket, gap, collar, neck, cap, lock, slot, screw, catchPin, plug, drain, drainHole, drainPipe, skin, inner, hem, arms, rod, hook }
}
