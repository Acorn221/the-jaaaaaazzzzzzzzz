/** Air conditioning pipes, hoses, service ports and pressure switch under the bonnet. Shapes and evidence: aircon.ts. */
import { useFrame } from '@react-three/fiber'
import { use, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { built } from '../../perf/build'
import { useNeed } from '../../perf/needs'
import { Stage } from '../../perf/stage'
import { useUI } from '../../store'
import { M } from '../mats'
import { useAcCaps } from './acCaps'
import { metal as pins, plastic as socketPlastic } from '../wiring/kit'
import { Tap } from '../find/Tap'
import { PORT } from './aircon'

/** PHOTO: bare aluminium gone dull, never white; caps of grey-brown plastic. */
const dull = new THREE.MeshStandardMaterial({ color: '#7b7c7b', roughness: 0.5, metalness: 0.82 }), crimped = new THREE.MeshStandardMaterial({ color: '#8c8c89', roughness: 0.46, metalness: 0.82 }), plastic = { low: new THREE.MeshStandardMaterial({ color: '#56544d', roughness: 0.68 }), high: new THREE.MeshStandardMaterial({ color: '#6d6d66', roughness: 0.62 }) }
/** Dusty pink in the photo of the 1.4 i-DSI; white and blue on two other cars. */
const tape = new THREE.MeshStandardMaterial({ color: '#b0706c', roughness: 0.75 })
/** White print on the thick hose. PHOTO: the refrigerant's name on one car, the rubber's on another; the maker's name is left out. */
let ink: THREE.MeshStandardMaterial | undefined
function print() {
  if (ink) return ink
  const c = document.createElement('canvas'); c.width = 1024; c.height = 48; const x = c.getContext('2d')!; x.fillStyle = '#d6d6d0'; x.font = '600 34px sans-serif'; x.textBaseline = 'middle'; x.fillText('>OUTER: EPDM<', 120, 25); x.fillText('HFC134a', 700, 25)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return ink = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })
}
const ease = (a: number, b: number, t: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k) }

function Cap({ k, g }: { k: 'low' | 'high'; g: THREE.BufferGeometry }) {
  const spin = useRef<THREE.Group>(null!), t = useRef(useAcCaps.getState()[k] ? 1 : 0), p = PORT[k]
  const q = useRef(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...p.dir).normalize()))
  // back on as the bonnet comes down
  useEffect(() => useUI.subscribe((u, was) => { if (was.open.bonnet && !u.open.bonnet) useAcCaps.setState({ low: false, high: false }) }), [])
  useFrame((_, dt) => {
    const to = useAcCaps.getState()[k] ? 1 : 0; if (t.current === to) return
    t.current = to > t.current ? Math.min(1, t.current + dt / 1.5) : Math.max(0, t.current - dt / 1.5)
    spin.current.position.set(0.03 * ease(0.75, 1, t.current), 0.006 * ease(0, 0.6, t.current) + 0.034 * ease(0.55, 1, t.current), 0); spin.current.rotation.y = ease(0, 0.65, t.current) * Math.PI * 6
  })
  return (
    <group position={p.at} quaternion={q.current}>
      <group ref={spin} onClick={e => { if (e.delta <= 4) useAcCaps.getState().flip(k) }}><mesh name={`ac-${k}`} geometry={g} material={plastic[k]} castShadow /></group>
    </group>
  )
}
function Shapes() {
  const g = use(built('aircon'))
  return (
    <>
      <Tap id="acPipes">
        <mesh name="ac-pipes" geometry={g.pipes} material={dull} castShadow receiveShadow /><mesh name="ac-pipes" geometry={g.union} material={crimped} castShadow /><mesh name="ac-pipes" geometry={g.crimps} material={crimped} castShadow />
        <mesh name="ac-pipes" geometry={g.hoses} material={M.hose} castShadow receiveShadow /><mesh name="ac-pipes" geometry={g.print} material={print()} /><mesh name="ac-pipes" geometry={g.foam} material={M.rubber} castShadow /><mesh name="ac-pipes" geometry={g.sleeve} material={M.rubber} castShadow />
        <mesh name="ac-pipes" geometry={g.clamp} material={crimped} castShadow /><mesh name="ac-pipes" geometry={g.steel} material={M.steel} />
      </Tap>
      <Tap id="bayRibbed">
        <mesh name="bay-ribbed" geometry={g.ribbed} material={socketPlastic} castShadow /><mesh name="bay-ribbed" geometry={g.ribbedTape} material={tape} />
      </Tap>
      <Tap id="acLow">
        <mesh name="ac-low" geometry={g.lowPort} material={crimped} castShadow /><mesh name="ac-low" geometry={g.lowValve} material={M.steel} /><Cap k="low" g={g.lowCap} />
      </Tap>
      <Tap id="acHigh">
        <mesh name="ac-high" geometry={g.highPort} material={crimped} castShadow /><mesh name="ac-high" geometry={g.highValve} material={M.steel} /><Cap k="high" g={g.highCap} />
      </Tap>
      <Tap id="acSwitch">
        <mesh name="ac-switch" geometry={g.switchBlock} material={crimped} castShadow /><mesh name="ac-switch" geometry={g.switchSteel} material={M.steel} /><mesh name="ac-switch" geometry={g.switchBody} material={M.blackPart} castShadow /><mesh name="ac-switch" geometry={g.switchSocket} material={socketPlastic} castShadow /><mesh name="ac-switch" geometry={g.switchPins} material={pins} />
      </Tap>
    </>
  )
}
/** Under the bonnet, so fetched only once somebody can see in there. */
export function AirCon() { const need = useNeed('powertrain'); return <Stage step={Infinity} need={need} shapes={['aircon']}><Shapes /></Stage> }
