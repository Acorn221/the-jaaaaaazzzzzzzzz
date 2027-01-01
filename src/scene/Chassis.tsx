import { useFrame } from '@react-three/fiber'
import { use, useRef, type ReactNode } from 'react'
import { built, type BuilderName } from '../perf/build'
import * as THREE from 'three'
import { ARCHES, cut, panelZ, refine, toGeometry } from '../geo/body'
import { vehicle } from '../sim/vehicle'
import { Corners } from './chassis/corner/Corners'
import { SteeringRack } from './chassis/rack/SteeringRack'
import { Exhaust } from './chassis/Exhaust'
import { Pipes } from './chassis/Pipes'
import { CHART_BASE } from './chassis/ride'
import { Underbody } from './chassis/Underbody'
import { RAIL } from './frame/rail'
import { Lower } from './frame/Lower'
import { Stage } from '../perf/stage'
import { useUI } from '../store'
import { housingWall, housingZ, LINER } from './chassis/arch'
import { archLiners, LINER_GAP, WELL } from './chassis/liner'
import { cyl, linerGeo, merge, rbox, SPLASH_Z, tube, type V3 } from './chassis/geo'
import { SubframeWeight } from './missing/Small'
import { MissingBay } from './missing/Missing'
import { Bay } from './bay/Bay'
import { M } from './mats'
import { Part } from './Part'
import { BodyElectrics } from './wiring/BodyElectrics'
import { RearWires } from './wiring/view/RearWires'
import { PedalSensor } from './engine/bolton'

/** Dimensions in metres. [S] sourced, [E] estimated. */
const DIM = {
  battery: [0.127, 0.2, 0.187] as V3, // [E] usual case for the 28 Ah battery Honda specifies
  radiator: { w: 0.62, h: 0.36, t: 0.026 }, fanR: 0.147, // [E]
  servoR: 0.099, // [E]
  linerGap: LINER_GAP, // liners sit just outside the body's arch radius
}
/** Arch linings, seen only from outside: without this the light of the cabin fell on part of them, with a sharp step (as frame/Lower.tsx). */
const lining = M.dark.clone(); lining.fx = { ...lining.fx, outside: true }
const PI = Math.PI
const SIDES = [-1, 1] as const
/** Top edge of the splash sheet: under the side rail */
const LIP = RAIL.low(1.4) - 0.002
/** Opening in the right front well's wall for the engine mount, up to the wall's curved edge; bay/panels.ts closes it with a pocket. */
const MOUNT_GAP = { x: [1.3, 1.472], y: CHART_BASE + 0.302, z: 0.533 }

/** The right front liner with an opening over the engine mount; the pocket in bay/panels.ts closes it and laps the edge. */
function openLiner(g: THREE.BufferGeometry) {
  const m = { p: [...g.attributes.position.array], n: [...g.attributes.normal.array], i: [...g.index!.array] }, [x0, x1] = MOUNT_GAP.x
  return toGeometry(cut(m, (x, y, z) => Math.max(z - MOUNT_GAP.z, x0 - x, x - x1, 0.5 - y)).outside)
}
/** The front well's wall stops where the side rail passes through it: the rail's outer face closes the well there. */
function overRail(g: THREE.BufferGeometry) {
  const [ax, ay, rad] = ARCHES[0], R = rad + DIM.linerGap, m = { p: [...g.attributes.position.array], n: [...g.attributes.normal.array], i: [...g.index!.array] }
  return toGeometry(cut(refine(m, () => true, 3), (x, y) => { const X = ax + x * R, Y = ay + y * R; return Math.max(RAIL.top(X) - 0.003 - Y, X < 1.116 ? housingZ(X, Y) - LINER - 0.4585 : -1) }).inside)
}
/** The liner's face against the housing that closes the footwell, inside the barrel. */
function archLiner() {
  const [ax, ay, rad] = ARCHES[0], R = rad + DIM.linerGap
  return toGeometry(cut(refine(housingWall(LINER, 0, 0.02), () => true, 1), (x, y, z) => Math.max(Math.hypot(x - ax, y - ay) - R, 0.4565 - z)).inside)
}
/**
 * The liner's channel over the side rail, which stands outboard of the well's wall. PHOTO: the arches of 2005 to 2008 cars are black all the way round.
 * EST: its shape. It follows the rail 1.5 mm off, and 0.3 mm off where the tread comes within 0.7 mm of the rail at full lock in full bump.
 */
const COVER = { gap: 0.0015, wall: 0.4565, from: 1.045, to: 1.6, round: 0.006, step: 0.006 }
function railCover() {
  const { gap, wall, round: q } = COVER, [ax, ay, rad] = ARCHES[0], n = Math.round((COVER.to - COVER.from) / COVER.step), p: number[] = [], i: number[] = []
  for (let k = 0; k <= n; k++) {
    const x = COVER.from + k * COVER.step, near = THREE.MathUtils.smoothstep(x, 1.34, 1.4) * (1 - THREE.MathUtils.smoothstep(x, 1.52, 1.58)), o = Math.max(wall + 0.001, RAIL.outer(x) + gap - 0.0012 * near), t = RAIL.top(x) + gap, b = RAIL.low(x) - gap, w = Math.min(q, o - wall)
    for (const [z, y] of [[wall, t], [o - w, t], [o - w * 0.3, t - q * 0.3], [o, t - q], ...[0.25, 0.5, 0.75].map(v => [o, t - q + (b + 2 * q - t) * v]), [o, b + q], [o - w * 0.3, b + q * 0.3], [o - w, b], [wall, b]]) p.push(x, y, z)
  }
  for (let k = 0; k < n; k++) for (let j = 0; j < 10; j++) { const a = k * 11 + j, c = a + 11; i.push(a, a + 1, c, a + 1, c + 1, c) }
  const g = toGeometry(cut({ p, n: p.map((_, k) => (k % 3 === 2 ? 1 : 0)), i }, (x, y) => Math.hypot(x - ax, y - ay) - rad - DIM.linerGap).inside); g.computeVertexNormals(); return g
}
/** Shapes, for perf/pageBuilders.ts */
export function chassisShapes() {
  const liners = archLiners()
  return {
    // both stop above the body's lower edge; the rear one stops higher at the back, over the bumper's edge
    railCover: railCover(), archLiner: archLiner(), liners, mountLiner: openLiner(liners[0]),
    // lower front corner of the front wheel well, ahead of the driveshaft: hides the engine from the arch (EST). It stands between the gearbox mount (z 0.454) and the tyre, which reaches z 0.467 at full lock in full rebound
    splash: (() => { const [x, y, rad] = ARCHES[0], R = rad + DIM.linerGap, s = new THREE.Shape(); s.moveTo(1.335, LIP); for (let i = 0; i <= 20; i++) { const a = Math.asin((LIP - y) / R) * (1 - i / 20) + Math.asin((0.244 - y) / R) * (i / 20); s.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R) } s.lineTo(1.42, 0.244); s.lineTo(1.35, 0.34); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: false }) })(), // its top edge lies behind the rail
    linerWalls: [0.36, 0.245].map((a, i) => { const s = new THREE.Shape(); s.absarc(0, 0, 1, a, PI - a, false); s.closePath(); return i ? new THREE.ShapeGeometry(s, 40) : overRail(new THREE.ShapeGeometry(s, 40)) }),
    // the same wall with the notch cut from its top edge, on the unit circle like the others
    mountWall: (() => {
      const [x, y, rad] = ARCHES[0], R = rad + DIM.linerGap, s = new THREE.Shape(), a = 0.36, [x0, x1] = MOUNT_GAP.x.map(v => (v - x) / R), low = (MOUNT_GAP.y - y) / R
      s.absarc(0, 0, 1, a, Math.acos(x1), false); s.lineTo(x1, low); s.lineTo(x0, low); s.lineTo(x0, Math.sqrt(1 - x0 * x0)); s.absarc(0, 0, 1, Math.acos(x0), PI - a, false); s.closePath()
      return overRail(new THREE.ShapeGeometry(s, 40))
    })(),
  }
}

/** Copies the sprung body's motion, for everything bolted to the shell. */
function Sprung({ children }: { children: ReactNode }) {
  const g = useRef<THREE.Group>(null!)
  useFrame(() => { g.current.position.y = vehicle.heave; g.current.rotation.set(vehicle.roll, 0, vehicle.pitch) })
  return <group ref={g}>{children}</group>
}

/** Everything here but the corners is under or behind something, so it comes right after the car is on screen. */
const UNDER: BuilderName[] = ['rack', 'underbody', 'exhaust', 'pipes', 'bay', 'undertray', 'chassis']
export function Chassis() {
  return (
    <group>
      <Corners />
      <Stage step={1} shapes={UNDER}><Under /></Stage>
    </group>
  )
}
function Under() {
  const G = use(built('chassis'))
  return (
    <Sprung>
      <SteeringRack />
      <Underbody />
      <Exhaust />
      <Pipes />
      <Stage step={1} quiet shapes={['lower']}><Lower /></Stage>
      {ARCHES.slice(0, 1).flatMap(([x, y, rad], i) => SIDES.map(s => (
        <Part key={x + s} id="innerFender"><mesh geometry={i === 0 && s > 0 ? G.mountLiner : G.liners[i]} material={lining} scale={[1, 1, s]} /><group position={[x, y, 0]} scale={[rad + DIM.linerGap, rad + DIM.linerGap, 1]}><mesh geometry={i === 0 && s > 0 ? G.mountWall : G.linerWalls[i]} material={lining} position={[0, 0, s * (WELL[i] + 0.001)]} /></group></Part>
      )))}
      {SIDES.map(s => <Part key={'splash' + s} id="innerFender"><group scale={[1, 1, s]}><mesh geometry={G.splash} material={lining} position={[0, 0, SPLASH_Z]} /><mesh geometry={G.railCover} material={lining} /><mesh geometry={G.archLiner} material={lining} /></group></Part>)}
      <Bay /><MissingBay /><SubframeWeight />
      <BodyElectrics /><RearWires />
      <PedalSensor />
    </Sprung>
  )
}

