/** Every bolt-on part's shapes in one go, for src/perf/builders.ts. It runs on another thread, so nothing imported here may need the page. */
import type { BufferGeometry } from 'three'
import { alternator, compressor } from './chargingShape'
import { pump, stat } from './coolingShape'
import { build as filter } from './filterShape'
import { egr, injectors } from './fuelShape'
import { coils, plugs } from './ignitionShape'
import { build as mounts } from './mountsShape'
import { build as starter } from './starterShape'
import { pedalSensor, throttle } from './throttleShape'

/** Shapes of one part, with the lengths of the pieces in each (`runs` in shapes.ts), which do not survive the trip on their own. */
export interface Sent<K extends string> { g: Record<K, BufferGeometry>; runs: Record<string, number[]> }
const send = <K extends string>(g: Record<K, BufferGeometry>): Sent<K> => ({ g, runs: Object.fromEntries(Object.entries<BufferGeometry>(g).flatMap(([k, x]) => (x.userData.runs ? [[k, x.userData.runs as number[]]] : []))) })
export const boltons = () => ({
  alternator: send(alternator()), compressor: send(compressor()), waterPump: send(pump()), thermostat: send(stat()), oilFilter: send(filter()),
  throttle: send(throttle()), pedalSensor: send(pedalSensor()), injectors: send(injectors()), egr: send(egr()), starter: send(starter()), mounts: send(mounts()),
  plugsIn: send(plugs(1)), plugsEx: send(plugs(-1)), coilsIn: send(coils(1)), coilsEx: send(coils(-1)),
})
