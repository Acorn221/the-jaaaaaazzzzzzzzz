import { useFrame } from '@react-three/fiber'
import { use, useRef } from 'react'
import * as THREE from 'three'
import { built } from '../../../perf/build'
import { useNeed } from '../../../perf/needs'
import { Stage } from '../../../perf/stage'
import { M } from '../../mats'
import { Part } from '../../Part'
import { GUIDE, HAND, hookAt, LIFT, PAWL, stepBrake } from './brakeMotion'

/** Zinc-plated steel of the lever's plates, equaliser and guide; colour EST */
const plated = new THREE.MeshStandardMaterial({ color: '#9b9a90', roughness: 0.45, metalness: 0.75 })
const switchM = new THREE.MeshStandardMaterial({ color: '#c9c6ba', roughness: 0.6 }) // EST
const hook = new THREE.Vector3(), lineX = new THREE.Vector3(), lineY = new THREE.Vector3(), lineZ = new THREE.Vector3(), basis = new THREE.Matrix4()

/** The handbrake's works under the console: ratchet, rod, equaliser and the cables' ends. Fetched when the cabin is opened, the handbrake is picked or the eye goes under the car. */
export const Linkage = () => <Stage step={Infinity} need={useNeed('handbrake')} shapes={['handbrake']}><Works /></Stage>

function Works() {
  const b = use(built('handbrake')), hand = useRef<THREE.Group>(null!), pushRod = useRef<THREE.Mesh>(null!), pawl = useRef<THREE.Mesh>(null!), plunger = useRef<THREE.Mesh>(null!), draw = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const B = stepBrake(clock.elapsedTime)
    hand.current.rotation.z = B.angle; pushRod.current.position.x = -0.0065 * B.press
    pawl.current.rotation.z = Math.max(LIFT.tooth * B.click, LIFT.button * B.press)
    plunger.current.position.y = 0.0025 * Math.min(1, B.now * 5) // held in by the released lever, out as soon as it rises
    // the rod, the equaliser and the cables stay in one line from the lever's hook to the guide
    hookAt(B.angle, hook); lineY.set(GUIDE.x - HAND.at[0], GUIDE.y - HAND.at[1], GUIDE.z - HAND.at[2]).sub(hook).normalize(); lineZ.set(0, 0, 1).addScaledVector(lineY, -lineY.z).normalize(); lineX.crossVectors(lineY, lineZ)
    draw.current.position.copy(hook); draw.current.quaternion.setFromRotationMatrix(basis.makeBasis(lineX, lineY, lineZ))
  })
  return (
    <Part id="handbrake">
      <group position={HAND.at}>
        <group ref={hand}>
          <mesh geometry={b.cheeks} material={plated} castShadow /><mesh ref={pushRod} geometry={b.pushRod} material={M.steel} /><mesh geometry={b.pushSpring} material={M.steel} /><mesh geometry={b.pawlSpring} material={M.steel} />
          <group position={[PAWL[0], PAWL[1], 0]}><mesh ref={pawl} geometry={b.pawl} material={M.steelDark} /></group>
        </group>
        <mesh geometry={b.bracket} material={M.blackPart} castShadow /><mesh geometry={b.bolts} material={M.steel} /><mesh geometry={b.switchBody} material={switchM} /><mesh ref={plunger} geometry={b.plunger} material={M.steel} /><mesh geometry={b.screw} material={M.steel} />
        <group ref={draw}><mesh geometry={b.draw.rod} material={M.steel} /><mesh geometry={b.draw.spring} material={M.steelDark} /><mesh geometry={b.draw.eq} material={plated} /><mesh geometry={b.draw.pin} material={M.steel} /><mesh geometry={b.draw.ends} material={M.steelDark} /></group>
      </group>
      <mesh geometry={b.guide.base} material={plated} castShadow /><mesh geometry={b.guide.bolt} material={M.steel} /><mesh geometry={b.guide.ferrules} material={M.steel} /><mesh geometry={b.guide.sheath} material={M.dark} />
    </Part>
  )
}
