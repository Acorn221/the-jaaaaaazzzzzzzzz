import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import type { PartId } from '../data/parts'
import { useUI } from '../store'
import { pickPart } from './find/pick'

/** A clickable component with an exploded-view offset. find/FindScene.tsx colours it and puts its name up when it is picked. */
export function Part({ id, explode, children, pick = true, ...rest }: {
  id: PartId; explode?: [number, number, number]; label?: [number, number, number]; children: ReactNode; pick?: boolean
  position?: [number, number, number]; rotation?: [number, number, number]
}) {
  const g = useRef<THREE.Group>(null!)
  useFrame((_, dt) => {
    if (!explode) return
    const e = useUI.getState().explode, k = 1 - Math.exp(-dt * 7), p = g.current.position
    p.x += (explode[0] * e - p.x) * k; p.y += (explode[1] * e - p.y) * k; p.z += (explode[2] * e - p.z) * k
  })
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4) return
    e.stopPropagation(); pickPart(id, e.object, e.point)
  }
  return (
    <group {...rest}>
      <group ref={g} onClick={pick ? click : undefined} userData={{ part: id }}>
        {children}
      </group>
    </group>
  )
}
