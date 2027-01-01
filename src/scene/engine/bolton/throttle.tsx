/** Electronic throttle body, and the accelerator sensor its cable pulls. */
import { use, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { built } from '../../../perf/build'
import { DEG } from '../../../sim/kinematics'
import { vehicle } from '../../../sim/vehicle'
import { M } from '../../mats'
import { Part } from '../../Part'
import { SurfaceStandard } from '../../fx/surface'
import { Fixed, got, idOr } from './common'
import { MIDDLE, MOTOR, RATIO, SENSOR, TX, TY, TZ } from './throttleShape'

/** PHOTO B: the body is dull, rough casting; only the outlet is machined bright. */
const cast = new SurfaceStandard({ color: '#c4c8cb', roughness: 0.74, metalness: 0.4 }, { tile: 0.011, bump: 0.26, rough: 0.1, tint: 0.06, macro: [0.4, 0.08] })
/** The motor turns the plate through two pairs of gears. Closed is 8 degrees off square to the bore (EST), open is in line with it. */
export function ThrottleBody() {
  const g = got(use(built('bolton')).throttle), plate = useRef<THREE.Group>(null!), middle = useRef<THREE.Group>(null!), motor = useRef<THREE.Group>(null!), id = 'throttle'
  useFrame(() => {
    const a = 82 * vehicle.throttle * DEG
    motor.current.rotation.x = a * RATIO[0] * RATIO[1]; middle.current.rotation.x = -a * RATIO[1]; plate.current.rotation.x = 8 * DEG + a
  })
  return (
    <group position={[TX * 0.001, TY * 0.001, TZ * 0.001]}>
      <Fixed id={id} make={() => [[g.shell, cast, 'shell'], [g.spigot, M.steel, 'shell'], [g.cover, M.blackPart, 'shell'], [g.black, M.blackPart, 'always'], [g.steel, M.steel, 'always'], [g.clips, M.steel, 'always'], [g.brass, M.brass, 'always'], [g.rubber, M.rubber, 'always'], [g.tee, M.blackPart, 'always'], [g.motor, M.steelDark, 'in']]} />
      <group ref={plate}><Fixed id={id} make={() => [[g.plate, M.steelDark, 'always'], [g.sector, M.blackPart, 'in']]} /></group>
      <group ref={middle} position={[0, MIDDLE[0] * 0.001, MIDDLE[1] * 0.001]}><Fixed id={id} make={() => [[g.middle, M.blackPart, 'in']]} /></group>
      <group ref={motor} position={[0, MOTOR[0] * 0.001, MOTOR[1] * 0.001]}><Fixed id={id} make={() => [[g.pinion, M.brass, 'in']]} /></group>
    </group>
  )
}

/** Car axes: it is fixed to the bulkhead, so it stands beside the engine bay parts, not in the engine. The pedal's cable turns the quadrant. */
export function PedalSensor() {
  const g = got(use(built('bolton')).pedalSensor), turn = useRef<THREE.Group>(null!), id = idOr('pedalSensor', 'throttle')
  useFrame(() => { turn.current.rotation.x = 70 * vehicle.throttle * DEG }) // EST: full travel
  return (
    <Part id={id} explode={[0, 0.16, 0]} label={[SENSOR[0] * 0.001, SENSOR[1] * 0.001 + 0.08, SENSOR[2] * 0.001]}>
      <Fixed id={id} front={false} make={() => [[g.black, M.blackPart, 'always'], [g.rubber, M.rubber, 'always'], [g.zinc, M.alu, 'always'], [g.steel, M.steel, 'always']]} />
      <group ref={turn} position={[SENSOR[0] * 0.001, SENSOR[1] * 0.001, SENSOR[2] * 0.001]}><Fixed id={id} front={false} make={() => [[g.quadrant, M.steelDark, 'always']]} /></group>
    </Part>
  )
}
