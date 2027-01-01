import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { fixing, route, stateAt, type Piece, type Stop, type V3 } from '../../data/takeoff'
import { shut, useUI, type Opening } from '../../store'
import { useFound } from '../../ui/find/actions'
import type { Box } from '../../ui/find/places'
import { useWiring } from '../../ui/wiring/state'
import { currentId, TARGETS } from '../../ui/find/targets'
import { HAS_WAY } from '../../data/takeoff/list'
import { closeTake } from '../../ui/takeoff/Entry'
import { workLight } from '../fx/worklight'
import { openJob, placeOf, useTake } from '../../ui/takeoff/state'
import { NOTHING, Painter } from '../find/FindScene'
import { boxOf, carRoot, find, join, panelOf } from '../find/live'
import { rig } from '../find/rig'
import { useGlove, type GloveStep } from '../interior/dash/glove'

const CALM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const ORANGE = new THREE.MeshBasicMaterial({ color: '#ff5a1f', toneMapped: false, depthTest: false, transparent: true })
const SHAFT = new THREE.CylinderGeometry(0.008, 0.008, 1, 12).translate(0, 0.5, 0), TIP = new THREE.ConeGeometry(0.024, 0.055, 18), UP = new THREE.Vector3(0, 1, 0)

/** The meshes that a piece names. */
function meshesOf(p: Piece, root: THREE.Object3D): THREE.Mesh[] {
  if (p.whole) { const l: THREE.Mesh[] = []; root.traverse(o => { if (o.name === p.whole && panelOf(o) === p.panel) o.traverse(m => { if ((m as THREE.Mesh).isMesh) l.push(m as THREE.Mesh) }) }); return l }
  const t = TARGETS.get(p.of), f = t && find(t, root); if (!f) return []
  const other = new Set((p.not ?? []).flatMap(id => find(TARGETS.get(id)!, root)?.meshes ?? []))
  return f.meshes.filter((m, i) => {
    if (other.has(m)) return false
    if (p.names && !p.names.includes(m.name)) return false
    if (p.skip?.includes(m.name)) return false
    if (p.nth && !p.nth.includes(i)) return false
    if (p.panel && panelOf(m) !== p.panel) return false
    const b = boxOf(m, root) as number[]
    if (p.side && (b[2] + b[5] > 0) !== (p.side === 'R')) return false
    return !p.in || p.in.some(r => [0, 1, 2].every(k => b[k] > r[k] - 0.01 && b[k + 3] < r[k + 3] + 0.01))
  })
}
/** What the open door did to things given for the shut one, in car axes. */
function swing(root: THREE.Object3D, door: string | undefined): THREE.Matrix4 | null {
  let m: THREE.Matrix4 | null = null
  if (door) root.traverse(o => { const inner = !m && o.userData.panel === door && o.children[0]?.children[0]; if (inner) { inner.updateWorldMatrix(true, false); m = root.matrixWorld.clone().invert().multiply(inner.matrixWorld) } })
  return m
}
const swungBox = (b: Box, m: THREE.Matrix4): Box => { const x = new THREE.Box3(new THREE.Vector3(b[0], b[1], b[2]), new THREE.Vector3(b[3], b[4], b[5])).applyMatrix4(m); return [...x.min.toArray(), ...x.max.toArray()] as Box }
const swungWay = (d: V3, m: THREE.Matrix4) => new THREE.Vector3(...d).transformDirection(m).toArray() as V3
/** Where to stand: along `from`, far enough to see the whole box in the space the panel leaves. */
export function poseAt(b: Box, from: V3, fov = 38) {
  const c: V3 = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2], n = Math.hypot(...from), r = Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) / 2
  const d = Math.max(0.4, (r * 1.02 + 0.06) / (Math.tan((fov * Math.PI) / 360) * Math.min(rig.free.h, rig.free.w * rig.aspect)))
  return { at: c.map((x, i) => x + (from[i] / n) * d) as V3, look: c, fov }
}
const markBox = (ids: string[]): Box => { const l = ids.map(i => fixing(i)!.at); return [0, 1, 2].map(k => Math.min(...l.map(a => a[k])) - 0.09).concat([0, 1, 2].map(k => Math.max(...l.map(a => a[k])) + 0.09)) as Box }
const boxFor = (s: Stop): Box => s.look ?? markBox(s.fix ?? [])

/** Shows the car as it is at a step: what is off is gone, the marks of this step are on, and what comes off slides out. */
export function TakeOff() {
  useEffect(() => { workLight('takeoff', true); return () => workLight('takeoff', false) }, [])
  const { scene } = useThree(), move = useRef<THREE.Group>(null!), arrow = useRef<THREE.Group>(null!)
  const S = useMemo(() => ({ painter: new Painter(), key: '', again: 0, n: 0, t: 0, still: [] as THREE.Mesh[], out: null as V3 | null, far: 0.3, way: 'off', ride: undefined as string | undefined, at: [0, 0, 0] as V3, fly: 0, count: -1 }), [])

  // take over the view, and give everything back at the end
  useEffect(() => {
    const { body, casing, explode, fixings, view, solo, open, hidden } = useUI.getState(), glove = useGlove.getState().step
    const mine = () => useUI.getState().set({ slice: null, body: 'solid', casing: 'solid', explode: 0, fixings: false, view: 'car', selected: null, focus: null, solo: 'auto', specs: false, before: null, hidden: [], open: shut })
    mine(); useWiring.setState({ on: false, picked: null }); let left = false
    const stop = useUI.subscribe((u, was) => {
      if (u.viewTick !== was.viewTick || u.mode !== was.mode || u.shot !== was.shot) { left = true; closeTake(); return }
      if (!u.selected) return
      // a tap on the car picks the job, but only while a part is being chosen
      const card = currentId(u)!; queueMicrotask(() => useUI.getState().set({ selected: null, focus: null }))
      if (useTake.getState().page === 'pick') { if (HAS_WAY[card]) openJob(HAS_WAY[card]); else useTake.setState({ hit: card }) }
    })
    return () => {
      stop(); S.painter.clear(); useFound.setState({ only: null, pinned: null, hover: null }); useGlove.getState().go(glove)
      if (left) useUI.getState().set({ fixings }); else { useUI.getState().set({ body, casing, explode, fixings, view, solo, open, hidden })}
    }
  }, [S])

  useFrame((_, dt) => {
    const root = carRoot(scene); if (!root) return
    const u = useTake.getState(), way = u.id ? route(u.id, u.way) : [], at = placeOf(u).at, stop = u.page === 'step' ? way.find(s => s.key === at) ?? way[0] : null, key = [u.page, u.id, u.way, stop?.key].join()
    const fresh = key !== S.key, all = u.id ? route(u.id, 'off') : [], last = all[all.length - 1]
    if (fresh || u.again !== S.again) { S.t = 0; S.again = u.again }
    if (fresh) {
      S.key = key; S.count = -1; S.way = u.way; if (stop) { S.fly = performance.now(); rig.touched = false }
      const now = u.id && u.page !== 'pick' ? stateAt(u.id, stop?.key ?? all[0].key) : { open: [] as Opening[], glove: 0 }
      // the job page shows the finished sight: the part in question, with what covers it open
      const open = u.page === 'job' ? stateAt(u.id!, last.key).open : now.open
      useUI.getState().set({ open: { ...shut, ...Object.fromEntries(open.map(o => [o, true])) } })
      useGlove.getState().go((stop ? (u.way === 'off' ? stop.glove ?? now.glove : now.glove) : u.page === 'job' && all.some(s => s.glove) ? 1 : 0) as GloveStep)
      useFound.setState({ only: stop?.fix ?? [], pinned: null, hover: null })
     
    }
    // The view turns only when a step is gone to, because the step needs it: never when a part is tapped, a job is opened or the mode is left.
    // It is asked for again for a moment, since the panel's height settles and the doors swing
    if (stop && (fresh || (performance.now() - S.fly < (stop.ride ? 2200 : 900) && !rig.touched))) {
      const w = (q: V3) => new THREE.Vector3(...q).applyMatrix4(root.matrixWorld).toArray() as V3, m = swing(root, stop.ride), p = m ? poseAt(swungBox(boxFor(stop), m), swungWay(stop.from, m), stop.fov) : poseAt(boxFor(stop), stop.from, stop.fov)
      rig.fly({ at: w(p.at), look: w(p.look), fov: p.fov }, fresh)
    }
    // pieces arrive in stages, so look again now and then
    if (fresh || S.n++ % 30 === 0) {
      const gone = stop ? stateAt(u.id!, stop.key).off.flatMap(p => meshesOf(p, root)) : [], mine = (stop?.off ?? []).flatMap(p => meshesOf(p, root)), want = new Map<THREE.Mesh, () => THREE.Material>()
      const names = new Set([...gone, ...mine].map(m => m.name).filter(Boolean)), on: THREE.Mesh[] = []
      if (names.size) root.traverse(o => { if (names.has(o.userData.on)) o.traverse(m => { if ((m as THREE.Mesh).isMesh) on.push(m as THREE.Mesh) }) })
      const moving = [...new Set([...mine, ...on.filter(m => mine.some(q => q.name && q.name === holder(m)))])].filter(m => !gone.includes(m)), away = [...new Set([...gone, ...on.filter(m => !moving.includes(m))])]
      for (const m of away) want.set(m, () => NOTHING)
      // while a piece slides, a copy is drawn and the piece itself is not: the joined drawing only follows a change of material
      const own = moving.map(m => S.painter.before(m)); for (const m of moving) want.set(m, () => NOTHING)
      S.painter.paint(want as Map<THREE.Mesh, (was: THREE.Material | THREE.Material[]) => THREE.Material | THREE.Material[]>)
      if (import.meta.env.DEV) (window as unknown as { __take?: unknown }).__take = { gone: away.length, moving: moving.map(m => m.name || m.parent?.name || '?'), asked: stop?.off?.map(p => `${p.of}:${meshesOf(p, root).length}`) }
      if (import.meta.env.DEV && moving.length && stop?.out) (window as unknown as { __sweep?: unknown }).__sweep = (o: V3 = stop.out!) => sweep(moving, (w => (w ? swungWay(o, w) : o))(swing(root, stop.ride)), S.far, root, away)
      const count = S.count !== moving.length
      if (count) {
        S.count = moving.length; S.still = moving; move.current.clear(); S.out = stop?.out && moving.length ? stop.out : null; S.ride = stop?.ride
        moving.forEach((m, i) => { if ((m as THREE.InstancedMesh).isInstancedMesh || 'getRenderTarget' in m) return; const c = new THREE.Mesh(m.geometry, own[i]); c.morphTargetInfluences = m.morphTargetInfluences; c.morphTargetDictionary = m.morphTargetDictionary; c.matrixAutoUpdate = false; c.raycast = () => {}; c.userData = { of: m, solo: true }; c.renderOrder = m.renderOrder; move.current.add(c) })
      }
      // on a door this is worked out again, since the door may still be swinging
      if (S.out && moving.length && (count || S.ride)) {
        const b = join(moving.map(m => boxOf(m, root))) as number[], sw = swing(root, stop?.ride), d = sw ? swungWay(S.out, sw) : S.out, half = [0, 1, 2].reduce((n, k) => n + (Math.abs(d[k]) * (b[k + 3] - b[k])) / 2, 0); S.far = Math.min(0.42, 0.14 + half); S.at = [0, 1, 2].map(k => (b[k] + b[k + 3]) / 2 + d[k] * half) as V3
      }
    }
    S.t = Math.min(1, S.t + (CALM ? 1 : dt / 1.8))
    // on a door the way out turns with it
    const ride = S.out && S.ride ? swing(root, S.ride) : null, out = S.out && ride ? swungWay(S.out, ride) : S.out
    const e = S.t * S.t * (3 - 2 * S.t), far = S.out ? S.far * (S.way === 'off' ? e : 1 - e) : 0, turn = new THREE.Quaternion().setFromRotationMatrix(root.matrixWorld), d = new THREE.Vector3(...(out ?? [0, 1, 0])).applyQuaternion(turn)
    for (const c of move.current.children) { const o = c.userData.of as THREE.Mesh; c.matrix.makeTranslation(d.x * far, d.y * far, d.z * far).multiply(o.matrixWorld); c.matrixWorldNeedsUpdate = true }
    const a = arrow.current; a.visible = !!S.out
    if (S.out) {
      const from = new THREE.Vector3(...S.at).applyMatrix4(root.matrixWorld), w = S.way === 'off' ? d : d.clone().negate(), len = 0.2
      from.addScaledVector(d, far + (S.way === 'off' ? 0.02 : len + 0.05)); a.position.copy(from); a.quaternion.setFromUnitVectors(UP, w)
      a.children[0].scale.set(1, len - 0.05, 1); a.children[1].position.y = len - 0.025
    }
  })
  return <><group ref={move} /><group ref={arrow} visible={false}><mesh geometry={SHAFT} material={ORANGE} renderOrder={30} raycast={() => {}} userData={{ solo: true }} /><mesh geometry={TIP} material={ORANGE} renderOrder={30} raycast={() => {}} userData={{ solo: true }} /></group></>
}
/** For checks: what stands in the way of a piece. Rays go from its points along its way out. */
function sweep(moving: THREE.Mesh[], out: V3, far: number, root: THREE.Object3D, away: THREE.Mesh[]) {
  const skip = new Set<THREE.Object3D>([...moving, ...away]), rest: THREE.Mesh[] = [], ray = new THREE.Raycaster(), v = new THREE.Vector3(), d = new THREE.Vector3(...out).normalize().transformDirection(root.matrixWorld), hit = new Map<string, number>(); let n = 0
  const zone = new THREE.Box3(); for (const m of moving) zone.expandByObject(m); zone.union(zone.clone().translate(d.clone().multiplyScalar(far)))
  root.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh && !skip.has(m) && !(m as THREE.InstancedMesh).isInstancedMesh && m.material !== NOTHING && new THREE.Box3().setFromObject(m).intersectsBox(zone)) rest.push(m) }); ray.far = far
  for (const m of moving) { const p = m.geometry.attributes.position, step = Math.max(1, Math.floor(p.count / 60)); for (let i = 0; i < p.count; i += step) { n++; ray.set(v.fromBufferAttribute(p as THREE.BufferAttribute, i).applyMatrix4(m.matrixWorld).addScaledVector(d, 0.012), d); const h = ray.intersectObjects(rest, false)[0]; if (h) { const b = boxOf(h.object as THREE.Mesh, root).slice(0, 6).map(x => (x as number).toFixed(2)).join(); let q: THREE.Object3D | null = h.object, who = ''; for (; q && who.length < 40; q = q.parent) if (q.name || q.userData.part) who += (q.name || q.userData.part) + '<'; const k = `${m.name || m.parent?.name || '?'} meets ${who || '?'} at y ${h.point.y.toFixed(1)} after ${h.distance.toFixed(1)} ${b}`; hit.set(k, (hit.get(k) ?? 0) + 1) } } }
  return { rays: n, hits: [...hit].sort((a, b) => b[1] - a[1]).slice(0, 8) }
}
const holder = (m: THREE.Object3D | null): string => { for (; m; m = m.parent) if (m.userData.on) return m.userData.on; return '' }
