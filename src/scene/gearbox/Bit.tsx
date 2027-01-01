import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { useUI } from '../../store'
import { GEARBOX_ITEMS, type ItemId } from './items'

export type Off = readonly [number, number, number]
/** How far the gearbox is pulled apart, eased the same way as Part.tsx so that groups and their pieces travel together. */
export const pull = { e: 0 }
const moving = new Set<{ o: THREE.Object3D; off: Off }>()
const put = ({ o, off }: { o: THREE.Object3D; off: Off }) => { o.position.set(off[0] * pull.e, off[1] * pull.e, off[2] * pull.e) }
/** One frame callback for every piece; idle once they have arrived. Called once, by Gearbox. */
export function usePull() {
  useFrame((_, dt) => {
    const d = useUI.getState().explode - pull.e; if (!d) return
    pull.e = Math.abs(d) < 1e-4 ? useUI.getState().explode : pull.e + d * (1 - Math.exp(-dt * 7))
    for (const m of moving) put(m)
  })
}
/** A group that slides by `off` when the car is pulled apart. */
export function Pull({ off, children }: { off: Off; children: ReactNode }) {
  const g = useRef<THREE.Group>(null!), [x, y, z] = off
  useLayoutEffect(() => { const m = { o: g.current, off: [x, y, z] as const }; put(m); moving.add(m); return () => { moving.delete(m) } }, [x, y, z])
  return <group ref={g}>{children}</group>
}

const glow = new Map<THREE.Material, THREE.Material>()
const lit = (m: THREE.Material) => {
  if (!(m instanceof THREE.MeshStandardMaterial)) return m
  let g = glow.get(m) as THREE.MeshStandardMaterial | undefined
  if (!g) { g = m.clone(); g.emissive.set('#ff5a1f'); g.emissiveIntensity = 0.38; g.clippingPlanes = m.clippingPlanes; glow.set(m, g) }
  return g
}
/** One named part of the gearbox: click it for its card, and it leaves its neighbours in the pulled-apart view. */
export function Bit({ id, off = [0, 0, 0], label = [0, 0, 0], tag = true, children }: { id: ItemId; off?: Off; label?: Off; tag?: boolean; children: ReactNode }) {
  const g = useRef<THREE.Group>(null!), on = useUI(s => s.selected === id)
  const named = useRef(false); if (on && tag) named.current = true // the label's holder stays, only its text goes: see FindScene.tsx
  useEffect(() => {
    if (!on) return
    const was: [THREE.Mesh, THREE.Material][] = []
    g.current.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh && !m.userData.cap && !Array.isArray(m.material)) { was.push([m, m.material]); m.material = lit(m.material) } })
    return () => was.forEach(([m, mat]) => { m.material = mat })
  }, [on])
  const click = (e: ThreeEvent<MouseEvent>) => { if (e.delta > 4) return; e.stopPropagation(); useUI.getState().set({ selected: on ? null : id }) }
  return (
    <Pull off={off}>
      <group ref={g} onClick={click} userData={{ part: id }}>
        {children}
        {named.current && <Html position={[label[0], label[1], label[2]]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>{on && tag && <div className="tag" style={{ marginTop: -90 }}>{GEARBOX_ITEMS[id].name}</div>}</Html>}
      </group>
    </Pull>
  )
}
