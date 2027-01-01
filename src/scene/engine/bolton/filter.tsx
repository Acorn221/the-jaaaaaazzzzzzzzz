/** Oil filter cartridge. */
import { use } from 'react'
import { built } from '../../../perf/build'
import { M } from '../../mats'
import { Fixed, got } from './common'
import { X, Y, Z } from './filterShape'

export function OilFilter() {
  const g = got(use(built('bolton')).oilFilter), id = 'oilFilter'
  return (
    <group position={[X * 0.001, Y * 0.001, Z * 0.001]} rotation={[0, -Math.PI / 2, 0]}>
      <Fixed id={id} make={() => [[g.can, M.blue, 'shell'], [g.base, M.steelDark, 'shell'], [g.seal, M.rubber, 'always'], [g.paper, M.yellow, 'in'], [g.core, M.steel, 'in'], [g.valve, M.brass, 'in'], [g.flap, M.rubber, 'in']]} />
    </group>
  )
}
