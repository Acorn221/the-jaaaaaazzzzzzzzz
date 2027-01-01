/**
 * Where the steering gearbox sits, right-hand drive. Car axes, metres.
 * DRAWING = Honda workshop manual, Steering Gearbox Installation (RHD picture) and EPS Component Location Index, scaled on our track rod
 * ends (z 0.645) and the ends of the bellows. EST = judged.
 */
import * as THREE from 'three'
import { RACK } from '../corner/kin'
import { JOINT_LOW } from '../../interior/controls/rods'
import { FLOOR, type V3 } from '../geo'

/** Rack axis. The gearbox feet sit about 45 mm below it (DRAWING), on posts that rise from the subframe. */
export const AXIS = { x: RACK[0], y: RACK[1] }
/** Top of the subframe bed, corner/geo.ts */
export const BED = 0.241
/**
 * Large ends of the bellows, and the clamp round the passenger end. The drawing gives 214 either side, about 10 mm either way. They are 204 here, because each inner
 * joint slides in as far as the housing's end face, 8 mm further out: with the balls at 305 and 63 mm of travel that leaves 0 to 1 mm.
 */
export const END = 0.204, CLAMP_Z = -0.184
/**
 * Feet and stiffener holes (DRAWING, about 10 mm either way). The subframe picture, scaled on its own body bolts, puts the two inner rear
 * ones at z 0.028 and 0.099, within 7 mm of these. They follow the rack. The rear ones stand 37 mm behind
 * the axis. The subframe picture has their bosses at x 1.022 (about 5 mm either way) and the installation picture gives 44, but the anti-roll bar needs them 4 mm further forward.
 * The front ones stand 88 mm ahead of them, as drawn.
 */
const REAR = AXIS.x - 0.037, FRONT = REAR + 0.088
export const FOOT = { y: AXIS.y - 0.045, earTop: AXIS.y - 0.008, ear1: [FRONT, 0.19], hole1: [FRONT - 0.006, 0.266], ear2: [REAR, 0.096], hole2: [REAR, 0.023] } as const
/** Bracket bolts, 68 apart; the drawing gives about 88, but the gearbox casing is in the way: the front post touches it from x 1.101. */
export const CLAMP = { front: AXIS.x + 0.031, rear: REAR, y: AXIS.y - 0.011 }
/** Inner joints of the track rods, either side */
export const INNER = RACK[2]

/** The pinion crosses in front of the rack at z 0.172 (DRAWING) and points at the column joint. */
export const PINION: V3 = [AXIS.x + 0.014, AXIS.y, 0.172]
const D = new THREE.Vector3(...JOINT_LOW).sub(new THREE.Vector3(...PINION)).normalize()
/** The motor lies square to the pinion and points at the car's left, rising inboard: the drawing shows the same slope. */
const W = new THREE.Vector3(0, 0, -1).addScaledVector(D, D.z).normalize(), N = new THREE.Vector3().crossVectors(D, W)
/** Gearbox axes: x back and down, y along the pinion, z along the motor. */
export const BOX = new THREE.Matrix4().makeBasis(N, D, W).setPosition(...PINION)
export const inBox = (x: number, y: number, z: number): V3 => { const p = new THREE.Vector3(x, y, z).applyMatrix4(BOX); return [p.x, p.y, p.z] }
/** Where the shaft leaves the torque sensor; interior/controls draws it from here to the joint. */
export const SHAFT_FROM: V3 = inBox(0, 0.06, 0)
/** Where the shaft crosses the toe board, and the board's slope. SHAFT_HOLE in ../geo.ts repeats z and t. */
export const BOARD = (() => {
  const [lip, top, foot] = FLOOR, bend = [top[0], (top[1] - foot[1]) / (top[0] - foot[0]) - (lip[1] - top[1]) / (lip[0] - top[0])] as const // where the board's slope eases, and by how much
  const a = new THREE.Vector3(top[0], top[1], 0), u = new THREE.Vector3(foot[0], foot[1], 0).sub(a), l = u.length(); u.divideScalar(l)
  const n = new THREE.Vector3(-u.y, u.x, 0), p = new THREE.Vector3(...PINION), s = a.clone().sub(p).dot(n) / D.dot(n), at = p.addScaledVector(D, s)
  return { at, along: u, n, dir: D.clone(), s, t: at.clone().sub(a).dot(u) / l, bend }
})()
