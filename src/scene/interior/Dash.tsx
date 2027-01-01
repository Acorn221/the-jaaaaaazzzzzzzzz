import { useMemo } from 'react'
import * as THREE from 'three'
import { normalAt, topY } from '../../geo/body'
import { cyl, merge, tube, type V3 } from '../chassis/geo'
import { M } from '../mats'
import { Part } from '../Part'
import { Cluster } from './centre/Cluster'
import { HeaterKnobs, HeaterPanel, Radio, Vents } from './centre/Stack'
import { Console } from './console/Console'
import { Controls } from './controls/Controls'
import { Airbags } from './dash/Airbags'
import { ANCHORS } from './dash/anchors'
import { Moulding } from './dash/Moulding'
import { pad } from './geo'
import type { ReactNode } from 'react'

const PI = Math.PI
/** Puts a component drawn facing +z onto the dashboard, leaning back with the panel. */
const Mount = ({ to, children }: { to: Exclude<keyof typeof ANCHORS, 'endVent'>; children: ReactNode }) => (
  <group position={ANCHORS[to].at} rotation={[0, -PI / 2, 0]}><group rotation={[-ANCHORS[to].tilt, 0, 0]} scale={[...ANCHORS[to].scale, 1]}>{children}</group></group>
)
export function Dash() {
  return (
    <>
      <Part id="dash" explode={[0, 0.35, 0]} label={[0.8, 1.08, 0]}>
        <Moulding />
        <Mount to="cluster"><Part id="cluster" label={[0, 0.1, 0]}><Cluster /></Part></Mount><Mount to="vents"><Vents /></Mount><Mount to="cdSlot"><Part id="radio" label={[0, 0.06, 0]}><Radio /></Part></Mount><Mount to="heaterPanel"><Part id="heater"><HeaterPanel /></Part></Mount><Mount to="knobs"><Part id="heater" label={[0, 0.06, 0]}><HeaterKnobs /></Part></Mount>
      </Part>
      <Airbags /><Controls /><Console />
    </>
  )
}
