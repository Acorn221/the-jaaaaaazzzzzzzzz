import { useFrame } from '@react-three/fiber'
import { use, useRef } from 'react'
import * as THREE from 'three'
import { built } from '../../perf/build'
import { useBootFloor } from '../interior/boot/floor'
import { cloth } from '../interior/geo'
import { live } from '../interior/seats/state'
import { M } from '../mats'
import { Part } from '../Part'
import { CORD, cordTurn, FOLD, LIFT } from './lid'

const carpet = cloth('carpet'), felt = new THREE.MeshStandardMaterial({ color: '#17181a', roughness: 0.95 }), foam = new THREE.MeshStandardMaterial({ color: '#8d9096', roughness: 0.95 })
const SHUT: [number, number, number] = [0, 0, cordTurn(0)]
/** The boot floor. A click lifts it up to the roller cover, another lays it down. */
export function BootFloor() {
  const { lid: G } = use(built('bootWell')), lid = useRef<THREE.Group>(null!), cord = useRef<THREE.Group>(null!), at = useRef(0)
  useFrame((_, dt) => {
    const t = at.current, held = (window as any).__bootLift as number | undefined, to = held ?? (useBootFloor.getState().up ? 1 : 0); if (t === to) return
    // it waits until loose head restraints are off it, and drops quicker when one is on its way
    const wait = to > t && Math.max(live.L.off, live.R.off) > 0.45, d = wait ? 0 : Math.min(dt, 0.05) * (to < t && live.L.off + live.R.off > 0 ? 3 : 1.1)
    const s = (at.current = held ?? t + Math.max(-d, Math.min(d, to - t))), k = s * s * (3 - 2 * s); lid.current.rotation.z = -k * LIFT; cord.current.rotation.z = cordTurn(k)
  })
  return (
    <Part id="bootFloor" explode={[-0.5, 0.2, 0]} label={[-1.4, 0.5, 0]}>
      <mesh geometry={G.strip} material={carpet} receiveShadow /><mesh geometry={G.creases} material={M.dark} />
      <group ref={lid} position={[FOLD.x, FOLD.y, 0]} onClick={e => { if (e.delta <= 4) useBootFloor.getState().flip() }}>
        <mesh geometry={G.top} material={carpet} receiveShadow castShadow /><mesh geometry={G.under} material={felt} receiveShadow /><mesh geometry={G.pads} material={foam} receiveShadow />
        <group ref={cord} position={CORD} rotation={SHUT}><mesh geometry={G.white} material={M.plug} /><mesh geometry={G.black} material={M.plug} /></group>
      </group>
    </Part>
  )
}
