import * as THREE from 'three'
import { use } from 'react'
import { built } from '../perf/build'
import { useUI } from '../store'
import { bevelled, merge, rbox } from './chassis/geo'
import { Hvac } from './hvac/Hvac'
import { Dash } from './interior/Dash'
import { FrontSeats, RearSeats } from './interior/Seats'
import { ScreenPillar } from './interior/ScreenPillar'
import { Shell } from './interior/Shell'
import { tunnelCarpet } from './interior/tunnelCarpet'
import { BootLining } from './interior/boot/Boot'
import { Roof } from './interior/trim/Roof'
import { CHART_BASE } from './chassis/ride'
import { CARPET, housingWall } from './chassis/arch'
import { join, mirror, toGeometry } from '../geo/body'
import { M } from './mats'

const SIDES = [-1, 1] as const
/** Carpet up the front wheel housings, both sides. */
function footwells() {
  const m = housingWall(CARPET, 0.03), g = toGeometry(join(m, mirror(m))), p = g.attributes.position, uv = new Float32Array(p.count * 2)
  for (let k = 0; k < p.count; k++) { uv[k * 2] = p.getX(k) + Math.abs(p.getZ(k)); uv[k * 2 + 1] = p.getY(k) }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals(); return g
}
/** Shapes, for perf/pageBuilders.ts */
export function carpetShapes() {
  return {
    carpet: tunnelCarpet(), kick: merge(SIDES.flatMap(s => [rbox(0.036, 0.004, 0.12, 0.001).translate(-0.85, 0.4345, s * 0.555), rbox(0.1, 0.004, 0.032, 0.001).translate(-0.915, 0.4345, s * 0.511)])),
    arch: footwells(),
    mats: merge([...SIDES.map(s => rbox(0.36, 0.008, 0.28, 0.004).translate(-0.44, CHART_BASE - 0.011, s * 0.29))]),
  }
}
export function Interior() {
  const hide = useUI(s => s.body === 'off' || s.body === 'frame')
  const G = use(built('carpets'))
  if (hide) return null
  return (
    <group>
      <mesh name="carpet" geometry={G.carpet} material={M.carpet} receiveShadow /><mesh name="carpet" geometry={G.kick} material={M.carpet} /><mesh name="carpet" geometry={G.arch} material={M.carpet} receiveShadow /><mesh name="floor-mats" geometry={G.mats} material={M.dark} receiveShadow />
      <Dash /><Hvac /><FrontSeats /><RearSeats /><ScreenPillar /><Shell /><BootLining /><Roof />
    </group>
  )
}
