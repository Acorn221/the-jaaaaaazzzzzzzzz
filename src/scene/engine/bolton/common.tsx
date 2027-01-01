/** How bolt-on parts follow the solid / cutaway / glass / off switch, and the belt angle they share. */
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { PARTS, type PartId } from '../../../data/parts'
import type { V3 } from '../../../geo/mech'
import { useUI } from '../../../store'
import type { Sent } from './build'

/** Crank angle since the start, radians, written by Ancillaries each frame. It never jumps back. */
export const drive = { turn: 0 }
export type Cut = [V3, number]
/** Cut away the front half of a part whose own axis is at x = 0. */
export const FRONT: Cut = [[-1, 0, 0], 0]
const ghost = new THREE.MeshStandardMaterial({ color: '#7c93aa', transparent: true, opacity: 0.1, depthWrite: false, roughness: 0.5 })
const NONE = () => null
/**
 * In the cutaway, parts in front of the engine fade so the cylinders stay visible.
 * Selecting one, or pulling the engine apart, shows that part sliced open instead.
 */
export const useShow = (id: PartId, front = true) => useUI(s => (s.casing !== 'cutaway' ? s.casing : front && s.explode < 0.02 && s.selected !== id ? 'ghost' : 'cut'))
/** One piece of a part. `shell` is casing metal, `in` shows only once the casing is open, `always` shows in every mode but the ghost. */
export type Piece = [THREE.BufferGeometry, THREE.MeshStandardMaterial, 'shell' | 'in' | 'always']
type Batch = [THREE.BufferGeometry, THREE.MeshStandardMaterial]
const join = (g: THREE.BufferGeometry[]) => { if (g.length < 2) return g[0]; const m = mergeGeometries(g)!; m.computeBoundingSphere(); return m }
/** One geometry for each material. */
const batch = (p: Piece[]): Batch[] => [...new Set(p.map(q => q[1]))].map(m => [join(p.filter(q => q[1] === m).map(q => q[0])), m])
/**
 * What the cut can show of a shell. Metal: every triangle not wholly on the side that is cut away. Cut faces: the same, but only for
 * pieces the plane passes through, since the inside of an uncut piece never shows. Nothing visible is lost.
 */
function trim(g: THREE.BufferGeometry, [n, d]: Cut, faces: boolean): THREE.BufferGeometry | null {
  if (g.index) { const { runs } = g.userData; g = g.toNonIndexed(); g.userData.runs = runs } // ready-made shapes share their corners
  const p = g.attributes.position.array, q = g.attributes.normal.array, runs: number[] = g.userData.runs ?? [p.length / 3], P: number[] = [], N: number[] = []
  const side = (i: number) => p[i * 3] * n[0] + p[i * 3 + 1] * n[1] + p[i * 3 + 2] * n[2] + d
  let at = 0
  for (const len of runs) {
    let out = false; for (let i = at; i < at + len && !out; i++) out = side(i) < 0
    if (out || !faces) for (let i = at; i < at + len; i += 3) if (side(i) >= 0 || side(i + 1) >= 0 || side(i + 2) >= 0) for (let k = i * 3; k < i * 3 + 9; k++) { P.push(p[k]); N.push(q[k]) }
    at += len
  }
  if (!P.length) return null
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); r.computeBoundingSphere(); return r
}
const glass = new THREE.MeshPhysicalMaterial({ color: '#a9c4dc', transparent: true, opacity: 0.13, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide })
const rayMesh = THREE.Mesh.prototype.raycast
/** Shells cut by one plane fixed to their parent, with a single mesh for all the cut faces. Same look as Casting. */
function Sliced({ shells, whole, plane }: { shells: Batch[]; whole: THREE.BufferGeometry | null; plane: Cut }) {
  const ref = useRef<THREE.Group>(null!)
  const { local, world, mats, cap, pick } = useMemo(() => {
    const local = new THREE.Plane(new THREE.Vector3(...plane[0]), plane[1]), world = local.clone()
    const mats = shells.map(([, m]) => { const c = m.clone(); c.clippingPlanes = [world]; c.clipShadows = true; return c })
    const pick = function (this: THREE.Mesh, r: THREE.Raycaster, hits: THREE.Intersection[]) { const t: THREE.Intersection[] = []; rayMesh.call(this, r, t); for (const h of t) if (world.distanceToPoint(h.point) >= 0) hits.push(h) }
    return { local, world, mats, cap: new THREE.MeshBasicMaterial({ color: '#b5442f', side: THREE.BackSide, clippingPlanes: [world] }), pick }
  }, [shells, plane])
  useEffect(() => () => { for (const m of [...mats, cap]) m.dispose() }, [mats, cap])
  useFrame(() => { ref.current.updateWorldMatrix(true, false); world.copy(local).applyMatrix4(ref.current.matrixWorld) })
  return <group ref={ref}>{shells.map(([g], i) => <mesh key={i} geometry={g} material={mats[i]} raycast={pick} castShadow receiveShadow />)}{whole && <mesh geometry={whole} material={cap} userData={CAP} raycast={NONE} />}</group>
}
const CAP = { cap: true }
/**
 * Every piece of a part that moves together, drawn with one mesh for each material. `make` runs once.
 * Follows the casing switch: solid, sliced (or a ghost), glass, off.
 */
export function Fixed({ id, make, cut = FRONT, front = true }: { id: PartId; make: () => Piece[]; cut?: Cut; front?: boolean }) {
  const show = useShow(id, front), made = useRef(make)
  const pieces = useMemo(() => made.current(), [])
  const b = useMemo(() => {
    const shells = pieces.filter(p => p[2] === 'shell'), inside = pieces.filter(p => p[2] !== 'shell')
    if (show === 'solid') return { draw: batch(pieces.filter(p => p[2] !== 'in')) }
    if (show === 'ghost') return { draw: [], whole: shells.length ? join(shells.map(p => p[0])) : null }
    if (show === 'cut') {
      const part = (faces: boolean) => shells.flatMap(([g, m, k]): Piece[] => { const t = trim(g, cut, faces); return t ? [[t, m, k]] : [] }), caps = part(true)
      return { draw: batch(inside), whole: caps.length ? join(caps.map(p => p[0])) : null, shells: batch(part(false)) }
    }
    return { draw: batch(inside), whole: shells.length && show !== 'off' ? join(shells.map(p => p[0])) : null }
  }, [pieces, show, cut])
  return (
    <>
      {b.draw.map(([g, m], i) => <mesh key={show + i} geometry={g} material={m} castShadow receiveShadow />)}
      {b.shells?.length ? <Sliced shells={b.shells} whole={b.whole ?? null} plane={cut} /> : b.whole && <mesh geometry={b.whole} material={show === 'ghost' ? ghost : glass} raycast={NONE} renderOrder={show === 'ghost' ? 0 : 4} />}
    </>
  )
}
/** A part's shapes from build.ts, with the piece lengths put back where trim() reads them. */
export function got<K extends string>({ g, runs }: Sent<K>) { for (const k in runs) g[k as K].userData.runs ??= runs[k]; return g }
/** Use a part id once it exists in the parts list, otherwise a stand-in. */
export const idOr = (id: string, other: PartId): PartId => (id in PARTS ? (id as PartId) : other)
