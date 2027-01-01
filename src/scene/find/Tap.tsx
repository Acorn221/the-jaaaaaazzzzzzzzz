import type { ReactNode } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import { pickPart } from './pick'

/** Opens a card on a click for meshes that stand in no <Part>, such as those of an entry in ui/find/spots.ts without a host.
    It leaves userData.part alone: the finder looks for such entries only among meshes outside every part. */
export function Tap({ id, children }: { id: string; children: ReactNode }) {
  return <group userData={{ tap: id }} onClick={(e: ThreeEvent<MouseEvent>) => { if (e.delta > 4) return; e.stopPropagation(); pickPart(id, e.object, e.point) }}>{children}</group>
}
