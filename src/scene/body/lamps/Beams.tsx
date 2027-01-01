import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useUI } from '../../../store'

const SIDES = [-1, 1]

/**
 * The light the headlamps throw. Kept apart from the lamps so that it is there in the first render: a spotlight that arrives
 * later makes every material compile again. For the same reason the lights are dimmed to 0 and never hidden.
 */
export function Beams() {
  const spots = useRef<(THREE.SpotLight | null)[]>([]), targets = useMemo(() => SIDES.map(s => { const o = new THREE.Object3D(); o.position.set(12, -0.2, s * 0.9); return o }), [])
  useFrame(() => { const on = useUI.getState().lights; spots.current.forEach(l => { if (l) l.intensity = on ? 60 : 0 }) })
  return (
    <>
      {SIDES.map((s, i) => (
        <group key={s}>
          <spotLight ref={l => { spots.current[i] = l }} position={[1.9, 0.8, s * 0.58]} angle={0.42} penumbra={0.7} distance={30} decay={1.6} color="#ffeccb" target={targets[i]} intensity={0} />
          <primitive object={targets[i]} />
        </group>
      ))}
    </>
  )
}
