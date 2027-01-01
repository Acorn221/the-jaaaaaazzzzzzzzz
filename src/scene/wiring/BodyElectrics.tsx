/** Fuse boxes, battery cables, control unit and front harness on the page. Shapes and sources are in bodyShapes.ts, made on the building thread. */
import { Suspense, use } from 'react'
import { PARTS, type PartId } from '../../data/parts'
import { built } from '../../perf/build'
import { useNeed } from '../../perf/needs'
import { useUI } from '../../store'
import { useWiring } from '../../ui/wiring/state'
import { useFuse } from '../interior/dash/fuse'
import { Part } from '../Part'
import { DASHBOX, ECU, FUSEBOX } from './anchors'
import { metal, plastic } from './kit'

/** Uses the dedicated card once data/parts.ts has it. */
const known = (id: string): PartId => (id in PARTS ? id : 'loom') as PartId
function Electrics() {
  const g = use(built('bodyElectrics')), f = FUSEBOX.at, e = ECU.at, d = DASHBOX.at, hood = useFuse(s => s.hood), sensors = useNeed('wheelSensors'), wires = useWiring(w => w.on), bare = useUI(s => s.body === 'frame') // nothing in the frame view holds the box under the dashboard
  return (
    <>
      <Part id={known('fuseBox')} explode={[0.05, 0.3, 0.3]} label={[f[0], f[1] + 0.1, f[2]]}><mesh geometry={g.hood} material={plastic} castShadow /><mesh geometry={g.hoodM} material={metal} /></Part>
      <group visible={!hood}><Part id={known('fuseBox')} explode={[0.05, 0.48, 0.3]}><mesh geometry={g.lid} material={plastic} castShadow /></Part></group>
      <group visible={!bare}><Part id={known('fuseBox')} explode={[-0.3, 0, 0]} label={[d[0] - 0.03, d[1] + 0.08, d[2]]}><mesh geometry={g.dash} material={plastic} /></Part></group>
      <Part id="battery" explode={[0, 0.46, -0.1]}><mesh geometry={g.cab} material={plastic} castShadow /><mesh geometry={g.cabM} material={metal} /></Part>
      <Part id={known('loom')} explode={[0.32, 0.16, 0]} label={[1.68, 0.72, 0]}><mesh geometry={g.fr} material={plastic} castShadow /><mesh geometry={g.frM} material={metal} />{(sensors || wires) && <mesh geometry={g.sp} material={plastic} />}</Part>
      <Part id={known('ecu')} explode={[-0.24, 0.02, -0.3]} label={[e[0], e[1] + 0.11, e[2]]}><mesh geometry={g.ecu} material={metal} castShadow /><mesh geometry={g.ecuHead} material={plastic} /></Part>
      <Part id={known('ecu')} explode={[-0.24, 0.02, -0.2]}><mesh geometry={g.ecuLead} material={plastic} /></Part>
    </>
  )
}
/** Mounted inside the sprung body in Chassis.tsx. Has its own Suspense so that the car does not wait for it. */
export const BodyElectrics = () => <Suspense fallback={null}><Electrics /></Suspense>
