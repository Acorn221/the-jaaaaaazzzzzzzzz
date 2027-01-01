import * as THREE from 'three'
import type { PartRef } from '../../data/rebuild'
import type { V3 } from '../../ui/rebuild/logic'
import type { Box } from './place'

/* Takes hold of the gearbox's parts in the running scene: Bit.tsx puts each one in a group of its own marked with its id,
   inside a second group that slides. Everything taken is given back by release(). */

interface Mover { id: PartRef | null; slide: THREE.Object3D; show: THREE.Object3D[]; meshes: THREE.Mesh[]; up: Mover | null }
const HOUSINGS: [string, PartRef][] = [['gbDowel14', 'clutchHousing'], ['gbJointBolt', 'transmissionHousing']]
/** What casing mode 'solid' leaves out has to be asked for: see Gearbox.tsx. Too small to move anything, but not nought. */
export const HELD_OPEN = 1e-9

const DEPTH = new THREE.MeshBasicMaterial({ transparent: true, colorWrite: false, depthWrite: true })
const inv = new THREE.Matrix4(), M = new THREE.Matrix4(), R = new THREE.Matrix3(), P = new THREE.Vector3()

export class Hold {
  movers: Mover[] = []; private others: THREE.Object3D[] = []; private boxes = new Map<PartRef, Box>()
  private mats = new Map<THREE.Mesh, { was: THREE.Material | THREE.Material[]; now: THREE.Material; cast: boolean }>()
  private off = new Set<THREE.Object3D>(); private zero = new Set<THREE.Object3D>(); count = 0
  constructor(readonly root: THREE.Object3D) {}

  /** Looks for parts, again and again while the model is still being built. */
  scan() {
    const by = new Map<THREE.Object3D, Mover>(), slides = new Map<THREE.Object3D, PartRef>()
    const bits: THREE.Object3D[] = []; this.root.traverse(o => { if (typeof o.userData.part === 'string' && o.userData.part.startsWith('gb') && o.parent) bits.push(o) })
    for (const o of bits) by.set(o.parent!, { id: o.userData.part, slide: o.parent!, show: [o], meshes: [], up: null })
    for (const [inside, id] of HOUSINGS) {
      const bit = bits.find(o => o.userData.part === inside), pull = bit?.parent?.parent; if (!pull) continue
      const shell = pull.children.filter(c => (c as THREE.Mesh).isMesh); slides.set(pull, id); by.set(pull, { id, slide: pull, show: shell, meshes: shell as THREE.Mesh[], up: null })
    }
    for (const [slide, m] of by) {
      let q = slide.parent; while (q && q !== this.root && !by.has(q)) q = q.parent
      m.up = (q && by.get(q)) || null
      if (!m.meshes.length) m.show[0].traverse(c => { if ((c as THREE.Mesh).isMesh && !c.userData.twin) m.meshes.push(c as THREE.Mesh) })
    }
    // a mover comes after the one it rides on
    const depth = (m: Mover): number => (m.up ? 1 + depth(m.up) : 0)
    this.movers = [...by.values()].sort((a, b) => depth(a) - depth(b)); if (bits.length !== this.count) this.boxes.clear(); this.count = bits.length
    // the rest of the car goes out of sight, as high up the tree as possible
    const keep = new Set<THREE.Object3D>(); for (const m of this.movers) for (let q: THREE.Object3D | null = m.slide; q && q !== this.root; q = q.parent) keep.add(q)
    this.others.length = 0
    const walk = (o: THREE.Object3D) => { for (const c of o.children) { if (by.has(c)) { for (const k of c.children) if (keep.has(k)) walk(k); continue } if (keep.has(c)) walk(c); else if ((c as THREE.Mesh).isMesh || c.children.length) this.others.push(c) } }
    if (this.movers.length) walk(this.root)
    return this.movers.length
  }
  /** Those of `ids` that are not in the scene, or not yet: the shapes arrive in stages. */
  lacks(ids: readonly PartRef[]) { const here = new Set(this.movers.filter(m => m.meshes.some(g => g.geometry?.attributes?.position)).map(m => m.id)); return ids.filter(p => !here.has(p)) }
  /** Leaves in sight only these parts. */
  show(ids: Set<PartRef>) {
    for (const o of this.others) this.hide(o, true)
    for (const m of this.movers) for (const o of m.show) this.hide(o, !ids.has(m.id!))
  }
  private hide(o: THREE.Object3D, yes: boolean) { if (yes) { if (o.visible) { o.visible = false; this.off.add(o) } } else if (this.off.delete(o)) o.visible = true }

  /** Puts every part at its shift from home, in car axes. A part not named is at home, exactly. */
  move(to: Map<PartRef, V3>) {
    inv.copy(this.root.matrixWorld).invert()
    for (const m of this.movers) {
      const a = this.sided(m, to.get(m.id!)), b = m.up ? this.sided(m.up, to.get(m.up.id!)) : undefined, x = (a?.[0] ?? 0) - (b?.[0] ?? 0), y = (a?.[1] ?? 0) - (b?.[1] ?? 0), z = (a?.[2] ?? 0) - (b?.[2] ?? 0)
      if (!x && !y && !z) { if (this.zero.delete(m.slide)) m.slide.position.set(0, 0, 0); continue }
      R.setFromMatrix4(M.copy(m.slide.parent!.matrixWorld).premultiply(inv)).transpose()
      m.slide.position.copy(P.set(x, y, z).applyMatrix3(R)); this.zero.add(m.slide)
    }
  }
  /** Parts that leave to the side of the car they are on: their shift is given for the right-hand one. */
  apart = new Set<PartRef>(); private left = new Map<Mover, boolean>()
  private sided(m: Mover, o: V3 | undefined): V3 | undefined {
    if (!o || !this.apart.has(m.id!)) return o
    let l = this.left.get(m)
    if (l === undefined) { const b = new THREE.Box3().setFromObject(m.meshes[0]); l = b.getCenter(P).applyMatrix4(M.copy(this.root.matrixWorld).invert()).z < 0; this.left.set(m, l) }
    return l ? [o[0], o[1], -o[2]] : o
  }
  /** A part's box at home, from its own points, in car axes. Measured once. */
  box(id: PartRef): Box | null {
    const hit = this.boxes.get(id); if (hit) return hit
    const b: Box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
    inv.copy(this.root.matrixWorld).invert()
    for (const m of this.movers) if (m.id === id) {
      const home = this.homeShift(m)
      for (const g of m.meshes) {
        const a = g.geometry?.attributes?.position; if (!a) continue
        M.copy(g.matrixWorld).premultiply(inv); const step = Math.max(1, Math.floor(a.count / 3000))
        for (let i = 0; i < a.count; i += step) { P.fromBufferAttribute(a as THREE.BufferAttribute, i).applyMatrix4(M).sub(home); b[0] = Math.min(b[0], P.x); b[1] = Math.min(b[1], P.y); b[2] = Math.min(b[2], P.z); b[3] = Math.max(b[3], P.x); b[4] = Math.max(b[4], P.y); b[5] = Math.max(b[5], P.z) }
      }
    }
    if (b[0] === Infinity) return null
    this.boxes.set(id, b); return b
  }
  /** A point on the part itself, the nearest to its middle: a ring's or a set of bolts' middle is empty. */
  spot(id: PartRef): V3 | null {
    const b = this.box(id); if (!b) return null
    const c = new THREE.Vector3((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2); let best = Infinity, at: V3 = [c.x, c.y, c.z]; inv.copy(this.root.matrixWorld).invert()
    for (const m of this.movers) if (m.id === id) { const home = this.homeShift(m); for (const g of m.meshes) { const a = g.geometry?.attributes?.position; if (!a) continue; M.copy(g.matrixWorld).premultiply(inv); const step = Math.max(1, Math.floor(a.count / 1500)); for (let i = 0; i < a.count; i += step) { const d = P.fromBufferAttribute(a as THREE.BufferAttribute, i).applyMatrix4(M).sub(home).distanceToSquared(c); if (d < best) { best = d; at = [P.x, P.y, P.z] } } } }
    return at
  }
  /** The flat end of a part on one side: where it is along the shaft and how far it reaches from its middle. */
  face(id: PartRef, side: 1 | -1): { z: number; inner: number; outer: number } | null {
    const b = this.box(id); if (!b) return null
    const cx = (b[0] + b[3]) / 2, cy = (b[1] + b[4]) / 2, z = side > 0 ? b[5] : b[2]; let inner = Infinity, outer = 0
    inv.copy(this.root.matrixWorld).invert()
    for (const m of this.movers) if (m.id === id) {
      const home = this.homeShift(m)
      for (const g of m.meshes) { const a = g.geometry?.attributes?.position; if (!a) continue; M.copy(g.matrixWorld).premultiply(inv); for (let i = 0; i < a.count; i++) { P.fromBufferAttribute(a as THREE.BufferAttribute, i).applyMatrix4(M).sub(home); if (Math.abs(P.z - z) < 0.0012) { const r = Math.hypot(P.x - cx, P.y - cy); inner = Math.min(inner, r); outer = Math.max(outer, r) } } }
    }
    return outer ? { z, inner: Math.min(inner, outer - 0.002), outer } : null
  }
  private was = new Map<PartRef, V3>()
  /** Tells the measuring how far each part is from home at present. */
  at(to: Map<PartRef, V3>) { this.was = to }
  private homeShift(m: Mover) { const w = this.sided(m, this.was.get(m.id!)); return new THREE.Vector3(...(w ?? [0, 0, 0])) }

  /** The see-through material. A mesh that wears it gets a twin that only marks its depth, drawn before it. */
  veil: THREE.Material | null = null; private twins = new Map<THREE.Mesh, THREE.Mesh>()
  private twin(g: THREE.Mesh, on: boolean) {
    let t = this.twins.get(g); if (!on) { if (t) { t.removeFromParent(); this.twins.delete(g); g.renderOrder = t.userData.order } return }
    if (t && t.geometry === g.geometry) return; t?.removeFromParent()
    const order = t ? t.userData.order : g.renderOrder; t = new THREE.Mesh(g.geometry, DEPTH); t.userData = { twin: true, solo: true, order }; t.renderOrder = 1; t.raycast = () => {}; g.renderOrder = 2; g.add(t); this.twins.set(g, t)
  }
  /** Gives each mesh a look, or its own back. */
  paint(look: (id: PartRef, was: THREE.Material) => THREE.Material | null) {
    for (const m of this.movers) for (const g of m.meshes) {
      let s = this.mats.get(g); if (s && g.material !== s.now) { this.mats.delete(g); s = undefined } // React has changed it meanwhile
      const was = s ? s.was : g.material, now = Array.isArray(was) || g.userData.cap ? null : look(m.id!, was)
      if (!now) { if (s) this.restore(g, s); continue }
      if (s?.now === now) continue
      const cast = s ? s.cast : g.castShadow; g.material = now; g.castShadow = cast && !now.transparent; this.mats.set(g, { was, now, cast }); this.twin(g, now === this.veil)
    }
  }
  private restore(g: THREE.Mesh, s: { was: THREE.Material | THREE.Material[]; cast: boolean }) { g.material = s.was; g.castShadow = s.cast; this.twin(g, false); this.mats.delete(g) }
  /** The part under a ray, nearest first, of those `can` accepts. */
  pick(ray: THREE.Raycaster, can: (id: PartRef) => boolean): PartRef | null {
    let best = Infinity, id: PartRef | null = null
    for (const m of this.movers) if (can(m.id!)) for (const g of m.meshes) { if (!g.visible) continue; const h: THREE.Intersection[] = []; THREE.Mesh.prototype.raycast.call(g, ray, h); for (const x of h) if (x.distance < best) { best = x.distance; id = m.id } }
    return id
  }
  release() {
    for (const o of this.zero) o.position.set(0, 0, 0); this.zero.clear()
    for (const [g, s] of [...this.mats]) if (g.material === s.now) this.restore(g, s); this.mats.clear(); for (const g of [...this.twins.keys()]) this.twin(g, false)
    for (const o of this.off) o.visible = true; this.off.clear()
    this.root.rotation.x = 0; this.root.position.y = 0
  }
}
