import { useFrame } from '@react-three/fiber'
import { use, useRef } from 'react'
import * as THREE from 'three'
import { SWING } from '../../body/hinges'
import { useNeed } from '../../../perf/needs'
import { built } from '../../../perf/build'
import { glove } from './glove'
import { cyl, merge, rbox } from '../../chassis/geo'
import { M } from '../../mats'
import { ANCHORS } from './anchors'
import { LID, LID_OPEN, SWITCHES } from './latch'
import { endZ, pad } from './form'
import { DEEP, GRAIN_FORM, GRAIN_LOW, HOOD, PANEL_FORM, SHINE_FORM, SLAT, SLAT_END, SMOOTH, TAB, TRAY_FORM } from './plastic'
import { Part } from '../../Part'
import { useFuse } from './fuse'
import { Glovebox } from './Glovebox'
import { PAD } from './paint'
import { srs } from './srs'
import { switchDecal } from './surround'
import { keeper } from '../../../perf/kept'

const keep = keeper()

const PI = Math.PI, SIDES = [-1, 1] as const
const padM = PAD, low = GRAIN_LOW
/** SRS AIRBAG mark in a rounded outline, moulded into the panel above the right end of the glove box seam. PHOTO */
function lettering() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d')!
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5
  for (const [d, k] of [[2.5, '#141414'], [0, '#8a8a8a']] as const) { g.fillStyle = g.strokeStyle = k; g.font = '800 italic 46px Arial'; g.fillText('SRS', 256 + d, 40 + d); g.fillText('AIRBAG', 256 + d, 90 + d); g.beginPath(); g.roundRect(8 + d, 10 + d, 490, 106, 50); g.stroke() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })
}
/** Shadow in the joint of the grey panel. */
const JOINT = new THREE.MeshStandardMaterial({ color: '#303030', roughness: 0.8 })
const LIP = new THREE.MeshStandardMaterial({ color: '#191919', roughness: 0.88, side: THREE.DoubleSide })
/** The shelf: smooth black plastic with a soft shine along its lip. PHOTO */
const SHINE = new THREE.MeshStandardMaterial({ color: '#383838', roughness: 0.22, envMapIntensity: 1.8, side: THREE.DoubleSide }), TRAY = new THREE.MeshStandardMaterial({ color: '#1d1d1d', roughness: 0.42, side: THREE.DoubleSide })
const HOLE = new THREE.MeshStandardMaterial({ color: '#050505', roughness: 0.9, envMapIntensity: 0.3, side: THREE.DoubleSide })
/** Where the SRS AIRBAG mark sits on the pad: 10 mm up from the seam. PHOTO */
const MARK = pad(9.2, -0.205)
/** The pressed lip in front of each front door. It goes as soon as its own door moves, when the sprung seal takes over. */
function DoorLips({ g }: { g: THREE.BufferGeometry }) {
  const at = useRef<THREE.Group>(null!)
  useFrame(() => { at.current.children.forEach((m, i) => { m.visible = Math.abs(SWING[i ? 'FR' : 'FL']) <= 0.004 }) })
  return <group ref={at}>{SIDES.map(s => <mesh key={s} scale={[1, 1, s]} geometry={g} material={LIP} receiveShadow />)}</group>
}
/** The driver's fuse cover: a click lifts it off its clips and lowers it towards the seat. EST: no source shows how it opens on this car */
function FuseCover({ g }: { g: Record<'cover' | 'slot' | 'clips', THREE.BufferGeometry> }) {
  const at = useRef<THREE.Group>(null!), t = useRef(0)
  useFrame((_, dt) => {
    const to = useFuse.getState().off ? 1 : 0; if (t.current === to) return
    t.current = to > t.current ? Math.min(1, t.current + dt * 1.4) : Math.max(0, t.current - dt * 1.4)
    const s = (a: number, b: number) => { const k = Math.min(1, Math.max(0, (t.current - a) / (b - a))); return k * k * (3 - 2 * k) }, out = s(0, 0.55), down = s(0.35, 1)
    at.current.position.set(0.72 - 0.15 * out, 0.69 + 0.02 * out - 0.2 * down, 0.543); at.current.rotation.z = 0.9 * down
  })
  return <Part id="fuseCover" label={[0.66, 0.74, 0.543]}><group ref={at} position={[0.72, 0.69, 0.543]} onClick={e => { if (e.delta <= 4) useFuse.getState().flip() }}><group position={[-0.72, -0.69, -0.543]}><mesh geometry={g.cover} material={GRAIN_FORM} receiveShadow /><mesh geometry={g.slot} material={HOLE} /><mesh geometry={g.clips} material={M.blackPart} /></group></group></Part>
}
export function Moulding() {
  const heater = useNeed('cabin'), G = use(built('dash')), S = use(built('dashPanel')), marks = keep('marks', switchDecal), text = keep('text', lettering), door = useRef<THREE.Group>(null!), back = useRef<THREE.Mesh>(null!)
  const beam = keep('beam', () => { const w = endZ(0.878) - 0.045; return merge([cyl(0.022, w * 2, 28).rotateX(PI / 2).translate(0.78, 0.868, 0), ...SIDES.map(s => rbox(0.075, 0.12, 0.006, 0.002).translate(0.78, 0.868, s * w)), ...SIDES.map(s => rbox(0.03, 0.42, 0.004, 0.0015).translate(0.782, 0.64, s * 0.108))]) })
  useFrame(() => { const k = Math.min(1, Math.max(0, (srs.t - 0.03) / 0.12)); door.current.rotation.z = -k * (2 - k) * LID_OPEN; back.current.visible = glove.t <= 1 })
  const v = ANCHORS.endVent
  return (
    <>
      <mesh geometry={G.top} material={padM} castShadow receiveShadow /><mesh geometry={G.panel} material={padM} receiveShadow /><mesh geometry={G.corner} material={GRAIN_FORM} receiveShadow /><mesh geometry={G.lower.panel} material={GRAIN_FORM} receiveShadow /><mesh geometry={G.lower.upright} material={SHINE_FORM} receiveShadow /><mesh geometry={G.lower.well} material={low} />
      <FuseCover g={G.lower} /><Glovebox />
      <group ref={door} position={[LID.hinge[0], LID.hinge[1], 0]}><mesh geometry={G.door} material={padM} receiveShadow /></group>
      <group position={[MARK[0] - 0.0006, MARK[1] + 0.0016, -0.205]} rotation={[0, -PI / 2, 0]}><mesh material={text} rotation={[-1.2, 0, 0]}><planeGeometry args={[0.034, 0.0085]} /></mesh></group>
      <mesh geometry={G.liner} material={M.dark} /><mesh geometry={G.sill} material={low} /><mesh geometry={G.ends} material={GRAIN_FORM} receiveShadow /><DoorLips g={G.doorLip} /><mesh geometry={G.deadener} material={M.dark} /><mesh geometry={G.pipeCovers} material={M.dark} visible={!heater} /><mesh geometry={G.cheeks} material={low} /><mesh geometry={G.tray.roof} material={TRAY} receiveShadow /><mesh ref={back} geometry={G.tray.back} material={TRAY} />
      <mesh geometry={S.sheet} material={PANEL_FORM} castShadow receiveShadow /><mesh geometry={G.visor} material={HOOD} castShadow receiveShadow /><mesh geometry={S.inset} material={GRAIN_FORM} receiveShadow /><mesh geometry={S.tunnel} material={HOOD} receiveShadow /><mesh geometry={S.joint} material={JOINT} /><mesh geometry={S.knobBase} material={PANEL_FORM} receiveShadow />
      <group position={ANCHORS.cluster.at} rotation={[0, -PI / 2, 0]}><group rotation={[-ANCHORS.cluster.tilt, 0, 0]}><mesh geometry={G.pocket} material={M.dark} /></group></group>
      <mesh geometry={S.housings} material={GRAIN_FORM} castShadow receiveShadow />
      {SIDES.map(s => (
        <group key={s} position={[v.at[0], v.at[1], s * v.at[2]]} rotation={[0, -PI / 2 + s * v.yaw, 0]}><group rotation={[-v.tilt, 0, 0]}>
          <mesh geometry={G.vent.back} material={DEEP} /><mesh geometry={G.vent.bars} material={SLAT_END} castShadow /><mesh geometry={G.vent.plate} material={SMOOTH} /><mesh geometry={G.vent.tab} material={TAB} /><mesh geometry={G.vent.wheel} material={SMOOTH} />
        </group></group>
      ))}
      <group position={SWITCHES.at} rotation={[0, -PI / 2, 0]}><group rotation={[-SWITCHES.tilt, 0, 0]}>
        <mesh geometry={S.switches.plate} material={SLAT} receiveShadow /><mesh geometry={S.switches.frame} material={HOLE} /><mesh geometry={S.switches.keys} material={SLAT} castShadow /><mesh geometry={S.switches.wheel} material={SLAT} />
        <mesh geometry={S.switches.marks} material={marks} />
      </group></group>
      <mesh geometry={G.defrost.slot} material={M.dark} /><mesh geometry={G.defrost.fin} material={M.blackPart} />
      <mesh geometry={G.tray.rail} material={SHINE} castShadow receiveShadow /><mesh geometry={G.tray.floor} material={TRAY_FORM} receiveShadow />
      <mesh geometry={beam} material={M.steelDark} />
    </>
  )
}
