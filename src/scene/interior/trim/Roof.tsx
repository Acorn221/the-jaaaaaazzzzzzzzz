import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { built } from '../../../perf/build'
import { grainTex, lamps as glow, SurfaceStandard } from '../../fx/surface'
import { M } from '../../mats'
import { Part } from '../../Part'
import type { buildRoof } from '../roof/build'
import { useFittings } from '../roof/fittings'
import { lit, step, useLamps, type DomeAt } from '../roof/lamps'
import { CentreMirror } from '../roof/Mirror'
import { facets, hot, label, words } from '../roof/pictures'
import { keeper } from '../../../perf/kept'

const keep = keeper()

/** Roof lining, sunvisors, grab handles, both roof lamps and the interior mirror. Shapes and their sources: ../roof/shape.ts and ../roof/build.ts. */
type G = ReturnType<typeof buildRoof>
const D = THREE.DoubleSide, WARM = '#ffd9a0'
/** PHOTO: short light grey needle felt, close and matt, with a fine mottle. */
const felt = new SurfaceStandard({ color: '#b0aeaa', roughness: 1, side: D }, { map: grainTex, tile: 0.02, bump: 0.7, tint: 0.13, macro: [0.4, 0.02] })
/** PHOTO: grained grey vinyl visors, and smoother pale grey plastic. */
const vinyl = new SurfaceStandard({ color: '#aeaca6', roughness: 0.82, side: D }, { map: grainTex, tile: 0.02, bump: 0.22, tint: 0.04 }), grey = new SurfaceStandard({ color: '#b2b1ad', roughness: 0.52, side: D }, { map: grainTex, tile: 0.03, bump: 0.05, tint: 0.02 })
const tray = new SurfaceStandard({ color: '#72716e', roughness: 0.45, side: D }, {}), white = new THREE.MeshStandardMaterial({ color: '#e8e8e4', roughness: 0.4 }), plated = new SurfaceStandard({ color: '#c9b26a', metalness: 0.85, roughness: 0.35 }, {})
const looking = new THREE.MeshStandardMaterial({ color: '#c3ccd2', metalness: 1, roughness: 0.02 })
const lens = (nx: number, nz: number, w: number, l: number, at: [number, number], half: number, turned: boolean) => new THREE.MeshPhysicalMaterial({ color: '#dfe2e2', roughness: 0.12, transparent: true, opacity: 0.36, side: D, normalMap: facets(w, l), clearcoat: 0.6, clearcoatRoughness: 0.05, emissive: WARM, emissiveIntensity: 0, emissiveMap: hot(at, half, turned, [nx, nz]) })
/** Clear glass tube: only its shine shows until the filament is lit. */
const glassy = () => new THREE.MeshStandardMaterial({ color: '#c9d0d2', roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.2, depthWrite: false, emissive: WARM, emissiveIntensity: 0 })
/** Line of a flap's edge. */
const seam = new THREE.MeshStandardMaterial({ color: '#6d6b67', roughness: 0.9 })
const click = (f: () => void) => (e: { delta: number }) => { if (e.delta <= 4) f() }
const SIDES = [1, -1] as const, SLIDE: Record<DomeAt, number> = { on: -1, door: 0, off: 1 }

/** One lamp's lens and bulb brighten together. */
const shine = (l: THREE.MeshPhysicalMaterial, b: THREE.MeshStandardMaterial, k: number) => { l.emissiveIntensity = 1.35 * k; l.opacity = 0.36 + 0.5 * k; b.emissiveIntensity = 3.2 * k; b.opacity = 0.2 + 0.8 * k }
function Lamps({ G }: { G: G }) {
  const m = keep('lamps', () => ({ dome: lens(26, 57, 0.0545, 0.1195, [0.45, 0.5], 0.13, false), left: lens(17, 40, 0.036, 0.086, [0.5, 0.76], 0.2, true), right: lens(17, 40, 0.036, 0.086, [0.5, 0.24], 0.2, true), bd: glassy(), bl: glassy(), br: glassy(), words: new THREE.MeshStandardMaterial({ map: words(), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }) }))
  const knob = useRef<THREE.Mesh>(null!), pins = [useRef<THREE.Group>(null!), useRef<THREE.Group>(null!)], slid = useRef(SLIDE[useLamps.getState().dome]), pressed = useRef([0, 0])
  useFrame((_, dt) => {
    step(Math.min(dt, 0.25), glow); shine(m.dome, m.bd, lit.dome); shine(m.left, m.bl, lit.left); shine(m.right, m.br, lit.right)
    const s = useLamps.getState(), k = 1 - Math.exp(-dt * 22); slid.current += (SLIDE[s.dome] - slid.current) * k
    knob.current.position.fromArray(G.domeSlide).multiplyScalar(slid.current)
    ;[s.right, s.left].forEach((on, i) => { const p = pressed.current; p[i] += (+on - p[i]) * k; pins[i].current.position.fromArray(G.mapUp).multiplyScalar(0.0012 * p[i]) }) // the lens sits a little deeper while its switch is in
  })
  const d = G.dome, a = G.map, y = (g: THREE.BufferGeometry): [number, number, number] => { g.computeBoundingSphere(); const c = g.boundingSphere!.center; return [c.x, c.y - 0.06, c.z] }
  return (
    <>
      <Part id="ceilingLamp" explode={[0, 0.1, 0]} label={y(d.bezel)}>
        <group onClick={click(() => useLamps.getState().cycle())}>
          <mesh name="ceiling-lamp" geometry={d.bezel} material={grey} /><mesh geometry={d.tray} material={tray} /><mesh geometry={d.rim} material={grey} /><mesh geometry={d.metal} material={M.steel} /><mesh geometry={d.screws} material={plated} />
          <mesh geometry={d.glass} material={m.bd} renderOrder={1} /><mesh geometry={d.lens} material={m.dome} renderOrder={2} /><mesh ref={knob} geometry={d.knob} material={grey} /><mesh geometry={d.words} material={m.words} renderOrder={2} />
        </group>
      </Part>
      <Part id="mapLamp" explode={[0, 0.1, 0]} label={y(a.frame)}>
        <mesh name="map-lamp" geometry={a.frame} material={grey} /><mesh geometry={a.tray} material={tray} /><mesh geometry={a.post} material={tray} /><mesh geometry={a.plates} material={looking} /><mesh geometry={a.metal} material={M.steel} /><mesh geometry={a.screws} material={plated} />
        {SIDES.map((s, i) => { const k = s > 0 ? 'right' : 'left'; return <group key={s} ref={pins[i]} onClick={click(() => useLamps.getState().press(k))}><mesh geometry={a.pins[i]} material={white} /><mesh geometry={a.glass[i]} material={s > 0 ? m.br : m.bl} renderOrder={1} /><mesh geometry={a.lens[i]} material={s > 0 ? m.right : m.left} renderOrder={2} /></group> })}
      </Part>
    </>
  )
}
/** EST: how far the visor turns down, about 100 degrees from stowed. */
const DOWN = 1.75
function Visor({ G, s }: { G: G; s: 1 | -1 }) {
  const at = useMemo(() => new THREE.Matrix4().fromArray(G.visorAt), [G]), o = useRef<THREE.Group>(null!), t = useRef(0), k = s > 0 ? 'visorR' : 'visorL', v = G.visor, print = keep('print', () => new THREE.MeshStandardMaterial({ map: label(), roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }))
  useFrame((_, dt) => { const to = +useFittings.getState()[k]; if (t.current === to) return; t.current += (to - t.current) * (1 - Math.exp(-dt * 7)); if (Math.abs(to - t.current) < 0.002) t.current = to; o.current.rotation.z = DOWN * t.current })
  return (
    <group scale={[1, 1, s]}>
      <mesh geometry={G.clip} material={grey} /><mesh geometry={G.pivot} material={grey} /><mesh geometry={G.pivotScrews} material={M.steelDark} />
      <group matrix={at} matrixAutoUpdate={false} onClick={click(() => useFittings.getState().visor(k))}>
        <group ref={o}><mesh name="sunvisor" geometry={v.body} material={vinyl} castShadow /><mesh geometry={v.rod} material={grey} />{s > 0 ? <mesh geometry={v.pocket} material={seam} /> : <><mesh geometry={v.label} material={print} /><mesh geometry={v.cover} material={grey} /><mesh geometry={v.mirror} material={looking} /></>}</group>
      </group>
    </group>
  )
}
export function Roof() {
  const G = use(built('roof')) as G
  return (
    <>
      <Part id="roofLining" explode={[0, 0.35, 0]} label={[-0.7, 1.42, 0]}><mesh name="roof-lining" geometry={G.lining} material={felt} receiveShadow /><mesh geometry={G.cap} material={grey} /><mesh geometry={G.anchorCap} material={grey} /><mesh geometry={G.studs} material={grey} /></Part>
      <Part id="sunvisors" explode={[0.1, 0.12, 0]} label={[0.26, 1.36, 0.32]}>{SIDES.map(s => <Visor key={s} G={G} s={s} />)}</Part>
      <Part id="grabHandles" explode={[0, 0.15, 0]} label={[0.13, 1.36, 0.5]}>{G.grips.map((g, i) => <mesh key={i} geometry={g} material={grey} />)}<mesh geometry={G.caps} material={vinyl} /><mesh geometry={G.hook} material={grey} /></Part>
      <Lamps G={G} /><CentreMirror G={G} />
    </>
  )
}
