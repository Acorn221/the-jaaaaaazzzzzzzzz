import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef } from 'react'
import { built } from '../../perf/build'
import * as THREE from 'three'
import { vehicle } from '../../sim/vehicle'
import { M } from '../mats'
import { armSheath, ARM_CLIP, BODY_CLIP, CableEnds, FLEX_L, ON_ARM, SHEATH } from './cable'
import { Hose, PIPE_IN, PIPE_IN_OUT } from './corner/hose'
import { LINE_START } from './corner/geo'
import { PIVOT, RearPose, solveRear } from './corner/kin'
import { normal } from '../frame/floor'
import { cyl, floorTop, merge, rbox, rest, tube, type V3 } from './geo'
import { CHART_BASE } from './ride'
import { Part } from '../Part'
import { flareNut, fromUnit, MASTER_PORTS, toUnit } from '../bay/abs'

/**
 * Brake pipes from the ABS unit's pipe ends on the bulkhead, and the handbrake cables. Routes are PHOTO or ESTIMATED as marked below: they follow the floor
 * and stay clear of the subframe (plate top 0.251, open behind x 1.0 near the middle), tank, exhaust, rear beam (top 0.336) and rear springs.
 */
const PIPE = 0.0025 /* 4.76 mm is usual, with its coating; PHOTO r54: half the nut's width */, SIDES = [-1, 1] as const
/** Where the front pipes screw into the hoses' blocks, which corner/hose.ts places; z is the distance from the centre line */
const intoBlock = (d: number, s: number): V3 => [PIPE_IN.x + PIPE_IN_OUT.x * d, PIPE_IN.y + PIPE_IN_OUT.y * d, s * (PIPE_IN.z + PIPE_IN_OUT.z * d)]
/** Clip round the sheath at `p`, with a strap to the metal at `q`; `nut` adds its 8 mm flange nut (UK parts list: four, two on each cable; places EST) */
const holder = (p: V3, q: V3, nut = false) => {
  const a = new THREE.Vector3(...p), d = new THREE.Vector3(...q).sub(a), l = d.length(), turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())
  return merge([rbox(0.012, 0.0145, 0.0145, 0.004).translate(...p), rbox(0.012, l, 0.003, 0.001).translate(0, l / 2, 0).applyQuaternion(turn).translate(...p), // the strap's end is folded flat against the metal, with the nut on it
    ...(nut ? [merge([rbox(0.018, 0.0025, 0.022, 0.001).translate(0, l - 0.00125, 0.0095), cyl(0.0085, 0.0015, 18).translate(0, l - 0.00325, 0.011), cyl(0.0068, 0.006, 6).translate(0, l - 0.007, 0.011)]).applyQuaternion(turn).translate(...p)] : [])])
}
/** Start of the brake pipe on the trailing arm, with the car at rest */
const LINE_END = (() => { const o = solveRear(new RearPose(), 1, { heave: 0, pitch: 0, roll: 0 }); return new THREE.Vector3(...LINE_START).applyQuaternion(o.quat).add(o.pivot) })()
const END = ON_ARM[ON_ARM.length - 1], CLIP_B = BODY_CLIP.map((v, i) => v + PIVOT[i]) as V3
const coated = new THREE.MeshStandardMaterial({ color: '#404143', roughness: 0.5, metalness: 0.35 })
/** Middle of a pipe `d` away from the steel, below a point of the floor */
export const below = (x: number, z: number, d: number): V3 => [x, rest(x, z, d, -1), z]
const PITCH = 0.0095
/** Places across the bundle behind the swap, from its right edge: rear right brake pipe, rear left, fuel feed, vapour line. PHOTO, EST: read as about 9, 19 and 15 mm apart */
export const ROW = [0.034, 0.043, 0, 0.015]
/**
 * Bundle on the left of the tunnel; `k` 0 and 1 the brake pipes to the rear, 2 the fuel feed, 3 the vapour line.
 * PHOTO (2006 and 2007 US cars from below, camera fit, about 10 mm): under the left shield, a clip at (0.517, -0.193) with the brake pipes on the car's left and the fuel lines beside the tunnel, up over the front of the tank;
 * the brake pipes come back down beside the guard in the tunnel.
 * EST: the run ahead of the shield, where the pairs change sides (above the shield, the fuel lines below the brake pipes), over the tank, and every height.
 */
export const bundle = (k: number, back = true): V3[] => {
  const o = k * PITCH, r = ROW[k], low = k > 1 ? 1 : 0, C = CHART_BASE, z = (t: number, a: number) => a - o + (o - r) * t, mid: V3[] = [[0.59, C - 0.0715, -0.17], [0.52, C - 0.071, -0.172], [0.485, C - 0.066, -0.182], [0.455, C - 0.05, -0.202], [0.427, C - 0.025, -0.222]]
  // each line keeps its distance from the bundle's right edge, square to the way it runs
  const beside = mid.map(([x, y, a], i): V3 => { const p = mid[Math.max(0, i - 1)], q = mid[Math.min(mid.length - 1, i + 1)], dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz); return [x - (dz / l) * r, y, a + (dx / l) * r] })
  return [
    [1.056, 0.452 - o * 0.2, -0.152 - o], [1.038, 0.43, -0.154 - o], [0.98, 0.347, -0.158 - o], [0.93, 0.272, -0.162 - o], [0.905, 0.24, -0.164 - o], [0.885, C - 0.012, z(0, -0.166)], [0.868, C - 0.012, z(0, -0.166)], [0.845, C - 0.012 - low * 0.016, z(0.1, -0.167)], [0.8, C - 0.012 - low * 0.018, z(0.85, -0.168)], [0.77, C - 0.012 - low * 0.01, z(1, -0.168)], [0.728, C - 0.03, z(1, -0.168)], [0.703, C - 0.066, z(1, -0.169)], [0.675, C - 0.0715, z(1, -0.17)],
    ...beside, ...(back ? [below(0.402, -0.236 - r, 0.007), below(0.36, -0.234 - r, 0.0075), below(0.31 - k * 0.004, -0.212 - r, 0.0075), below(0.25 - k * 0.004, -0.17 - o * 1.2, 0.007), below(0.17, -0.127 - o, 0.007), below(0, -0.127 - o, 0.007), below(-0.13, -0.122 - o * 0.9, 0.0145)] : []),
  ]
}
/**
 * Climb up the bulkhead between the plate of the gear cables (its edge at z -0.088) and the heater's inlet hose, then over that hose and back down to the pipes' own height.
 * The brake pipes, `n` 0 to 2 from the hose outwards, lie against the bulkhead; the fuel lines run in front of them. EST: all of it, from the room there is.
 */
const CLIMB = { x: 1.1375, fuelX: 1.149, z: -0.058, step: 0.0095, top: 0.65, gap: 0.011 }
const climb = (n: number, foot: number, after: number): V3[] => { const { x, z, step, top, gap } = CLIMB, a = z - n * step, y = top + n * gap; return [[x, y + (after - y) * 0.95, 0.045], [x, y, 0.005], [x, y, -0.03], [x, y - 0.016, a + 0.008], [x, 0.61, a], [x, foot + 0.035, a], [x, foot + 0.006, a - 0.014]] }
/** Fuel feed and vapour line from the end of the bundle to the engine; `k` 0 or 1, `o` its offset in the bundle */
export const fuelClimb = (k: number, o: number): V3[] => { const e = k * 0.012, { x: w, fuelX: x } = CLIMB, a = -0.0645 - 0.0112 * k, f = w + 0.001; return [ // the second line stays above and outside the first all the way, so that they never cross
  [1.083, 0.4545, -0.1585 - o], [1.112, 0.46 + e * 0.3, -0.166 - o], [1.14, 0.485 + e, -0.1715 - o], [x, 0.507 + e, -0.13], [x, 0.514 + e, a - 0.018], [x, 0.545 + e, a], [x, 0.61, a], [x, 0.654 + e, a + 0.012], [x, 0.668 + e, -0.025], [x, 0.67 + e, 0.02], [f, 0.67 + e, 0.07], [f, 0.67 + e, 0.12], [f, 0.67 + e, 0.165 - e], [f + 0.001, 0.685, 0.208 - e * 2],
] }
/** Both rear pipes run side by side as far as the rear floor; `k` 0 or 1. */
const trunk = (k: number): V3[] => { const o = 0.011 * (1 - k); return [
  // from the ABS unit down behind the strut tower, back under servo and manifold along the foot of the bulkhead to the left of the front pipe
  ...fromUnit(k ? 'RL' : 'RR'), [1.24 + k * 0.011, 0.69, 0.4255], [1.24 + k * 0.011, 0.575, 0.418], [1.24 + k * 0.011, 0.52, 0.414], [1.224 + k * 0.011, 0.482 + o, 0.413], [1.17, 0.49 + o, 0.388], [1.1375, 0.52 + o, 0.34], [1.1375, 0.605 + o, 0.255], [1.1375, 0.636 + o, 0.205], [1.1375, 0.636 + o, 0.09], ...climb(1 - k, 0.49 + o, 0.636 + o), /* they change places here: the left one passes in front */ [1.137 + k * 0.0075, 0.49 + o - k * 0.002, -0.126 - k * 0.004], [1.113 + k * 0.007, 0.462 - k * 0.002, -0.15 - k * PITCH], ...bundle(k),
  // down behind the tank into the tunnel, beside the filler's guard, and up behind the seat step
  [-0.2, CHART_BASE - 0.012, -0.108 - k * 0.0085], [-0.26, CHART_BASE - 0.031, -0.107 - k * 0.0085], [-0.72, CHART_BASE - 0.032, -0.107 - k * 0.0085], [-0.752, CHART_BASE - 0.022, -0.107 - k * 0.0085], [-0.768, CHART_BASE + 0.03, -0.107 - k * 0.0085], [-0.782, CHART_BASE + 0.1, -0.107 - k * 0.0085], [-0.788, CHART_BASE + 0.146, -0.107 - k * 0.0085],
] }
/** Middle lines of the four brake pipes: rear right, rear left, front right, front left. */
export function brakeLines(): V3[][] {
  const end = (s: number): V3 => [-0.8, 0.386, s * 0.489]
  const right: V3[] = [...trunk(0), [-0.787, 0.3965, -0.09], [-0.79, 0.3975, -0.05], [-0.79, 0.3975, 0.42], [-0.779, 0.3935, 0.465], [-0.783, 0.39, 0.487], end(1)], left: V3[] = [...trunk(1), [-0.785, 0.396, -0.135], [-0.79, 0.3975, -0.17], [-0.79, 0.3975, -0.42], [-0.779, 0.3935, -0.465], [-0.783, 0.39, -0.487], end(-1)]
  // each goes through the wheel-well wall above the side rail and reaches its block from the front
  const front: V3[][] = [
    [...fromUnit('FR'), [1.262, 0.69, 0.4255], [1.262, 0.61, 0.4265], [1.235, 0.565, 0.4265], [1.205, 0.55, 0.433], [1.18, 0.545, 0.455], [1.163, 0.543, 0.4608], [1.142, 0.5415, 0.4645], [1.1285, 0.5405, 0.492], intoBlock(0.014, 1), intoBlock(0.003, 1)],
    [...fromUnit('FL'), [1.229, 0.69, 0.4255], [1.229, 0.575, 0.418], [1.229, 0.53, 0.4145], [1.21, 0.515, 0.411], [1.165, 0.52, 0.386], [1.1375, 0.543, 0.34], [1.1375, 0.627, 0.255], [1.1375, 0.658, 0.205], [1.1375, 0.658, 0.09], ...climb(2, 0.522, 0.658), [1.138, 0.523, -0.15], [1.14, 0.6, -0.2], [1.14, 0.63, -0.3], [1.165, 0.58, -0.4], [1.176, 0.556, -0.433], [1.172, 0.546, -0.458], [1.163, 0.543, -0.4608], [1.142, 0.5415, -0.4645], [1.1285, 0.5405, -0.492], intoBlock(0.014, -1), intoBlock(0.003, -1)],
  ]
  return [right, left, ...front]
}
/** Shapes, for perf/pageBuilders.ts */
export function build() {
  const [right, left, ...front] = brakeLines()
  const p = (q: V3[], n = 220) => tube(q, PIPE, n, 8, 0.25)
  const clip = (x: number, y: number, z: number, w = 0.03) => merge([rbox(0.014, 0.008, w, 0.0025).translate(x, y, z), cyl(0.0045, 0.006, 6).translate(x, y - 0.005, z + w / 2 - 0.006)])
  return {
    grommets: merge(SIDES.map(s => new THREE.TorusGeometry(0.0085, 0.0033, 10, 28).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...normal(-0.19, s * 0.05)).normalize())).translate(-0.19, floorTop(-0.19, s * 0.05), s * 0.05))),
    // the stretch at the ABS unit has tight bends, so it is drawn on its own, finer; the rest starts where it ends
    pipes: merge([...([['RR', right, 340], ['RL', left, 380], ['FR', front[0], 110], ['FL', front[1], 240]] as const).flatMap(([to, q, n]) => { const k = fromUnit(to).length; return [p(q.slice(0, k), 120), p(q.slice(k - 1), n)] }), ...toUnit().map(q => p(q, 110))]),
    nuts: merge([...MASTER_PORTS.x.map(x => flareNut([x, MASTER_PORTS.y, MASTER_PORTS.z], [0, 0, 1])), ...SIDES.map(s => cyl(0.0055, 0.014, 6).rotateZ(Math.PI / 2).translate(-0.797, 0.386, s * 0.489)), ...SIDES.map(s => cyl(0.0055, 0.014, 6).rotateZ(Math.PI / 2).translate(...intoBlock(0.007, s)))]),
    brackets: merge(SIDES.map(s => rbox(0.004, 0.03, 0.03, 0.0015).translate(-0.807, 0.392, s * 0.489))),
    // short flexible hose down to the trailing arm, close to its pivot so that it hardly moves
    hoses: merge(SIDES.map(s => tube([[-0.807, 0.386, s * 0.489], [-0.822, 0.374, s * 0.492], [-0.842, 0.35, s * 0.505], [-0.885, 0.3425, s * 0.532], [LINE_END.x + 0.006, LINE_END.y + 0.007, s * (LINE_END.z - 0.002)], [LINE_END.x, LINE_END.y, s * LINE_END.z]], 0.005, 28, 10))),
    clips: merge([[0.872, CHART_BASE - 0.012, -0.181, 0.05], [0.517, CHART_BASE - 0.071, -0.195, 0.062], [-0.33, CHART_BASE - 0.031, -0.111, 0.024], [-0.6, CHART_BASE - 0.031, -0.111, 0.024]].map(([x, y, z, w]) => clip(x, y, z, w)).concat([-0.25, 0.05, 0.3].map(z => merge([rbox(0.026, 0.008, 0.014, 0.0025).translate(-0.79, 0.4025, z)])))),
    // the straps reach the floor above and the nearest points of the arm; the sheath ends in a ferrule on a stay from the hub plate
    bodyClip: holder(CLIP_B, [-0.806, 0.4045, CLIP_B[2]], true),
    armClips: merge([holder(ARM_CLIP, [-0.135, -0.05, -0.0515], true), holder(ON_ARM[3], [-0.237, 0.018, 0.0108]), holder(END, [END[0] + 0.004, END[1] - 0.012, 0.0265])]),
    armSheath: armSheath(),
// LISTING: sheaths 1504 mm on the right and 1443 on the left, the part in the cabin included. PHOTO: through the tunnel beside the filler's guard, then out along the back of the seat step
    cables: merge(SIDES.map(s => tube([[-0.189, floorTop(-0.19, 0.05) - 0.002, s * 0.05], [-0.2, CHART_BASE + 0.008, s * 0.055], [-0.225, CHART_BASE - 0.013, s * 0.066], [-0.27, CHART_BASE - 0.021, s * 0.086], [-0.4, CHART_BASE - 0.02, s * 0.088], [-0.67, CHART_BASE - 0.02, s * 0.088], [-0.752, CHART_BASE - 0.015, s * 0.09], [-0.773, CHART_BASE - 0.012, s * 0.105], [-0.779, CHART_BASE - 0.012, s * 0.122], [-0.782, CHART_BASE - 0.01, s * 0.155], /* up the step in the floor, behind the pipes and the purge line, which come down it on the left */ [-0.782, CHART_BASE - 0.004, s * 0.25], [-0.783, CHART_BASE + 0.0205, s * 0.308], [-0.778, CHART_BASE + 0.0671, s * 0.3471], [-0.774, CHART_BASE + 0.0848, s * 0.375], [CLIP_B[0], CLIP_B[1], s * CLIP_B[2]]], SHEATH, 90, 8))),
  }
}
/** The moving end of one handbrake cable: a free length that bends as the arm swings, and the part that rides on the arm. */
function RearCable({ s, G }: { s: 1 | -1; G: ReturnType<typeof build> }) {
  const arm = useRef<THREE.Group>(null!), m = useMemo(() => ({ hose: new Hose(FLEX_L, SHEATH, 0.06), ends: new CableEnds(), pose: new RearPose(), last: Infinity }), [])
  useFrame(() => {
    const e = m.ends.set(solveRear(m.pose, s, vehicle)), now = e.z.y + e.z.x
    arm.current.quaternion.copy(e.rel)
    if (Math.abs(now - m.last) < 2e-5) return // under a fiftieth of a millimetre: leave the mesh alone
    m.last = now; m.hose.update(e.a, e.da, e.z, e.dz)
  })
  return (
    <group scale={[1, 1, s]}>
      <mesh geometry={m.hose.geometry} material={M.dark} frustumCulled={false} /><mesh geometry={G.bodyClip} material={M.steelDark} />
      <group ref={arm} position={PIVOT}><mesh geometry={G.armSheath} material={M.dark} /><mesh geometry={G.armClips} material={M.steelDark} /></group>
    </group>
  )
}
export function Pipes() {
  const G = use(built('pipes'))
  return (
    <>
      <Part id="brakePipes" explode={[0, -0.1, 0]} label={[0.6, 0.18, -0.17]}>
        <mesh geometry={G.pipes} material={coated} /><mesh geometry={G.nuts} material={M.steel} /><mesh geometry={G.brackets} material={M.steelDark} />
        <mesh geometry={G.hoses} material={M.rubber} /><mesh geometry={G.clips} material={M.blackPart} />
      </Part>
      <Part id="handbrake">
        <mesh geometry={G.grommets} material={M.rubber} /><mesh geometry={G.cables} material={M.dark} />
        {SIDES.map(s => <RearCable key={s} s={s} G={G} />)}
      </Part>
    </>
  )
}
