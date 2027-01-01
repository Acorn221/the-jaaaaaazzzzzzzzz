import { useFrame } from '@react-three/fiber'
import { use, useRef } from 'react'
import * as THREE from 'three'
import type { PartId } from '../../data/parts'
import { built } from '../../perf/build'
import { useNeed } from '../../perf/needs'
import { Stage } from '../../perf/stage'
import { heat } from '../interior/centre/controls'
import { vehicle } from '../../sim/vehicle'
import { M } from '../mats'
import { Part } from '../Part'
import { FILTER_UP, part, TRAY_OUT } from '../interior/dash/glove'
import { FAN, RECIRC } from './blower'
import { DRUM } from './casing'
import { AirWay } from './AirWay'
import { type Cable, ENDS, freshAngle, MID, MIX, mixAngle, modeAngle, pin, PINS } from './flaps'

type V3 = [number, number, number]
type Row = [THREE.BufferGeometry, THREE.Material]
/** Corrugated fins as a picture. The geometry's texture coordinates are in metres: along the tubes, then across them. */
let fin: THREE.MeshStandardMaterial | undefined
function fins() {
  if (fin) return fin
  const c = document.createElement('canvas'); c.width = 64; c.height = 32; const g = c.getContext('2d')!
  g.fillStyle = '#3a3d40'; g.fillRect(0, 0, 64, 32); g.strokeStyle = '#c9ced2'; g.lineWidth = 9; g.beginPath(); g.moveTo(-8, 40); g.lineTo(32, -4); g.lineTo(72, 40); g.stroke()
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 0.0026, 1 / 0.0061); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return (fin = new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.7 }))
}
/** Dull, so that the clamp does not glint in the dark footwell. */
const clip = new THREE.MeshStandardMaterial({ color: '#4a4c4e', roughness: 0.8, metalness: 0.2 })
/** PHOTO: white in a 2008 American car, whose tray has the same part number, 80292-SAA-J01 */
const lidWhite = new THREE.MeshStandardMaterial({ color: '#dcdad2', roughness: 0.6 })
/** Levers: pale plastic, so that they read against the black casing. The real colour is not known. */
const pale = new THREE.MeshStandardMaterial({ color: '#a9aaa6', roughness: 0.7 })
const paper = new THREE.MeshStandardMaterial({ color: '#e9e7df', roughness: 0.95 })
const folds = new THREE.MeshStandardMaterial({ color: '#e9e7df', roughness: 0.95, flatShading: true, side: THREE.DoubleSide })
const Pieces = ({ list }: { list: Row[] }) => <>{list.map(([g, m], i) => <mesh key={i} geometry={g} material={m} receiveShadow />)}</>
/** Pulled apart, the whole unit rises clear of the dash, and each part then moves the way it comes off. */
const UP: V3 = [-0.1, 0.5, 0], off = (x: number, y: number, z: number): V3 => [UP[0] + x, UP[1] + y, UP[2] + z]
const P = ({ id, out, list, children }: { id: PartId; out: V3; list: Row[]; children?: React.ReactNode }) => <Part id={id} explode={off(...out)}><Pieces list={list} />{children}</Part>

const CABLES = Object.keys(PINS) as Cable[]
/** Turns a flap, its lever and the bare end of its cable together. */
type Moving = { flap: THREE.Object3D | null; lever: THREE.Object3D | null; wire: THREE.Object3D | null; at: number }

function Air() {
  const g = use(built('hvac')), wheel = useRef<THREE.Mesh>(null!), v = useRef(0), tray = useRef<THREE.Group>(null!), filter = useRef<THREE.Group>(null!)
  // the glovebox out of the way, the tray slides out and the filter lifts off it (interior/dash/glove.ts)
  useFrame(() => { tray.current.position.x = -TRAY_OUT * part(3); filter.current.position.y = FILTER_UP * part(4) })
  // the two flaps in the heater follow the outer knobs and the one in the blower the slider, each through its cable and lever
  const moving = useRef<Record<Cable, Moving>>({ mix: { flap: null, lever: null, wire: null, at: NaN }, mode: { flap: null, lever: null, wire: null, at: NaN }, fresh: { flap: null, lever: null, wire: null, at: NaN } })
  const hold = (k: Cable, what: 'flap' | 'lever' | 'wire') => (o: THREE.Object3D | null) => { moving.current[k][what] = o; if (o) moving.current[k].at = NaN }
  useFrame((_, dt) => {
    for (const k of CABLES) {
      const m = moving.current[k], to = k === 'mix' ? mixAngle(heat.stops[2]) : k === 'mode' ? modeAngle(heat.stops[0]) : freshAngle(heat.fresh); if (Math.abs(m.at - to) < 1e-3) continue
      m.at = Number.isNaN(m.at) ? to : m.at + (to - m.at) * (1 - Math.exp(-dt * 6)); if (Math.abs(m.at - to) < 1e-3) m.at = to
      for (const o of [m.flap, m.lever]) if (o) o.rotation.z = m.at
      if (m.wire) { const e = ENDS[k], [x, y] = pin(k, m.at), r = k === 'fresh' ? -0.0034 : 0.0034, l = Math.hypot(x - e[0], y - e[1]); m.wire.rotation.z = Math.atan2(y - e[1], x - e[0]); m.wire.scale.x = l - Math.abs(r) }
    }
  })
  // with the ignition on the fan follows its knob (off, it stands still, so a parked car needs no redrawing)
  useFrame((_, dt) => {
    v.current += ((vehicle.ignition || vehicle.running ? heat.stops[1] * 7 : 0) - v.current) * (1 - Math.exp(-dt * 1.5)); if (v.current > 0.02) wheel.current.rotation.y -= v.current * dt
  })
  return (
    <>
      <P id="hvCase" out={[0, 0, 0]} list={[[g.casing, M.blackPart]]} />
      <P id="hvSeal" out={[0, 0.07, 0]} list={[[g.seal, M.rubber]]} />
      <P id="hvMatrix" out={[0, 0, 0.3]} list={[[g.matrix.fins, fins()], [g.matrix.metal, M.alu], [g.matrix.pipes, M.alu]]} />
      <P id="hvMatrixCover" out={[0, 0, 0.42]} list={[[g.cover.cover, M.blackPart], [g.cover.clamp, M.steelDark], [g.cover.screws, M.steel]]} />
      <P id="hvEvaporator" out={[0, 0, -0.27]} list={[[g.evaporator.fins, fins()], [g.evaporator.metal, M.alu]]} />
      <P id="hvEvapTray" out={[0, -0.07, -0.27]} list={[[g.tray, M.trim]]} />
      <P id="hvValve" out={[0.02, 0, -0.33]} list={[[g.valve.body, M.alu], [g.valve.rings, M.green]]} />
      <P id="hvAcPipes" out={[0.09, 0, -0.33]} list={[[g.acPipes.pipes, M.aluDark], [g.acPipes.bolts, M.steel], ...(g.acPipes.grommet ? [[g.acPipes.grommet, M.rubber] as Row] : [])]} />
      <P id="hvValveCover" out={[0.02, 0.05, -0.41]} list={[[g.valveCover.cover, M.blackPart], [g.valveCover.screws, M.steel]]} />
      <P id="hvSensor" out={[-0.06, 0, -0.3]} list={[[g.sensor, M.rubber]]} />
      <P id="hvEvapDuct" out={[0, 0, -0.4]} list={[[g.evapDuct.duct, M.blackPart], [g.evapDuct.screws, M.steel]]} />
      <P id="hvResistor" out={[0, -0.03, -0.46]} list={[[g.resistor.body, M.plug], [g.resistor.coils, M.steel], [g.resistor.screws, M.steel]]} />
      <P id="hvDrain" out={[0, -0.09, 0]} list={[[g.drain.hose, M.rubber], [g.drain.clamp, clip]]} />
      <P id="hvBlower" out={[0, 0, -0.5]} list={[[g.blower.casing, M.blackPart], [g.blower.screws, M.steel], [g.blower.seal, M.rubber]]}>
        <mesh ref={hold('fresh', 'flap')} geometry={g.recirc} material={M.trim} position={[RECIRC.x, RECIRC.y, (RECIRC.z0 + RECIRC.z1) / 2]} />
      </P>
      <P id="hvFan" out={[0, -0.17, -0.5]} list={[[g.motor.body, M.blackPart], [g.motor.screws, M.steel]]}><mesh ref={wheel} geometry={g.fan} material={M.trim} position={[FAN.x, FAN.y0, FAN.z]}><mesh geometry={g.fanNut} material={M.steel} /></mesh></P>
      <group ref={tray}><group ref={filter}>
      <P id="hvFilter" out={[-0.26, 0.05, -0.5]} list={[[g.element.pleats, folds], [g.element.frame, paper], [g.element.mark, M.dark]]} />
      </group>
      <P id="hvFilterTray" out={[-0.26, 0, -0.5]} list={[[g.filterTray, lidWhite]]} />
      </group>
      <P id="hvIntake" out={[0.02, 0.08, -0.5]} list={[[g.intake.duct, M.blackPart], [g.intake.seal, M.rubber]]} />
      <P id="hvDucts" out={[0, 0.16, 0]} list={[[g.ducts.duct, M.trim], [g.ducts.screws, M.steel]]} />
      <P id="hvFeet" out={[-0.02, -0.07, 0]} list={[[g.feet.left, M.trim], [g.feet.right, M.trim], [g.feet.clip, M.blackPart]]} />
      <P id="hvRear" out={[-0.2, -0.25, 0]} list={[[g.rear.upper, M.trim], [g.rear.left, M.trim], [g.rear.right, M.trim], [g.rear.clips, M.blackPart]]} />
      <P id="hvFlaps" out={[-0.3, 0.12, 0]} list={[]}>
        <group ref={hold('mix', 'flap')} position={[MIX.x, MIX.y, MID]}><mesh geometry={g.mix.plate} material={M.trim} receiveShadow /><mesh geometry={g.mix.lip} material={M.rubber} /></group>
        <mesh ref={hold('mode', 'flap')} geometry={g.mode} material={M.trim} position={[DRUM.x, DRUM.y, MID]} receiveShadow />
      </P>
      <P id="hvLinkage" out={[-0.1, 0.05, -0.2]} list={[]}>
        {CABLES.map(k => <group key={k} ref={hold(k, 'lever')} position={PINS[k].c}><mesh geometry={g.levers[k]} material={pale} receiveShadow /><mesh geometry={g.levers[`${k}Eye`]} material={M.steel} /></group>)}
      </P>
      <P id="hvCables" out={[-0.2, 0.05, -0.2]} list={[[g.cables.sheath, M.rubber], [g.cables.clamps, M.blackPart], [g.cables.wire, M.steel]]}>
        {CABLES.map(k => <mesh key={k} ref={hold(k, 'wire')} geometry={g.cables.run} material={M.steel} position={ENDS[k]} />)}
      </P>
      <P id="hvHoses" out={[0.15, -0.1, 0]} list={[[g.hoses.hoses, M.rubber], [g.hoses.clamps, M.steel], [g.hoses.clip, M.steelDark], [g.hoses.grommets, M.rubber], [g.hoses.spigot, M.alu], [g.hoses.union, M.steel]]} />
    </>
  )
}
/** Cabin air system, behind the dash. */
export const Hvac = () => <><Stage step={Infinity} need={useNeed('cabin')} shapes={['hvac']}><Air /></Stage><AirWay /></>
