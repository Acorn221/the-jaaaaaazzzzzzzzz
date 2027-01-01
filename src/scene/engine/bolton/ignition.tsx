/** Spark plugs and the eight coils that sit on them. Engine (leaned) axes. */
import { use, useMemo } from 'react'
import { built } from '../../../perf/build'
import { M } from '../../mats'
import { Fixed, got } from './common'
import { cutOf, type Side } from './ignitionShape'

export function SparkPlugs({ side }: { side: Side }) {
  const g = got(use(built('bolton'))[side > 0 ? 'plugsIn' : 'plugsEx']), cut = useMemo(() => cutOf(side), [side]), id = side > 0 ? 'plugIn' : 'plugEx'
  return <><Fixed id={id} cut={cut} front={false} make={() => [[g.shell, M.steel, 'shell'], [g.insulator, M.plug, 'shell'], [g.metal, M.steelDark, 'always']]} /></>
}

export function Coils({ side }: { side: Side }) {
  const g = got(use(built('bolton'))[side > 0 ? 'coilsIn' : 'coilsEx']), cut = useMemo(() => cutOf(side), [side]), id = 'coils', f = false
  return (
    <>
      <Fixed id={id} cut={cut} front={f} make={() => [[g.boot, M.rubber, 'shell'], [g.case, M.blackPart, 'shell'], [g.bolts, M.steel, 'always'], [g.contact, M.steel, 'in'], [g.primary, M.copper, 'in'], [g.secondary, M.brass, 'in'], [g.iron, M.steelDark, 'in']]} />
    </>
  )
}
