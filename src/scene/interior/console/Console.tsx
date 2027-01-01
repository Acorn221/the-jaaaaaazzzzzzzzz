import { useFrame } from '@react-three/fiber'
import { Suspense, use, useRef } from 'react'
import * as THREE from 'three'
import { built } from '../../../perf/build'
import { vehicle } from '../../../sim/vehicle'
import { M } from '../../mats'
import { Part } from '../../Part'
import { SurfaceStandard } from '../../fx/surface'
import { GRAIN, GRAIN_GLOSS } from '../dash/plastic'
import { ss } from '../controls/build'
import { C, PLACE } from './geo'
import { brakeTravel, stepBrake } from './brakeMotion'
import { Linkage } from './Linkage'
export { brakeTravel }
import { keeper } from '../../../perf/kept'

const keep = keeper()

/** Pivots of the gear lever and handbrake, car axes. The linkage and cables below read these. */
const put = (p: readonly [number, number, number]): [number, number, number] => [p[0] + PLACE[0], p[1] + PLACE[1], p[2] + PLACE[2]]
export const LEVERS = { gear: put(C.gear), hand: put(C.hand) }
/** Small round hollows in staggered rows with flat land between them: slope in RG, height in B. */
const dots = (() => {
  const N = 128, K = 8, R = 9, d = new Uint8Array(N * N * 4), h = (x: number, y: number) => { let r = 9; const v = (y / N) * R - 0.5, u = (x / N) * K; for (let j = Math.floor(v); j <= Math.floor(v) + 1; j++) { const o = (((j % 2) + 2) % 2) * 0.5; r = Math.min(r, Math.hypot(u - o - Math.floor(u - o) - 0.5, (v - j) * 0.88)) } return 1 - ss(0.3, 0.14, r) }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; d[i] = 128 + 110 * (h(x + 1, y) - h(x - 1, y)); d[i + 1] = 128 + 110 * (h(x, y + 1) - h(x, y - 1)); d[i + 2] = 255 * h(x, y); d[i + 3] = 128 }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t
})()
/** PHOTO: black with rows of fine dimples that catch the light, on the handbrake grip. */
const dimpled = new SurfaceStandard({ color: '#2b2b2c', roughness: 0.4 }, { map: dots, tile: 0.0023 * 8, bump: 0.8, rough: 0.05, tint: -0.9 })
/** The knob: rows of silvery hollows that run round the ball and draw together on the neck. PHOTO A6; 64 to a row and rows 2 mm apart are EST */
const knobM = (() => {
  const N = 64, map = new Uint8Array(N * N * 4), nor = new Uint8Array(N * N * 4)
  const h = (x: number, y: number) => { const u = x / N, v = (y / N) * 2; let r = 9; for (let j = -1; j <= 2; j++) for (let i = -1; i <= 1; i++) r = Math.min(r, Math.hypot(u - i - 0.25 - (j & 1) * 0.5, (v - j - 0.5) * 0.87)); return ss(0.3, 0.15, r) }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, k = h(x + 0.5, y + 0.5), a = (h(x + 1.5, y + 0.5) - h(x - 0.5, y + 0.5)) * 4, b = (h(x + 0.5, y + 1.5) - h(x + 0.5, y - 0.5)) * 4, l = Math.hypot(a, b, 1)
    map.set([27 + 98 * k, 27 + 98 * k, 28 + 96 * k, 255], i); nor.set([128 + (127 * a) / l, 128 + (127 * b) / l, 128 + 127 / l, 255], i) }
  const tex = (d: Uint8Array<ArrayBuffer>) => { const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(64, 1 / 0.004); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 16; t.needsUpdate = true; return t }
  const c = tex(map); c.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: c, normalMap: tex(nor), roughness: 0.4 })
})()
const bootM = new SurfaceStandard({ color: '#27292c', roughness: 0.55 }, { tile: 0.02, bump: 0.06, rough: 0.06 }) // PHOTO
/** The shared plastic, shaded by depth. */
const wellM = GRAIN.clone(); wellM.vertexColors = true
/** Smooth moulded edge round the openings, which catches the light. PHOTO */
const lipM = new SurfaceStandard({ color: '#38393a', roughness: 0.62, side: THREE.DoubleSide }, { tile: 0.02, bump: 0.02, rough: 0.03 })
const hoodM = new SurfaceStandard({ color: '#2a2b2c', roughness: 0.62, side: THREE.DoubleSide }, { tile: 0.02, bump: 0.05, rough: 0.05 })
const satin = new SurfaceStandard({ color: '#8b8a87', roughness: 0.44, metalness: 0.85 }, { tile: 0.012, bump: 0.02, rough: 0.04 }) // PHOTO: satin silver ring
/** Satin nickel, which reflects about 60 percent. PHOTO A6, A12: pale and matt */
const socketM = new THREE.MeshStandardMaterial({ color: '#cbc5b8', roughness: 0.5, metalness: 0.35 })
const smoked = new THREE.MeshPhysicalMaterial({ color: '#5b6163', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 }) // PHOTO: grey cap under a clear dome
/** Raised silver-white shift pattern on the grey cap. PHOTO */
function pattern() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!; g.strokeStyle = g.fillStyle = '#e9e6dc'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.lineCap = 'round'
  const l = (...p: number[]) => { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.stroke() }
  l(78, 128, 178, 128); for (const x of [78, 128, 178]) l(x, 106, x, 150)
  g.font = '700 50px Arial'; for (const [s, x, y] of [['1', 72, 74], ['3', 128, 66], ['5', 184, 74], ['2', 72, 184], ['4', 128, 192], ['R', 184, 184]] as const) g.fillText(s, x, y)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
/** The boot is reshaped as the lever moves, so it must not be drawn from a batched copy. */
const SOLO = { solo: true }
const RISE = C.ring[1] - C.gear[1]

/** Asked for as soon as this file loads, so it is usually ready by the time the cabin is built. */
const shapes = built('console')
function useGeo() {
  const made = use(shapes)
  return keep(made, () => {
    const { con, lever, hand } = made
    return { con, lever, hand, rest: Float32Array.from(lever.boot.attributes.position.array), tag: new THREE.PlaneGeometry(0.031, 0.031).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2).translate(0, lever.capY, 0),
      tagM: new THREE.MeshStandardMaterial({ map: pattern(), transparent: true, depthWrite: false, roughness: 0.3, metalness: 0.3, polygonOffset: true, polygonOffsetFactor: -2 }) }
  })
}

/** Has its own boundary, so waiting for the shapes does not make the rest of the cabin start again. */
export const Console = () => <Suspense fallback={null}><Fitted /></Suspense>

function Fitted() {
  const G = useGeo(), lever = useRef<THREE.Group>(null!), boot = useRef<THREE.Mesh>(null!), hand = useRef<THREE.Group>(null!), button = useRef<THREE.Mesh>(null!)
  const gate = useRef({ x: 0, z: 0, bx: 9, bz: 9 })
  useFrame(({ clock }, dt) => {
    // gate: 1-2 on the left, 3-4 in the middle, 5-R on the right; the lever only crosses through neutral
    const g = vehicle.target, col = g === 0 ? 0 : g < 0 || g === 5 ? 1 : g < 3 ? -1 : 0, row = g === 0 ? 0 : g === 1 || g === 3 || g === 5 ? 1 : -1, q = gate.current, s = 1 - Math.exp(-dt * 22)
    const across = Math.abs(q.z - col) > 0.08
    if (!across || Math.abs(q.x) < 0.12) q.z += (col - q.z) * s
    q.x += ((across ? 0 : row) - q.x) * s
    const rx = q.z * 0.14, rz = -q.x * 0.17
    lever.current.rotation.set(rx, 0, rz + C.lean)
    if (Math.abs(q.x - q.bx) + Math.abs(q.z - q.bz) > 0.002) {
      // the boot leans with the lever while its base stays in the ring
      q.bx = q.x; q.bz = q.z
      const a = boot.current.geometry.attributes.position, r = G.rest, o = a.array as Float32Array
      for (let i = 0; i < o.length; i += 3) { const y = r[i + 1], k = Math.min(1, y / 0.07), w = k * k * (3 - 2 * k) * (RISE + y); o[i] = r[i] - (rz + C.lean - C.ringTilt) * w; o[i + 2] = r[i + 2] + rx * w }
      a.needsUpdate = true
    }
    // the lever settles on each click; the rod, the equaliser and the cables stay in one line from its hook to the guide
    const B = stepBrake(clock.elapsedTime)
    hand.current.rotation.z = B.angle
    button.current.position.x = -0.0065 * B.press
  })
  const c = G.con, h = G.hand
  return (
    <>
      <group position={PLACE}>
      <Part id="console" label={[0.3, 0.62, 0]} explode={[0, 0.35, 0]}>
        <mesh geometry={c.shell} material={GRAIN_GLOSS} castShadow receiveShadow /><mesh geometry={c.wells} material={wellM} receiveShadow /><mesh geometry={c.lips} material={lipM} receiveShadow /><mesh geometry={c.lid} material={GRAIN} receiveShadow /><mesh geometry={c.pod} material={GRAIN} receiveShadow />
        <mesh geometry={c.fix} material={M.dark} /><mesh geometry={c.cross} material={M.rubber} /><mesh geometry={c.socket} material={socketM} /><mesh geometry={c.hole} material={M.dark} />
      </Part>
      <Part id="lever" explode={[0, 0.45, 0]} label={[0.42, 0.72, 0]}>
        <group position={[C.ring[0], C.ring[1], 0]} rotation={[0, 0, C.ringTilt]}><mesh ref={boot} geometry={G.lever.boot} material={bootM} castShadow userData={SOLO} /><mesh geometry={G.lever.ring} material={satin} /></group>
        <group position={C.gear}><group ref={lever}>
          <mesh geometry={G.lever.stick} material={M.steel} position={[0, 0.078, 0]} />
          <group position={[0, RISE, 0]}><mesh geometry={G.lever.knob} material={knobM} castShadow /><mesh geometry={G.lever.cap} material={smoked} /><mesh geometry={G.tag} material={G.tagM} /></group>
        </group></group>
      </Part>
      </group>
      <Part id="handbrake" label={[0.05, 0.75, 0]}>
        <group position={LEVERS.hand}>
          <group ref={hand}><mesh geometry={h.hood} material={hoodM} castShadow /><mesh geometry={h.grip} material={dimpled} castShadow /><mesh geometry={h.collar} material={M.chrome} /><mesh ref={button} geometry={h.button} material={M.chrome} />
            <mesh geometry={h.skirt} material={hoodM} castShadow />
          </group>
        </group>
      </Part>
      <Linkage />
    </>
  )
}
