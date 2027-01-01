/** Block, head, valve cover, chain case and sump. These follow the solid / cutaway / glass / off switch. */
import { use } from 'react'
import * as THREE from 'three'
import type { V3 } from '../../geo/mech'
import { built } from '../../perf/build'
import { useUI } from '../../store'
import { M } from '../mats'
import { Part } from '../Part'
import { Casting, HALF } from './casting'
import { CASTING } from '../gearbox/Casing'

const FACE: [V3, number] = [[0, 0, -1], 0.196]
const inPort = new THREE.MeshStandardMaterial({ color: '#8f9fd6', transparent: true, opacity: 0.4, roughness: 0.3, side: THREE.DoubleSide, depthWrite: false })
const exPort = new THREE.MeshStandardMaterial({ color: '#c98f77', transparent: true, opacity: 0.42, roughness: 0.4, side: THREE.DoubleSide, depthWrite: false })

export function Castings() {
  const g = use(built('castings')), casing = useUI(s => s.casing)
  return (
    <>
      <Part id="block" explode={[0, 0.18, 0]} label={[-0.06, 0.1, 0]}><Casting geometry={g.block} material={CASTING} plane={HALF} /><Casting geometry={g.liners} material={M.steel} plane={HALF} /><Casting geometry={g.blockBolts} material={M.steelDark} plane={HALF} /></Part>
      <Part id="bearingBridge" explode={[0, -0.075, 0]} label={[0, -0.05, 0]}><Casting geometry={g.bridge} material={M.aluDark} plane={HALF} /><Casting geometry={g.bridgeBolts} material={M.steelDark} plane={HALF} /></Part>
      <Part id="head" explode={[0, 0.56, 0]} label={[0, 0.25, -0.17]}>
        <Casting geometry={g.head} material={CASTING} plane={HALF} /><Casting geometry={g.studs} material={M.steelDark} plane={HALF} /><Casting geometry={g.tenBolts} material={M.steelDark} plane={HALF} />
        {casing !== 'solid' && <><mesh geometry={g.portsIn} material={inPort} renderOrder={1} /><mesh geometry={g.portsEx} material={exPort} renderOrder={1} /></>}
      </Part>
      <Part id="valveCover" explode={[0, 0.98, 0]} label={[0, 0.38, 0]}>
        <Casting geometry={g.cover} material={CASTING} plane={HALF} /><Casting geometry={g.coverBolts} material={M.steel} plane={HALF} />
        {casing !== 'solid' && <Casting geometry={g.baffle} material={M.steelDark} plane={HALF} />}
      </Part>
      <Part id="rocker" explode={[0, 0.7, 0]}><mesh geometry={g.headBolts} material={M.steelDark} /></Part>
      <Part id="chainCase" explode={[0, 0, 0.34]} label={[0, 0.2, 0.22]}><Casting geometry={g.chainCase} material={CASTING} plane={FACE} /><Casting geometry={g.caseBolts} material={M.steelDark} plane={FACE} /></Part>
      <Part id="sump" explode={[0, -0.18, 0]} label={[0, -0.12, 0]}><Casting geometry={g.sump} material={CASTING} plane={HALF} /><Casting geometry={g.panBolts} material={M.steelDark} plane={HALF} /><mesh geometry={g.pickup} material={M.steel} /></Part>
    </>
  )
}
