import { useFrame } from '@react-three/fiber'
import { use, useRef } from 'react'
import * as THREE from 'three'
import type { PartId } from '../../data/parts'
import { built } from '../../perf/build'
import { Stage } from '../../perf/stage'
import { useUI } from '../../store'
import { SWING } from '../body/hinges'
import { useQuality } from '../fx/quality'
import { dirty } from '../frame/paint'
import { M } from '../mats'
import { Part } from '../Part'
import { bared, wanted, type FRONT } from './noseShown'

/** Pressed steel ahead of the strut towers, in a shape set of its own: fetched on phones only once the bonnet opens, the painted shell goes or a piece of it is picked. The frame view draws the same shapes under the same cards (frame/Frame.tsx). */
export function Nose() {
  const phone = useQuality(s => s.tier === 'phone'), need = useUI(wanted)
  return <Stage step={phone ? Infinity : 1} quiet need={need} shapes={['nose']}><Steel /></Stage>
}
const id = (k: (typeof FRONT)[number]) => k as PartId
function Steel() {
  const g = use(built('nose')), frame = useUI(s => s.body === 'frame'), bare = useUI(bared), under = useRef<THREE.Group>(null)
  // nothing painted shows with the bonnet shut, so it is not drawn then; it stays until the bonnet has finished closing
  useFrame(() => { if (under.current) under.current.visible = bare || SWING.bonnet > 0.004 })
  if (frame) return null // Frame.tsx draws it there
  return (
    <>
      <group ref={under} visible={false}>
        <Part id={id('frPanel')}><mesh geometry={g.panel} material={M.paint} receiveShadow castShadow /></Part>
        <Part id={id('frLampPanel')}><mesh geometry={g.lamp} material={M.paint} receiveShadow castShadow /></Part>
        <Part id={id('frUpperRail')}><mesh geometry={g.rail} material={M.paint} receiveShadow castShadow /></Part>
      </group>
      {/* the lower crossmember lies in deep shade behind the bumper, which the lights do not know: there it is as dark as the intake round it. PHOTO (fl_front) */}
      <Part id={id('frSupport')}><mesh geometry={g.sides} material={M.paint} receiveShadow castShadow /><mesh geometry={g.cross} material={dirty} visible={bare} receiveShadow castShadow /><mesh geometry={g.cross} material={M.trim} visible={!bare} /><mesh geometry={g.stay} material={M.blackPart} /></Part>
      {/* the only piece here that unbolts, so the only one that comes away when the car is pulled apart */}
      <Part id={id('frBeam')} explode={[0.45, 0, 0]}><mesh geometry={g.beam} material={M.blackPart} castShadow /><mesh geometry={g.bolts} material={M.steel} /></Part>
    </>
  )
}
