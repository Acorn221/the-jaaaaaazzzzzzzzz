/**
 * Suspension geometry and linkage solver. Everything is worked out for the right side (z > 0); the left is its mirror image.
 * CHART   = Honda workshop manual, Frame Repair Chart (SAA2E00J201...LEAT00): x and z printed on the page.
 * MANUAL  = other printed figure in the workshop manual. DRAWING = scaled off one of its drawings. EST = judged.
 */
import * as THREE from 'three'
import { CAR } from '../../../data/spec'
import { CHART_BASE as BASE, DROP, HUB_Y } from '../ride'

export { HUB_Y }
export type V3 = [number, number, number]
/**
 * The chart measures from a vertical line and a horizontal base line. The front line is taken as the front axle: the rear wheel
 * arch then centres 2450 mm behind it, which is the wheelbase. The height of the base line is not printed; see ride.ts. It leaves
 * the subframe's bolts level with the lower arm and the rear pivot about level with the hub.
 */
const X = (mm: number) => CAR.frontX - mm / 1000
export const W: V3 = [CAR.frontX, HUB_Y, CAR.trackF / 2]
/** Centre of the front damper mounting: 30 behind the line, 1092 apart (CHART); height scaled off the side view (DRAWING) */
export const TOP: V3 = [X(30), BASE + 0.592, 1.092 / 2]
/** Damper axis: leans in 8 deg 27 min and back 3 deg 31 min (CHART) */
const LEAN = Math.tan((8.45 * Math.PI) / 180), RAKE = Math.tan((3.517 * Math.PI) / 180)
export const strutPoint = (y: number): V3 => [TOP[0] + (TOP[1] - y) * RAKE, y, TOP[2] + (TOP[1] - y) * LEAN]
/** Foot of the damper tube, where it is clamped to the knuckle */
export const FOOT_Y = 0.385 - DROP
/** Lower ball joint. x gives the 2 deg 10 min caster (MANUAL) against the damper top; y and z EST. OPEN: a photo of a 2007 US automatic from below puts the joint at x 1.256 (about 12 mm either way), 36 mm ahead of the 1.220 that the caster gives. The manual's angle is kept until something settles it */
const BALL_Y = 0.185 - DROP
export const BALL: V3 = [TOP[0] + (TOP[1] - BALL_Y) * Math.tan((2.1667 * Math.PI) / 180), BALL_Y, 0.662]
/** Lower arm bushes, front and rear. x and z PHOTO (as RACK below: front 1.213, 0.363; rear 0.940, 0.333, about 12 mm either way), the front one 10 mm further out than the photo has it, for the arm's LISTING of 290 mm from bush to ball (CTR CQ0065R); y DRAWING (subframe page J201707, scaled on its body bolts and the chart: 0.187 to 0.203). The rear bush is at its photo place, and at 0.1985 its housing clears the side rail. It lies along the car in a bracket of its own, whose bolt into the body is the frame chart's unnamed point f2. */
export const ARM: V3 = [1.21, 0.2025, 0.373], ARM_REAR: V3 = [0.94, 0.1985, 0.333]
/**
 * Rack end joint, and the track rod end on the knuckle: one set, found by search inside these limits, so that the rod clears the side rail, full lock gives the manual's 38 and 34 degrees and toe hardly changes over the travel: 0.06 degrees in at 70 mm of bump, 0.21 in at 70 of rebound. Honda describes a little toe-out in bump and slight toe-in on rebound, without figures (2001 Fit press information). OPEN: here bump gives a trace of toe-in instead, 0.06 degrees at 70 mm.
 * x of both PHOTO (underside of a 2007 US automatic, NHTSA test 5664, photo 26; camera fitted on the frame chart's holes): rack 1.063 +-0.012, rod end 1.097 to 1.112.
 * Rod length LISTING: 210 mm inner rod and 179 mm end, 345 to 370 mm between joints for 20 to 45 mm of thread; so the inner joint is inside the bellows.
 * Rack height EST, between two weak readings: 0.279 +-0.018 off the subframe page J201707, 0.320 to 0.336 off Honda's 2001 suspension picture. Rod end height and z EST; a photo of a used knuckle gives 20 +-8 mm above the axle.
 */
export const RACK: V3 = [1.063, 0.306, 0.305], TIE: V3 = [1.11, HUB_Y + 0.0063, 0.6467]
/** Anti-roll bar link: ball on the strut bracket, ball on the bar (EST) */
export const LINK_TOP: V3 = [1.258, 0.53 - DROP, 0.556], LINK_LOW: V3 = [1.295, 0.365, 0.536]

/** Centre of the bar where it turns in its clamps on the subframe. DRAWING (subframe page, scaled as above): clamps on faces at y 0.238, 298 either side; x EST, 13 mm behind the middle of their bolt holes, to clear the rack's posts. */
export const BAR: V3 = [0.996, 0.259, 0] // behind the steering rack's rear posts (DRAWING, rack installation page), as far back as the toe board allows (EST)

/** Rear arm pivot: 92 behind the rear line, 1156 apart (CHART); y scaled off the side view (DRAWING) */
export const PIVOT: V3 = [X(2092), BASE + 0.06, 1.156 / 2]
/** Rear damper top: 392 behind the rear line, 1125 apart, 436 above the base line (CHART) */
export const DAMPER_TOP: V3 = [X(2392), BASE + 0.436, 1.125 / 2]
/** Thickness of the rubber at each end of the spring */
export const CUSHION = 0.01
/**
 * Rear spring upper seat, just under the boot floor. x and z are those of hole s of the frame chart (327 behind the rear line, 960 apart), which has a round seat drawn about it.
 * Height EST: s itself is printed 98 above the base line, but a spring of the listed size pushing there would put its pan 80 mm above the road, against 140 mm of ground clearance.
 */
export const SPRING_TOP: V3 = [X(2327), 0.42, 0.96 / 2]
/**
 * Rear spring. LISTING (KYB RA6245; TRW JCS1158 and SKF VKDL 83006 agree within 6 mm): 276 mm free, 119 mm across, 12.5 mm wire, 1.5 kg, which is 4.65 turns.
 * DRAWING 56301-02 shows about 4.4, the bottom one smaller. Rate from those sizes for steel, with one turn resting on the seats: about 59 N/mm, good to some 10 %.
 * EST: 170 kg of sprung mass on each rear wheel. It gives 43 mm of sag, and a spring that only just stays seated when the damper is fully open.
 */
export const SPRING = (() => {
  const free = 0.276, outer = 0.119, wire = 0.0125, turns = 4.4, ratio = 236 / 358, mass = 170, load = (mass * 9.81) / ratio, rate = (79e9 * wire ** 4) / (8 * (outer - wire) ** 3 * (turns - 1))
  return { free, outer, wire, turns, rate, load, length: free - load / rate }
})()
/** Hub on the arm as drawn, level with the pivot; the solver swings the arm down to the real ride height */
export const RW: V3 = [CAR.rearX, PIVOT[1] + 0.0025, CAR.trackR / 2]
/** Lower damper eye and spring pan on the arm (DRAWING for the layout, EST for the numbers) */
export const DAMPER_LOW: V3 = [-1.292, PIVOT[1] - 0.028, 0.558], SPRING_LOW: V3 = (() => {
  // the pan hangs where the loaded spring needs it; undo the arm's droop at rest, because these points are for the arm as drawn
  const dx = -1.103 - PIVOT[0], a = Math.asin((RW[1] - HUB_Y) / (PIVOT[0] - RW[0])), y = SPRING_TOP[1] - SPRING.length - 2 * CUSHION - PIVOT[1]
  return [-1.103, PIVOT[1] + (y - dx * Math.sin(a)) / Math.cos(a), SPRING_TOP[2]]
})()

const v = (p: V3) => new THREE.Vector3(...p)
const T0 = v(TOP), B0 = v(BALL), ARM0 = v(ARM), ARMV = v(BALL).sub(ARM0), W0 = v(W).sub(B0), E0 = v(TIE).sub(B0), J0 = v(RACK)
/** Direction of the strut, foot to top */
export const A0 = v(strutPoint(0.3)).sub(T0).negate().normalize(), S0 = v(strutPoint(FOOT_Y)).sub(B0), TIE_L = v(TIE).distanceTo(J0)
/** The arm turns about the line through the middles of its two bushes: 7 degrees inboard towards the rear, and about 1 off level. */
export const ARM_AXIS = v(ARM).sub(v(ARM_REAR)).normalize()
const SWING = -new THREE.Vector3().crossVectors(ARM_AXIS, ARMV).y // height the ball loses per radian
const S0A = S0.dot(A0), S0S = S0.lengthSq(), Z = new THREE.Vector3(0, 0, 1)
/** Strut length from its foot (FOOT_Y) to the top mount at rest */
export const STRUT_L = T0.distanceTo(v(strutPoint(FOOT_Y)))
/** Length of the damper rods below their top mounts, long enough to stay in the tubes at full droop, and height of the tube tops (EST) */
export const ROD = { front: STRUT_L - 0.19, rear: 0.28, frontTube: 0.279, rearTube: 0.267 }

const LT = v(LINK_TOP).sub(B0), BAR0 = v(BAR), LL = v(LINK_LOW).sub(BAR0)
export const LINK_L = v(LINK_TOP).distanceTo(v(LINK_LOW))
export interface Body { heave: number; pitch: number; roll: number }
export class FrontPose {
  /** knuckle: turn `quat` about the ball joint, which is at `ball` */
  ball = new THREE.Vector3(); quat = new THREE.Quaternion(); wheel = new THREE.Vector3()
  tie = new THREE.Vector3(); rack = new THREE.Vector3(); top = new THREE.Vector3(); arm = new THREE.Vector3(); armQuat = new THREE.Quaternion()
  body = new THREE.Quaternion(); length = STRUT_L; angle = 0; phi = 0
  /** anti-roll bar: link joints, and how far this end is twisted */
  linkTop = new THREE.Vector3(); linkLow = new THREE.Vector3(); bar = new THREE.Vector3(); barQuat = new THREE.Quaternion(); twist = 0
}
const eul = new THREE.Euler(), q = new THREE.Quaternion(), r = new THREE.Quaternion(), d = new THREE.Vector3(), w = new THREE.Vector3(), k = new THREE.Vector3(), e = new THREE.Vector3(), t = new THREE.Vector3(), XZ = new THREE.Vector3()
/** Move a point with the sprung body, in the mirrored axes of side s. */
export function sprung(out: THREE.Vector3, p: THREE.Vector3, bq: THREE.Quaternion, b: Body) { out.copy(p).applyQuaternion(bq); out.y += b.heave; return out }
export const bodyQuat = (out: THREE.Quaternion, s: number, b: Body) => out.setFromEuler(eul.set(s * b.roll, 0, b.pitch))

/** MacPherson corner: finds the arm angle, knuckle attitude and steering angle that keep every joint together with the tyre on the road. */
export function solveFront(o: FrontPose, s: number, b: Body, shift: number, iterations = 9) {
  bodyQuat(o.body, s, b); sprung(o.top, T0, o.body, b); sprung(o.arm, ARM0, o.body, b)
  t.copy(J0); t.z += s * shift; sprung(o.rack, t, o.body, b)
  for (let i = 0; i < iterations; i++) {
    o.armQuat.copy(o.body).multiply(r.setFromAxisAngle(ARM_AXIS, o.phi))
    o.ball.copy(ARMV).applyQuaternion(o.armQuat).add(o.arm)
    // the strut is rigid with the knuckle and slides through the top mount
    d.subVectors(o.top, o.ball); const D = d.length(), len = -S0A + Math.sqrt(Math.max(0, S0A * S0A - S0S + D * D))
    o.length = len; k.copy(d).divideScalar(D)
    q.setFromUnitVectors(w.copy(A0).multiplyScalar(len).add(S0).divideScalar(D), k)
    // steering: the track rod has a fixed length
    o.quat.setFromAxisAngle(k, o.angle).multiply(q)
    e.copy(E0).applyQuaternion(o.quat); o.tie.copy(e).add(o.ball); t.subVectors(o.tie, o.rack)
    const l = t.length(), slope = w.crossVectors(k, e).dot(t) / l
    o.angle -= THREE.MathUtils.clamp((l - TIE_L) / slope, -0.3, 0.3)
    o.wheel.copy(W0).applyQuaternion(o.quat).add(o.ball)
    o.phi += (o.wheel.y - HUB_Y) / SWING
  }
  // each end of the bar twists until its link, which has a fixed length, meets the strut
  o.linkTop.copy(LT).applyQuaternion(o.quat).add(o.ball); sprung(o.bar, BAR0, o.body, b)
  for (let i = 0; i < 5; i++) {
    o.barQuat.copy(o.body).multiply(r.setFromAxisAngle(Z, o.twist)); e.copy(LL).applyQuaternion(o.barQuat)
    o.linkLow.copy(e).add(o.bar); t.subVectors(o.linkLow, o.linkTop); const l = t.length()
    o.twist -= THREE.MathUtils.clamp((l - LINK_L) / (w.crossVectors(XZ.set(0, 0, 1).applyQuaternion(o.body), e).dot(t) / l), -0.25, 0.25)
  }
  return o
}

/** Rack travel for a mean road-wheel angle, tabulated from the linkage itself. */
const N = 48, REACH = 0.085, table: number[] = []
function build() {
  const a = new FrontPose(), c = new FrontPose(), still = { heave: 0, pitch: 0, roll: 0 }
  for (let i = 0; i <= N; i++) {
    const x = (i / N) * REACH; solveFront(a, 1, still, x, 14); solveFront(c, -1, still, x, 14)
    table.push(Math.abs(a.angle - c.angle) / 2)
  }
}
/** Positive steer turns the car to the right; the rack sits behind the axle and moves to the left to do it. */
export function rackShift(steer: number) {
  if (!table.length) build()
  const m = Math.abs(steer); let i = 1; while (i < N && table[i] < m) i++
  const f = (m - table[i - 1]) / (table[i] - table[i - 1])
  return -Math.sign(steer) * ((i - 1 + f) / N) * REACH
}

const PV = v(PIVOT), RWV = v(RW).sub(PV), DT = v(DAMPER_TOP), DL = v(DAMPER_LOW).sub(PV), ST = v(SPRING_TOP), SL = v(SPRING_LOW).sub(PV)
export class RearPose {
  pivot = new THREE.Vector3(); quat = new THREE.Quaternion(); wheel = new THREE.Vector3(); angle = 0
  damperLow = new THREE.Vector3(); damperTop = new THREE.Vector3(); springLow = new THREE.Vector3(); springTop = new THREE.Vector3(); body = new THREE.Quaternion()
}
export function solveRear(o: RearPose, s: number, b: Body) {
  bodyQuat(o.body, s, b); sprung(o.pivot, PV, o.body, b)
  for (let i = 0; i < 5; i++) {
    o.quat.setFromAxisAngle(Z, o.angle); o.wheel.copy(RWV).applyQuaternion(o.quat).add(o.pivot)
    o.angle += (o.wheel.y - HUB_Y) / -RWV.x
  }
  o.damperLow.copy(DL).applyQuaternion(o.quat).add(o.pivot); o.springLow.copy(SL).applyQuaternion(o.quat).add(o.pivot)
  sprung(o.damperTop, DT, o.body, b); sprung(o.springTop, ST, o.body, b); return o
}

/** Live poses, order FL, FR and RL, RR. Refreshed once per frame by <Corners/>. */
export const FRONT = [-1, 1].map(s => solveFront(new FrontPose(), s, { heave: 0, pitch: 0, roll: 0 }, 0)), REAR = [new RearPose(), new RearPose()]

/** Where the front hub really is, in car axes with the left side un-mirrored. For the driveshafts and anything else bolted to it. */
export function hubPose(i: 0 | 1, pos: THREE.Vector3, quat: THREE.Quaternion) {
  const p = FRONT[i]; pos.copy(p.wheel); quat.copy(p.quat); if (i === 0) { pos.z *= -1; quat.x *= -1; quat.y *= -1 }
}
