import { use, useLayoutEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import type { PartId } from '../../data/parts'
import { built } from '../../perf/build'
import { M } from '../mats'
import { Part } from '../Part'
import { dirty, inside, plug } from './paint'
import type { FRAME_ITEMS } from './items'

type Id = keyof typeof FRAME_ITEMS
/** The bare steel body. Its shapes are built on another thread when it is first shown. */
export function Frame() {
  const G = use(built('frame')), N = use(built('nose')) /* the same steel as in the engine bay */, w = useRef<THREE.InstancedMesh>(null!), count = G.welds.length / 16
  useLayoutEffect(() => { w.current.instanceMatrix.array.set(G.welds); w.current.instanceMatrix.needsUpdate = true; w.current.computeBoundingSphere() }, [G])
  const P = ({ id, g, y = 1, m = M.paint, out }: { id: Id; g: THREE.BufferGeometry; y?: number; m?: THREE.Material; out?: [number, number, number] }): ReactNode => (
    <Part id={id as PartId} label={[g.boundingSphere?.center.x ?? 0, y, 0]} explode={out}><mesh geometry={g} material={m} castShadow receiveShadow /></Part>
  )
  return (
    <group>
      {P({ id: 'frSill', g: G.outer.sill, y: 0.3 })}{P({ id: 'frSillIn', g: G.inner.sill, y: 0.3, m: inside })}
      {P({ id: 'frPlugs', g: G.plugs, y: 0.2, m: plug })}
      {P({ id: 'frAPost', g: G.outer.aPost, y: 0.7 })}{P({ id: 'frAPostIn', g: G.inner.aPost, y: 0.7, m: inside })}
      {P({ id: 'frAPillar', g: G.outer.aPillar, y: 1.15 })}{P({ id: 'frAPillarIn', g: G.inner.aPillar, y: 1.15, m: inside })}
      {P({ id: 'frRoofRail', g: G.outer.roofRail, y: 1.5 })}{P({ id: 'frRoofRailIn', g: G.inner.roofRail, y: 1.5, m: inside })}
      {P({ id: 'frBPillar', g: G.outer.bPillar, y: 0.9 })}{P({ id: 'frBPillarIn', g: G.inner.bPillar, y: 0.9, m: inside })}
      {P({ id: 'frQuarter', g: G.outer.quarter, y: 1 })}{P({ id: 'frQuarterIn', g: G.inner.quarter, y: 1, m: inside })}
      {P({ id: 'frHeader', g: G.header, y: 1.5, m: inside })}{P({ id: 'frBowB', g: G.bowB, y: 1.55, m: inside })}{P({ id: 'frBows', g: G.bows, y: 1.55, m: inside })}{P({ id: 'frRearHeader', g: G.rearHeader, y: 1.5, m: inside })}
      {P({ id: 'frGate', g: G.gate, y: 1, m: inside })}{P({ id: 'frRear', g: G.rear, y: 0.55 })}
      {P({ id: 'frBeam', g: N.beam, y: 0.5, m: M.blackPart })}{P({ id: 'frSupport', g: N.sides, y: 0.5 })}{P({ id: 'frSupport', g: N.cross, y: 0.5, m: dirty })}{P({ id: 'frSupport', g: N.stay, y: 0.5, m: M.blackPart })}{P({ id: 'frBeam', g: N.bolts, y: 0.5, m: M.steel })}
      {P({ id: 'frPanel', g: N.panel, y: 0.75 })}{P({ id: 'frLampPanel', g: N.lamp, y: 0.7 })}{P({ id: 'frUpperRail', g: N.rail, y: 0.85 })}{P({ id: 'frRail', g: G.rails, y: 0.4 })}
      <Part id={'frWelds' as PartId} label={[0, 1.3, 0]}><instancedMesh ref={w} args={[G.weld, inside, count]} /></Part>
    </group>
  )
}
