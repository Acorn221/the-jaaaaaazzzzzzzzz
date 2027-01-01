/** Steering gearbox and its electric assist. Fixed to the subframe; the bar slides and each bellows follows its track rod. */
import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef } from 'react'
import { built } from '../../../perf/build'
import * as THREE from 'three'
import { M } from '../../mats'
import { Part } from '../../Part'
import { metal, plastic } from '../../wiring/kit'
import { rackTravel } from '../corner/Corners'
import { FRONT } from '../corner/kin'
import { BOOT, buildRack } from './geo'
import { AXIS, END, INNER as JOINT } from './layout'

const SIDES = [-1, 1] as const
/** Distance from the inner joint, which works inside the bellows, to the neck's grip on the rod. EST: Honda's 2001 suspension picture suggests about 20 mm more, but the side rail leaves no room for that at full lock. */
const GRIP = 0.055
const SOLO = { solo: true }, d = new THREE.Vector3(), q = new THREE.Quaternion()

export function SteeringRack() {
  const g = use(built('rack')), base = g.boot.attributes.position, folds = useMemo(() => SIDES.map(() => g.boot.clone()), [g]), last = useRef([[0, 0, 0], [0, 0, 0]]).current, bar = useRef<THREE.Mesh>(null!), boots = useRef<THREE.Mesh[]>([])
  useFrame(() => {
    const x = rackTravel(); bar.current.position.z = x
    SIDES.forEach((s, i) => {
      // direction of the track rod in the body's own axes; the solver works in mirrored axes on the left
      const o = FRONT[i]; d.subVectors(o.tie, o.rack).normalize().applyQuaternion(q.copy(o.body).invert())
      const ball = s * (JOINT - END) + x, ez = ball + s * d.z * GRIP, m = boots.current[i], p = folds[i].attributes.position as THREE.BufferAttribute, k = ez / BOOT, sx = d.x / d.z, sy = d.y / d.z
      m.matrix.set(1, 0, 0, AXIS.x, 0, 1, 0, AXIS.y, 0, 0, k, s * END, 0, 0, 0, 1); m.matrixWorldNeedsUpdate = true
      // the folds share the stretch; those outboard of the inner joint follow the rod, the others stay on the rack axis
      const was = last[i]; if (Math.abs(was[0] - ez) + Math.abs(was[1] - sx) + Math.abs(was[2] - sy) < 1e-6) return
      was[0] = ez; was[1] = sx; was[2] = sy
      for (let j = 0; j < p.count; j++) { const o = Math.max(0, s * (base.getZ(j) * k - ball)); p.setXY(j, base.getX(j) + sx * o, base.getY(j) + sy * o) }
      p.needsUpdate = true
    })
  })
  return (
    <>
      <Part id="rack" explode={[-0.05, -0.08, 0]} label={[AXIS.x, AXIS.y + 0.065, -0.05]}>
        <mesh geometry={g.casting} material={M.alu} castShadow receiveShadow /><mesh geometry={g.pipe} material={M.blackPart} castShadow receiveShadow />
        <mesh geometry={g.screws} material={M.steel} /><mesh geometry={g.bolts} material={M.steel} /><mesh geometry={g.cushionA} material={M.rubber} /><mesh geometry={g.cushionB} material={M.rubber} />
        <mesh geometry={g.strap} material={M.steelDark} castShadow /><mesh name="rack-stays" geometry={g.stiffeners} material={M.steelDark} castShadow /><mesh ref={bar} geometry={g.bar} material={M.steel} />
        <mesh geometry={g.grommet} material={bootRubber} />
        {SIDES.map((s, i) => <mesh key={s} ref={(m: THREE.Mesh) => { boots.current[i] = m }} geometry={folds[i]} material={bootRubber} matrixAutoUpdate={false} userData={SOLO} castShadow />)}
        {SIDES.map(s => <mesh key={s} geometry={g.clips} material={M.steel} scale={[1, 1, s]} />)}
      </Part>
      <Part id="subframe" explode={[0, -0.2, 0]}><mesh geometry={g.posts} material={M.blackPart} castShadow /></Part>
      <Part id="eps" explode={[0.06, 0.06, -0.03]} label={[1.1, 0.46, 0.1]}>
        <mesh geometry={g.motor.can} material={M.blackPart} castShadow /><mesh geometry={g.motor.flange} material={M.aluDark} castShadow />
        <mesh geometry={g.plastics} material={plastic} /><mesh geometry={g.metals} material={metal} /><mesh geometry={g.cable} material={plastic} castShadow /><mesh geometry={g.exit} material={M.rubber} />
      </Part>
    </>
  )
}
/** Both faces: the left bellows is drawn mirrored, and the grommet is a thin skin */
const bootRubber = M.rubber.clone(); bootRubber.side = THREE.DoubleSide
