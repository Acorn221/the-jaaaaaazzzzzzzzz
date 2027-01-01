import { use } from 'react'
import * as THREE from 'three'
import { useUI } from '../../../store'
import { built } from '../../../perf/build'
import { M } from '../../mats'
import { Part } from '../../Part'
import { BootFloor } from '../../missing/BootFloor'
import { FormPlastic } from '../dash/plastic'
import { CargoCover } from '../seats/CargoCover'

/** PHOTO: the loops hardly show against the carpet. EST: dull zinc gone grey; no source gives their finish. */
const hook = new THREE.MeshStandardMaterial({ color: '#4b4d4f', roughness: 0.6, metalness: 0.35 })
const lens = new THREE.MeshStandardMaterial({ color: '#e9e4d6', roughness: 0.3, emissive: '#ffe2b8', emissiveIntensity: 0 })

/** The seal crosses the line behind which surfaces are lit as the cabin's, which left an edge across it. It stands in daylight, like the door seals. */
const seal = M.rubber.clone(); seal.fx = { ...seal.fx, outside: true }
const SOLO = { solo: true } // simplified copies of the light trim show as teeth and bands along its bend
/** Black grained plastic; the shade of its own shape comes with the geometry (`daylight` in geo.ts). EST: colour and sheen, set by eye against the photos. */
const moulded = new FormPlastic({ color: '#4a4a4b', roughness: 0.5, side: THREE.DoubleSide, vertexColors: true }, { tile: 0.03, bump: 0.16, rough: 0.06, tint: 0.05 })

export function BootLining() {
  const G = use(built('boot'))
  const open = useUI(s => s.open.boot); lens.emissiveIntensity = open ? 0.5 : 0 // PHOTO: lit only with the tailgate up; a small clear lens, too weak by day to colour the trim round it
  return (<>
    <Part id="bootTrim" explode={[-0.5, 0.2, 0]} label={[-1.4, 0.8, 0]}>
      <mesh geometry={G.light} material={M.liner} receiveShadow userData={SOLO} /><mesh geometry={G.dark} material={moulded} receiveShadow />
      <mesh name="boot-seal" geometry={G.seal} material={seal} />
      <mesh geometry={G.hooks} material={hook} /><mesh geometry={G.bezel} material={M.blackPart} /><mesh geometry={G.lens} material={lens} />
      <CargoCover />
    </Part>
    <BootFloor />
  </>)
}
