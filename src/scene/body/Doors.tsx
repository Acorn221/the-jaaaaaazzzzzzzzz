import { useNeed } from '../../perf/needs'
import { Stage } from '../../perf/stage'
import { useFrame } from '@react-three/fiber'
import { use, useLayoutEffect, useRef } from 'react'
import { built } from '../../perf/build'
import * as THREE from 'three'
import { HANDLES, normalAt, round, sideZ } from '../../geo/body'
import { M } from '../mats'
import { D } from './doors/fabric'
import { Marks } from './doors/Marks'
import { bendBoot, bootShape, pillarParts, strapPose, strapRod } from './doors/fittings'
import { clamp, facing, loft, turn, type P2, type V3 } from './geom'
import { SWING } from './hinges'
import { B } from './mats'
import { keeper } from '../../perf/kept'

const keep = keeper()

const HP = Math.PI / 2
/**
 * PHOTO: outline, insert and lip traced from photos 05 (front) and 06 (rear) and projected on to the skin; the two agree within
 * about 5 mm. Metres from the HANDLES anchor, x forward. EST: how far it stands out, and the lock's place.
 */
const PADDLE = round([[-0.106, -0.034], [-0.107, -0.008], [-0.098, 0.005], [-0.085, 0.0075], [-0.043, 0.007], [0.013, 0.0035], [0.058, -0.002], [0.081, -0.008], [0.098, -0.019], [0.107, -0.034], [0.105, -0.045], [0.095, -0.049], [0.06, -0.0485], [-0.05, -0.0445], [-0.09, -0.0425]], 0.008)
const INSERT: P2[] = [[-0.07, -0.0425], [-0.069, -0.013], [-0.064, -0.0065], [-0.051, -0.004], [0, -0.0055], [0.035, -0.0095], [0.05, -0.016], [0.059, -0.026], [0.063, -0.046]]
const LIP = 0.72 // how far down the face the lip runs
const span = (x: number): P2 => { let a = 9, b = -9; for (let i = 0; i < PADDLE.length; i++) { const p = PADDLE[i], q = PADDLE[(i + 1) % PADDLE.length]; if (p[0] > x !== q[0] > x) { const y = p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]); a = Math.min(a, y); b = Math.max(b, y) } } return a > b ? [-0.03, -0.03] : [a, b] }
/** How far the handle stands off the skin: it swells down to a lip, then turns under. */
const proud = (x: number, y: number) => {
  const [lo, hi] = span(x), v = clamp((hi - y) / Math.max(1e-4, hi - lo)), end = Math.sqrt(1 - clamp(1 - (x + 0.107) / 0.016) ** 2) * Math.sqrt(1 - clamp(1 - (0.107 - x) / 0.06) ** 2)
  const f = v < LIP ? 0.35 + 0.65 * Math.sin((v / LIP) * HP) : Math.sqrt(Math.max(0, 1 - ((v - LIP) / (1 - LIP)) ** 2 * 0.86))
  return 0.0015 * end - 0.0025 * (1 - end) + 0.0205 * end * f * Math.sqrt(1 - clamp(1 - v / 0.1) ** 2)
}
const lock = turn([[0, 0.0012], [0.0068, 0.0012], [0.0078, 0], [0.0078, -0.004]], 28)

/** Shapes, for perf/pageBuilders.ts */
export function handleShapes(at: 'F' | 'R') {
  const [hx, hy] = HANDLES[at], put = (x: number, y: number, d: number): V3 => [hx + x, hy + y, sideZ(hx + x, hy + y) + d], N = 44, K = 18
  const rows = Array.from({ length: N + 1 }, (_, i): V3[] => {
    const u = i / N, x = -0.1068 + 0.2136 * (0.5 - Math.cos(u * Math.PI) / 2), [lo, hi] = span(x)
    if (!i || i === N) return Array.from({ length: K + 3 }, () => put(x, (lo + hi) / 2, -0.002)) // each end closes to a point below the skin
    return [put(x, hi, -0.003), ...Array.from({ length: K + 1 }, (_, k) => { const y = hi + (lo - hi) * (k / K); return put(x, y, proud(x, y)) }), put(x, lo + Math.min(0.004, (hi - lo) / 2), Math.min(0.001, proud(x, lo) - 0.002))]
  })
  const path = new THREE.CatmullRomCurve3(INSERT.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getSpacedPoints(60) // laid on the face point by point
  const seam = new THREE.CatmullRomCurve3(path.map(q => new THREE.Vector3(...put(q.x, q.y, proud(q.x, q.y)))), false, 'centripetal')
  const k: P2 = [-0.087, -0.02], kz = put(k[0], k[1], proud(k[0], k[1]))
  return { paddle: loft(rows, false), seam: new THREE.TubeGeometry(seam, 120, 0.0008, 5), lock: kz, turn: facing(normalAt(hx, hy, sideZ(hx, hy))).toArray() }
}
export function Handle({ at, s, keyed }: { at: 'F' | 'R'; s: number; keyed: boolean }) {
  const g = use(built('handles'))[at]
  return (
    <group scale={[1, 1, s]}>
      <mesh name="handle" geometry={g.paddle} material={M.paint} castShadow /><mesh name="handle" geometry={g.seam} material={B.gap} />
      {keyed && <mesh name="handle" geometry={lock} material={M.steelDark} position={g.lock} quaternion={g.turn} />}
    </group>
  )
}

/** Fixed to the body. PHOTO 2008: hinge leaves, and strikers: a plated diamond held by a screw above and below, with a square wire loop. */
const COVER = new THREE.MeshStandardMaterial({ color: '#232323', roughness: 0.88, side: THREE.DoubleSide }) // as the pillar moulding in interior/Shell.tsx
/** Seen from the seats with everything shut, so it is always there. */
export const DoorSeals = () => <Stage step={1} shapes={['doorSeal']}><Seals /></Stage>
type DoorKey = 'FL' | 'FR' | 'RL' | 'RR'
const shut: Partial<Record<DoorKey, THREE.Mesh | null>> = {}
function Seals() { const g = use(built('doorSeal')); return <>{[-1, 1].map(s => <group key={s} scale={[1, 1, s]}>{(['F', 'R'] as const).map(w => { const k: DoorKey = `${w}${s > 0 ? 'R' : 'L'}`; return <mesh key={w} ref={m => { shut[k] = m }} name="body-seal" geometry={g.seal[w]} material={M.rubber} receiveShadow /> })}<mesh name="pillar-cover" geometry={g.cover} material={COVER} receiveShadow /></group>)}</> }
/** Takes the shut seals' place while a door is open. */
function OpenSeals() { const g = use(built('doorSealOpen')); return <>{(['FL', 'FR', 'RL', 'RR'] as const).map(k => <group key={k} scale={[1, 1, k[1] === 'R' ? 1 : -1]}><Sprung g={g[k[0] as 'F' | 'R']} k={k} /></group>)}</> }
/** Pressed flat as the door leaves it, it springs back over the first 25 degrees. In daylight it has the sheen of the photos. */
function Sprung({ g, k }: { g: THREE.BufferGeometry; k: DoorKey }) {
  const ref = useRef<THREE.Mesh>(null!)
  useLayoutEffect(() => { ref.current.updateMorphTargets(); return () => { const s = shut[k]; if (s) s.visible = true } }, [g, k]) // the mesh is made before it gets its shape, so three has not set up the weights yet
  useFrame(() => { const a = Math.abs(SWING[k]), m = ref.current, s = shut[k]; m.visible = a > 0.004; if (s) s.visible = !m.visible; if (m.visible) m.morphTargetInfluences![0] = THREE.MathUtils.smoothstep(a, 0.1, 0.44) })
  return <mesh ref={ref} name="body-seal" userData={{ solo: true }} geometry={g} material={D.weather} visible={false} receiveShadow />
}
export const DoorFittings = () => <Stage step={Infinity} need={useNeed('doors')} shapes={['jambMarks', 'doorSealOpen']}><Fittings /><Marks /><OpenSeals /></Stage> // hidden while the doors are shut
function Fittings() {
  const g = keep('pillars', pillarParts)
  return <>{[-1, 1].map(s => <group key={s} scale={[1, 1, s]}><mesh name="door-hinges" geometry={g.paint} material={M.paint} /><mesh name="door-hinge-bolts" geometry={g.flat} material={D.striker} /><mesh name="striker" geometry={g.bright} material={D.striker} /></group>)}{(['FL', 'FR', 'RL', 'RR'] as const).map(k => <Links key={k} k={k} />)}</>
}
/** Check strap and wiring boot: each turns on the pillar and follows the moving door. */
function Links({ k }: { k: 'FL' | 'FR' | 'RL' | 'RR' }) {
  const w = k[0] as 'F' | 'R', strap = useRef<THREE.Group>(null!), last = useRef(-1), g = keep(k, () => ({ rod: strapRod(w), boot: bootShape() }))
  useFrame(() => {
    const a = Math.abs(SWING[k]); if (a === last.current) return; last.current = a
    const s = strapPose(w, a); strap.current.position.set(...s.at); strap.current.rotation.y = s.turn; bendBoot(g.boot, w, a)
  })
  return (
    <group scale={[1, 1, k[1] === 'R' ? 1 : -1]}>
      <group ref={strap}><mesh name="check-strap" geometry={g.rod} material={M.steel} /></group>
      <mesh name="door-boot" geometry={g.boot} material={M.rubber} frustumCulled={false} />
    </group>
  )
}
