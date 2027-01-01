/** Fuel rail, injectors and EGR valve. */
import { use, useRef } from 'react'
import { built } from '../../../perf/build'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { cycleOf, DEG } from '../../../sim/kinematics'
import { vehicle } from '../../../sim/vehicle'
import { M } from '../../mats'
import { CZ } from '../dims'
import { Fixed, got } from './common'
import { AXIS, EX, EZ, INJ_CUT, TIP } from './fuelShape'

const sprayMat = new THREE.MeshBasicMaterial({ color: '#bfe3ff', transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide })
const NONE = () => null, mx = new THREE.Matrix4()
/** Honda paper: injection ends 20 degrees after top dead centre on the intake stroke. Length of the pulse EST, longer with load. */
const END = 380
export function Injectors() {
  const g = got(use(built('bolton')).injectors), spray = useRef<THREE.InstancedMesh>(null!), needle = useRef<THREE.InstancedMesh>(null), sent = useRef(-1)
  useFrame(() => {
    const deg = vehicle.vCrank / DEG, w = 60 + 120 * vehicle.load
    // send the positions to the graphics card only when an injector opens or shuts
    let now = 0
    if (vehicle.running) for (let i = 0; i < 4; i++) { const c = cycleOf(i, deg); if (c < END && c > END - w) now |= 1 << i }
    if (now === sent.current) return
    sent.current = now
    for (let i = 0; i < 4; i++) {
      const on = (now >> i & 1) === 1, lift = on ? 0.0009 : 0
      mx.makeScale(on ? 1 : 1e-6, on ? 1 : 1e-6, on ? 1 : 1e-6).setPosition(0, 0, CZ[i] * 0.001); if (!on) mx.setPosition(TIP[0] * 0.001, TIP[1] * 0.001, CZ[i] * 0.001)
      spray.current.setMatrixAt(i, mx)
      if (needle.current) { mx.makeTranslation(AXIS.x * lift, AXIS.y * lift, CZ[i] * 0.001); needle.current.setMatrixAt(i, mx) }
    }
    spray.current.instanceMatrix.needsUpdate = true; if (needle.current) needle.current.instanceMatrix.needsUpdate = true
  })
  const id = 'injectors'
  return (
    <>
      <Fixed id={id} cut={INJ_CUT} make={() => [[g.body, M.steel, 'shell'], [g.boss, M.blackPart, 'always'], [g.seals, M.rubber, 'always'], [g.coil, M.copper, 'in'], [g.core, M.brass, 'in'], [g.rail, M.cap, 'shell'], [g.damper, M.steelDark, 'always'], [g.pipe, M.steel, 'always']]} />
      <instancedMesh ref={needle} args={[g.needle, M.steelDark, 4]} frustumCulled={false} raycast={NONE} />
      <instancedMesh ref={spray} args={[g.spray, sprayMat, 4]} frustumCulled={false} raycast={NONE} renderOrder={3} />
    </>
  )
}

export function EgrValve() {
  const g = got(use(built('bolton')).egr), lift = useRef<THREE.Group>(null!)
  // open at part load with the engine warm (EST), shut at idle and full throttle
  useFrame((_, dt) => { const l = vehicle.running && vehicle.temp > 60 ? Math.max(0, Math.sin(Math.PI * Math.min(1, vehicle.throttle))) : 0; lift.current.position.y += (l * 0.005 - lift.current.position.y) * Math.min(1, dt * 8) })
  const id = 'egr'
  return (
    <group position={[EX * 0.001, 0, EZ * 0.001]}>
      <Fixed id={id} make={() => [[g.shell, M.alu, 'shell'], [g.dome, M.blackPart, 'shell'], [g.ring, M.alu, 'shell'], [g.bolts, M.steel, 'always'], [g.coil, M.copper, 'in'], [g.spring, M.steel, 'in'], [g.seat, M.steel, 'in']]} /><group ref={lift}><Fixed id={id} make={() => [[g.pintle, M.steel, 'in']]} /></group>
    </group>
  )
}
