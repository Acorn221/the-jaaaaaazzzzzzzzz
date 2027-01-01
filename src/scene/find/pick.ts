import type { Intersection, Mesh, Object3D, Raycaster, Vector3 } from 'three'
import { useUI } from '../../store'
import { useActs } from '../../ui/find/acts'
import { SPOTS } from '../../ui/find/spots'
import { TARGETS } from '../../ui/find/targets'
import { cutAway } from '../slice/plane'
import { boxOf, find, panelOf, partOf, seen } from './live'

/** Which of these finder entries a click on this mesh means, or null. */
function meant(own: string[], mesh: Object3D, point?: Vector3): string | null {
  let root: Object3D = mesh; while (root.parent?.parent) root = root.parent
  const panel = panelOf(mesh)
  // something small that shares its mesh with other things gets the tap if the finger was on it
  const on = (k: string) => { const f = find(TARGETS.get(k)!, root); if (!f?.meshes.includes(mesh as Mesh)) return false; if (!f.bits) return true
    if (!point) return false
    const p = root.worldToLocal(point.clone()), e = 0.004; return f.bits.some(b => { const q = boxOf(b, root); return b.userData.of === mesh && p.x > q[0] - e && p.y > q[1] - e && p.z > q[2] - e && p.x < q[3] + e && p.y < q[4] + e && p.z < q[5] + e }) }
  return own.find(k => !SPOTS[k].mesh.panel && on(k)) ?? own.find(k => panel && SPOTS[k].mesh.panel === panel) ?? null
}
/** A click on a part. Something with an entry of its own inside a bigger part, such as the fuel flap, wins over the part. */
export function pickPart(id: string, mesh: Object3D, point?: Vector3) {
  const u = useUI.getState(), spot = meant(Object.keys(SPOTS).filter(k => SPOTS[k].part === id && !SPOTS[k].quiet), mesh, point)
  // the card of something that opens or comes off stays while it is clicked open and shut
  if (u.selected === id && (u.focus ?? null) === spot && useActs.getState().list[spot ?? id]) return
  u.set(u.selected === id && (u.focus ?? null) === spot ? { selected: null, focus: null, solo: 'auto' } : { selected: id, focus: spot, solo: 'auto' })
}
/** The finder entry that a mesh outside every <Part> belongs to, if there is one. */
export const loose = (mesh: Object3D, point?: Vector3) => meant(Object.keys(SPOTS).filter(k => !SPOTS[k].part), mesh, point)
/** A click anywhere on the car (App.tsx). For meshes that lie in no <Part>: those with a finder entry of their own are picked, the others stop the click, so that it never picks something behind what was clicked. */
export function clickCar(e: { delta: number; object: Object3D; point: Vector3; stopPropagation: () => void }) {
  if (e.delta > 4 || partOf(e.object)) return
  const id = loose(e.object, e.point)
  if (id) pickPart(id, e.object, e.point)
  if (id || ![(e.object as Mesh).material].flat().some(m => m.transparent)) e.stopPropagation()
}
/** Three's ray also hits what is not shown, or is faded because it stands in front of a part. A click passes through both. What is marked `felt` is meant to be hit without being shown: the larger targets round the knobs. */
export const drawn = (hits: Intersection[], faded: (m: Mesh['material']) => boolean = () => false) => hits.filter(h => !cutAway(h.point) && !faded((h.object as Mesh).material) && seen(h.object.userData.felt ? h.object.parent : h.object))
/** The nearest thing a ray meets that is drawn and solid, in a <Part> or not. Glass and what is faded out of the way are looked through. */
export function surface(root: Object3D, ray: Raycaster): Intersection | null {
  const hits: Intersection[] = [], solid = (m: Mesh) => [m.material].flat().some(q => q.visible && q.colorWrite && !q.transparent)
  const walk = (o: Object3D) => { if (!o.visible) return; if ((o as Mesh).isMesh && o.layers.test(ray.layers) && solid(o as Mesh)) o.raycast(ray, hits); o.children.forEach(walk) }
  walk(root); let best: Intersection | null = null; for (const h of hits) if ((!best || h.distance < best.distance) && !cutAway(h.point)) best = h
  return best
}
/** What the ray of a click meets for the handler above: only meshes outside every <Part>, since the parts test their own. Without this each mesh would be tested twice. The `false` tells three not to go on to the children. */
export function looseHits(this: Object3D, ray: Raycaster, hits: Intersection[]) {
  const walk = (o: Object3D) => { if (!o.visible || o.userData.part) return; if ((o as Mesh).isMesh && o.layers.test(ray.layers)) o.raycast(ray, hits); o.children.forEach(walk) }
  this.children.forEach(walk); return false
}
