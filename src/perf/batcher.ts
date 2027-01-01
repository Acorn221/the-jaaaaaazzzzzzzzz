import * as THREE from 'three'
import { thinned, useQuality, type Tier } from '../scene/fx/quality'
import { SHAPES } from './shapes'
import { SurfacePhysical, SurfaceStandard } from '../scene/fx/surface'
import { useUI } from '../store'
import { ENGINE_AT } from '../data/layout'
import { vehicle } from '../sim/vehicle'
import { ABOVE, BEYOND, BONNET, covered, INSIDE, sealed } from './hidden'
import { Veil } from './veil'
import { ERRORS, type LodJob, type LodResult } from './lod'

/* Draws the opaque meshes of the scene in groups that share a material. The meshes themselves stay in the scene graph,
   on a layer the cameras skip but the pointer does not, so picking, highlighting, animation and React all work on them
   as before. Each frame their world matrices are copied across. A mesh whose material is swapped (a highlight) or whose
   vertices are rewritten goes back to drawing itself. */

/** Drawn through a batch; the pointer still sees this layer. */
export const BATCHED = 7
/** Shut inside a solid casing: neither drawn nor picked. */
export const SHUT = 8

const plain = THREE.Object3D.prototype
const flip = new THREE.Matrix4().makeScale(-1, 1, 1), M4 = new THREE.Matrix4(), S = new THREE.Sphere(), EYE = new THREE.Vector3()

interface Item { mesh: THREE.Mesh; geo: THREE.BufferGeometry; mat: THREE.Material; bucket: Bucket; id: number; geom: Geom; seen: number; shown: boolean; swapped: number; world: Float64Array; c: THREE.Vector3; r: number }
interface Geom { ids: number[]; version: number; center: THREE.Vector3; radius: number; tris: number }

/** Set as `userData.soft` on the camera of a small picture. A door mirror seen in the interior mirror copies that camera, and the copy has lost `skip`. */
export interface Soft { /** a plain lookup: asked for every part */ skip: (m: THREE.Mesh) => boolean; /** pixels a coarse copy may stray by */ stray: number }
/** Pixels per metre at one metre, or everywhere for a parallel view. */
interface Lens { frustum: THREE.Frustum; eye: THREE.Vector3; k: number; ortho: boolean; tolerance: number; smallest: number; shadow: boolean; /** drawing the sun's shadow map */ sun: boolean; high: boolean; phone: boolean; main: boolean; soft?: Soft }
const lens: Lens = { frustum: new THREE.Frustum(), eye: new THREE.Vector3(), k: 1, ortho: false, tolerance: 1, smallest: 1, shadow: false, sun: false, high: false, phone: false, main: true }
/** Metres within which chrome, lamps and other small glossy things keep every facet on every tier, and the same for large ones. */
const NEAR = 6, NEAR_LARGE = 9
/** On a phone's few pixels only glossy parts closer than this are held to the first step. */
const PHONE_NEAR = 2.5
/** The ready-made phone shapes are thinned already, with their shading checked (bake/encode.mjs). Coarser copies made here are not checked and lose highlights in the paint. */
const CHECKED = thinned && Object.keys(SHAPES).length > 0
/** Pixels a coarser copy may stray by, and the radius in pixels under which a part is left out. */
const LIMITS: Record<Tier | 'phone', [number, number]> = { phone: [0.9, 2.8], high: [0.35, 0.35], medium: [0.5, 0.5], low: [0.7, 0.7] }
const STRAY = [0, ...ERRORS]
const viewport = new THREE.Vector4()

function aim(gl: THREE.WebGLRenderer, camera: THREE.Camera, main: boolean, shadow: boolean) {
  const tier = useQuality.getState().tier as Tier | 'phone', [t, s] = LIMITS[tier]
  lens.eye.setFromMatrixPosition(camera.matrixWorld); lens.ortho = (camera as THREE.OrthographicCamera).isOrthographicCamera === true
  gl.getCurrentViewport(viewport)
  lens.frustum.setFromProjectionMatrix(M4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem)
  lens.k = camera.projectionMatrix.elements[5] * viewport.w / 2
  lens.tolerance = shadow ? 1.6 : main ? t : t * 2; lens.smallest = shadow ? 1.2 : main ? s : s * 2
  // a small soft picture, such as the interior mirror's, takes the coarse copies of all but the lightest shapes, where fine lines would vanish, and leaves out specks and whatever its owner says it cannot show
  const soft = shadow ? undefined : camera.userData.soft as Soft | undefined; lens.soft = soft
  if (soft) { lens.tolerance = soft.stray; lens.smallest = soft.stray }
  lens.sun = shadow; lens.shadow = shadow || lens.ortho; lens.high = tier === 'high'; lens.phone = tier === 'phone'; lens.main = main
}

/** Set to draw every part in full detail; the picture test compares with and without. */
let full = false
/** Counts the pictures taken: several per frame, with reflections and contact shadows. */
const picture = { n: 0 }
/** The parts of BatchedMesh (three 0.188) that hold its draw list. Filling it here saves three passes over every part. */
interface Inner { geometry: THREE.BufferGeometry; _geometryInfo: { start: number; count: number }[]; _multiDrawStarts: Int32Array; _multiDrawCounts: Int32Array; _multiDrawCount: number; _multiDrawBytesPerElement: number; _indirectTexture: THREE.DataTexture & { image: { data: Uint32Array } } }

class Bucket {
  readonly mesh: THREE.BatchedMesh
  readonly items = new Set<Item>()
  readonly geoms = new Map<THREE.BufferGeometry, Geom>()
  private inst = 0; private verts = 0; private idx = 0
  /** Which picture the draw list was last made for. */ private made = -1; private ids: Uint32Array | null = null
  constructor(readonly mat: THREE.Material, readonly names: string[], readonly mirrored: boolean, receive: boolean, private main: () => THREE.Camera | null) {
    const m = this.mesh = new THREE.BatchedMesh(8, 8, 8, mat)
    this.inst = 8; this.verts = 8; this.idx = 8
    m.castShadow = false; m.receiveShadow = receive; m.frustumCulled = false; m.raycast = () => {}; m.userData.batch = true; m.renderOrder = -1 // batches first: shared depth materials then change program once
    m.matrixAutoUpdate = false; if (mirrored) m.matrix.copy(flip)
    m.name = 'batch:' + (mat.name || mat.type)
    m.onBeforeRender = (gl, _, camera) => { if (this.made === picture.n) return; aim(gl, camera, camera === this.main(), false); this.list(); this.made = picture.n }
    m.onBeforeShadow = (gl, _, __, sun) => { aim(gl, sun, false, true); this.list(); this.made = -1 }
  }
  /** Fills in three's own draw list: what this view can see, each part as finely as it needs. Returns how many. */
  list(picture = -1) {
    const { frustum, eye, k, ortho, tolerance, smallest, shadow, sun, high, phone, main, soft } = lens, m = this.mesh as unknown as Inner
    const info = m._geometryInfo, starts = m._multiDrawStarts, counts = m._multiDrawCounts, ids = m._indirectTexture.image.data
    const bytes = m.geometry.index?.array.BYTES_PER_ELEMENT ?? 4
    const f = this.mat as THREE.MeshPhysicalMaterial, shiny = f.isMeshStandardMaterial && (f.roughness < 0.45 || f.clearcoat > 0)
    // Each part keeps its place in the list, and one that is out of view gets a count of nought. Moving parts up to fill the
    // gaps would mean rewriting the id texture for every picture, while the card may still be reading it for the last one.
    let slot = 0, n = 0, end = 0, changed = this.ids !== ids; this.ids = ids // a resized batch starts with a blank texture
    for (const i of this.items) {
      const at = slot++; counts[at] = 0; starts[at] = 0
      if (ids[at] !== i.id) { ids[at] = i.id; changed = true }
      if (!i.shown || (sun && !i.mesh.castShadow)) continue
      const away = Math.max(1e-3, i.c.distanceTo(eye) - i.r), px = ortho ? k : k / away
      if (i.r * px < smallest && !full || soft?.skip?.(i.mesh)) continue
      S.center.copy(i.c); S.radius = i.r; if (!frustum.intersectsSphere(S)) continue
      let l = 0
      // reflections show a bent normal long before the outline shows a moved edge
      // reflections in the floor and mirrors may take the first step
      const most = full || (soft && i.geom.tris < 2000) ? 0 : shadow || soft ? 3 : phone ? (CHECKED && shiny && i.r > 0.25 ? 0 : away < PHONE_NEAR && shiny ? 1 : 3) : !(shiny || i.r > 0.25) ? 2 : main && (high || away < (i.r > 0.25 ? NEAR_LARGE : NEAR)) ? 0 : 1
      while (l < most && STRAY[l + 1] * px <= tolerance) l++
      const g = info[i.geom.ids[Math.min(l, i.geom.ids.length - 1)]]
      starts[at] = g.start * bytes; counts[at] = g.count; end = slot; n++
    }
    if (changed) m._indirectTexture.needsUpdate = true
    m._multiDrawCount = end; m._multiDrawBytesPerElement = bytes; this.made = picture
    return n
  }
  /** True once the arrays below have been dropped. New shapes then go into another batch of the same kind. */
  sealed = false
  private up = new Map<THREE.BufferAttribute, number>()
  private get attrs() { const g = this.mesh.geometry; return [...Object.values(g.attributes), ...(g.index ? [g.index] : [])] as THREE.BufferAttribute[] }
  /** Notes when each array reaches the graphics card. */
  watch() { for (const a of this.attrs) if (!this.up.has(a)) { this.up.set(a, -1); a.onUpload(() => { if (this.up.has(a)) this.up.set(a, a.version) }) } }
  /** Lets go of the arrays once the card has them: the meshes keep their own, for picking and for starting again. */
  seal() {
    const all = this.attrs; if (this.sealed || !all.length || !all.every(a => this.up.get(a) === a.version)) return
    for (const a of all) a.array = new (a.array.constructor as Float32ArrayConstructor)(0)
    this.up.clear(); this.sealed = true
  }
  /** `grow`: spare room to leave when it has to grow, as a share, so that parts arriving a few at a time do not copy it all again each time. */
  room(instances: number, verts: number, idx: number, grow = 0) {
    const m = this.mesh
    if (m.instanceCount + instances > this.inst) m.setInstanceCount(this.inst = Math.ceil((m.instanceCount + instances) * (1.1 + grow)))
    const v = this.verts - m.unusedVertexCount + verts, x = this.idx - m.unusedIndexCount + idx
    if (v > this.verts || x > this.idx) { if (v > this.verts) this.verts = Math.ceil(v * (1 + grow)); if (x > this.idx) this.idx = Math.ceil(x * (1 + grow)); m.setGeometrySize(this.verts, this.idx) }
  }
}

const version = (g: THREE.BufferGeometry) => (g.attributes.position as THREE.BufferAttribute).version
/** Whether the driver has finished every shader of a material. */
const built = (gl: THREE.WebGLRenderer, m: THREE.Material) => { const p = (gl.properties.get(m) as { programs?: Map<string, { isReady(): boolean }> }).programs; return !p || [...p.values()].every(x => x.isReady()) }
const sizeOf = (g: THREE.BufferGeometry) => [g.attributes.position.count, g.index?.count ?? g.attributes.position.count] as const
/** The attributes a material reads. Texture coordinates and colours it ignores would only split up the batches. */
function reads(mat: THREE.Material, g: THREE.BufferGeometry) {
  const m = mat as any
  let mapped = false; for (const k in m) if (m[k]?.isTexture && k !== 'envMap') { mapped = true; break }
  return Object.keys(g.attributes).filter(k => k === 'position' || k === 'normal' || (k === 'color' ? m.vertexColors : mapped)).sort()
}
const shape = (g: THREE.BufferGeometry, names: string[]) => names.map(k => { const a = g.attributes[k]; return k + a.itemSize + a.array.constructor.name + (a.normalized ? 'n' : '') }).join()

/** A shader patched for one purpose usually works in the mesh's own space, which a batch does not have. The surface
    finishes in fx/surface.ts know about batches. */
const KNOWN = new Set<unknown>([THREE.Material.prototype.onBeforeCompile, SurfaceStandard.prototype.onBeforeCompile, SurfacePhysical.prototype.onBeforeCompile])
const patched = (m: THREE.Material) => !KNOWN.has(m.onBeforeCompile)

/** Meshes with a drawing order, a hook, see-through or custom shading of their own are left alone. */
function suits(m: THREE.Mesh) {
  const x = m as any, mat = m.material as THREE.Material, g = m.geometry
  if (Array.isArray(mat) || x.isInstancedMesh || x.isSkinnedMesh || x.isBatchedMesh || m.userData.cap || m.userData.solo) return false
  if (mat.transparent || !mat.visible || !mat.colorWrite || patched(mat) || m.renderOrder !== 0 || !(x.material.isMeshStandardMaterial || x.material.isMeshBasicMaterial)) return false
  if (x.material.normalMap && x.material.normalMapType === THREE.ObjectSpaceNormalMap) return false // three turns these normals with the batch, not with the part
  if (m.onBeforeRender !== plain.onBeforeRender || m.onAfterRender !== plain.onAfterRender || m.customDepthMaterial || m.customDistanceMaterial) return false
  if (!g.attributes.position || Object.keys(g.morphAttributes).length || g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return false
  for (const k in g.attributes) if ((g.attributes[k] as any).isInterleavedBufferAttribute) return false
  return sizeOf(g)[0] > 0
}

export class Batcher {
  private items = new Map<THREE.Mesh, Item>()
  private buckets = new Map<string, Bucket>()
  private alone = new WeakSet<THREE.Mesh>()
  private casters = new WeakMap<THREE.Object3D, Float64Array>()
  private shut = new Set<THREE.Object3D>()
  private group = new THREE.Group()
  private frame = 0; private quiet = 0; private open = 0; private lid = 0; private hide: Set<string> | null = null
  private worker: Worker | null = null; private waiting = new Map<number, [Bucket, THREE.BufferGeometry, Geom]>(); private jobs = 0
  private wanted: [Bucket, THREE.BufferGeometry, Geom][] = []
  /** Coarse copies wait for this, so that making them does not slow down loading. */
  loaded = false
  private ready: [Bucket, THREE.BufferGeometry, Geom, LodResult][] = []
  /** Largest thing that cast a shadow and moved since the shadow map was drawn. */
  moved = Infinity
  camera: THREE.Camera | null = null

  constructor(private scene: THREE.Scene) {
    this.group.name = 'batches'; this.group.matrixAutoUpdate = false; scene.add(this.group)
  }
  set full(on: boolean) { full = on; this.moved = Infinity }
  get stats() { return { queued: this.queue.size, sealed: [...this.buckets.values()].filter(b => b.sealed).length, meshes: this.items.size, batches: this.buckets.size, pending: this.queue.size + this.wanted.length + this.waiting.size + this.ready.length } }

  /** Lists batches for tuning: material, flags, parts, triangles at each level. */
  report() { return [...this.buckets].map(([k, b]) => [k.split('|').slice(1).join('|'), b.mat.type, '#' + ((b.mat as any).color?.getHexString() ?? ''), b.items.size, [0, 1, 2, 3].map(l => [...b.items].reduce((t, i) => t + (b.mesh.getGeometryRangeAt(i.geom.ids[Math.min(l, i.geom.ids.length - 1)])?.count ?? 0) / 3, 0) | 0)]) }

  dispose() {
    this.worker?.terminate(); this.scene.remove(this.group)
    for (const i of this.items.values()) i.mesh.layers.set(0)
    for (const o of this.shut) o.layers.set(0)
    for (const m of this.queue) m.layers.set(0)
    for (const b of this.buckets.values()) b.mesh.dispose()
    this.items.clear(); this.buckets.clear()
  }

  /** Brings the batches into step with the scene. World matrices must be current. */
  sync(next: boolean) {
    if (next) this.frame++
    const u = useUI.getState(); this.open = sealed(u) ? this.open + (next ? 1 : 0) : 0; this.lid = covered(u) ? this.lid + (next ? 1 : 0) : 0
    const fresh: THREE.Mesh[] = []
    // wait for exploded parts to slide home and lids to close before shutting anything away
    this.hide = full ? null : this.lid > 150 && this.outside() ? BONNET : this.open > 90 ? INSIDE : null
    this.bare.length = 0; this.walk(this.scene, false, fresh)
    if (fresh.length) this.adopt(fresh)
    if (next && this.loaded && !this.gentle && this.frame % 20 === 0) this.tidy()
    for (const i of this.items.values()) {
      if (i.seen === this.frame) continue
      if (i.shown) { i.shown = false; if (i.mesh.castShadow) this.moved = Math.max(this.moved, i.r) }
      if (this.frame - i.seen > 200) { let o: THREE.Object3D | null = i.mesh; while (o && o !== this.scene) o = o.parent; if (!o) this.release(i); else i.seen = this.frame - 1 }
    }
    if (next && this.loaded) for (let k = 0; k < 8 && this.wanted.length; k++) this.order(...this.wanted.pop()!)
    if (next && this.ready.length) this.refine()
    if (next && this.worker) { this.lazy = this.waiting.size || this.wanted.length ? 0 : this.lazy + 1; if (this.lazy > 240) { this.worker.terminate(); this.worker = null; this.lazy = 0 } }
  }

  /** Looking down on the closed car from outside. High quality shows the underside in the polished floor, so nothing goes there. */
  private outside() {
    if (!this.camera || useQuality.getState().tier === 'high') return false
    const e = EYE.setFromMatrixPosition(this.camera.matrixWorld), c = Math.cos(vehicle.yaw), s = Math.sin(vehicle.yaw)
    return e.y > ABOVE && Math.hypot(e.x - vehicle.x - ENGINE_AT[0] * c, e.y - ENGINE_AT[1], e.z - vehicle.z + ENGINE_AT[0] * s) > BEYOND
  }
  /** Returns whether three has anything to draw at or below an object. Branches with nothing are listed in `bare`. */
  private walk(o: THREE.Object3D, inside: boolean, fresh: THREE.Mesh[]): boolean {
    if (o === this.group) return true
    if (this.hide && !inside && this.hide.has(o.userData.part)) inside = true
    const m = o as THREE.Mesh; let own = o.type !== 'Group' && o.type !== 'Object3D'
    if (m.isMesh) {
      const i = this.items.get(m)
      if (inside) { if (!i && !this.shut.has(m)) { this.shut.add(m); m.layers.set(SHUT) } own = false }
      else {
        if (this.shut.delete(m)) m.layers.set(0)
        if (i) own = !this.follow(i, m)
        else if (this.queue.has(m)) own = false
        else if (this.gentle && !this.alone.has(m) && !this.known.has(m)) { this.queue.add(m); m.layers.set(SHUT); own = false }
        else { if (!this.alone.has(m)) { if (suits(m)) { fresh.push(m); own = false } else if (!(m.material as THREE.Material).transparent) this.alone.add(m); else if (useQuality.getState().tier === 'phone') (m.material as THREE.Material).forceSinglePass = true /* glass in one draw, not back then front */ } if (m.castShadow) this.watch(m) }
      }
    }
    const c = o.children, from = this.bare.length
    for (let k = 0; k < c.length; k++) if (c[k].visible) { if (this.walk(c[k], inside, fresh)) own = true; else this.bare.push(c[k]) }
    if (!own) this.bare.length = from
    return own
  }
  private bare: THREE.Object3D[] = []
  /** Drops the page's copy of finished batches. */
  private tidy() {
    const busy = new Set([...this.waiting.values(), ...this.wanted, ...this.ready].map(w => w[0]))
    for (const [key, b] of this.buckets) if (!busy.has(b)) {
      // every part has left it, for good or for another material: an empty batch is still gone through each frame, and keeps its memory. While parts
      // are queued, an empty one may be new and waiting for its shader.
      if (!b.items.size) { if (!this.queue.size) { b.mesh.removeFromParent(); b.mesh.dispose(); this.buckets.delete(key) } } else if (!b.sealed) b.seal()
    }
  }
  private begun = new Set<string>()
  private tag(gl: THREE.WebGLRenderer, m: THREE.Mesh) { const x = m as any; return (gl.getRenderTarget() ? 'r' : 's') + [m.material].flat().map(k => k.uuid).join() + +m.receiveShadow + +!!x.isInstancedMesh + +!!x.isBatchedMesh }
  /** Asks for the shaders of all these at once, so that the driver can work on them side by side. */
  private compile(gl: THREE.WebGLRenderer, camera: THREE.Camera, list: THREE.Mesh[]) {
    const all = { traverse: (f: (o: THREE.Object3D) => void) => list.forEach(f), traverseVisible: () => {} }
    gl.compile(all as unknown as THREE.Object3D, camera, this.scene)
  }
  /** Starts building every shader the next picture needs, all at once. Drawing would build them one after another. */
  warm(gl: THREE.WebGLRenderer, camera: THREE.Camera) {
    const news: THREE.Mesh[] = []
    this.scene.traverseVisible(o => {
      const m = o as THREE.Mesh; if (!m.isMesh || !m.layers.test(camera.layers)) return
      const key = this.tag(gl, m); if (!this.begun.has(key)) { this.begun.add(key); news.push(m) }
    })
    if (news.length) this.compile(gl, camera, news)
  }
  /** Skips the branches with nothing of their own to draw while three collects what it needs. */
  before(gl: THREE.WebGLRenderer, camera: THREE.Camera) {
    this.veil.drop(this.bare)
    picture.n++
    // shadows are drawn inside the same call, from the same visible flags, so nothing is left out when they are due
    const all = gl.shadowMap.needsUpdate || !this.camera
    if (!all) aim(gl, camera, camera === this.camera, false)
    for (const b of this.buckets.values()) b.mesh.visible = all || b.list(picture.n) > 0
  }
  after() { this.veil.lift() }
  private veil = new Veil()
  /** Whether a mesh is drawn through a batch at present. */
  shown(m: THREE.Mesh) { return this.items.get(m)?.shown === true }

  private watch(m: THREE.Mesh) {
    const e = m.matrixWorld.elements, v = (m as any).instanceMatrix?.version ?? 0; let w = this.casters.get(m), d = 0
    if (!w) { this.casters.set(m, w = new Float64Array(18)); d = 1 }
    for (let k = 0; k < 16; k++) d = Math.max(d, Math.abs(w[k] - e[k]))
    // the old place is kept until the difference counts, so that slow creeping still adds up
    // copies: some are sent again every frame without having moved, so a new version only means that they are worth a look
    if (w[16] !== v) { w[16] = v; const a = (m as THREE.InstancedMesh).instanceMatrix.array; let h = 0; for (let k = 0; k < a.length; k++) h += a[k] * (1 + (k * 7) % 31); if (Math.abs(h - w[17]) > 1e-4) { w[17] = h; d = 1 } }
    if (d > 1e-5) { w.set(e); this.moved = Math.max(this.moved, m.geometry.boundingSphere?.radius ?? 1) }
  }

  /** Copies a mesh's state to its batch. False if it has to draw itself this time. */
  private follow(i: Item, m: THREE.Mesh): boolean {
    if (m.geometry !== i.geo || version(i.geo) !== i.geom.version) {
      if (m.geometry === i.geo) this.alone.add(m) // its vertices are being rewritten
      this.release(i); return false
    }
    if (m.material !== i.mat) { // highlighted, or changed for good
      if (!i.swapped) { i.swapped = this.frame; m.layers.set(0) }
      if (this.frame - i.swapped > 30 && useUI.getState().selected === null) this.release(i)
      return false
    }
    if (i.swapped) { i.swapped = 0; m.layers.set(BATCHED) }
    i.seen = this.frame
    const w = i.world, e = m.matrixWorld.elements
    let same = i.shown; if (same) for (let k = 0; k < 16; k++) if (w[k] !== e[k]) { same = false; break }
    if (same) return true
    let d = 0; for (let k = 0; k < 16; k++) d = Math.max(d, Math.abs(w[k] - e[k]))
    if (i.shown && d < 1e-6) return true // a damped value creeping to rest: a thousandth of a millimetre, let it add up
    w.set(e)
    if (m.castShadow && (d > 1e-5 || !i.shown)) this.moved = Math.max(this.moved, i.r)
    this.place(i)
    i.shown = true; return true
  }
  private place(i: Item) {
    M4.copy(i.mesh.matrixWorld); i.c.copy(i.geom.center).applyMatrix4(M4); i.r = i.geom.radius * M4.getMaxScaleOnAxis()
    if (i.bucket.mirrored) M4.premultiply(flip)
    i.bucket.mesh.setMatrixAt(i.id, M4)
  }

  /** The batch for a mesh: the first of its kind that has its shape already or can still take it. */
  private home(m: THREE.Mesh) {
    const mat = m.material as THREE.Material, mirrored = m.matrixWorld.determinant() < 0, names = reads(mat, m.geometry)
    // every split costs a draw, so on a phone only the ground is shaded by the sun's shadow (the other way round, parts that opted out would get speckled)
    const receive = m.receiveShadow && useQuality.getState().tier !== 'phone'
    const key = [mat.uuid, +receive, +mirrored, shape(m.geometry, names)].join('|')
    for (let n = 0; ; n++) {
      const b = this.buckets.get(key + '#' + n); if (b && (!b.sealed || b.geoms.has(m.geometry))) return b
      if (b) continue
      const c = new Bucket(mat, names, mirrored, receive, () => this.camera)
      // its shader is asked for while it is still empty: without normals three would build a flat-shaded one, and keep it
      for (const k of names) { const a = m.geometry.attributes[k]; c.mesh.geometry.setAttribute(k, new THREE.BufferAttribute(new (a.array.constructor as Float32ArrayConstructor)(a.itemSize), a.itemSize, a.normalized)) }
      this.buckets.set(key + '#' + n, c); this.group.add(c.mesh); c.mesh.updateMatrixWorld(true); return c
    }
  }
  private adopt(fresh: Iterable<THREE.Mesh>) {
    const by = new Map<Bucket, THREE.Mesh[]>()
    for (const m of fresh) { const b = this.home(m), l = by.get(b); if (l) l.push(m); else by.set(b, [m]) }
    for (const [b, list] of by) {
      const news = new Set(list.map(m => m.geometry).filter(g => !b.geoms.has(g)))
      let v = 0, x = 0; for (const g of news) { const s = sizeOf(g); v += s[0]; x += s[1] }
      b.room(list.length, v, x, this.gentle ? 0.6 : 0)
      for (const m of list) {
        const g = m.geometry; let geom = b.geoms.get(g)
        if (!geom) {
          if (!g.boundingSphere) g.computeBoundingSphere()
          geom = { ids: [b.mesh.addGeometry(this.trim(g, b.names))], version: version(g), center: g.boundingSphere!.center, radius: g.boundingSphere!.radius, tris: (g.index?.count ?? sizeOf(g)[0]) / 3 }
          b.geoms.set(g, geom); this.wanted.push([b, g, geom])
        }
        const i: Item = { mesh: m, geo: g, mat: m.material as THREE.Material, bucket: b, id: b.mesh.addInstance(geom.ids[0]), geom, seen: this.frame, shown: true, swapped: 0, world: new Float64Array(m.matrixWorld.elements) /* as exact as the original, or nothing ever counts as still */, c: new THREE.Vector3(), r: 0 }
        this.items.set(m, i); b.items.add(i); m.layers.set(BATCHED); this.place(i)
        if (m.castShadow) { b.mesh.castShadow = true; this.moved = Math.max(this.moved, i.r) }
      }
      b.watch()
    }
  }
  /** New meshes wait here, unseen, until their shader is built and there is time to copy them. */
  private queue = new Set<THREE.Mesh>()
  private known = new WeakSet<THREE.Mesh>()
  /** True while parts are arriving behind a car that is already on screen. */
  gentle = false
  /** Works through the queue: a few shaders started and a limited number of vertices copied each frame. */
  serve(gl: THREE.WebGLRenderer, camera: THREE.Camera) {
    if (!this.queue.size) return
    const start: THREE.Mesh[] = [], go: THREE.Mesh[] = []; let verts = 0
    for (const m of this.queue) {
      let o: THREE.Object3D | null = m; while (o && o !== this.scene) o = o.parent
      if (!o) { this.queue.delete(m); m.layers.set(0); continue }
      const own = !suits(m), on = own ? m : this.home(m).mesh, key = this.tag(gl, on)
      if (!this.begun.has(key)) { if (start.length < 4) { this.begun.add(key); start.push(on) } continue }
      if (start.includes(on) || ![on.material].flat().every(x => built(gl, x))) continue
      const size = sizeOf(m.geometry)[0]; if (verts && verts + size > 60000) continue
      verts += size; this.queue.delete(m); if (own) { m.layers.set(0); this.known.add(m) } else go.push(m)
    }
    if (start.length) this.compile(gl, camera, start)
    if (go.length) this.adopt(go)
  }
  /** The same geometry with an index and only the named attributes, sharing its arrays. */
  private trim(g: THREE.BufferGeometry, names: string[]) {
    const c = new THREE.BufferGeometry(); for (const k of names) c.setAttribute(k, g.attributes[k])
    c.setIndex(g.index ?? new THREE.BufferAttribute(Uint32Array.from({ length: g.attributes.position.count }, (_, k) => k), 1))
    c.boundingSphere = g.boundingSphere; return c
  }
  private release(i: Item) {
    i.bucket.mesh.deleteInstance(i.id); i.bucket.items.delete(i); this.items.delete(i.mesh); i.mesh.layers.set(0)
    if (i.mesh.castShadow) this.moved = Math.max(this.moved, i.r)
  }

  private broken = false; private lazy = 0
  /** The thread that makes coarse copies. It is stopped once it has had nothing to do for a while, and started again when it is needed. */
  private thread() {
    if (this.worker || this.broken) return this.worker
    try {
      const w = this.worker = new Worker(new URL('./lod.worker.ts', import.meta.url), { type: 'module' })
      w.onmessage = (e: MessageEvent<LodResult>) => { const q = this.waiting.get(e.data.id); this.waiting.delete(e.data.id); if (q) this.ready.push([...q, e.data]) }
      w.onerror = () => { this.broken = true; this.worker = null; this.waiting.clear() } // full detail everywhere
    } catch { this.broken = true }
    return this.worker
  }
  private order(b: Bucket, g: THREE.BufferGeometry, geom: Geom) {
    if (geom.tris < 150) return
    const p = g.attributes.position, n = g.attributes.normal
    if (!(p.array instanceof Float32Array) || p.itemSize !== 3 || p.normalized || (n && !(n.array instanceof Float32Array))) return
    const i = g.index ? new Uint32Array(g.index.array) : Uint32Array.from({ length: p.count }, (_, k) => k)
    const job: LodJob = { id: ++this.jobs, p: p.array.slice(0, p.count * 3), n: n ? (n.array as Float32Array).slice(0, p.count * 3) : null, i }
    const w = this.thread(); if (!w) return
    this.waiting.set(job.id, [b, g, geom])
    w.postMessage(job, [job.p.buffer, job.i.buffer, ...(job.n ? [job.n.buffer] : [])] as Transferable[])
  }
  /** Adds finished coarse copies, one batch per frame, once everything ordered for that batch is back. */
  private refine() {
    const busy = new Set([...this.waiting.values(), ...this.wanted].map(w => w[0])), b = this.ready.find(r => !busy.has(r[0]))?.[0]
    if (!b) return
    const mine = this.ready.filter(r => r[0] === b); this.ready = this.ready.filter(r => r[0] !== b)
    let v = 0, x = 0
    for (const [, , , r] of mine) for (const l of r.levels) if (l) { v += l.from.length; x += l.i.length }
    if (v) b.room(0, v, x)
    for (const [, g, geom, r] of mine) for (const l of r.levels) {
      if (!l) { geom.ids.push(geom.ids[geom.ids.length - 1]); continue }
      const c = new THREE.BufferGeometry(), from = l.from
      for (const name of b.names) {
        const a = g.attributes[name] as THREE.BufferAttribute, s = a.itemSize, out = new (a.array.constructor as Float32ArrayConstructor)(from.length * s)
        for (let k = 0; k < from.length; k++) for (let j = 0; j < s; j++) out[k * s + j] = a.array[from[k] * s + j]
        c.setAttribute(name, new THREE.BufferAttribute(out, s, a.normalized))
      }
      c.setIndex(new THREE.BufferAttribute(l.i, 1))
      geom.ids.push(b.mesh.addGeometry(c))
    }
    b.watch()
  }

  /** Whether anything that casts a shadow had moved when shadowDue was last asked. */
  stirred = true
  /** Whether the shadow map needs drawing again. Small spinning parts are followed at a third of the frame rate. */
  shadowDue() {
    this.quiet++; this.stirred = this.moved > 0
    if (this.moved > 0.2 || (this.moved > 0 && this.quiet >= 3) || this.quiet > 60) { this.moved = 0; this.quiet = 0; return true }
    return false
  }
}
