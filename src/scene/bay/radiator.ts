/**
 * Radiator, its two fans and hoses. Car axes, metres.
 * PHOTO  = 2006 UK Jazz 1.2 S (Honda's 2006 UK catalogue: manual only) and a German facelift car, seen through the lower intake with fitted cameras:
 *          one core right across the opening, 0.64 and 0.665 m wide between its edges at this depth, centred, with upright tubes 8 to 9 mm apart.
 * LIST   = replacement radiators for 19010-PWJ-Z01 and -PWA-E01: core 648 x 325 x 16 mm, 28 mm ports.
 * FAN    = replacement fans: 298 mm with 5 blades and shroud (19015-PWJ-Z01), and 280 mm with 7 blades and shroud (38611-P3G-003).
 * GD1    = photos of an earlier Japanese GD1: radiator fan on the car's left, condenser fan on the right, and the look of a fan and its shroud.
 *          That car has a half-width radiator beside a half-width condenser (the 376 mm core), which the facelift cars above do not.
 * EST    = everything else: tank sections, how the two shrouds share the core, depths, and where the hoses meet the tanks.
 */
import * as THREE from 'three'
import { bevelled, cyl, merge, rbox, tube } from '../chassis/geo'
import { BAY, type V3 } from './layout'

const PI = Math.PI, R = BAY.radiatorX
export const RAD = { w: 0.648, h: 0.325, t: 0.016, y: 0.448 } // LIST; height above the ground EST
/** Each fan: middle, radius, blades, half width of its shroud, and the plane its blades turn in. */
export const FANS = [
  { z: -0.164, r: 0.149, n: 5, half: 0.158 }, // radiator fan
  { z: 0.156, r: 0.14, n: 7, half: 0.158 }, // condenser fan
] as const
/** Plane the blades turn in: midway between the shroud's arms and the core, which leave them 32 mm */
export const FAN_X = R - 0.0245
const PLATE = R - 0.03, BACK = PLATE - 0.018, CAPS = 0.158 // shroud plate, rear edge of its ring, half height of the shroud

/** Seen from behind: a flat plate with walls to the core, a ring round the blades, and thin arms to the motor. GD1 photo. */
function shroud({ z, r, half }: (typeof FANS)[number]) {
  const s = new THREE.Shape([[-half, -CAPS], [half, -CAPS], [half, CAPS], [-half, CAPS]].map(p => new THREE.Vector2(p[0], p[1]))), hole = r + 0.005
  s.holes.push(new THREE.Path().absarc(0, 0, hole, 0, 2 * PI, true))
  const plate = new THREE.ExtrudeGeometry(s, { depth: 0.0025, bevelEnabled: false, curveSegments: 48 }).rotateY(PI / 2).translate(PLATE, 0, 0), deep = R - RAD.t / 2 - PLATE - 0.0005
  const wall = (y: number, q: number, h: number, w: number) => rbox(deep, h, w, 0.001, 1).translate(PLATE + deep / 2, y, q)
  const ring = new THREE.LatheGeometry([[hole + 0.0025, 0], [hole + 0.0025, 0.018], [hole, 0.018], [hole, 0], [hole + 0.0025, 0]].map(p => new THREE.Vector2(p[0], p[1])), 56).rotateZ(PI / 2).translate(PLATE, 0, 0)
  const arms = Array.from({ length: 10 }, (_, i) => rbox(0.008, hole - 0.034, 0.003, 0.0008, 1).translate(0, (hole + 0.034) / 2, 0).rotateX((i / 10) * 2 * PI + 0.2).translate(BACK + 0.004, 0, 0))
  // four ears for the bolts to the tanks
  const ears = [-1, 1].flatMap(a => [-1, 1].map(b => rbox(0.004, 0.022, 0.018, 0.0015, 2).translate(PLATE + 0.002, a * (CAPS + 0.008), b * (half - 0.03))))
  return merge([plate, wall(CAPS - 0.00125, 0, 0.0025, 2 * half), wall(-CAPS + 0.00125, 0, 0.0025, 2 * half), wall(0, half - 0.00125, 2 * CAPS, 0.0025), wall(0, -half + 0.00125, 2 * CAPS, 0.0025), ring, ...arms, ...ears,
    cyl(0.041, 0.005, 36).rotateZ(PI / 2).translate(BACK + 0.0025, 0, 0)]).translate(0, RAD.y, z)
}
/** Motor can behind the arms, with its three screws. */
const motor = ({ z }: (typeof FANS)[number]) => merge([cyl(0.034, 0.018, 36, 0.031).rotateZ(PI / 2).translate(BACK - 0.009, 0, 0), cyl(0.012, 0.006, 24).rotateZ(PI / 2).translate(BACK - 0.02, 0, 0), cyl(0.006, 0.008, 16).rotateZ(PI / 2).translate(BACK + 0.0085, 0, 0) /* shaft to the fan's hub */,
  ...[0, 1, 2].map(i => cyl(0.0035, 0.004, 6).rotateZ(PI / 2).translate(BACK - 0.002, 0.0375, 0).rotateX((i / 3) * 2 * PI + 0.5))]).translate(0, RAD.y, z)
const bolts = (f: (typeof FANS)[number]) => [-1, 1].flatMap(a => [-1, 1].map(b => cyl(0.0055, 0.005, 6).rotateZ(PI / 2).translate(PLATE - 0.0025, RAD.y + a * (CAPS + 0.008), f.z + b * (f.half - 0.03))))
/** Blades about the fan's own centre, turning about x. Their tips follow the ring: every point of the edge is at most `r` from the middle, seen along the axle. */
export const blades = ({ r, n }: (typeof FANS)[number]) => {
  // EST: blade width, and a slant that keeps them 3 mm off both the arms and the core
  const w = 0.42 * ((2 * PI) / n), slant = Math.asin(0.022 / (0.21 * w)), tip = (k: number, d: number): [number, number] => [k * w, Math.sqrt((r - d) ** 2 - ((k - 0.02) * w * Math.cos(slant)) ** 2)]
  const edge = [tip(0.125, 0.001), ...[0.095, 0.065, 0.03, -0.005, -0.045].map(k => tip(k, 0.001)), tip(-0.085, 0.002)]
  return merge([cyl(0.046, 0.024, 40).rotateZ(PI / 2), cyl(0.04, 0.003, 40).rotateZ(PI / 2).translate(0.0115, 0, 0),
    ...Array.from({ length: n }, (_, i) => bevelled([[-0.04 * w, 0.042], [0.05 * w, 0.042], [0.105 * w, r * 0.7], ...edge, [-0.07 * w, r * 0.7]], 0.003, 0.0008).translate(-0.02 * w, 0, -0.0015).rotateY(PI / 2 + slant).rotateX((i / n) * 2 * PI))])
}

const TOP = RAD.y + RAD.h / 2, LOW = RAD.y - RAD.h / 2
/** Where the hoses leave the tanks. EST: Honda's bay drawing and photos show the top one on the filler's side; the bottom one is out of sight. */
const IN: V3 = [R - 0.018, TOP + 0.022, -0.27], OUT: V3 = [R - 0.018, LOW - 0.009, 0.23]
export function radiator() {
  const [qx, qy, qz] = BAY.radCap
  const spout = (p: V3, r: number) => cyl(r, 0.03, 28).rotateZ(PI / 2).translate(p[0] - 0.013, p[1], p[2])
  const tank = (y: number, h: number) => rbox(0.036, h, RAD.w + 0.02, 0.009).translate(R, y, 0)
  return {
    core: new THREE.BoxGeometry(RAD.t - 0.003, RAD.h, RAD.w).translate(R, RAD.y, 0),
    sides: merge([-1, 1].map(s => rbox(RAD.t + 0.004, RAD.h + 0.006, 0.003, 0.001, 1).translate(R, RAD.y, s * (RAD.w / 2 + 0.0015)))),
    tanks: merge([tank(TOP + 0.021, 0.042), tank(LOW - 0.0185, 0.037), ...[TOP + 0.002, LOW - 0.002].map(y => rbox(0.041, 0.006, RAD.w + 0.026, 0.002).translate(R, y, 0)), spout(IN, 0.0142), spout(OUT, 0.0132),
      cyl(0.019, 0.106).translate(qx, qy - 0.05, qz), rbox(0.082, 0.03, 0.05, 0.01).translate(R - 0.034, TOP + 0.027, -0.335),
      ...[-0.27, 0.27].flatMap(z => [cyl(0.007, 0.012, 16).translate(R, LOW - 0.041, z)])]), // pins that stand in the lower tube's rubbers
    // Drain tap. DRAWING: Honda 2008 US manual G05454395, 414: low at the back of the lower tank, near its left end, turned by hand from below; UK parts list: one, 19011-PH2-004. Size and exact place EST
    drain: merge([cyl(0.0095, 0.006, 24), cyl(0.0065, 0.012, 20).translate(0, 0.008, 0), cyl(0.0085, 0.006, 24).translate(0, 0.0155, 0), rbox(0.0225, 0.012, 0.0045, 0.0018, 2).translate(0, 0.024, 0)].map(g => g.rotateX(0.35).rotateZ(PI / 2).translate(R - 0.0185, LOW - 0.022, -0.255))),
    shroud: merge(FANS.map(shroud)), motors: merge(FANS.map(motor)), fanBolts: merge(FANS.flatMap(bolts)),
    // these meet the engine's own hoses at car (1.585, 0.62, -0.342) and (1.62, 0.335, 0.16)
    hoses: merge([tube([[IN[0] - 0.004, IN[1], IN[2]], [IN[0] - 0.04, IN[1], IN[2] - 0.008], [1.648, 0.63, -0.318], [1.615, 0.622, -0.34], [1.58, 0.62, -0.342]], 0.017, 40, 18), tube([[OUT[0] - 0.004, OUT[1], OUT[2]], [OUT[0] - 0.036, OUT[1] + 0.007, OUT[2] - 0.004], [1.645, 0.302, 0.203], [1.62, 0.335, 0.16]], 0.016, 40, 18)]),
    clips: merge([IN, OUT].map((p, i) => cyl(0.0185 - i * 0.001, 0.009, 28).rotateZ(PI / 2).translate(p[0] - 0.019, p[1], p[2]))),
  }
}
/** Upright tubes, evenly spaced. PHOTO: 8 to 9 mm apart. */
export const TUBES = 73
