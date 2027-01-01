/** A casting that follows the solid / cutaway / glass / off switch. */
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { ENGINE } from '../../data/spec'
import type { V3 } from '../../geo/mech'
import { useUI } from '../../store'

const glass = new THREE.MeshPhysicalMaterial({ color: '#a9c4dc', transparent: true, opacity: 0.13, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide })
const rayMesh = THREE.Mesh.prototype.raycast

/** A mesh that can be sliced by a plane fixed to its own parent. Keeps the side where dot(n, p) + d > 0. */
export function Casting({ geometry, material, plane, shadow = true }: { geometry: THREE.BufferGeometry; material: THREE.MeshStandardMaterial; plane: [V3, number]; /** Off for thin parts shut between two castings */ shadow?: boolean }) {
  const mode = useUI(s => s.casing), mesh = useRef<THREE.Mesh>(null!)
  const { local, world, cutMat, cap } = useMemo(() => {
    const local = new THREE.Plane(new THREE.Vector3(...plane[0]), plane[1]), world = local.clone()
    const cutMat = material.clone(); cutMat.clippingPlanes = [world]; cutMat.clipShadows = true
    const cap = new THREE.MeshBasicMaterial({ color: '#b5442f', side: THREE.BackSide, clippingPlanes: [world] })
    return { local, world, cutMat, cap }
  }, [material]) // eslint-disable-line
  useFrame(() => { if (mesh.current && mode === 'cutaway') { mesh.current.updateWorldMatrix(true, false); world.copy(local).applyMatrix4(mesh.current.matrixWorld) } })
  // invisible, cut away metal must not catch clicks
  const pick = useMemo(() => function (this: THREE.Mesh, r: THREE.Raycaster, hits: THREE.Intersection[]) {
    const tmp: THREE.Intersection[] = []; rayMesh.call(this, r, tmp)
    for (const h of tmp) if (world.distanceToPoint(h.point) >= 0) hits.push(h)
  }, [world])
  if (mode === 'off') return null
  if (mode === 'glass') return <mesh geometry={geometry} material={glass} raycast={() => null} renderOrder={4} />
  if (mode === 'solid') return <mesh geometry={geometry} material={material} castShadow={shadow} receiveShadow />
  return (
    <>
      <mesh ref={mesh} geometry={geometry} material={cutMat} raycast={pick as THREE.Mesh['raycast']} castShadow={shadow} receiveShadow />
      <mesh geometry={geometry} material={cap} userData={{ cap: true }} raycast={() => null} />
    </>
  )
}

/** Lengthwise cut through the cylinder centres */
export const HALF: [V3, number] = [[-1, 0, 0], ENGINE.cylOffset]
