/** Starter motor: permanent magnet motor, solenoid, lever and sliding pinion. */
import { use, useRef } from 'react'
import { built } from '../../../perf/build'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FLYWHEEL } from '../../gearbox/layout'
import { vehicle } from '../../../sim/vehicle'
import { M } from '../../mats'
import { Fixed, got } from './common'
import { AT, CUT, REST, RING, TEETH } from './starterShape'

export { AT }
export function Starter() {
  const g = got(use(built('bolton')).starter), arm = useRef<THREE.Group>(null!), pin = useRef<THREE.Group>(null!), plu = useRef<THREE.Group>(null!), lev = useRef<THREE.Group>(null!), s = useRef({ out: 0, a: 0, off: 0, on: false })
  useFrame((_, dt) => {
    const q = s.current, on = vehicle.cranking > 0
    // Before it slides in, the pinion turns to the nearest space between the ring gear's teeth; from there it follows the crank exactly
    const mesh = (vehicle.vCrank * FLYWHEEL.teeth) / TEETH, pitch = (2 * Math.PI) / TEETH
    if (on && !q.on) { q.off = q.a - mesh; q.off -= pitch * Math.round(q.off / pitch) }
    q.on = on
    if (on) { q.off *= Math.exp(-dt * 30); if (Math.abs(q.off) < 0.01) q.off = 0; q.a = mesh + q.off }
    else if (q.out > 0.25) q.a = mesh // still between the teeth on its way out
    q.out += ((on ? (q.off ? 0.2 : 1) : 0) - q.out) * (1 - Math.exp(-dt * 18))
    arm.current.rotation.z = pin.current.rotation.z = q.a
    pin.current.position.z = (REST + (RING - REST) * q.out) * 0.001
    plu.current.position.z = 0.009 * q.out
    lev.current.rotation.x = -0.16 + 0.42 * q.out
  })
  const id = 'starter'
  return (
    <group position={[AT[0] * 0.001, AT[1] * 0.001, 0]}>
      <Fixed id={id} cut={CUT} make={() => [[g.nose, M.alu, 'shell'], [g.can, M.blackPart, 'shell'], [g.end, M.alu, 'shell'], [g.bolts, M.steel, 'shell'], [g.cap, M.blackPart, 'always'], [g.strap, M.copper, 'always'], [g.magnets, M.blackPart, 'shell'], [g.coil, M.copper, 'shell'], [g.brushes, M.blackPart, 'in'], [g.holder, M.steel, 'in']]} />
      <group ref={arm}><Fixed id={id} make={() => [[g.core, M.steelDark, 'in'], [g.copper, M.copper, 'in']]} /></group>
      <group ref={pin}><Fixed id={id} make={() => [[g.pinion, M.steel, 'in']]} /></group>
      <group ref={plu}><Fixed id={id} make={() => [[g.plunger, M.steel, 'in']]} /></group>
      <group position={[0.004, 0.024, -0.152]}><group ref={lev}><Fixed id={id} make={() => [[g.lever, M.blackPart, 'in']]} /></group></group>
    </group>
  )
}
