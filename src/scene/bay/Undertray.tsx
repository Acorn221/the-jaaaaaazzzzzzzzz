import { use, useMemo } from 'react'
import { built } from '../../perf/build'
import { FIXINGS } from '../../data/fixings'
import { useUI } from '../../store'
import { M } from '../mats'
import { Part } from '../Part'
import { heads, headsAt, linerFloor, rearTabs, shield } from './undertray'

/** Shapes, for perf/pageBuilders.ts */
export const undertrayShapes = () => ({ shield: shield(), floor: linerFloor(), clips: heads('clip'), screws: heads('screw') })
/** The plastic undertray below the nose, with the floor plates of the arch liners beside it. */
export function Undertray() {
  const g = use(built('undertray'))
  return (
    <>
      <Part id="splashShield" explode={[0.1, -0.22, 0]} label={[1.7, 0.17, 0]}>
        <mesh geometry={g.shield} material={M.dark} receiveShadow /><mesh geometry={g.clips} material={M.blackPart} /><mesh geometry={g.screws} material={M.steelDark} />
      </Part>
      <Part id="innerFender" explode={[0, -0.12, 0]} label={[1.66, 0.18, 0.6]}><mesh geometry={g.floor} material={M.dark} receiveShadow /></Part>
      <LinerHeads />
      <RearBumperHeads />
    </>
  )
}
/** Clips and screws of the front arch liners, at their marks in data/fixings. */
function LinerHeads() {
  const g = useMemo(() => { const own = FIXINGS.filter(f => f.holds === 'innerFender'); return { clips: headsAt(own.filter(f => f.kind === 'clip'), 'clip'), screws: headsAt(own.filter(f => f.kind === 'screw')) } }, [])
  return <Part id="innerFender"><mesh geometry={g.clips} material={M.blackPart} /><mesh geometry={g.screws} material={M.steelDark} /></Part>
}
/** PHOTO of a UK facelift car (critic-cabin/dl2/6.jpg): two screw heads in the rear arch's edge. MANUAL: they go in from inside the arch, with a third above them and a long one
 * upwards at the end of the side seam; one upwards in each front arch; two clips under the back edge. They go when the painted shell goes. */
function RearBumperHeads() {
  const body = useUI(s => s.body), g = useMemo(() => { const own = FIXINGS.filter(f => f.holds === 'rearBumper'), clips = own.filter(f => f.kind === 'clip'); return { screws: headsAt([...own.filter(f => f.kind === 'screw'), ...FIXINGS.filter(f => f.id.startsWith('bumper-arch-'))], 'cross'), clips: headsAt(clips, 'clip'), tabs: rearTabs(clips) } }, [])
  return body === 'off' || body === 'frame' || body === 'xray' ? null : <Part id="body"><mesh geometry={g.screws} material={M.steelDark} /><mesh geometry={g.clips} material={M.blackPart} /><mesh geometry={g.tabs} material={M.dark} /></Part>
}
