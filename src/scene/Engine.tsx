import { useNeed } from '../perf/needs'
import { Stage } from '../perf/stage'
import { Ancillaries } from './engine/ancillaries'
import { Castings } from './engine/castings'
import { OilCap } from './engine/OilCap'
import { TILT } from './engine/dims'
import { Bearings, Gaskets, OilPump } from './engine/internals'
import { Moving } from './engine/moving'
import { EngineLoom } from './wiring/Loom'

/** Honda L13A i-DSI in powertrain axes, crankshaft on the origin. The engine itself leans back; the bolt-on parts are placed upright. */
export function Engine() {
  const inside = useNeed('powertrain') // the moving parts, gaskets, shells and oil pump are out of sight until something is opened
  return <><group rotation-z={TILT}><Castings /><OilCap /><Stage step={Infinity} need={inside} shapes={['engineInternals']}><Bearings /><Gaskets /><OilPump /><Moving /></Stage></group><Ancillaries /><EngineLoom /></>
}
