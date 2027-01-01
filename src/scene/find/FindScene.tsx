import { Html } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { FIXINGS } from '../../data/fixings'
import { useUI, type UI } from '../../store'
import { current, useFound, type Shown } from '../../ui/find/actions'
import type { Box } from '../../ui/find/places'
import { useActs } from '../../ui/find/acts'
import { TARGETS, type Target } from '../../ui/find/targets'
import { Fixings } from './Fixings'
import { poseFor } from './frame'
import { boxOf, join, carMeshes, carRoot, find, hiddenMeshes, panelOf, partOf, seen, type Found } from './live'
import { drawn } from './pick'
import { rig } from './rig'

/* Highlights the picked part, fades what stands in front of it, and hides parts. It works only by swapping mesh.material,
   which the batches in src/perf expect: a swapped mesh draws itself, and goes back into its batch once it is restored. */

const ORANGE = '#ff5a1f'
const GHOST = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color('#8a9aa9') } },
  vertexShader: `varying vec3 n, v; void main() { vec4 p = vec4( position, 1.0 ); vec3 q = normal;
    #ifdef USE_INSTANCING
      p = instanceMatrix * p; q = mat3( instanceMatrix ) * q;
    #endif
    p = modelViewMatrix * p; v = -p.xyz; n = normalMatrix * q; gl_Position = projectionMatrix * p; }`,
  fragmentShader: `uniform vec3 c; varying vec3 n, v; void main() { float f = clamp( 1.0 - abs( dot( n, v ) ) / max( length( n ) * length( v ), 1e-6 ), 0.0, 1.0 ); // some meshes hold empty normals
    gl_FragColor = vec4( c, 0.015 + 0.34 * pow( f, 3.5 ) );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
})
/** Not drawn at all. Marked transparent so that the batches do not remember the mesh as one that must draw itself. */
export const NOTHING = new THREE.MeshBasicMaterial({ transparent: true, visible: false })
/** The picked part where something still covers it. */
const THROUGH = new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0.22, depthWrite: false, depthFunc: THREE.GreaterDepth, toneMapped: false })

const glow = new WeakMap<THREE.Material, THREE.Material>()
function lit(m: THREE.Material): THREE.Material {
  if (!(m instanceof THREE.MeshStandardMaterial) || m.emissive.getHex() === new THREE.Color(ORANGE).getHex()) return m
  let g = glow.get(m) as THREE.MeshStandardMaterial | undefined
  if (!g) { g = m.clone(); g.emissive = new THREE.Color(ORANGE); g.emissiveMap = null; g.emissiveIntensity = 0.5; g.clippingPlanes = m.clippingPlanes; glow.set(m, g) }
  return g
}
/** A lit piece drawn over the mesh it was cut from, a hair nearer so that the two do not flicker. */
const over1 = new WeakMap<THREE.Material, THREE.Material>()
function litOver(m: THREE.Material) { let g = over1.get(m); if (!g) { g = lit(m).clone(); g.polygonOffset = true; g.polygonOffsetFactor = -1; g.polygonOffsetUnits = -2; over1.set(m, g) } return g }
type Mat = THREE.Material | THREE.Material[]
type V3 = [number, number, number]
/** Big one-piece things: only the panels that are really in the way fade, not all of it. */
const LARGE = new Set(['body', 'dash', 'bootTrim', 'seats', 'magic'])

export class Painter {
  private on = new Map<THREE.Mesh, { was: Mat; now: Mat; cast: boolean }>()
  paint(want: Map<THREE.Mesh, (was: Mat) => Mat>) {
    for (const m of [...this.on.keys()]) if (!want.has(m)) this.lift(m)
    for (const [m, f] of want) {
      let s = this.on.get(m)
      if (s && m.material !== s.now) { m.castShadow = s.cast; s = undefined } // React gave it another material meanwhile
      const was = s ? s.was : m.material, cast = s ? s.cast : m.castShadow, now = f(was)
      if (now === was) { if (s) this.lift(m); continue }
      if (s && s.now === now) continue
      m.material = now; m.castShadow = cast && now !== GHOST && now !== NOTHING
      this.on.set(m, { was, now, cast })
    }
  }
  lift(m: THREE.Mesh) { const s = this.on.get(m); if (!s) return; if (m.material === s.now) m.material = s.was; m.castShadow = s.cast; this.on.delete(m) }
  clear() { for (const m of [...this.on.keys()]) this.lift(m) }
  /** The material a mesh has when nothing is picked */
  before(m: THREE.Mesh) { const s = this.on.get(m); return s && m.material === s.now ? s.was : m.material }
  get size() { return this.on.size }
}
const off = (m: Mat | undefined) => m === GHOST || m === NOTHING
const litAny = (m: Mat): Mat => {
  if (!Array.isArray(m)) return lit(m)
  let g = many.get(m); if (!g) many.set(m, g = m.map(lit)); return g
}
const many = new WeakMap<THREE.Material[], THREE.Material[]>()

/** Works out, a few rays per frame, what stands between the eye and the part. */
class Sight {
  private rays: THREE.Vector3[] = []; private i = 0; private hits = new Map<THREE.Object3D, number>(); private near: THREE.Mesh[] = []; private own = new Set<THREE.Mesh>()
  private rc = new THREE.Raycaster(); private eye = new THREE.Vector3(); private total = 0; private blocked = 0; private few = 0.3
  busy = false
  /** Share of the rays that got through, once they are done */ clear = 0
  start(eye: THREE.Vector3, target: THREE.Mesh[], look: Box, root: THREE.Object3D, all: THREE.Mesh[], plain = false, from: THREE.Mesh[] = [], count = 32) {
    this.few = plain ? 2 : 0.3
    this.eye.copy(eye); this.i = 0; this.hits.clear(); this.blocked = 0; this.own = new Set([...target, ...from]); this.rays = []
    const p = new THREE.Vector3(), use = target.filter(m => { const b = boxOf(m, root), e = 0.03; return b[0] > look[0] - e && b[1] > look[1] - e && b[2] > look[2] - e && b[3] < look[3] + e && b[4] < look[4] + e && b[5] < look[5] + e && !(m as any).isInstancedMesh })
    const list = use.length ? use : target
    for (let k = 0; k < count; k++) {
      const m = list[k % list.length], a = m.geometry.attributes.position, n = Math.floor(((k * 0.618034) % 1) * a.count)
      this.rays.push(p.fromBufferAttribute(a as THREE.BufferAttribute, n).applyMatrix4(m.matrixWorld).clone())
    }
    this.total = this.rays.length; this.near = all.filter(m => !m.userData.batch && seen(m)); this.busy = true
  }
  /** The points the rays go to, in the world */ get aims(): readonly THREE.Vector3[] { return this.rays }
  /** Returns what is in the way once every ray is done. */
  step(ms: number): Set<THREE.Object3D> | null {
    const end = performance.now() + ms, dir = new THREE.Vector3()
    while (this.i < this.total) {
      const to = this.rays[this.i++]; dir.copy(to).sub(this.eye); const far = dir.length(); this.rc.set(this.eye, dir.normalize()); this.rc.near = 0.01; this.rc.far = far - 0.002
      const h: THREE.Intersection[] = []; for (const m of this.near) m.raycast(this.rc, h)
      h.sort((a, b) => a.distance - b.distance)
      const counted = new Set<THREE.Object3D>()
      for (const x of h) {
        if (this.own.has(x.object as THREE.Mesh)) break
        const g = partOf(x.object), key = g && !LARGE.has(g.userData.part) ? g : x.object
        if (!counted.has(key)) { counted.add(key); this.hits.set(key, (this.hits.get(key) ?? 0) + 1) }
      }
      if (counted.size) this.blocked++
      if (performance.now() > end) break
    }
    if (this.i < this.total) return null
    this.busy = false; this.clear = 1 - this.blocked / this.total
    if (this.blocked < this.total * this.few) return new Set() // plain enough to see as it is
    return new Set([...this.hits].filter(([, n]) => n >= 3).map(([o]) => o))
  }
}

/** What is lit: the picked part, or the one piece of it that was asked for. */
function seek(t: Target, root: THREE.Object3D, p: Shown | null): Found | null {
  const w = p?.piece; if (!w) return find(t, root)
  if (w.fix) { const f = find(t, root), at = FIXINGS.filter(x => w.fix!.includes(x.id)).map(x => x.at); return f && at.length ? { ...f, box: join(at.map(([x, y, z]): Box => [x - 0.01, y - 0.01, z - 0.01, x + 0.01, y + 0.01, z + 0.01])) } : f }
  const card = w.card ?? (typeof w.at === 'string' ? w.at : undefined), cut = w.cut ?? (typeof w.at === 'object' ? w.at : undefined)
  if (card) return find(TARGETS.get(card) ?? t, root)
  return cut || w.names ? find(t, root, { id: `${p!.card}/${p!.number}`, names: w.names, cut, part: w.part }) : find(t, root)
}
/** Never so close that one cannot tell where on the car it is. */
const roomy = (b: Box): Box => [0, 1, 2].reduce((o, k) => { const m = (b[k] as number + (b[k + 3] as number)) / 2, h = Math.max(0.07, ((b[k + 3] as number) - (b[k] as number)) / 2); o[k] = m - h; o[k + 3] = m + h; return o }, [...b] as number[]) as unknown as Box

/** Rings of a fixed size round the lit piece, one on each side of the car if there are two: some pieces are small, or inside others. */
function Rings({ found, root }: { found: () => Found | null; root: () => THREE.Object3D | null }) {
  const pts = useRef<THREE.Points>(null!), [g, m] = useMemo(() => [new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3)), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { size: { value: 44 } },
    vertexShader: 'uniform float size; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); gl_PointSize = size; }',
    fragmentShader: `void main() { float r = length( gl_PointCoord * 2.0 - 1.0 ), k = smoothstep( 0.98, 0.93, r ) * smoothstep( 0.68, 0.73, r ); if ( k < 0.02 ) discard; gl_FragColor = vec4( mix( vec3( 1.0 ), vec3( 1.0, 0.1, 0.014 ), smoothstep( 0.72, 0.76, r ) * smoothstep( 0.94, 0.9, r ) ), k );
      #include <colorspace_fragment>
    }` })] as const, [])
  useEffect(() => () => { g.dispose(); m.dispose() }, [g, m])
  useFrame(({ camera, size, viewport }) => {
    const p = useFound.getState().piece, f = found(), r = root(), on = !!p && !p.piece.fix && !p.piece.card && typeof p.piece.at !== 'string' && !!f && !!r; pts.current.visible = on; if (!on) return
    const boxes = (f.bits ?? f.meshes).map(x => boxOf(x, r)), mid = (b: Box) => (b[2] + b[5]) / 2, two = f.pair ? [boxes.filter(b => mid(b) > 0), boxes.filter(b => mid(b) <= 0)].filter(l => l.length) : [boxes], a = g.attributes.position as THREE.BufferAttribute; let n = 0
    for (const l of two) {
      const b = join(l), c = new THREE.Vector3((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, mid(b)), far = c.clone().applyMatrix4(r.matrixWorld).distanceTo(camera.position), wide = Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) / far * camera.projectionMatrix.elements[5] * size.height / 2
      if (wide < 60) a.setXYZ(n++, c.x, c.y, c.z) // a bigger one is seen without
    }
    g.setDrawRange(0, n); a.needsUpdate = true; m.uniforms.size.value = 44 * viewport.dpr
  })
  return <points ref={pts} geometry={g} material={m} frustumCulled={false} renderOrder={21} raycast={() => {}} visible={false} />
}

export function FindScene() {
  const { scene, camera, gl } = useThree(), setEvents = useThree(s => s.setEvents)
  const over = useRef<THREE.Group>(null!), tag = useRef<THREE.Group>(null!), wrap = useRef<THREE.Group>(null!)
  const S = useMemo(() => ({ painter: new Painter(), sight: new Sight(), root: null as THREE.Object3D | null, found: null as Found | null, id: null as string | null, dirty: true, n: 0, hid: new Map<string, Set<THREE.Mesh>>(), block: new Set<THREE.Object3D>(), eye: new THREE.Vector3(1e3, 0, 0), last: new THREE.Vector3(), still: 0, scanned: false, shot: 0, from: new THREE.Vector3(), far: 0,
    /** The flight that was asked for */ goal: null as { n: number; at: number; calm: number; eye: V3 | null; box: string } | null, /** Looks whether something can be seen from here */ peek: new Sight(), wait: 0, /** What was gone to: only for that things in the way are faded */ fade: null as string | null }), [])
  const piece = useFound(f => f.piece), part = useUI(u => { const t = current(u); return t && !t.id.startsWith('gb') && t.id !== 'body' ? t.name : null })
  const picked = piece ? piece.name : part
  /** Once there, the label's holder stays and is only emptied: taking it away while React is drawing logs an error */
  const named = useRef(false); if (picked) named.current = true

  useEffect(() => {
    setEvents({ filter: hits => drawn(hits, off) })
    const acts = useActs.subscribe(() => { S.dirty = true }), stop = useUI.subscribe((u, was) => {
      if (!u.selected && was.selected && u.solo !== 'auto') queueMicrotask(() => { if (!useUI.getState().selected) useUI.getState().set({ solo: 'auto' }) })
      if (u.selected !== was.selected || u.focus !== was.focus) {
        // gearbox pieces colour themselves and remember the material they had, so they must have their own back first
        if (u.selected) S.root?.traverse(o => { if (o.userData.part === u.selected) o.traverse(m => S.painter.lift(m as THREE.Mesh)) })
        // what has been faded stays so when the next part is tapped, or it would jump back in front of the finger
        S.found = null; if (!u.selected || S.block.size && [...S.block].some(o => o.userData.part === u.selected)) S.block = new Set(); S.scanned = false; S.sight.busy = S.peek.busy = false; S.wait = 0; S.fade = null; useFound.setState({ blockers: [] })
      }
      if (u.shot !== was.shot) { S.fade = current(u)?.id ?? null; S.block = new Set(); S.scanned = false }
      if (u.selected !== was.selected || u.focus !== was.focus || u.solo !== was.solo || u.hidden !== was.hidden || u.body !== was.body || u.casing !== was.casing || u.open !== was.open) { S.dirty = true; S.scanned = false }
    })
    const other = useFound.subscribe((f, was) => { if (f.piece !== was.piece) { S.found = null; S.dirty = true; S.scanned = false; S.sight.busy = false } })
    return () => { stop(); acts(); other(); S.painter.clear() }
  }, [S, setEvents])

  /** Decides how every mesh is drawn. */
  const decide = (u: UI, t: Target | null, root: THREE.Object3D) => {
    const want = new Map<THREE.Mesh, (was: Mat) => Mat>(), bits = S.found?.bits, own = new Set(bits ? [] : S.found?.meshes ?? []), kept = new Set(S.found?.meshes ?? []), one = useFound.getState().piece, bare = !!t && !one && u.solo === 'auto' && !!useActs.getState().list[t.id]?.some(a => a.bare?.())
    if (t && S.found && u.solo !== 'auto') for (const m of carMeshes(root)) {
      if (own.has(m)) continue
      const b = m.geometry.boundingSphere, big = (b?.radius ?? 1) * m.matrixWorld.getMaxScaleOnAxis() > 0.11
      want.set(m, () => (u.solo === 'ghost' && big && !m.userData.shade ? GHOST : NOTHING))
    }
    // what a small piece sits on stays, or nobody could tell where it is
    else if (!bare) for (const o of S.block) if (!bits || partOf(o)?.userData.part !== t?.part || (one && LARGE.has(t!.part))) o.traverse(m => { if ((m as THREE.Mesh).isMesh && !kept.has(m as THREE.Mesh)) want.set(m as THREE.Mesh, () => GHOST) })
    // what is mounted on a panel fades with it, or the number plate hangs in the air before the crash bar
    if (!bare && u.solo === 'auto') { const gone = new Set([...S.block].map(o => o.name).filter(Boolean)); if (gone.size) root.traverse(o => { if (gone.has(o.userData.on)) o.traverse(m => { if ((m as THREE.Mesh).isMesh && !kept.has(m as THREE.Mesh)) want.set(m as THREE.Mesh, () => GHOST) }) }) }
    for (const m of hiddenMeshes(u.hidden, TARGETS, root, S.hid)) want.set(m, () => NOTHING)
    // the whole bodyshell in orange would help nobody
    if (t && !bare && (one ? !one.piece.fix : t.id !== 'body' && !t.id.startsWith('gb'))) for (const m of own) if (!m.userData.cap) want.set(m, litAny)
    S.painter.paint(want)
    const gone = !!t && (u.hidden.includes(t.part) || u.hidden.includes(t.id)), shown = t && bits && !bare && !gone ? bits.filter(m => seen(m.userData.of)) : null
    const g = over.current, list = shown ? [...shown, ...shown] : t && !bare && (one ? !one.piece.fix : t.id !== 'body') ? [...own].filter(m => !(m as any).isInstancedMesh && seen(m)).slice(0, 90) : []
    while (g.children.length > list.length) g.remove(g.children[g.children.length - 1])
    list.forEach((m, i) => {
      let o = g.children[i] as THREE.Mesh
      if (!o) { o = new THREE.Mesh(m.geometry, THROUGH); o.matrixAutoUpdate = false; o.raycast = () => {}; o.renderOrder = 5; o.userData.solo = true; g.add(o) }
      o.morphTargetInfluences = m.morphTargetInfluences; o.morphTargetDictionary = m.morphTargetDictionary // the open door seal bends; three stops drawing without these
      o.geometry = m.geometry; o.userData.of = m.userData.of ?? m; o.material = shown && i < shown.length ? litOver(S.painter.before(m.userData.of) as THREE.Material) : THROUGH
    })
  }

  useFrame(() => {
    const now = performance.now(); S.n++
    const u = useUI.getState(), t = current(u)
    if (!S.root?.parent) S.root = carRoot(scene)
    const root = S.root; if (!root) return
    wrap.current.matrix.copy(root.matrixWorld); wrap.current.matrixWorldNeedsUpdate = true
    // parts are built in stages, so look again until it is there, and now and then for late pieces
    if (t && (!S.found || S.n % 30 === 0 || S.goal)) { const f = seek(t, root, useFound.getState().piece); if (f && (f.bits ?? f.meshes).length !== (S.found?.bits ?? S.found?.meshes ?? []).length) S.dirty = true; S.found = f
      if (useFound.getState().late === !!f) useFound.setState({ late: !f }) }
    if (S.dirty || (S.painter.size && S.n % 30 === 0)) { S.dirty = false; decide(u, t, root) }
    for (const o of over.current.children) { o.matrix.copy((o.userData.of as THREE.Mesh).matrixWorld); o.matrixWorldNeedsUpdate = true }

    // chosen by name: is it on screen, big enough and not covered? Then the view stays as it is
    const w = rig.want
    if (w && (w.id !== t?.id)) rig.want = null
    else if (w && t && ++S.wait > 3) { // by then the search has closed and the card is there
      const go = () => { S.peek.busy = false; w.go() }, stay = () => { rig.want = null; useFound.setState({ there: null }) }
      if (!S.found) go()
      else if (!S.peek.busy) S.peek.start(camera.position, S.found.bits ?? S.found.meshes, S.found.box, root, carMeshes(root).filter(m => ![m.material].flat().some(q => q.transparent || !q.visible || q.colorWrite === false)), false, S.found.meshes, 14)
      if (rig.want && S.peek.busy) {
        const el = gl.domElement, r = el.getBoundingClientRect(), v = new THREE.Vector3(), on = (p: THREE.Vector3) => { v.copy(p).project(camera); return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height, v.z] }
        const pts = S.peek.aims.map(on), edge = 24, open = pts.filter(([x, y, z]) => z < 1 && [[-edge, 0], [edge, 0], [0, -edge], [0, edge]].every(([i, j]) => document.elementFromPoint(x + i, y + j) === el)).length / pts.length, b = S.found!.box
        const c = [0, 1, 2, 3, 4, 5, 6, 7].map(k => on(new THREE.Vector3(b[k & 1 ? 3 : 0], b[k & 2 ? 4 : 1], b[k & 4 ? 5 : 2]).applyMatrix4(root.matrixWorld))), wide = Math.max(...c.map(q => q[0])) - Math.min(...c.map(q => q[0])), tall = Math.max(...c.map(q => q[1])) - Math.min(...c.map(q => q[1]))
        if (open < 0.85 || Math.max(wide, tall) < 60) go(); else if (S.peek.step(10)) { if (S.peek.clear >= 0.65) stay(); else go() }
      }
    }
    if (u.shot !== S.shot) { S.shot = u.shot; rig.touched = false; S.goal = { n: 0, at: now, calm: 0, eye: null, box: '' } }
    const box = S.found?.box ?? t?.box
    // one movement, to where the part was measured, so that pieces that arrive late change nothing. Only what hangs on a door or lid is followed while that swings
    const g = S.goal
    if (g && (rig.touched || !t)) S.goal = null
    else if (g && t && ++g.n > 2) { // the card is laid out by now
      const one = useFound.getState().piece, swings = !!S.found && !!panelOf(S.found.meshes[0]), b = one ? S.found && roomy(S.found.box) : swings ? S.found!.box : t.box ?? S.found?.box, key = b?.map(x => (x ?? 0).toFixed(3)).join() ?? ''
      if (b && key !== g.box) {
        const first = !g.eye; if (!g.eye) { rig.measure(); g.eye = camera.position.clone().applyMatrix4(root.matrixWorld.clone().invert()).toArray() }
        const p = poseFor(b, t.place, g.eye), w = (q: V3) => new THREE.Vector3(...q).applyMatrix4(root.matrixWorld).toArray() as V3
        rig.fly({ at: w(p.at), look: w(p.look), fov: p.fov }, first); g.box = key; g.calm = now; S.from.set(...w(p.at)); S.far = S.from.distanceTo(new THREE.Vector3(...w(p.look)))
      }
      if (g.eye && (!t.place.open?.length && !swings || now - g.calm > 500 || now - g.at > 3500)) S.goal = null
    }
    if (rig.touched && useUI.getState().shot === S.shot && useFound.getState().there && camera.position.distanceTo(S.from) > S.far * 0.6) useFound.setState({ there: null })
    if (box) tag.current.position.set((box[0] + box[3]) / 2, box[4] + 0.015, (box[2] + box[5]) / 2)

    if (camera.position.distanceTo(S.last) > 0.002) { S.last.copy(camera.position); S.still = now }
    // only for what was gone to: a part that was tapped can be seen already
    if (t && S.found && u.solo === 'auto' && t.id !== 'body' && S.fade === t.id) {
      if (!S.sight.busy && now - S.still > 200 && !S.goal && !rig.flying() && (!S.scanned || S.eye.distanceTo(camera.position) > 0.06)) { S.scanned = true; S.eye.copy(camera.position); S.sight.start(camera.position, S.found.bits ?? S.found.meshes, S.found.box, root, carMeshes(root), t.place.plain && !useFound.getState().piece, S.found.meshes) }
      const got = S.sight.busy ? S.sight.step(7) : null
      if (got) {
        S.block = got; S.dirty = true
        const names = [...new Set([...got].map(o => TARGETS.get(partOf(o)?.userData.part)).filter(x => x && x.id !== t.part && !LARGE.has(x.id)).map(x => (x!.id === 'tank' && (t.box?.[0] ?? 0) > 0.5 ? 'Fuel pipes' : x!.name)))] // the tank's pipes run up to the engine
        useFound.setState({ blockers: names })
      }
    }
  })
  useEffect(() => { (window as any).__find = { S, find, carRoot, TARGETS, scene, gl, camera } }, [S, scene, gl, camera])
  return (
    <>
      <group ref={over} />
      <group ref={wrap} matrixAutoUpdate={false}>
        <group ref={tag}>{named.current && <Html center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>{picked && <div className="tag" style={{ transform: 'translateY(-70%)' }}>{picked}</div>}</Html>}</group>
        <Fixings />
        <Rings found={() => S.found} root={() => S.root} />
      </group>
    </>
  )
}
