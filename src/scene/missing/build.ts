import type { BufferGeometry } from 'three'
import { buildDamper } from './damper'
import { buildSeatFeet } from './feet'
import { buildBattery, buildHorn, buildWasher } from './front'
import { buildCowlSide } from './cowlside'
import { PRESS } from '../chassis/geo'
import { buildLid } from './lid'
import { spareWheel } from './spare'
import { buildTools } from './tools'
import { buildWiperDrive, pivots } from './wiper'
import type { V3 } from './shapes'
export const buildMissingBay = () => ({ wiper: { ...buildWiperDrive(), pivots: pivots().map(p => ({ base: p.base.toArray() as V3, n: p.n.toArray() as V3 })) }, washer: buildWasher(), horn: buildHorn(), battery: buildBattery(), side: buildCowlSide() })
/** Lid of the boot floor and what lies under it. */
export function buildBootWell() {
  const s = spareWheel(), W = PRESS.well, lay = (g: BufferGeometry) => g.rotateX(-Math.PI / 2).translate(W.x - 0.006, W.floor + 0.0625, W.z)
  return { lid: buildLid(), tools: buildTools(), spare: { tyre: lay(s.tyre), rim: lay(s.rim), hole: lay(s.hole), hold: lay(s.hold) } }
}
/** Weight on the front subframe, and the covers over one front seat's feet. */
export const buildMissingSmall = () => ({ damper: buildDamper(), feet: buildSeatFeet() })
