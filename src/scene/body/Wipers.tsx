import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useUI } from '../../store'
import { M } from '../mats'
import { built } from '../../perf/build'
import { clamp, turn } from './geom'
import { STEPS } from './wiperShapes'

/** The moving mesh: its corners run through the table as the arm swings. */
function moving(parked: Float32Array, idx: Uint16Array) {
  const g = new THREE.BufferGeometry(), size = parked.length
  g.setAttribute('position', new THREE.BufferAttribute(parked.slice(), 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); g.boundingSphere!.radius = 1.2
  const set = (table: Float32Array, u: number) => {
    const f = clamp(u) * STEPS, i = Math.min(STEPS - 1, Math.floor(f)), t = f - i, p = g.attributes.position as THREE.BufferAttribute, arr = p.array as Float32Array
    for (let c = 0; c < size / 3; c++) for (let x = 0; x < 3; x++) { const A = (c * (STEPS + 1) + i) * 3 + x; arr[c * 3 + x] = table[A] + (table[A + 3] - table[A]) * t }
    p.needsUpdate = true
  }
  return { g, set }
}
const flat = new THREE.MeshStandardMaterial({ color: '#0f1113', roughness: 0.55, flatShading: true, side: THREE.DoubleSide })
const boss = turn([[0, 0.017], [0.007, 0.016], [0.0125, 0.0125], [0.0145, 0.003], [0.017, -0.012]], 28)

/** Where the wipers are in their stroke, for the linkage under the scuttle: motor angle, and how far the arms swing in all. */
export const WIPE = { turn: 0, sweep: 1.7 }
export function Wipers() {
  const made = use(built('wipers')), t = useRef(0), table = useRef<Float32Array[] | null>(null), w = useMemo(() => { WIPE.sweep = made.sweep; return made.front.map(q => ({ ...q, ...moving(q.parked, made.idx) })) }, [made])
  useFrame((_, dt) => {
    const on = useUI.getState().wipers || (window as any).__wipe !== undefined
    if (!on && t.current === 0) return
    if (!table.current) { built('wiperSweep').then(v => { table.current = v }, () => {}); return }
    t.current += dt * 4.4
    if (!on && Math.floor(t.current / (2 * Math.PI)) !== Math.floor((t.current - dt * 4.4) / (2 * Math.PI))) t.current = 0
    const u = (window as any).__wipe ?? 0.5 - 0.5 * Math.cos(t.current)
    w.forEach((q, i) => q.set(table.current![i], u)); WIPE.turn = (window as any).__wipe === undefined ? t.current : Math.acos(1 - 2 * u)
  })
  return <>{w.map((q, i) => <group key={i}><mesh geometry={q.g} material={flat} castShadow /><mesh geometry={boss} material={M.trim} position={q.at} quaternion={q.q} castShadow /></group>)}</>
}

/** Rear wiper as photographed: spindle in the painted panel right of the badge, arm cranked up over the glass edge. */
export function RearWiper() {
  const g = use(built('wipers')).rear
  return <><mesh name="rear-wiper" geometry={g.arm} material={flat} castShadow /><mesh name="rear-wiper" geometry={boss} material={M.trim} position={g.sp} quaternion={g.q} /></>
}
