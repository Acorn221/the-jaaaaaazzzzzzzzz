import { use } from 'react'
import { built } from '../../perf/build'
import { Stage } from '../../perf/stage'
import { M } from '../mats'
import { Part } from '../Part'
import type { buildBelt } from './belt'

/** Weight on the front subframe. Seen from below, so it does not wait for the bonnet. */
export function SubframeWeight() {
  return <Stage step={2} shapes={['missingSmall']}><Damper /></Stage>
}
function Damper() {
  const { damper: d } = use(built('missingSmall'))
  return <Part id="subframeWeight" explode={[0.05, -0.2, 0]} label={[1.15, 0.24, 0.08]}><mesh geometry={d.steel} material={M.steelDark} /><mesh geometry={d.rubber} material={M.rubber} /><mesh geometry={d.iron} material={M.dark} /></Part>
}
/** Covers over the feet of one front seat; s is +1 for the car's right. Drawn inside that seat's own group. */
export function SeatFeet({ s }: { s: number }) {
  const { feet: f } = use(built('missingSmall'))
  return <Part id="seatFootCovers" label={[0.05, 0.4, 0]}><group scale={[1, 1, s]}><mesh geometry={f.cover} material={M.blackPart} receiveShadow /><mesh geometry={f.leg} material={M.dark} /></group></Part>
}
/** Height adjuster of one front belt; drawn inside the mirrored group of its side in interior/Shell.tsx. */
export function BeltAdjuster({ g }: { g: ReturnType<typeof buildBelt> }) {
  return <Part id="beltAdjuster" label={[-0.33, 1.3, 0.62]}><mesh geometry={g.plate} material={M.trim} /><mesh geometry={g.slot} material={M.dark} /><mesh geometry={g.ring} material={M.blackPart} /><mesh geometry={g.bolt} material={M.steelDark} /></Part>
}
