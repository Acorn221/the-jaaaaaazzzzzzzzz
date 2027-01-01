/** Water pump and thermostat. No Honda drawing of either was found: positions follow Honda Fig. 2 and 24, the insides are EST. */
import { use, useRef } from 'react'
import { built } from '../../../perf/build'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { vehicle } from '../../../sim/vehicle'
import { M } from '../../mats'
import { BELT } from '../dims'
import { drive, idOr, Fixed, got } from './common'
import { OUTLET, PX, PY } from './coolingShape'

export function WaterPump() {
  const g = got(use(built('bolton')).waterPump), spin = useRef<THREE.Group>(null!)
  useFrame(() => { spin.current.rotation.z = (drive.turn * BELT.crank[2]) / BELT.pump[2] })
  const id = 'waterPump'
  return (
    <group position={[PX * 0.001, PY * 0.001, 0]}>
      <Fixed id={id} make={() => [[g.shell, M.alu, 'shell'], [g.bolts, M.steel, 'shell'], [g.seal, M.blackPart, 'in']]} />
      <group ref={spin}><Fixed id={id} make={() => [[g.impeller, M.brass, 'in'], [g.shaft, M.steel, 'in'], [g.spring, M.steel, 'in']]} /></group>
    </group>
  )
}

export function Thermostat() {
  const g = got(use(built('bolton')).thermostat), v = useRef<THREE.Group>(null!)
  useFrame(() => { const o = Math.min(1, Math.max(0, (vehicle.temp - 80) / 8)); v.current.position.z = 0.008 * o; })
  const id = idOr('thermostat', 'waterPump')
  return (
    <group position={[OUTLET[0] * 0.001, OUTLET[1] * 0.001, 0]}>
      <Fixed id={id} make={() => [[g.shell, M.alu, 'shell'], [g.bolts, M.steel, 'shell'], [g.frame, M.brass, 'in'], [g.pin, M.steel, 'in'], [g.spring, M.steel, 'in']]} />
      <group ref={v}><Fixed id={id} make={() => [[g.valve, M.copper, 'in']]} /></group>
    </group>
  )
}
