import { useQuality } from '../fx/quality'
import { use, useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import type { PartId } from '../../data/parts'
import { built } from '../../perf/build'
import { useUI } from '../../store'
import { M } from '../mats'
import { useSills } from './InCar'
import { Jacking } from './Jacking'
import { inside, skirtEdge } from './paint'
import { Part } from '../Part'
import type { LowerPart } from './lower'
import type { LOWER_ITEMS } from './lowerItems'

/** Sealer and plugs, sprayed over with the floor. EST: a little duller and lighter than the steel. */
const sealer = M.floor.clone(); sealer.color.set('#8e9294'); sealer.roughness = 0.88; sealer.metalness = 0
const bolts = M.floor.clone(); bolts.color.set('#777c80'); bolts.metalness = 0.6; bolts.roughness = 0.5
const CARD: Record<LowerPart, keyof typeof LOWER_ITEMS> = {
  tankFront: 'frTankFront', tankRear: 'frTankRear', heelMember: 'frHeel', railEnd: 'frRailEnd', gusset: 'frGauge', archFront: 'frWheelFront', seatMounts: 'frSeatMount', rearRail: 'frRearRail', seatBackMember: 'frSeatBack',
  wellMember: 'frWellMember', damperBox: 'frDamper', wellJoint: 'frWellJoint', housing: 'frHousing',
}
/** Inside of the rear wheel arches, seen only from outside: without this the light of the cabin fell on part of it, with a sharp step. */
const arch = M.dark.clone(); arch.fx = { ...arch.fx, outside: true }
/** Floor, lower members and rear wheel housings: the same steel in every view. The frame view draws its own sills and front rails. */
export function Lower() {
  const G = use(built('lower')), pressed = useSills(s => s.on), bare = useUI(s => s.body === 'frame'), w = useRef<THREE.InstancedMesh>(null!), phone = useQuality(s => s.tier === 'phone')
  useLayoutEffect(() => { w.current.instanceMatrix.array.set(G.welds); w.current.instanceMatrix.needsUpdate = true; w.current.computeBoundingSphere() }, [G])
  return (
    <group>
      <Part id={'frFloor' as PartId} label={[0, 0.45, 0]}>{G.floor.map((g, k) => <mesh key={k} geometry={g} material={bare ? inside : M.floor} receiveShadow />)}</Part>
      {(Object.keys(CARD) as LowerPart[]).map(k => (
        <Part key={k} id={CARD[k] as PartId} label={[G.parts[k].boundingSphere?.center.x ?? 0, 0.5, 0]}><mesh geometry={G.parts[k]} material={bare ? inside : k === 'housing' || k === 'damperBox' ? arch : M.floor} receiveShadow /></Part>
      ))}
      <Part id={CARD.rearRail as PartId}><mesh geometry={G.seal} material={bare ? inside : M.dark} receiveShadow /></Part>
      <group visible={!bare}><Part id={'frRail' as PartId}><mesh geometry={G.rails} material={M.floor} receiveShadow /><mesh geometry={G.railSeal} material={M.dark} receiveShadow /></Part><Part id={'frSill' as PartId}><mesh visible={!pressed} geometry={G.sills} material={skirtEdge} /></Part><Part id={CARD.housing as PartId}><mesh geometry={G.arches} material={arch} /></Part></group>
      <Part id={'frFloor' as PartId}>{[...G.trim.plugs, ...(phone ? [] : G.trim.sealer)].map(g => <mesh key={g.uuid} geometry={g} material={bare ? inside : sealer} receiveShadow />)}</Part><Part id={CARD.gusset as PartId}><mesh geometry={G.bolts} material={bolts} /></Part>
      <Jacking />
      <Part id={'frWelds' as PartId}><instancedMesh ref={w} visible={!phone} args={[G.weld, M.floor, G.welds.length / 16]} /></Part>
    </group>
  )
}
