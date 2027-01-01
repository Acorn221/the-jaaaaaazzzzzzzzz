import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { use, useMemo, useRef } from 'react'
import { built } from '../../perf/build'
import * as THREE from 'three'
import type { Panels } from '../../geo/body'
import { useUI } from '../../store'
import { M } from '../mats'
import { Part } from '../Part'
import { buildFiller, SWEEP } from './filler'
import { SWING } from './hinges'
import { B } from './mats'

const S = { castShadow: true, receiveShadow: true }
/** The same paint seen from either side. */
const both = M.paint.clone(); both.side = THREE.DoubleSide

/** Shapes, for perf/pageBuilders.ts */
export function fillerShapes(p: Pick<Panels, 'flap'>) { const { frame, pin, ...g } = buildFiller(p.flap); return { ...g, frame: frame.toArray(), pin: pin.toArray() } }
/** Fuel flap with its pocket, neck and cap. A click opens or shuts the flap and shows its card. */
export function FuelFlap({ xray }: { xray?: THREE.Material }) {
  const made = use(built('filler')), g = useMemo(() => ({ ...made, frame: new THREE.Matrix4().fromArray(made.frame), pin: new THREE.Vector3(...made.pin) }), [made]), swing = useRef<THREE.Group>(null!), dark = useRef<THREE.Mesh>(null!)
  useFrame((_, dt) => {
    const r = swing.current.rotation, t = useUI.getState().open.flap ? SWEEP : 0
    r.y += (t - r.y) * (1 - Math.exp(-dt * 5)); if (Math.abs(t - r.y) < 1e-4) r.y = t
    SWING.flap = r.y; dark.current.visible = !xray && Math.abs(r.y) < 0.004
  })
  const press = (e: ThreeEvent<MouseEvent>) => { if (e.delta <= 4) useUI.getState().toggle('flap') }
  return (
    <group matrix={g.frame} matrixAutoUpdate={false}>
      <Part id="fuelFlap" label={[0, 0.1, 0.03]}>
        <mesh geometry={g.pocket} material={xray ?? both} {...S} /><mesh ref={dark} name="door-gap" userData={{ solo: true }} geometry={g.gap} material={B.gap} />
        <mesh geometry={g.collar} material={M.rubber} {...S} /><mesh geometry={g.neck} material={B.satin} {...S} />
        <mesh geometry={g.screw} material={B.satin} /><mesh geometry={g.catchPin} material={B.satin} /><mesh geometry={g.plug} material={M.rubber} />
        <mesh geometry={g.drain} material={M.rubber} /><mesh geometry={g.drainHole} material={B.gap} /><mesh geometry={g.drainPipe} material={M.rubber} />
        <mesh geometry={g.rod} material={B.satin} />
        <group onClick={press}>
          <group ref={swing} position={g.pin}>
            <group position={[-g.pin.x, -g.pin.y, -g.pin.z]}>
              <mesh geometry={g.skin} material={xray ?? M.paint} {...S} />{!xray && <><mesh geometry={g.inner} material={both} {...S} /><mesh geometry={g.hem} material={both} {...S} /></>}
              <mesh geometry={g.arms} material={xray ?? both} {...S} /><mesh geometry={g.hook} material={M.trim} {...S} />
            </group>
          </group>
        </group>
      </Part>
      <Part id="fuelCap" label={[0, 0.03, 0.03]}>
        <mesh geometry={g.cap} material={M.trim} {...S} /><mesh geometry={g.lock} material={B.satin} /><mesh geometry={g.slot} material={B.gap} />
      </Part>
    </group>
  )
}
