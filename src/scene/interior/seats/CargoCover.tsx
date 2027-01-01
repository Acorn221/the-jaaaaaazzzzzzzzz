import { use } from 'react'
import * as THREE from 'three'
import { built } from '../../../perf/build'
import { grainTex, SurfaceStandard } from '../../fx/surface'
import { M } from '../../mats'
import { useSeats } from './state'

/**
 * Roller boot cover.
 * PHOTO: dealer photo 09 of a 2008 light blue 1.4 SE (see fabric.ts): dark cassette behind the seat tops, soft grey sheet,
 * a stiff pull bar held by a catch each side, then a stitched flap with rounded corners. The catches (about 5 mm) and the ends of the
 * cassette (about 10 mm, 30 mm along the car) were solved in 3D from that photo and two more cars.
 * PHOTO (A10, dl2/10, dl2/13, two more 2008 cars): near-black grained vinyl with a soft sheen, which looks grey only where it mirrors the sky; pale dashed
 * stitching, two rows ahead of the bar, one each side of it and one inside the bound edge; creases fanning out from the bar's ends, where a square tab is
 * riveted on; the flap's edge waves.
 * EST: the rest, and how deep the sag, waves and creases are.
 * Honda's boot photo shows it taken out with both rear seats folded, so it is hidden then.
 */
const vinyl = new SurfaceStandard({ color: '#17181a', roughness: 0.76, side: THREE.DoubleSide }, { map: grainTex, tile: 0.022, bump: 0.16, rough: 0.05, tint: 0.2 })
const stitch = new THREE.MeshStandardMaterial({ color: '#85878a', roughness: 0.9, side: THREE.DoubleSide })

export function CargoCover() {
  const G = use(built('cargoCover')), out = useSeats(s => s.L === 'flat' && s.R === 'flat')
  return (
    <>
      <mesh geometry={G.hooks} material={M.blackPart} />
      <group visible={!out}>
        <mesh geometry={G.sheet} material={vinyl} castShadow receiveShadow /><mesh geometry={G.hem} material={M.blackPart} /><mesh geometry={G.ridge} material={vinyl} /><mesh geometry={G.stitches} material={stitch} />
        <mesh geometry={G.cassette} material={M.blackPart} castShadow /><mesh geometry={G.bar} material={M.blackPart} />
      </group>
    </>
  )
}
