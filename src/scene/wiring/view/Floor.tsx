/** The floor, rear, tailgate and tank harnesses themselves. They lie under trims and carpet, so they are fetched only with the wiring view, one file for each area; the rear one also without it (RearWires.tsx). Lines and cards are picked in Lines.tsx, not here. */
import { useFrame } from '@react-three/fiber'
import { use, useRef } from 'react'
import * as THREE from 'three'
import { built } from '../../../perf/build'
import { AXIS, SWING } from '../../body/hinges'
import { metal, plastic } from '../kit'
const no = () => {}
export function Floor() { const g = use(built('floorWires')); return <><mesh name="floor-wires" geometry={g.s} material={plastic} raycast={no} /><mesh name="floor-wires-metal" geometry={g.m} material={metal} raycast={no} /><mesh name="link-wires" geometry={g.links.s} material={plastic} raycast={no} /><mesh name="link-wires-metal" geometry={g.links.m} material={metal} raycast={no} /></> }
export function Rear() { return <mesh name="rear-wires" geometry={use(built('rearWires')).s} material={plastic} /> }
export function Tank() { return <mesh name="tank-wires" geometry={use(built('tankWires')).s} material={plastic} raycast={no} /> }
export function RoofRun() { return <mesh name="roof-wires" geometry={use(built('roofWires')).s} material={plastic} raycast={no} /> }
/** Turns with the lid. */
export function Gate() {
  const g = use(built('gateWires')), turn = useRef<THREE.Group>(null!), [x, y, z] = AXIS.boot
  useFrame(() => { turn.current.rotation.z = SWING.boot })
  return <group ref={turn} position={[x, y, z]}><mesh name="gate-wires" geometry={g.s} material={plastic} position={[-x, -y, -z]} raycast={no} /></group>
}
