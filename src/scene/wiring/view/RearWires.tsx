/** The harness over the rear arches with the plugs of both rear lamps, in the car itself. The boot's trims and the lamps cover it, so it is fetched only once one of them is gone, glazed or picked, or the wiring is on. */
import { useEffect, useState } from 'react'
import { Stage } from '../../../perf/stage'
import { useUI, type UI } from '../../../store'
import { useTakeWanted } from '../../../ui/takeoff/Entry'
import { useWiring } from '../../../ui/wiring/state'
import { Rear } from './Floor'

const COVERS = ['bootTrim', 'tailLamps', 'rearLoom']
export const rearSeen = (u: Pick<UI, 'slice' | 'body' | 'selected' | 'hidden'>) => !!u.slice || u.body === 'xray' || u.body === 'frame' || COVERS.includes(u.selected ?? '') || u.hidden.some(h => COVERS.includes(h))
export function RearWires() {
  const seen = useUI(rearSeen), whole = useUI(u => u.explode < 0.02 && u.body !== 'off'), wiring = useWiring(w => w.on), job = useTakeWanted(t => t.on), need = seen || wiring || job, [was, set] = useState(false)
  useEffect(() => { if (need) set(true) }, [need])
  return <group visible={whole}><Stage step={Infinity} need={need || was} shapes={['rearWires']}><Rear /></Stage></group>
}
