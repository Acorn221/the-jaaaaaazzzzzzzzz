import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useNeed } from '../../perf/needs'
import { built } from '../../perf/build'
import { Stage } from '../../perf/stage'
import { WIPE } from '../body/Wipers'
import { TURN, WALL } from '../body/stay'
import { M } from '../mats'
import { Part } from '../Part'
import { CRANK, tip } from './wiper'

/** The bush of the bonnet stay sits square in the inner wing. */
const BUSH = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), TURN)

/** PHOTO: the bottle is thin, pale and lets light through, with a breath of blue-green; its neck is off-white. The pump plugs are a dull pink and a pale green. */
const bottle = new THREE.MeshStandardMaterial({ color: '#c8d0cd', roughness: 0.42, transparent: true, opacity: 0.84 }), pink = new THREE.MeshStandardMaterial({ color: '#c3a5a2', roughness: 0.55 }), leaf = new THREE.MeshStandardMaterial({ color: '#a5cfae', roughness: 0.55 })
type Mat = THREE.Material
const Pieces = ({ list }: { list: [THREE.BufferGeometry, Mat, boolean?][] }) => <>{list.map(([g, m, cast], i) => <mesh key={i} geometry={g} material={m} castShadow={!!cast} receiveShadow />)}</>

/** Wiper motor and linkage. The levers turn with the arms, and the crank with the motor. */
function WiperDrive() {
  const g = use(built('missingBay')).wiper, lever = [useRef<THREE.Mesh>(null!), useRef<THREE.Mesh>(null!)], rod = [useRef<THREE.Mesh>(null!), useRef<THREE.Mesh>(null!)], eyes = [useRef<THREE.Mesh>(null!), useRef<THREE.Mesh>(null!)], pin = useRef<THREE.Mesh>(null!), crank = useRef<THREE.Mesh>(null!)
  const w = useMemo(() => ({ last: -9, a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(), z: new THREE.Vector3(), m: new THREE.Matrix4(), base: g.pivots.map(p => ({ at: new THREE.Vector3(...p.base), n: new THREE.Vector3(...p.n) })) }), [g])
  useFrame(() => {
    if (w.last === WIPE.turn) return
    w.last = WIPE.turn
    const t = WIPE.turn, u = 0.5 - 0.5 * Math.cos(t), [cx, cy, cz] = CRANK.at
    const pt = w.a.set(cx + CRANK.r * Math.sin(t), cy, cz - CRANK.r * Math.cos(t)); crank.current.rotation.y = Math.PI / 2 - t; pin.current.position.copy(pt)
    for (const i of [0, 1]) {
      const { at, n } = w.base[i], e = tip(w.base[i], WIPE.sweep * (u - 0.5), w.b), l = lever[i].current, r = rod[i].current
      w.c.subVectors(e, at).normalize(); w.z.crossVectors(w.c, n).normalize(); l.position.copy(at); l.quaternion.setFromRotationMatrix(w.m.makeBasis(w.c, n, w.z))
      eyes[i].current.position.copy(e); w.c.subVectors(e, pt); r.position.copy(pt); r.scale.x = w.c.length(); r.quaternion.setFromUnitVectors(w.x, w.c.normalize())
    }
  })
  return (
    <Part id="wiperMotor" explode={[0.02, 0.5, 0.1]} label={[1.2, 0.98, 0.35]}>
      <Pieces list={[[g.frame, M.alu, true], [g.can, M.dark, true], [g.gear, M.aluDark, true], [g.screws, M.steel], [g.rubber, M.rubber]]} />
      <mesh ref={crank} geometry={g.crank} material={M.steelDark} position={CRANK.at} /><mesh ref={pin} geometry={g.eye} material={M.blackPart} />
      {[0, 1].map(i => <group key={i}><mesh ref={lever[i]} geometry={g.lever} material={M.steelDark} /><mesh ref={rod[i]} geometry={g.rod} material={M.steelDark} /><mesh ref={eyes[i]} geometry={g.eye} material={M.blackPart} /></group>)}
    </Part>
  )
}
/** Rubber seal under the bonnet's rear edge, the covers over its hinges, and the bush its stay turns in. */
function Edge() {
  const { side: s } = use(built('missingBay'))
  return (
    <>
      <Part id="bonnetSeal" explode={[0.1, 0.22, 0]} label={[1.28, 0.97, 0.3]}><Pieces list={[[s.bulb, M.rubber], [s.clip, M.dark]]} /></Part>
      <Part id="hingeCovers" explode={[0, 0.2, 0]} label={[1.17, 1.0, -0.6]}><Pieces list={[[s.covers, M.blackPart]]} /></Part>
      <Part id="bonnetStayClip" explode={[0.03, 0.12, 0.08]} label={[1.38, 0.834, -0.6]}><mesh geometry={s.grommet} material={M.rubber} position={WALL} quaternion={BUSH} scale={0.82} receiveShadow /></Part>
    </>
  )
}
/** PHOTO: gold-yellow paint on a 2008 UK car's spare. EST: the shade, set by eye. */
const gold = new THREE.MeshStandardMaterial({ color: '#a8803a', metalness: 0.2, roughness: 0.5, side: THREE.DoubleSide })
/** Spare wheel in its well, with the wrench and its bag. */
function Well() {
  const { tools: t, spare: s } = use(built('bootWell'))
  return (
    <>
      <Part id="spareWheel" explode={[-0.1, 0.5, 0]} label={[-1.34, 0.5, -0.05]}><Pieces list={[[s.tyre, M.rubber, true], [s.rim, gold], [s.hole, M.dark], [s.hold, M.steel]]} /></Part>
      <Part id="toolKit" explode={[0, 0.65, 0]} label={[-1.36, 0.42, 0.02]}><Pieces list={[[t.bag, M.dark], [t.wrench, M.steel]]} /></Part>
    </>
  )
}
/** Washer bottle and horn. Kept out of the stages that wait for the bonnet, because they show through the grille and from below. */
function Corner() {
  const { washer: w, horn: h } = use(built('missingBay'))
  return (
    <>
      <Part id="washerBottle" explode={[0.16, 0, 0.42]} label={[1.69, 0.6, 0.55]}><Pieces list={[[w.bottle, bottle, true], [w.neck, M.plug, true], [w.pump, M.blackPart], [w.plugA, pink], [w.plugB, leaf], [w.hose, M.rubber], [w.bolts, M.steel]]} /></Part>
      <Part id="horn" explode={[0.2, -0.05, 0.3]} label={[1.63, 0.26, 0.47]}><Pieces list={[[h.body, M.dark, true], [h.bracket, M.steel], [h.lead, M.rubber]]} /></Part>
    </>
  )
}
function Holder() {
  const { battery: b } = use(built('missingBay'))
  return <Part id="batteryTray" explode={[0, 0.16, -0.1]} label={[1.45, 0.7, -0.44]}><Pieces list={[[b.clamp, M.blackPart, true], [b.bolts, M.steel], [b.box, M.blackPart, true]]} /></Part>
}
export function MissingBay() {
  const need = useNeed('powertrain')
  return <><Stage step={2} shapes={['missingBay']}><Corner /><Edge /></Stage><Stage step={Infinity} need={need} shapes={['missingBay']}><WiperDrive /><Holder /></Stage><Stage step={3} quiet shapes={['bootWell']}><Well /></Stage></>
}
