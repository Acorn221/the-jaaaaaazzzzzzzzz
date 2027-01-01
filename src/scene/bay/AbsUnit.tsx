import { MeshStandardMaterial } from 'three'
import { M } from '../mats'
import { Tap } from '../find/Tap'
import type { buildAbs } from './abs'

/** Yellow zinc plating gone dull (PHOTO B and the bay of a GD3) */
const plated = new MeshStandardMaterial({ color: '#5f5a53', metalness: 0.6, roughness: 0.55 })
/** Named meshes, so that the finder can light up the unit, its plug and the pipe nuts on their own (ui/find/spots.ts). */
export function AbsUnit({ g }: { g: ReturnType<typeof buildAbs> }) {
  return (
    <>
      <Tap id="absUnit">
        <group name="abs-unit">
          <mesh name="abs-unit" geometry={g.block} material={M.alu} castShadow receiveShadow /><mesh name="abs-unit" geometry={g.motor} material={M.cap} castShadow /><mesh name="abs-unit" geometry={g.control} material={M.blackPart} castShadow receiveShadow />
          <mesh name="abs-unit" geometry={g.steel} material={M.steel} /><mesh name="abs-unit" geometry={g.dark} material={M.dark} /><mesh name="abs-unit" geometry={g.label} material={M.plug} /><mesh name="abs-unit" geometry={g.marks} material={M.red} />
        </group>
        <mesh geometry={g.bracket} material={M.steelDark} castShadow receiveShadow /><mesh geometry={g.rubber} material={M.rubber} />
      </Tap>
      <Tap id="absPlug"><mesh name="abs-plug" geometry={g.plug} material={M.trim} castShadow /><mesh name="abs-plug" geometry={g.lock} material={M.aluDark} castShadow /></Tap>
      <Tap id="brakePipeNuts"><mesh name="abs-nuts" geometry={g.nuts} material={plated} castShadow /></Tap>
      <Tap id="brakePipes"><mesh geometry={g.clips} material={M.liner} castShadow /></Tap>
    </>
  )
}
