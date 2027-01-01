/**
 * Engine and gearbox mounts: right (engine), left (gearbox, top), front left (gearbox, manual cars only) and rear.
 * Body bolts: Honda frame repair chart, top view SAA2E00J20100000000LEAD90 and side view LEAD91. Distances ahead of the chart's vertical line
 * (car x 1.225), from the centre line, and above its base line. The height of that line in the car is estimated once
 * for the whole model, in chassis/ride.ts (+-20 mm); heights relative to each other are Honda's.
 * Type and layout: DRAWING, engine installation SAA2E95A18223800000KCAD02 to 06 and gearbox removal SAA2E01E34150100000KAAD08 to 19.
 * Sizes of the rubber and brackets EST.
 */
import { use } from 'react'
import { built } from '../../../perf/build'
import { M } from '../../mats'
import { Fixed, got, idOr, type Cut } from './common'
import { Part } from '../../Part'

export function Mounts() {
  const id = idOr('engineMount', 'subframe'), g = got(use(built('bolton')).mounts)
  return <Part id={id} explode={[0, -0.1, 0]} label={[0.02, 0.32, 0.34]}><Fixed id={id} cut={NOCUT} front={false} make={() => [[g.alu, M.alu, 'shell'], [g.steel, M.steelDark, 'always'], [g.rubber, M.rubber, 'always']]} /></Part>
}
/** A plane far away: mounts are drawn whole in the cutaway. */
const NOCUT: Cut = [[1, 0, 0], 10]
