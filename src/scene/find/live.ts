import * as THREE from 'three'
import type { Box } from '../../ui/find/places'
import { SPOTS } from '../../ui/find/spots'
import type { Target } from '../../ui/find/targets'

/** Finds parts in the running scene. Everything here is in car axes unless it says world. */
type V = [number, number, number]
const inv = new THREE.Matrix4(), M = new THREE.Matrix4(), B = new THREE.Box3(), W = new THREE.Vector3()

/** The group that holds the whole car: the ancestor of any part that sits directly in the scene. */
export function carRoot(scene: THREE.Object3D): THREE.Object3D | null {
  let hit: THREE.Object3D | null = null
  for (const c of scene.children) { c.traverse(o => { if (!hit && o.userData.part) hit = c }); if (hit) break }
  return hit
}
export function seen(o: THREE.Object3D | null) { for (; o; o = o.parent) if (!o.visible) return false; return true }
export function partOf(o: THREE.Object3D | null): THREE.Object3D | null { for (; o; o = o.parent) if (o.userData.part) return o; return null }
/** The door or lid a mesh swings with. */
export function panelOf(o: THREE.Object3D | null): string | null { for (; o; o = o.parent) if (o.userData.panel) return o.userData.panel; return null }
export function carMeshes(root: THREE.Object3D) { const out: THREE.Mesh[] = []; root.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh && m.geometry?.attributes?.position && !m.userData.cap) out.push(m) }); return out }

export function boxOf(m: THREE.Mesh, root: THREE.Object3D): Box {
  const i = m as unknown as THREE.InstancedMesh
  if (i.isInstancedMesh) { if (!i.boundingBox) i.computeBoundingBox(); B.copy(i.boundingBox!) } else { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); B.copy(m.geometry.boundingBox!) }
  B.applyMatrix4(M.copy(m.matrixWorld).premultiply(inv.copy(root.matrixWorld).invert()))
  return [B.min.x, B.min.y, B.min.z, B.max.x, B.max.y, B.max.z]
}
const within = (b: Box, r: Box, e = 0.012) => b[0] > r[0] - e && b[1] > r[1] - e && b[2] > r[2] - e && b[3] < r[3] + e && b[4] < r[4] + e && b[5] < r[5] + e
export const join = (list: Box[]): Box => list.reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[3], b[3]), Math.max(a[4], b[4]), Math.max(a[5], b[5])])

/** What a mesh hangs on, in whose axes it stays where it is on the shut car: the door or lid it swings with, else the whole car. */
function base(m: THREE.Object3D, root: THREE.Object3D) {
  for (let o: THREE.Object3D | null = m; o; o = o.parent) if (o.userData.panel) { const inner = o.children[0]?.children[0]; for (let q: THREE.Object3D | null = m; inner && q && q !== o; q = q.parent) if (q === inner) return inner; break }
  return root
}
/** The piece of a mesh inside some boxes, as a mesh of its own that shares the points. Made once, while nothing is pulled apart. Null if there is none. */
/* by mesh, not by shape: the left and right of a pair share one shape */
const cuts = new WeakMap<THREE.Mesh, Map<string, { at: string; g: THREE.BufferGeometry; bit: THREE.Mesh | null }>>()
function cutOut(id: string, m: THREE.Mesh, boxes: Box[], root: THREE.Object3D): THREE.Mesh | null {
  const g = m.geometry; let had = cuts.get(m); if (!had) cuts.set(m, had = new Map())
  const got = had.get(id); if (got?.bit && got.g === g) { got.bit.matrixWorld.copy(m.matrixWorld); got.bit.userData.of = m; return got.bit }
  if ((m as unknown as THREE.InstancedMesh).isInstancedMesh || Array.isArray(m.material) || (partOf(m)?.position.lengthSq() ?? 0) > 1e-6) return null
  const on = base(m, root), b = boxOf(m, on); if (!boxes.some(r => r[0] < b[3] && r[3] > b[0] && r[1] < b[4] && r[4] > b[1] && r[2] < b[5] && r[5] > b[2])) return null
  M.copy(m.matrixWorld).premultiply(inv.copy(on.matrixWorld).invert())
  const at = M.elements.map(x => x.toFixed(3)).join(); if (got?.at === at && got.g === g) return null
  const p = g.attributes.position, v = new THREE.Vector3(), inside = new Uint8Array(p.count), keep: number[] = [], n = g.index ? g.index.count : p.count, k = (i: number) => (g.index ? g.index.getX(i) : i)
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p as THREE.BufferAttribute, i).applyMatrix4(M); if (boxes.some(r => v.x > r[0] && v.y > r[1] && v.z > r[2] && v.x < r[3] && v.y < r[4] && v.z < r[5])) inside[i] = 1 }
  for (let i = 0; i + 2 < n; i += 3) { const a = k(i), c = k(i + 1), d = k(i + 2); if (!inside[a] || !inside[c] || !inside[d]) continue
    // a long bar with its two ends in different boxes is not in either
    v.set(0, 0, 0); for (const j of [a, c, d]) v.add(W.fromBufferAttribute(p as THREE.BufferAttribute, j)); v.divideScalar(3).applyMatrix4(M)
    if (boxes.some(r => v.x > r[0] && v.y > r[1] && v.z > r[2] && v.x < r[3] && v.y < r[4] && v.z < r[5])) keep.push(a, c, d) }
  let bit: THREE.Mesh | null = null
  if (keep.length) {
    const own = new THREE.BufferGeometry(), box = new THREE.Box3(); for (const [name, a] of Object.entries(g.attributes)) own.setAttribute(name, a)
    own.setIndex(keep); for (const i of keep) box.expandByPoint(v.fromBufferAttribute(p as THREE.BufferAttribute, i)); own.boundingBox = box; own.boundingSphere = box.getBoundingSphere(new THREE.Sphere())
    bit = new THREE.Mesh(own, m.material); bit.matrixAutoUpdate = false; bit.matrixWorld.copy(m.matrixWorld); bit.userData.of = m
  }
  had.set(id, { at, g, bit }); return bit
}

export interface Found { meshes: THREE.Mesh[]; /** pieces cut out of `meshes`, if the thing shares its mesh with others */ bits?: THREE.Mesh[]; /** the one to look at: on the driver's side and at the front if there are several */ box: Box; pair: boolean; inner: boolean }
/** The meshes of a part and the box to look at. Null while it has not been built. `piece`: one thing out of the whole car, wherever it is drawn, under a name of its own. */
export function find(t: Target, root: THREE.Object3D, piece?: { id: string; names?: string[]; cut?: Box[]; part?: string[] }): Found | null {
  const spot = piece ? { part: undefined, mesh: { names: piece.names, cut: piece.cut, boxes: undefined, panel: undefined } } : SPOTS[t.id], all: THREE.Mesh[] = []
  root.traverse(o => {
    const m = o as THREE.Mesh; if (!m.isMesh || !m.geometry?.attributes?.position || m.userData.shade) return // a painted shadow is not a piece of the part
    if (piece) { if (!piece.part || piece.part.includes(partOf(m)?.userData.part)) all.push(m); return }
    if (spot && !spot.part) { if (!partOf(m)) all.push(m); return }
    for (let q: THREE.Object3D | null = m; q; q = q.parent) if (q.userData.part === t.part) { all.push(m); return }
  })
  let list = all.map(m => ({ m, b: boxOf(m, root) }))
  if (spot?.mesh.cut) {
    const cut = spot.mesh.cut, right = cut.filter(r => r[2] > 0.05), left = cut.filter(r => r[5] < -0.05), id = piece?.id ?? t.id
    // one on each side stay two pieces, even where one mesh draws both
    const sets: [string, Box[]][] = piece && right.length && left.length && right.length + left.length === cut.length ? [[`${id} R`, right], [`${id} L`, left]] : [[id, cut]]
    list = list.flatMap(({ m }) => (spot.mesh.names && !spot.mesh.names.includes(m.name) ? [] : sets.flatMap(([k, l]) => { const bit = cutOut(k, m, l, root); return bit ? [{ m: bit, b: boxOf(bit, root) }] : [] })))
  } else if (spot) list = list.filter(({ m, b }) => (spot.mesh.panel && spot.mesh.panel === panelOf(m)) || (spot.mesh.names?.includes(m.name)) || spot.mesh.boxes?.some(r => within(b, r)))
  if (!list.length) return null
  const core = piece ? undefined : t.place.core, near = core ? list.filter(x => core.some(r => within(x.b, r, 0.03))) : list
  let look = near.length ? near : list
  const z = (b: Box) => (b[2] + b[5]) / 2, R = look.filter(x => z(x.b) > 0.15), L = look.filter(x => z(x.b) < -0.15), pair = R.length > 0 && L.length > 0 && R.length + L.length === look.length && !look.some(x => x.b[2] < -0.1 && x.b[5] > 0.1)
  if (pair) {
    // of several on that side, such as doors and wheels, the front one. Pieces are kept together by the group they came in, so an open door stays whole
    const by = new Map<THREE.Object3D | null, typeof look>(); for (const x of R) { const g = partOf(x.m); by.set(g, [...(by.get(g) ?? []), x]) }
    const mid = (l: typeof look) => { const b = join(l.map(x => x.b)); return (b[0] + b[3]) / 2 }, front = Math.max(...[...by.values()].map(mid))
    look = [...by.values()].filter(l => mid(l) > front - 0.6).flat()
  }
  const from = (m: THREE.Mesh): THREE.Mesh => (spot?.mesh.cut ? m.userData.of : m)
  return { meshes: [...new Set(list.map(x => from(x.m)))], bits: spot?.mesh.cut ? list.map(x => x.m) : undefined, box: join(look.map(x => x.b)), pair, inner: !list.some(x => seen(from(x.m))) }
}
/** Whether a card's thing can be hidden: not what is only a piece of a bigger mesh. */
export const canHide = (id: string) => !SPOTS[id]?.mesh.cut
/** The meshes of everything on the hidden list. A part goes with all it holds, a piece with a card of its own by itself.
    `had` remembers them, because a piece found by its place would come back once the car is pulled apart or a door opens. */
export function hiddenMeshes(ids: string[], targets: ReadonlyMap<string, Target>, root: THREE.Object3D, had: Map<string, Set<THREE.Mesh>>) {
  for (const id of had.keys()) if (!ids.includes(id)) had.delete(id)
  for (const id of ids) {
    if (!canHide(id)) continue
    const set = had.get(id) ?? new Set<THREE.Mesh>(), t = targets.get(id); had.set(id, set)
    if (SPOTS[id]) { if (t) for (const m of find(t, root)?.meshes ?? []) set.add(m) }
    else root.traverse(o => { if (o.userData.part === id) o.traverse(m => { if ((m as THREE.Mesh).isMesh) set.add(m as THREE.Mesh) }) })
  }
  return new Set([...had.values()].flatMap(s => [...s]))
}
export const toWorld = (p: V, root: THREE.Object3D) => new THREE.Vector3(...p).applyMatrix4(root.matrixWorld)
