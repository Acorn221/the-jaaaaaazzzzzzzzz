import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { DIFF, ENGINE_AT } from '../../data/layout'
import { CAR } from '../../data/spec'
import { built } from '../../perf/build'
import { circle, gearOutline, merge, plate, ring, sector, turned, type V2 } from '../../geo/gears'
import { vehicle } from '../../sim/vehicle'
import { useUI } from '../../store'
import { FRONT, FrontPose, rackShift, solveFront } from '../chassis/corner/kin'
import { M } from '../mats'
import { Part } from '../Part'
import { Bit } from './Bit'
import { around, move, snapRing } from './details'
import { heatCover } from './extras'
import { BEVEL, DIFF_END, OUT_SHOULDER } from './layout'

/**
 * Honda gives each shaft's length from the shoulder of the outer joint to the end of the 35 mm journal that runs in the diff's
 * oil seal (drawing SAA2EKFE16226600000LDAD07). DIFF_END in layout.ts is worked out from that.
 */
const CENTRE = 0.036 // DRAWING: outer joint centre to its shoulder
/** z of the tripod centres. The right one sits outboard of the clutch housing (EST) */
const INNER = { R: -0.128, L: DIFF_END.L - 0.058 }
/** The tripod rests this far outboard in its housing: suspension travel and steering push it in by up to 19 mm but pull it out by only 3 (worked out from the suspension model) */
const REST = 0.0115
const OUT = CAR.trackF / 2, JOINT = OUT - OUT_SHOULDER + CENTRE, OPEN = 1.9 // angle removed when the joints are shown cut open
const q = new THREE.Quaternion(), hq = new THREE.Quaternion(), e = new THREE.Euler(), hub = new THREE.Vector3(), joint = new THREE.Vector3(), dir = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1)
/** The wide end of the outer boot is clamped to the bell, so it stays square to it while the pleats bend: each ring tilts, and its centre stays near the shaft. Fades out over BEND, from BELL inboard of the joint. */
const BELL = 0.0205, BEND = 0.07, LEVELS = 24, bend = Array.from({ length: LEVELS + 1 }, () => new THREE.Quaternion()), rel = new THREE.Quaternion(), turnZ = new THREE.Quaternion(), vec = new THREE.Vector3(), slip = new THREE.Vector3(), AX = new THREE.Vector3(0, 0, 1)
export function bender(g: THREE.BufferGeometry | null, s: number) {
  if (!g) return null
  const p = g.attributes.position as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute, p0 = p.array.slice(), n0 = n.array.slice(), at: number[] = [], lv: number[] = [], last = new THREE.Quaternion()
  for (let i = 0; i < p.count; i++) { const t = 1 - Math.min(1, Math.max(0, (-s * p0[i * 3 + 2] - BELL) / BEND)), w = Math.round(t * t * (3 - 2 * t) * LEVELS); if (w) { at.push(i); lv.push(w) } }
  return (r: THREE.Quaternion) => {
    if (last.angleTo(r) < 0.004) return
    last.copy(r); slip.set(0, 0, -s * BELL).applyQuaternion(r); slip.z += s * BELL
    for (let k = 0; k <= LEVELS; k++) bend[k].identity().slerp(r, k / LEVELS)
    for (let k = 0; k < at.length; k++) { const i = at[k], j = i * 3, b = bend[lv[k]]; const z = p0[j + 2], on = -s * z <= BELL // on the bell: turns with it as one piece
      vec.set(p0[j], p0[j + 1], on ? z : 0).applyQuaternion(b); if (!on) { vec.addScaledVector(slip, lv[k] / LEVELS); vec.z += z }
      p.setXYZ(i, vec.x, vec.y, vec.z); vec.set(n0[j], n0[j + 1], n0[j + 2]).applyQuaternion(b); n.setXYZ(i, vec.x, vec.y, vec.z) }
    p.needsUpdate = n.needsUpdate = true
  }
}
const pose = new FrontPose(), body = { heave: 0, pitch: 0, roll: 0 }
const polar = (r: number, a: number): V2 => [r * Math.cos(a), r * Math.sin(a)]

/** Pleated rubber boot, hollow, from z0 to z1. */
function boot(z0: number, r0: number, z1: number, r1: number, folds: number, cut: number) {
  const o: V2[] = []; for (let i = 0; i <= folds * 2; i++) { const t = i / (folds * 2); o.push([z0 + (z1 - z0) * t, r0 + (r1 - r0) * t + (i === 0 || i === folds * 2 ? 0 : i % 2 ? 0.004 : -0.002)]) }
  return sector([...o, ...o.map(([z, r]): V2 => [z, r - 0.0016]).reverse()], 0, Math.PI * 2 - cut, 40)
}
/** Boot band with its fastener: a pinched ear, or the folded end of a double loop band. */
const band = (r: number, z: number, w: number, ear: boolean, cut: number) => { const f = new THREE.BoxGeometry(ear ? 0.003 : 0.0022, ear ? 0.0065 : 0.011, w * (ear ? 1 : 0.8)); f.translate(r + 0.0018, 0, z); f.rotateZ(1); return merge([sector([[z - w / 2, r - 0.0002], [z - w / 2, r + 0.0009], [z + w / 2, r + 0.0009], [z + w / 2, r - 0.0002]], 0, Math.PI * 2 - cut, 48), f]) }

/** Everything is built pointing outboard along +z. Inner parts: origin at the tripod. Shaft and outer parts: origin at the outer joint. */
export function buildShaft(side: 'L' | 'R', len: number, cut: number) {
  const s = side === 'R' ? 1 : -1, flip = (x: THREE.BufferGeometry) => { if (cut) x.rotateZ(s > 0 ? cut + 0.15 : Math.PI - 0.15); if (s < 0) x.rotateY(Math.PI); return x }, end = s * (DIFF_END[side] - INNER[side]), round = Math.PI * 2 - cut
  // inner joint: three-lobed housing with a track for each roller, 35 mm seal journal, splined stub with its set ring
  const lobe = (base: number, out: number, half: number): V2[] => Array.from({ length: 144 }, (_, i) => {
    const a = (i / 144) * Math.PI * 2, m = Math.abs((((a + Math.PI / 3) % ((Math.PI * 2) / 3)) + (Math.PI * 2) / 3) % ((Math.PI * 2) / 3) - Math.PI / 3), t = Math.abs(out * Math.sin(m)) < half ? out : Math.min(out, half / Math.sin(m))
    return polar(Math.max(base, t), a)
  })
  const inside = lobe(0.0185, 0.0335, 0.0108), shape = lobe(0.0335, 0.0385, 0.0165)
  const wedge = (p: V2[]): V2[] => cut ? [...p.filter(([x, y]) => { const a = (Math.atan2(y, x) + Math.PI * 2) % (Math.PI * 2); return a < round })] : p
  const cup = cut
    ? plate([...wedge(shape), ...wedge(inside).reverse()], -0.02, 0.026) : plate(shape, -0.02, 0.026, [], inside)
  const inner = merge([cup, sector([[0.026, 0.0335], [0.026, 0.0385], [0.034, 0.0385], [0.034, 0.0345]], 0, round, 56), turned([[-0.0375, 0], [-0.0375, 0.0175], [-0.032, 0.022], [-0.026, 0.0345], [-0.02, 0.0345], [-0.02, 0]], 56),
    // journal at the seal, then a waist where it passes the clutch housing
    turned(side === 'R' ? [[end, 0], [end, 0.0175], [end + 0.021, 0.0175], [end + 0.0235, 0.0145], [-0.05, 0.0145], [-0.0375, 0.0175], [-0.0375, 0]] : [[end, 0], [end, 0.0175], [-0.0375, 0.0175], [-0.0375, 0]], 40),
    plate(gearOutline(25, 0.0121), Math.min(end, s * (BEVEL.z + s * 0.014 - INNER[side])), end)]) // 25 teeth: seller listing for this joint's Honda number
  const setRing = snapRing(0.0134, 0.0113, end - 0.046, 0.0018) // Honda's 2008 UK catalogue: 26 x 1.8
  // spider and rollers
  const spider = merge([plate(circle(0.0165), -0.0095, 0.0095, [[0, 0, 0.0116]]), ...around(3, a => { const c = new THREE.CylinderGeometry(0.0062, 0.0075, 0.015, 18); c.translate(0, 0.0225, 0); return c.rotateZ(a - Math.PI / 2) })])
  const circlip = snapRing(0.0138, 0.0107, -0.0107, 0.0012)
  const rollers = merge(around(3, a => { const r = turned([[-0.0058, 0.0066], [-0.0058, 0.0092], [-0.003, 0.0102], [0, 0.0105], [0.003, 0.0102], [0.0058, 0.0092], [0.0058, 0.0066], [-0.0058, 0.0066]], 28); r.rotateY(Math.PI / 2); r.translate(0.0245, 0, 0); return r.rotateZ(a) }))
  const shaft = merge([turned([[-len - 0.0118, 0], [-len - 0.0118, 0.0098], [-len + 0.0125, 0.0098], [-len + 0.014, 0.0115], [-len + 0.02, 0.0125], [-0.05, 0.0125], [-0.044, 0.0112], [-0.0115, 0.0112], [-0.0115, 0.0098], [0.011, 0.0098], [0.0125, 0.009], [0.0125, 0]], 32), ...[[-len - 0.0108, -len + 0.0125], [-0.0115, 0.0115]].map(([a, b]) => plate(gearOutline(28, 0.0105), a, b))]) // 28 teeth at both ends: seller listings for both joints
  const stopRing = snapRing(0.0121, 0.0099, 0.0098)
  // MANUAL (reassembly, step 9): 516 to 520 mm from the outer joint's shoulder to the damper's inboard face. DRAWING: 34 mm wide, clamp collar outboard
  const dz = -(0.518 - CENTRE), damper = side === 'R' ? merge([turned([[dz, 0.0126], [dz, 0.0275], [dz + 0.001, 0.0285], [dz + 0.033, 0.0285], [dz + 0.034, 0.0275], [dz + 0.034, 0.0165], [dz + 0.05, 0.0165], [dz + 0.05, 0.0126], [dz, 0.0126]], 40)]) : null
  /** Inner boot and outer boot. */
  const boots = [boot(-len + 0.0215 - REST, 0.0402, -len + 0.098, 0.0145, 4, cut), boot(-0.127, 0.0142, -0.0135, 0.0422, 7, cut)].map(flip)
  /** From the gearbox outwards: two on the inner boot, two on the outer boot, one on the damper. */
  const bands = [band(0.0405, -len + 0.0265 - REST, 0.008, false, cut), band(0.0146, -len + 0.0955, 0.007, false, cut), band(0.0143, -0.1245, 0.007, true, cut), band(0.0424, -0.0172, 0.006, true, cut), ...(side === 'R' ? [band(0.0166, dz + 0.043, 0.007, false, cut)] : [])].map(flip)
  // outer ball joint: six balls between a grooved race and the bell, held in line by the cage
  const R = 0.0245, br = 0.0083
  const prof = (r: number, z0: number, z1: number, n = 10): V2[] => Array.from({ length: n + 1 }, (_, i) => { const z = z0 + ((z1 - z0) * i) / n; return [z, Math.sqrt(r * r - z * z)] })
  const bell = merge([sector([[-0.0205, 0.0405], [-0.0118, 0.0405], [-0.0116, 0.042], [0.006, 0.042], [0.019, 0.036], [0.0262, 0.027], [0.0345, 0.027], [0.0345, 0.0195], [CENTRE, 0.0195], [CENTRE, 0], [0.0295, 0], ...prof(0.0305, 0.0295, -0.0205)], 0, round, 56)])
  // No toothed ring on this joint: Honda's manual puts a magnetic encoder in the front wheel bearing (SAA2E00B20200036401KBAT20), which chassis/corner/sensors.ts draws
  const stub = merge([turned([[CENTRE, 0], [CENTRE, 0.0145], [CENTRE + 0.012, 0.0138], [CENTRE + 0.012, 0]], 32), plate(gearOutline(26, 0.0132), CENTRE + 0.012, CENTRE + 0.044), turned([[CENTRE + 0.044, 0], [CENTRE + 0.044, 0.0108], [CENTRE + 0.064, 0.0108], [CENTRE + 0.065, 0.0098], [CENTRE + 0.065, 0]], 28)])
  const race = merge([sector([[-0.0105, 0.0114], ...prof(0.0208, -0.0105, 0.0105), [0.0105, 0.0114]], 0, Math.PI * 2, 48)])
  const balls = merge(around(6, a => move(new THREE.SphereGeometry(br, 13, 9), ...polar(R, a), 0)))
  const z = 0.0128, w = 0.0066, cage = merge([[-z, -w], [w, z]].map(([a, b]) => sector([...prof(0.0268, a, b, 4), ...prof(0.0236, a, b, 4).reverse()], 0, Math.PI * 2, 48)).concat(around(6, a => { const g = new THREE.BoxGeometry(0.0026, 0.0088, 2 * w + 0.001); g.translate(0.0251, 0, 0); return g.rotateZ(a) }, Math.PI / 6)))
  return { inner: flip(inner), setRing: flip(setRing), circlip: flip(circlip), stopRing: flip(stopRing), spider: flip(spider), rollers: flip(rollers), shaft: flip(shaft), damper: damper && flip(damper), bootParts: boots, bandParts: bands, /** The same pieces as one shape. */ get boots() { return merge(boots.map(b => b.clone())) }, get bands() { return merge(bands.map(b => b.clone())) }, outer: flip(merge([bell, stub])), race: flip(race), balls: flip(balls), cage: flip(cage) }
}

/** How far each part slides outboard along the shaft in the pulled-apart view. The boots stay round the bar, clear of the joints. */
export const APART_AT = { setRing: -0.02, circlip: 0.045, spider: 0.075, bar: 0.13, boots: [0.15, 0.09], bands: [0.133, 0.17, 0.07, 0.112, 0.225], damper: 0.19, stopRing: 0.155, outer: 0.215 }

const lengthOf = (side: 'L' | 'R') => Math.abs((side === 'R' ? 1 : -1) * (OUT - JOINT) - ENGINE_AT[2] - INNER[side]) - REST
/** Both shafts whole, made at build time. The cut-open ones are made when they are first shown. */
export const closedShafts = () => ({ L: buildShaft('L', lengthOf('L'), 0), R: buildShaft('R', lengthOf('R'), 0) })
/** A copy with plain numbers that may be bent out of shape. */
function pliable(g: THREE.BufferGeometry) {
  const c = new THREE.BufferGeometry(); c.setIndex(g.index)
  for (const k in g.attributes) { const a = g.attributes[k], s = a.itemSize, o = new Float32Array(a.count * s); for (let i = 0; i < a.count; i++) for (let j = 0; j < s; j++) o[i * s + j] = a.getComponent(i, j); c.setAttribute(k, new THREE.BufferAttribute(o, s)) }
  return c
}
function Shaft({ side }: { side: 'L' | 'R' }) {
  const s = side === 'R' ? 1 : -1, i = side === 'R' ? 1 : 0, zi = INNER[side], len = lengthOf(side), ready = use(built('driveshafts'))[side]
  const open = useUI(u => u.casing !== 'solid')
  const aim = useRef<THREE.Group>(null!), spin = useRef<THREE.Group>(null!), tulip = useRef<THREE.Group>(null!), hubG = useRef<THREE.Group>(null!), stub = useRef<THREE.Group>(null!), mid = useRef<THREE.Group>(null!), tri = useRef<THREE.Group>(null!)
  const g = useMemo(() => { const b = open ? buildShaft(side, len, OPEN) : ready, soft = <T,>(x: T) => (x ? pliable(x as unknown as THREE.BufferGeometry) as unknown as T : x); return { ...b, bootParts: b.bootParts.map(soft), bandParts: b.bandParts.map(soft) } }, [open, ready])
  const bends = useMemo(() => [...g.bootParts, ...g.bandParts].map(x => bender(x, s)), [g])
  useFrame(() => {
    // the knuckle, in the mirrored axes of its side: taken from the suspension, or solved here if that is not running
    let p = FRONT[i]
    if (p.ball.lengthSq() < 0.01) { body.heave = vehicle.heave; body.pitch = vehicle.pitch; body.roll = vehicle.roll; p = solveFront(pose, s, body, rackShift(vehicle.steer)) }
    joint.set(0, 0, -JOINT).applyQuaternion(p.quat).add(p.wheel); joint.z *= s; hub.copy(p.wheel); hub.z *= s
    hq.set(p.quat.x * s, p.quat.y * s, p.quat.z, p.quat.w)
    // into powertrain axes, undoing the movement of the sprung body
    q.setFromEuler(e.set(vehicle.roll, 0, vehicle.pitch)).invert(); joint.y -= vehicle.heave; joint.applyQuaternion(q); hq.premultiply(q)
    joint.x -= ENGINE_AT[0]; joint.y -= ENGINE_AT[1]; joint.z -= ENGINE_AT[2]
    const phase = -vehicle.vWheel[i]
    dir.set(joint.x - DIFF[0], joint.y - DIFF[1], joint.z - zi); dir.multiplyScalar(s).normalize()
    aim.current.position.copy(joint); aim.current.quaternion.setFromUnitVectors(Z, dir); spin.current.rotation.z = phase
    tulip.current.rotation.z = phase; tri.current.position.z = -s * len // the tripod is fixed to the shaft and slides along the housing as the wheel moves
    hubG.current.position.copy(joint); hubG.current.quaternion.copy(hq); stub.current.rotation.z = phase
    turnZ.setFromAxisAngle(AX, phase); rel.copy(aim.current.quaternion).multiply(turnZ).invert().multiply(hq).multiply(turnZ); for (const b of bends) b?.(rel)
    mid.current.quaternion.copy(aim.current.quaternion).slerp(hq, 0.5); mid.current.position.copy(joint) // the cage halves the angle, which keeps the speed constant
  })
  const cage = useRef<THREE.Group>(null!), out = (d: number): [number, number, number] => [0, 0, s * d]
  useFrame(() => { cage.current.rotation.z = spin.current.rotation.z })
  return (
    <>
      <group ref={tulip} position={[DIFF[0], DIFF[1], zi]}><Bit id="gbInnerJoint"><mesh geometry={g.inner} material={M.steelDark} castShadow /></Bit><Bit id="gbShaftSetRing" off={out(APART_AT.setRing)}><mesh geometry={g.setRing} material={M.steel} /></Bit></group>
      <group ref={aim}><group ref={spin}>
        <Bit id="gbShaftBar" off={out(APART_AT.bar)}><mesh geometry={g.shaft} material={M.steelDark} castShadow /></Bit>{g.bootParts.map((b, k) => <Bit key={k} id="gbShaftBoot" off={out(APART_AT.boots[k])}><mesh geometry={b} material={M.rubber} castShadow /></Bit>)}<Bit id="gbShaftStopRing" off={out(APART_AT.stopRing)}><mesh geometry={g.stopRing} material={M.steel} /></Bit><Bit id="gbOuterJoint" off={out(APART_AT.outer)}><mesh geometry={g.race} material={M.steelDark} /></Bit>
        {g.bandParts.map((b, k) => <Bit key={k} id="gbBootBand" off={out(APART_AT.bands[k])}><mesh geometry={b} material={M.cap} /></Bit>)}{g.damper && <Bit id="gbShaftDamper" off={out(APART_AT.damper)}><mesh geometry={g.damper} material={M.rubber} /></Bit>}
        <group ref={tri}><Bit id="gbInnerJoint" off={out(APART_AT.spider)}><mesh geometry={g.spider} material={M.steelDark} /><mesh geometry={g.rollers} material={M.steel} /></Bit><Bit id="gbTripodClip" off={out(APART_AT.circlip)}><mesh geometry={g.circlip} material={M.steel} /></Bit></group>
      </group></group>
      <group ref={mid}><group ref={cage}><Bit id="gbOuterJoint" off={out(APART_AT.outer)}><mesh geometry={g.balls} material={M.steel} /><mesh geometry={g.cage} material={M.brass} /></Bit></group></group>
      <group ref={hubG}><group ref={stub}><Bit id="gbOuterJoint" off={out(APART_AT.outer)}><mesh geometry={g.outer} material={M.steelDark} castShadow /></Bit></group></group>
    </>
  )
}
function HeatCover() {
  const g = useMemo(heatCover, []), at: [number, number, number] = [0.03, 0.05, -0.075]
  return <group position={[DIFF[0], DIFF[1], 0]}><Bit id="gbHeatCover" off={[-0.08, 0, 0]} label={at}><mesh geometry={g.cover} material={M.blackPart} castShadow /></Bit><Bit id="gbHeatCoverBolt" off={[-0.12, 0, 0]} label={at}><mesh geometry={g.bolts} material={M.steelDark} /></Bit></group>
}
export const Driveshafts = () => (
  <Part id="driveshaft" explode={[-0.3, -0.06, 0]} label={[-0.15, 0.02, 0.1]}><Shaft side="L" /><Shaft side="R" /><HeatCover /></Part>
)
