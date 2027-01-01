import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { cut, toGeometry } from '../../../geo/body'
import { M } from '../../mats'
import { badgeGeo, legend, padGeo, PAD_Z } from './build'
import { srs } from './shared'
import { merge } from '../../chassis/geo'

/** Tear line and hinge edges, wheel axes. EST: the brochure and manual only show the cover closed. */
const SPLIT = -0.0285, TOP = [0.055, 0.002] as const, BOTTOM = [-0.1365, 0.002] as const

export function coverGeo() {
  const g = padGeo(), m = { p: [...g.attributes.position.array], n: [...g.attributes.normal.array], i: [...g.index!.array] }
  const { inside, outside } = cut(m, (_x, y) => SPLIT - y), badge = badgeGeo(), at: [number, number, number] = [0, 0.002, PAD_Z - 0.0012]
  return {
    top: toGeometry(inside).translate(0, -TOP[0], -TOP[1]), bottom: toGeometry(outside).translate(0, -BOTTOM[0], -BOTTOM[1]),
    chrome: merge(badge.chrome).translate(...at).translate(0, -TOP[0], -TOP[1]), back: badge.back.translate(...at).translate(0, -TOP[0], -TOP[1]),
    tags: merge([legend(0, 0.04, 0.02).translate(0, -0.108, PAD_Z - 0.0036), legend(1, 0.0105, 0.0105).translate(0, -0.038, PAD_Z - 0.0001)]).translate(0, -BOTTOM[0], -BOTTOM[1]),
  }
}
/** Driver's airbag cover in two flaps that swing towards the driver, hinged at the top and bottom edges. Named so the airbag can find it. */
export function AirbagCover({ G, pad, plate, tag }: { G: ReturnType<typeof coverGeo>; pad: THREE.Material; plate: THREE.Material; tag: THREE.Material }) {
  const top = useRef<THREE.Group>(null!), bottom = useRef<THREE.Group>(null!)
  useFrame(() => {
    const k = Math.min(1, Math.max(0, (srs.t - 0.02) / 0.1)), a = k * (2 - k) * 2.3
    top.current.rotation.x = -a; bottom.current.rotation.x = a
  })
  return (
    <group name="driverAirbagCover">
      <group ref={top} position={[0, TOP[0], TOP[1]]}><mesh geometry={G.top} material={pad} castShadow receiveShadow /><mesh geometry={G.chrome} material={plate} /><mesh geometry={G.back} material={M.blackPart} /></group>
      <group ref={bottom} position={[0, BOTTOM[0], BOTTOM[1]]}><mesh geometry={G.bottom} material={pad} castShadow receiveShadow /><mesh geometry={G.tags} material={tag} /></group>
    </group>
  )
}
