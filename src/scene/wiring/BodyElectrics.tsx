/** Battery cables, control unit, front harness and the lid of the bonnet fuse box on the page. Shapes and sources are in bodyShapes.ts, made on the building thread. */
import { Suspense, use } from 'react'
import { PARTS, type PartId } from '../../data/parts'
import { built } from '../../perf/build'
import { useNeed } from '../../perf/needs'
import { useWiring } from '../../ui/wiring/state'
import { useFuse } from '../interior/dash/fuse'
import { Part } from '../Part'
import { ECU } from './anchors'
import { FuseBoxes, MOULD } from './FuseBoxes'
import { metal, plastic } from './kit'

/** Uses the dedicated card once data/parts.ts has it. */
const known = (id: string): PartId => (id in PARTS ? id : 'loom') as PartId
function Electrics() {
  const g = use(built('bodyElectrics')), e = ECU.at, hood = useFuse(s => s.hood), sensors = useNeed('wheelSensors'), wires = useWiring(w => w.on)
  return (
    <>
      <group visible={!hood}><Part id={known('fuseBox')} explode={[0.05, 0.48, 0.3]}><mesh name="fuse-lid" geometry={g.lid} material={MOULD} castShadow /></Part></group>
      <Part id="battery" explode={[0, 0.46, -0.1]}><mesh geometry={g.cab} material={plastic} castShadow /><mesh geometry={g.cabM} material={metal} /></Part>
      <Part id={known('loom')} explode={[0.32, 0.16, 0]} label={[1.68, 0.72, 0]}><mesh geometry={g.fr} material={plastic} castShadow /><mesh geometry={g.frM} material={metal} />{(sensors || wires) && <mesh geometry={g.sp} material={plastic} />}</Part>
      <Part id={known('ecu')} explode={[-0.24, 0.02, -0.3]} label={[e[0], e[1] + 0.11, e[2]]}><mesh geometry={g.ecu} material={metal} castShadow /><mesh geometry={g.ecuHead} material={plastic} /></Part>
      <Part id={known('ecu')} explode={[-0.24, 0.02, -0.2]}><mesh geometry={g.ecuLead} material={plastic} /></Part>
    </>
  )
}
/** Mounted inside the sprung body in Chassis.tsx. Has its own Suspense so that the car does not wait for it. */
export const BodyElectrics = () => <><Suspense fallback={null}><Electrics /></Suspense><FuseBoxes /></>
