import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { use, useRef } from 'react'
import * as THREE from 'three'
import { built } from '../../../perf/build'
import { useNeed } from '../../../perf/needs'
import { Stage } from '../../../perf/stage'
import { useUI } from '../../../store'
import { M } from '../../mats'
import { DoorWires } from '../../wiring/view/DoorWires'
import { Part } from '../../Part'
import { B } from '../mats'
import { D } from './fabric'
import { RAIL, type DoorGeo, type Which } from './geo'
import { F, type Frame } from './frames'
import { windows, type Pane } from './windows'
import { keeper } from '../../../perf/kept'

const keep = keeper()

const TRAVEL = 4 // seconds from shut to open, estimated

/** The pane, which slides down between the skin and the door steel. */
export function DoorGlass({ g, k, s, xray }: { g: DoorGeo; k: Pane; s: number; xray: boolean }) {
  const mesh = useRef<THREE.Mesh>(null!), car = useRef<THREE.Mesh>(null!), last = useRef(-1), pane = keep(k, () => { const c = g.glass.clone(); c.boundingSphere = new THREE.Sphere(new THREE.Vector3(k[0] === 'F' ? 0.15 : -0.65, 0.95, 0.75), 1); return c })
  useFrame((_, dt) => {
    const w = windows, d = w.want[k] - w.now[k]
    if (d) w.now[k] += Math.sign(d) * Math.min(Math.abs(d), Math.min(dt, 0.1) / TRAVEL)
    if (w.now[k] === last.current) return
    last.current = w.now[k]
    const f = Math.min(w.now[k] * g.steps, g.steps - 1e-4), i = f | 0, u = f - i, n = g.nv * 3, a = pane.attributes.position, A = a.array as Float32Array
    for (let q = 0; q < n; q++) A[q] = g.path[i * n + q] * (1 - u) + g.path[(i + 1) * n + q] * u
    a.needsUpdate = true
    const e = Math.min(w.now[k] * RAIL, RAIL - 1e-4), j = (e | 0) * 3, v = e - (e | 0), at = (c: number) => g.rail[j + c] * (1 - v) + g.rail[j + 3 + c] * v; car.current?.position.set(at(0), at(1), at(2))
  })
  return (
    <group scale={[1, 1, s]}>
      <mesh name="door-glass" ref={mesh} geometry={pane} material={M.glass} renderOrder={2} />
      {!xray && <mesh name="door-carrier" ref={car} geometry={g.carrier} material={D.zinc} />}
    </group>
  )
}

/** Everything between the skin and the card. None of it shows while the doors are shut, so it is left out until something can show it. */
function Works({ p, w }: { p: DoorGeo; w: Which }) {
  const g = use(built('doorWorks'))[w], t = use(built('doors'))[w]
  return (
    <>
      <mesh name="door-film" geometry={t.film} material={D.film} renderOrder={1} /><mesh name="door-glue" geometry={t.glue} material={M.rubber} />
      <Part id="doorLatch"><mesh name="door-latch" geometry={g.latch} material={M.steel} /><mesh name="door-claw" geometry={g.claw} material={M.dark} /><mesh name="door-rods" geometry={g.rods} material={D.zinc} /></Part>
      <Part id="impactBeam"><mesh name="door-beam" geometry={g.beam} material={D.zinc} /></Part>
      <Part id="windowRegulator"><mesh name="door-rail" geometry={g.rail} material={D.zinc} /><mesh name="door-rail" geometry={p.guides} material={D.zinc} /><mesh name="door-motor" geometry={g.motor} material={M.blackPart} /><mesh name="door-actuator" geometry={g.actuator} material={M.blackPart} /><mesh name="door-cables" geometry={g.cables} material={M.rubber} /></Part>
    </>
  )
}
const Clips = ({ w }: { w: Which }) => <mesh name="door-clips" geometry={use(built('doorWorks'))[w].clips} material={M.plug} /> // these come away with the trim
/** Trim, seals and, once needed, the steel and mechanism. The trim pulls away with the Pull apart slider. */
export function DoorInside({ g: p, k, s }: { g: DoorGeo; k: Pane; s: number }) {
  const w: Which = k[0] === 'F' ? 'F' : 'R', g = use(built('doors'))[w]
  const trim = useRef<THREE.Group>(null!), driver = k === 'FR', sw = driver && g.driverSw ? g.driverSw : g.oneSw
  useFrame((_, dt) => { const z = -0.45 * useUI.getState().explode, p = trim.current.position; p.z += (z - p.z) * (1 - Math.exp(-dt * 7)) })
  const press = (e: ThreeEvent<MouseEvent>) => { if (e.delta > 4) return; e.stopPropagation(); if (driver) windows.all(windows.want.FR > 0.5 ? 0 : 1); else windows.toggle(k) }
  return (
    <group scale={[1, 1, s]}>
      <mesh name="door-steel" geometry={g.steel} material={D.steel} receiveShadow /><mesh name="door-bolts" geometry={g.steelBolts} material={M.steel} /><mesh name="door-plugs" geometry={g.plugs} material={M.rubber} /><mesh name="door-liner" geometry={g.liner} material={D.liner} /><mesh name="door-basket" geometry={g.basket} material={M.steelDark} /><mesh name="door-cone" geometry={g.cone} material={D.cone} />
      <Stage step={Infinity} need={useNeed('doors')} shapes={['doorWorks']}><Works p={p} w={w} /></Stage>{w === 'F' && <DoorWires />}
      <mesh name="door-frameIn" geometry={p.frameIn} material={M.dark} /><mesh name="door-frameRim" geometry={p.frameRim} material={M.dark} />
      <mesh name="door-seals" geometry={g.seals} material={M.rubber} />
      <group ref={trim}><Part id="doorTrim">
        <mesh name="door-card" geometry={g.card} material={D.card} castShadow receiveShadow /><mesh name="door-cloth" geometry={g.cloth} material={D.cloth} receiveShadow /><mesh name="door-arm" geometry={g.arm} material={D.card} castShadow receiveShadow />
        <mesh name="door-voids" geometry={g.voids} material={D.void} /><mesh name="door-bezel" geometry={g.bezel} material={D.arm} /><mesh name="door-bowl" geometry={g.bowl} material={D.bowl} /><mesh name="door-silver" geometry={g.silver} material={D.silver} /><mesh name="door-silver" geometry={g.edge} material={D.edge} /><mesh name="door-screw" geometry={g.screw} material={D.mark} />
        <mesh name="door-grille" geometry={g.grille} material={D.card} /><mesh name="door-knob" geometry={g.knob} material={D.gloss} /><Stage step={Infinity} need={useNeed('doors')} shapes={['doorWorks']}><Clips w={w} /></Stage>
        <group onClick={press}><mesh name="door-sw" geometry={sw.panel} material={D.arm} /><mesh name="door-sw" geometry={sw.keys} material={D.arm} /><mesh name="door-sw" geometry={sw.marks} material={D.mark} />{driver && g.driverSw && <mesh name="door-sw" geometry={g.driverSw.red} material={D.red} />}</group>
      </Part></group>
    </group>
  )
}

/** Outside of a window frame. Its meshes are already in place for their own side. */
export function WindowFrame({ g, s }: { g: Frame; s: number }) {
  return <group scale={[1, 1, s]}><mesh name="frame-satin" geometry={g.satin} material={F.satin} castShadow />{g.frame && <mesh name="frame" geometry={g.frame} material={F.frame} />}<mesh name="frame-seal" geometry={g.seal} material={F.seal} />{g.print && <mesh name="frame-print" geometry={g.print} material={F.print} />}</group>
}
