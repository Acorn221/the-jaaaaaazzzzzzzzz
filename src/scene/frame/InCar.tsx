import { useFrame } from '@react-three/fiber'
import { use, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { create } from 'zustand'
import type { PartId } from '../../data/parts'
import { built } from '../../perf/build'
import { useNeed } from '../../perf/needs'
import { useQuality } from '../fx/quality'
import { Stage, useSettled } from '../../perf/stage'
import { useUI, type Opening } from '../../store'
import { SWING } from '../body/hinges'
import { M } from '../mats'
import { Part } from '../Part'
import { inside, plug, skirtEdge } from './paint'
import type { FRAME_ITEMS } from './items'

/** True while the pressed sills are drawn in the normal car, so that the plain ones (Lower.tsx) can make way in the same frame. */
export const useSills = create<{ on: boolean }>(() => ({ on: false }))
type Id = keyof typeof FRAME_ITEMS
type Shapes = Awaited<ReturnType<typeof built<'frame'>>>
const DOORS: Opening[] = ['FL', 'FR', 'RL', 'RR']
/** Members of the bare body that are fitted to the trim so far, and the openings through which each can be seen. Inner panels have none: the trim covers them, so they are for the x-ray view only. */
const SHOWN: { id: Id; near: Opening[]; g: (s: Shapes) => THREE.BufferGeometry; m?: THREE.Material; y: number }[] = [
  { id: 'frSill', near: DOORS, g: s => s.sillHigh, y: 0.3 }, { id: 'frSill', near: DOORS, g: s => s.sillLow, m: skirtEdge, y: 0.2 }, { id: 'frSillIn', near: [], g: s => s.inner.sill, m: inside, y: 0.3 }, { id: 'frPlugs', near: DOORS, g: s => s.plugs, m: plug, y: 0.2 },
  { id: 'frAPost', near: DOORS, g: s => s.outer.aPost, y: 0.7 }, { id: 'frAPostIn', near: [], g: s => s.inner.aPost, m: inside, y: 0.7 },
  // the roof rail and the windscreen pillar wait for the headlining and the pillar trim that cover them
  { id: 'frQuarter', near: DOORS, g: s => s.jamb, y: 0.9 }, { id: 'frQuarter', near: [], g: s => s.behind, y: 0.9 },
  { id: 'frAPost', near: DOORS, g: s => s.wall, y: 0.6 },
  { id: 'frBPillar', near: DOORS, g: s => s.post, y: 0.9 }, { id: 'frBPillarIn', near: [], g: s => s.inner.bPillar, m: inside, y: 0.9 },
]
function Members() {
  const G = use(built('frame')), all = useUI(s => s.body === 'xray' || (s.body === 'solid' && s.explode > 0)), bare = useUI(s => s.body === 'frame' || s.body === 'off'), ref = useRef<THREE.Group>(null!)
  // a member stays until the door that shows it has finished closing
  useFrame(() => { ref.current.children.forEach((c, i) => { c.visible = !bare && (all || SHOWN[i].near.some(k => Math.abs(SWING[k]) > 0.004)) }); const on = ref.current.children[0].visible; if (useSills.getState().on !== on) useSills.setState({ on }) })
  useEffect(() => () => useSills.setState({ on: false }), [])
  return (
    <group ref={ref}>
      {SHOWN.map((q, i) => <group key={i} visible={false}><Part id={q.id as PartId} label={[q.g(G).boundingSphere?.center.x ?? 0, q.y, 0]}><mesh geometry={q.g(G)} material={q.m ?? M.paint} receiveShadow /></Part></group>)}
    </group>
  )
}
/** The bare body's members in the normal car. Mounted the first time anything is opened; never on phones. */
export function FrameInCar() {
  const need = useNeed('doors'), phone = useQuality(s => s.tier === 'phone'), settled = useSettled()
  useEffect(() => { if (settled && !phone) void built('frame').catch(() => {}) }, [settled, phone]) // shapes only, so that the first door opens without a wait
  return phone ? null : <Stage step={Infinity} need={need} shapes={['frame']}><Members /></Stage>
}
