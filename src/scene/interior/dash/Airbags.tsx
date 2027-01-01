import { useFrame } from '@react-three/fiber'
import { use, useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { CAR } from '../../../data/spec'
import { PARTS, type PartId } from '../../../data/parts'
import { built } from '../../../perf/build'
import { useNeed } from '../../../perf/needs'
import { Stage } from '../../../perf/stage'
import { vehicle } from '../../../sim/vehicle'
import { cyl, latheZ, merge, rbox, tube } from '../../chassis/geo'
import { WHEEL } from '../controls/shared'
import { M } from '../../mats'
import { Part } from '../../Part'
import { DRIVER_FROM, PASSENGER_FROM, stage, bagGeometry, bagTexture, driverBag, PASS, passengerBag, sideBag, type Bag } from './bags'
import { SRS, srs, stepSrs } from './srs'
import { keeper } from '../../../perf/kept'

const keep = keeper()

/**
 * Supplemental restraint system of the UK 1.4 SE: "Dual front SRS airbags" and "Dual side SRS airbags" (Honda 2005 brochure).
 * No curtain airbags are listed for any UK Jazz in that brochure, so there are none here.
 * Layout is DRAWING: manual, SRS Component Location Index (RHD) and the replacement pages. Sizes and exact positions are EST.
 */
const PI = Math.PI, SIDES = [-1, 1] as const
export const pick = (id: string, or: PartId): PartId => (id in PARTS ? (id as PartId) : or)
/** Plain woven nylon: a fine crossing thread pattern, tiled */
const weave = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d')!; g.fillStyle = '#777'; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#aaa' : '#555'; g.fillRect(i * 8 + 1, j * 8 + 1, 6, 6) } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(220, 110); t.anisotropy = 8; return t }
const yellow = new THREE.MeshStandardMaterial({ color: '#f0c419', roughness: 0.5 }), can = new THREE.MeshStandardMaterial({ color: '#a9aca8', roughness: 0.42, metalness: 0.8 })
/** Filling: fast at first, then slowing. */
export const ease = (v: number) => { const t = Math.min(1, Math.max(0, v)); return 1 - (1 - t) ** 2.2 }

/** `from`..`to` is the part of the front bags' fill time in which this one inflates. */
function Cushion({ bag, from, to, sag }: { bag: Bag; from: number; to: number; sag: number }) {
  const g = keep(bag, () => bagGeometry(bag)), mat = keep('cloth ' + from, () => new THREE.MeshStandardMaterial({ map: bagTexture(bag), color: '#e4e4e0', roughness: 0.86, bumpMap: weave(), bumpScale: 0.25, side: THREE.DoubleSide })), mesh = useRef<THREE.Mesh>(null!)
  // the mesh is made before it gets its geometry, so its morph targets have to be registered by hand
  useLayoutEffect(() => { mesh.current.updateMorphTargets() }, [g])
  useFrame(() => {
    const m = mesh.current, f = m.morphTargetInfluences!, t = (srs.t - from) / (to - from); m.visible = srs.t > from
    if (!m.visible) return
    const e = ease(t), s = SRS.sag * sag
    stage(e, s).forEach((w, i) => { f[i] = w })
  })
  return <mesh ref={mesh} geometry={g} material={mat} castShadow receiveShadow visible={false} frustumCulled={false} />
}

/** Steering wheel module: inflator can and retainer behind the cover, turning with the wheel. */
function DriverAirbag() {
  const wheel = useRef<THREE.Group>(null!)
  const G = keep('driver', () => ({
    can: merge([latheZ([[0.0, 0.003], [0.03, 0.003], [0.033, 0], [0.033, -0.022], [0.04, -0.023], [0.04, -0.026], [0, -0.026]], 40), ...[0, 1, 2, 3].map(i => cyl(0.004, 0.008, 6).rotateX(PI / 2).translate(0.0362, 0, -0.02).rotateZ(PI / 4 + (i * PI) / 2))]),
    plug: rbox(0.02, 0.011, 0.012, 0.002).translate(0.012, -0.012, -0.028),
  }))
  useFrame(() => { wheel.current.rotation.z = -vehicle.steer * CAR.steeringRatio })
  return (
    <group position={[WHEEL.at[0], WHEEL.at[1], WHEEL.z]} rotation={[0, -PI / 2, 0]}><group rotation={[-WHEEL.tilt, 0, 0]}><group ref={wheel}>
      <mesh geometry={G.can} material={can} /><mesh geometry={G.plug} material={yellow} /><Cushion bag={driverBag} from={DRIVER_FROM} to={1} sag={1} />
    </group></group></group>
  )
}
/** Passenger's module: behind the panel above the glove box, on a bracket bolted to the steering hanger beam by three bolts (DRAWING). */
function PassengerAirbag() {
  const G = keep('passenger', () => {
    const [x, y, z] = PASS.at, b = x + 0.055, h = y - 0.13
    return {
      box: merge([rbox(0.008, 0.07, 0.3, 0.003).translate(x + 0.058, y - 0.026, z), ...SIDES.map(s => rbox(0.054, 0.006, 0.3, 0.0025).translate(x + 0.031, y - 0.026 + s * 0.032, z)), ...SIDES.map(s => rbox(0.054, 0.064, 0.006, 0.002).translate(x + 0.031, y - 0.026, z + s * 0.147)),
        ...Array.from({ length: 7 }, (_, i) => rbox(0.006, 0.01, 0.014, 0.002).translate(x + 0.01, y + 0.01, z - 0.126 + i * 0.042))]),
      inflator: merge([cyl(0.021, 0.23, 32).rotateX(PI / 2).translate(x + 0.032, y - 0.034, z), cyl(0.01, 0.25, 20).rotateX(PI / 2).translate(x + 0.032, y - 0.034, z)]),
      bracket: merge([-0.09, 0, 0.09].flatMap(d => [rbox(0.005, 0.076, 0.03, 0.002).translate(x + 0.055, y - 0.095, z + d), rbox(0.045, 0.005, 0.034, 0.002).translate(b + 0.004, h + 0.0285, z + d), cyl(0.0075, 0.007, 6).translate(b - 0.008, h + 0.034, z + d)])),
      plug: rbox(0.022, 0.014, 0.016, 0.002).translate(x + 0.032, y - 0.034, z + 0.135), lead: tube([[x + 0.032, y - 0.034, z + 0.14], [0.845, y - 0.09, -0.165], [0.82, 0.74, -0.154], [0.812, 0.64, -0.153], [0.803, 0.59, -0.125], [0.804, 0.562, -0.092], [0.819, 0.52, -0.076], [0.835, 0.485, -0.045], [0.87, 0.44, -0.01], [0.93, 0.4, 0]], 0.0035, 60, 6),
    }
  })
  return (
    <>
      <mesh geometry={G.box} material={M.steelDark} /><mesh geometry={G.inflator} material={can} /><mesh geometry={G.bracket} material={M.steelDark} /><mesh geometry={G.plug} material={yellow} /><mesh geometry={G.lead} material={yellow} />
      <group position={PASS.at} rotation={[0, -PI / 2, 0]}><Cushion bag={passengerBag} from={PASSENGER_FROM} to={1} sag={0.9} /></group>
    </>
  )
}
/** Side module, in the front backrest's own axes (x up the back, y rearwards), so it follows the seat. Upright on the outer edge of the frame, behind the seat's cover (DRAWING). */
const SIDE_AT = [0.3, 0.012, 0.232] as const
export const SideAirbag = ({ side }: { side: 1 | -1 }) => <Stage step={Infinity} need={useNeed('cabin')}><SideModule side={side} /></Stage>
function SideModule({ side: s }: { side: 1 | -1 }) {
  const G = keep('side', () => ({
    box: merge([rbox(0.052, 0.235, 0.026, 0.007), rbox(0.04, 0.2, 0.006, 0.003).translate(0.002, 0, 0.014)]), inflator: cyl(0.0085, 0.17, 20).translate(-0.012, -0.004, -0.017),
    lead: tube([[0, -0.115, 0], [0, -0.19, -0.012], [0, -0.27, -0.03]], 0.0032, 30, 6), plug: rbox(0.022, 0.013, 0.013, 0.002).translate(0, -0.275, -0.031),
  }))
  return (
    <Part id={pick('sideAirbag', 'seats')} label={[SIDE_AT[0] + 0.15, SIDE_AT[1], s * SIDE_AT[2]]}>
      <group position={[SIDE_AT[0], SIDE_AT[1], s * SIDE_AT[2]]} rotation={[0, 0, -PI / 2]} scale={[1, 1, s]}>
        <mesh geometry={G.box} material={M.blackPart} castShadow /><mesh geometry={G.inflator} material={can} /><mesh geometry={G.lead} material={yellow} /><mesh geometry={G.plug} material={yellow} />
        <group position={[0.02, 0, 0.05]}><Cushion bag={sideBag} from={0.02} to={0.4} sag={0.6} /></group>
      </group>
    </Part>
  )
}
/** Control unit under the centre of the dash and the belt pretensioners. */
function Unit() {
  const G = use(built('srsSensors'))
  return (
    <>
      <mesh name="carpet" geometry={G.carpet} material={M.carpet} receiveShadow />
      <Part id={pick('srsUnit', 'dash')} label={[0.8, 0.5, 0]}><mesh geometry={G.unit} material={can} castShadow /><mesh geometry={G.legs} material={M.steelDark} /><mesh geometry={G.plugs} material={yellow} /><mesh geometry={G.looms} material={yellow} /><mesh geometry={G.sleeves} material={M.dark} /></Part>
      <Part id={pick('pretensioner', 'seats')} label={[-0.25, 0.5, 0.7]}><mesh geometry={G.reel} material={M.steelDark} /><mesh geometry={G.tension} material={can} /><mesh geometry={G.tPlugs} material={yellow} /></Part>
    </>
  )
}
/** The front pair sits in the corners of the engine bay, so these are drawn with the rest of the bay. */
function Impact() {
  const G = use(built('srsSensors'))
  return <Part id={pick('impactSensor', 'dash')} label={[1.66, 0.7, 0]}><mesh geometry={G.sensors} material={M.blackPart} /><mesh geometry={G.sensorPlugs} material={yellow} /></Part>
}
export function Airbags() {
  useFrame((_, dt) => stepSrs(dt))
  return (
    <>
      <Impact />
      <Stage step={Infinity} need={useNeed('cabin')}>
        <Part id={pick('airbag', 'dash')} label={[0.5, 1.2, 0]} explode={[-0.1, 0.4, 0]}><DriverAirbag /></Part>
        <Part id={pick('airbag', 'dash')} label={[0.79, 1.1, -0.36]} explode={[0, 0.35, 0]}><PassengerAirbag /></Part>
        <Unit />
      </Stage>
    </>
  )
}
