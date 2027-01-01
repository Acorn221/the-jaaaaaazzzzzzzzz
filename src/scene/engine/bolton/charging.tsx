/** Alternator and air conditioning compressor. */
import { use, useRef } from 'react'
import { built } from '../../../perf/build'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { vehicle } from '../../../sim/vehicle'
import { M } from '../../mats'
import { BELT } from '../dims'
import { drive, Fixed, got } from './common'
import { AX, AY, CX, CY, THROW, alternator } from './chargingShape'

/** Varnished copper: darker than bare metal */
const VARNISH = new THREE.MeshStandardMaterial({ color: '#7a4022', roughness: 0.5, metalness: 0.6 })
export function Alternator() {
  const g = got(use(built('bolton')).alternator), spin = useRef<THREE.Group>(null!)
  useFrame(() => { spin.current.rotation.z = (-drive.turn * BELT.crank[2]) / BELT.alt[2] })
  return (
    <group position={[AX * 0.001, AY * 0.001, 0]}>
      <Fixed id="alternator" make={() => [[g.shell, M.alu, 'shell'], [g.lam, M.steelDark, 'shell'], [g.bracket, M.alu, 'shell'], [g.winding, VARNISH, 'shell'], [g.steel, M.steel, 'always'], [g.races, M.steel, 'in'], [g.dark, M.blackPart, 'always'], [g.fixings, M.steelDark, 'shell']]} />
      <group ref={spin}><Fixed id="alternator" make={() => [[g.rotor, M.steelDark, 'always'], [g.copper, M.copper, 'in']]} /></group>
    </group>
  )
}

export function Compressor() {
  const g = got(use(built('bolton')).compressor), spin = useRef<THREE.Group>(null!), orbit = useRef<THREE.Group>(null!), a = useRef({ turn: 0, last: 0 })
  useFrame(() => { // the clutch is taken to be engaged whenever the engine runs, and free otherwise
    const s = a.current, t = (-drive.turn * BELT.crank[2]) / BELT.comp[2]
    if (vehicle.running) s.turn += t - s.last
    s.last = t; spin.current.rotation.z = s.turn
    orbit.current.position.set(THROW * 0.001 * Math.cos(s.turn), THROW * 0.001 * Math.sin(s.turn), 0)
  })
  const id = 'compressor'
  return (
    <group position={[CX * 0.001, CY * 0.001, 0]}>
      <Fixed id={id} make={() => [[g.shell, M.alu, 'shell'], [g.bolts, M.steel, 'shell'], [g.blocks, M.alu, 'shell'], [g.can, M.steelDark, 'in'], [g.coil, M.copper, 'in'], [g.fixed, M.steelDark, 'in']]} />
      <group ref={orbit}><Fixed id={id} make={() => [[g.orbit, M.brass, 'in']]} /></group>
      <group ref={spin}><Fixed id={id} make={() => [[g.steel, M.steel, 'in'], [g.plate, M.steelDark, 'always']]} /></group>
    </group>
  )
}
