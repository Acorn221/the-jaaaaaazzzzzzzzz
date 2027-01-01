import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { heat } from '../interior/centre/controls'
import { useUI } from '../../store'
import { type Air, FINE, track, waysOf } from './air'
import { useAir } from './airShow'

const INK: Record<Air, THREE.Color> = { plain: new THREE.Color('#e8edf0'), cool: new THREE.Color('#2f9bff'), warm: new THREE.Color('#ff7a1a'), mixed: new THREE.Color('#c06bff') }
const MOST = 420, UP = new THREE.Vector3(0, 1, 0)
const CALM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const now = () => `${heat.stops.join()}|${heat.fresh}|${heat.ac}`

/** Arrows along the air's way, all in one draw call, seen through the dash. They follow the knobs, the slider and the A/C button; the fan knob sets their pace. */
function Arrows() {
  const mesh = useRef<THREE.InstancedMesh>(null!), t = useRef(0), shown = useRef(''), fine = useRef<THREE.Matrix4[][]>([])
  const [shape, ink] = useMemo(() => [new THREE.ConeGeometry(0.0055, 0.019, 6), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false })], [])
  useEffect(() => () => { shape.dispose(); ink.dispose() }, [shape, ink])
  /** Every place an arrow can be at, FINE to a gap */
  const lay = () => {
    const p = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), m = mesh.current; let i = 0; fine.current = []
    for (const w of waysOf(heat)) { const k = track(w.line); for (let a = 0; a < k.n && i < MOST; a++, i++) {
      fine.current.push(Array.from({ length: FINE + 1 }, (_, f) => { const u = a + f / FINE; k.at(u, p, d); return new THREE.Matrix4().compose(p, q.setFromUnitVectors(UP, d.normalize()), s.setScalar(Math.min(1, 0.45 + u, 0.45 + k.n - u))) })); m.setColorAt(i, INK[w.air]) } }
    m.count = i; if (m.instanceColor) m.instanceColor.needsUpdate = true
  }
  useFrame((_, dt) => {
    const key = now(), fan = heat.stops[1], fresh = key !== shown.current, m = mesh.current
    if (fresh) { shown.current = key; lay(); ink.opacity = fan ? 0.92 : 0.35 }
    if (!fan || CALM) { if (!fresh) return } else t.current = (t.current + Math.min(dt, 0.1) * (1.2 + fan * 1.3)) % 1
    const f = Math.floor(t.current * FINE); for (let i = 0; i < m.count; i++) m.setMatrixAt(i, fine.current[i][f]); m.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={mesh} args={[shape, ink, MOST]} frustumCulled={false} renderOrder={20} raycast={() => {}} userData={{ solo: true, cap: true }} />
}
/** Nothing is built or drawn until it is asked for, nor while the car is pulled apart. */
export function AirWay() {
  const on = useAir(s => s.on), whole = useUI(u => u.explode === 0 && u.mode !== 'drive')
  return on && whole ? <Arrows /> : null
}
