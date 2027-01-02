/** The fault finder on the car: one fuse or relay lit up, taps on single fuses, taps on wiring, and "Show me". The runs themselves are drawn by the wiring view. */
import { Html } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { built } from '../../perf/build'
import { onCar, sizeOnCar, SLOT, SLOTS, spaceOf } from '../../ui/fault/boxes'
import { called } from '../../ui/fault/model'
import { useFault } from '../../ui/fault/state'
import { useUI } from '../../store'
import type { Box, Place } from '../../ui/find/places'
import { pickWire, useWiring } from '../../ui/wiring/state'
import { poseFor } from '../find/frame'
import { carMeshes, carRoot, find, seen } from '../find/live'
import { TARGETS } from '../../ui/find/targets'
import type { Part } from '../../ui/fault/model'
import { rig } from '../find/rig'
import type { Line } from '../wiring/view/lines'

const ORANGE = '#ff5a1f', HAND = 0.15, FINGER = 22, ARM = 1.6
const FACE = new THREE.MeshBasicMaterial({ color: ORANGE, toneMapped: false }), THROUGH = new THREE.MeshBasicMaterial({ color: ORANGE, toneMapped: false, transparent: true, opacity: 0.35, depthTest: false, depthWrite: false })
const BALL = new THREE.SphereGeometry(1, 20, 14), FULL = new THREE.MeshBasicMaterial({ color: ORANGE, toneMapped: false, transparent: true, depthTest: false }), LIT = new THREE.MeshBasicMaterial({ color: ORANGE, toneMapped: false, transparent: true, opacity: 0.6, depthTest: false, depthWrite: false }), CUBE = new THREE.BoxGeometry(1, 1, 1), no = () => {}
let lines: Line[] | null = null
const load = () => built('wiringLines').then(l => { lines = l as Line[] })

function Mark({ id }: { id: string }) {
  const s = SLOT.get(id)!, size = sizeOnCar(s), at = onCar(s, 0.0005)
  return <group position={at}>
    <mesh geometry={CUBE} material={FACE} scale={size} raycast={no} /><mesh geometry={CUBE} material={THROUGH} scale={size.map(v => v + 0.004) as [number, number, number]} raycast={no} renderOrder={26} />
    <Html center zIndexRange={[5, 0]} pointerEvents="none" style={{ pointerEvents: 'none' }}><div className="tag" style={{ transform: 'translateY(-110%)' }}>{s.kind === 'fuse' ? called(s) : 'Relay'}</div></Html>
  </group>
}
/** A part lit up, on one side only if it has two; a box in its place where its shape cannot be told apart. */
const placeOf = (p: Part): Box => { if (p.at) { const [x, y, z] = p.at, s = p.side === 'left' ? -z : z, r = 0.014; return [x - r, y - r, s - r, x + r, y + r, s + r] as unknown as Box } const b = TARGETS.get(p.id)!.box!; return p.side === 'left' && b[2] > 0 ? [b[0], b[1], -b[5], b[3], b[4], -b[2]] : b }
function PartMark({ p, root }: { p: Part; root: THREE.Object3D }) {
  const g = useRef<THREE.Group>(null!), b = placeOf(p) as unknown as number[], at = [0, 1, 2].map(k => (b[k] + b[k + 3]) / 2) as [number, number, number], size = [0, 1, 2].map(k => b[k + 3] - b[k]) as [number, number, number]
  useEffect(() => {
    if (p.at) { const o = new THREE.Mesh(BALL, FULL); o.position.set(...at); o.scale.setScalar(0.014); o.raycast = no; o.renderOrder = 26; const h = g.current; h.add(o); return () => { h.clear() } }
    const got = find(TARGETS.get(p.id)!, root), inv = root.matrixWorld.clone().invert(), c = new THREE.Vector3(), sign = p.side === 'left' ? -1 : 1, group = g.current
    const l = (got?.bits ?? got?.meshes ?? []).filter(m => { if ((m as unknown as THREE.InstancedMesh).isInstancedMesh) return false; if (!p.side) return true; const q = new THREE.Box3().setFromObject(m).applyMatrix4(inv); return q.min.z * sign > 0 && q.max.z * sign > 0 && q.getCenter(c) })
    for (const m of l.slice(0, 40)) { const o = new THREE.Mesh(m.geometry, LIT); o.matrixAutoUpdate = false; o.matrix.copy(inv).multiply(m.matrixWorld); o.raycast = no; o.renderOrder = 26; group.add(o) }
    if (!l.length) { const o = new THREE.Mesh(CUBE, LIT); o.position.set(...at); o.scale.set(...size); o.raycast = no; o.renderOrder = 26; group.add(o) }
    return () => group.clear() as unknown as void
  }, [p, root]) // eslint-disable-line
  return <><group ref={g} /><group position={[at[0], b[4], at[2]]}><Html center zIndexRange={[5, 0]} pointerEvents="none" style={{ pointerEvents: 'none' }}><div className="tag" style={{ transform: 'translateY(-110%)' }}>{p.name ?? TARGETS.get(p.id)!.name}</div></Html></group></>
}
const box = (p: number[][]): Box => [0, 1, 2].map(k => Math.min(...p.map(v => v[k]))).concat([0, 1, 2].map(k => Math.max(...p.map(v => v[k])))) as unknown as Box
const points = (l: Line) => Array.from({ length: l.p.length / 3 }, (_, i) => l.p.slice(i * 3, i * 3 + 3))
/** The runs that pass within a hand's width of a point, nearest first. */
export function near(p: number[], all: Line[], most = HAND) {
  const far = new Map<string, number>()
  for (const l of all) { const q = points(l); for (let i = 1; i < q.length; i++) {
    const [a, b] = [q[i - 1], q[i]], ab = b.map((v, k) => v - a[k]), t = Math.min(1, Math.max(0, ab.reduce((s, v, k) => s + v * (p[k] - a[k]), 0) / (ab.reduce((s, v) => s + v * v, 0) || 1))), d = Math.hypot(...ab.map((v, k) => a[k] + v * t - p[k]))
    if (d < (far.get(l.id) ?? most)) far.set(l.id, d)
  } }
  return [...far].sort((a, b) => a[1] - b[1]).map(e => e[0])
}

export function FaultScene() {
  const { lit, part, box: which, cable, go, tap } = useFault(), { scene, camera, gl } = useThree(), wrap = useRef<THREE.Group>(null!), done = useRef(0), wait = useRef(0)
  const eye = useMemo(() => new THREE.Vector3(), [])
  useEffect(() => { void load() }, [])
  useEffect(() => { wait.current = 0; if (!go) done.current = 0 }, [go])
  useFrame(() => {
    const root = carRoot(scene); if (!root) return
    wrap.current.matrix.copy(root.matrixWorld); wrap.current.matrixWorldNeedsUpdate = true
    if (!go || done.current === go.n || ++wait.current < 4) return // by then the panel has its new size
    const to = go.to; let space: Box | null = null, place: Place = { area: 'outside', plain: true, from: [0.5, 0.75, 0.8] }
    if ('box' in to) { space = spaceOf(to.box); place = to.box === 'bonnet' ? { area: 'bay', plain: true, from: [0.45, 1, -0.03] } : { area: 'cabin', plain: true, from: [-1, 0.05, 0.05] } }
    else if ('part' in to) {
      const t = TARGETS.get(to.part.id)!; space = placeOf(to.part.at ? { ...to.part, at: undefined } : to.part) // the whole lamp in sight, not only its bulb
      place = /Bulb$/.test(t.id) ? { area: 'bay', plain: true, from: [0.35, 1, -0.25] } : t.place // the bulbs sit in the back of the lamp: from above, with the bonnet open
    } else if (lines) {
      const l = lines.filter(x => to.runs.includes(x.id)), plug = l.find(x => x.id === to.plug && x.at)
      if (plug) { const p = plug.at!; space = [p[0] - 0.07, p[1] - 0.07, p[2] - 0.07, p[0] + 0.07, p[1] + 0.07, p[2] + 0.07] } else if (l.length) space = box(l.flatMap(points))
      if (space && space[0] > 1) place = { area: 'bay', plain: true, from: [0.6, 1, 0.15] }; else if (space && space[3] < -1.2) place = { area: 'boot', plain: true, from: [-1, 0.6, 0.5] }
    } else return
    done.current = go.n; if (!space) return
    rig.measure(); eye.copy(camera.position).applyMatrix4(root.matrixWorld.clone().invert())
    const p = poseFor(space, place, 'box' in to || 'part' in to ? undefined : (eye.toArray() as [number, number, number])), t = Math.tan((p.fov * Math.PI) / 360), far = Math.hypot(...p.at.map((v, k) => v - p.look[k])),
      // a box fills the free part of the screen, so that the numbers on its fuses can be read
      near = 'box' in to ? Math.min(1, Math.max(to.box === 'cabin' ? 0.2 : 0.3, 0.1 / (t * rig.free.w * rig.aspect), 0.075 / (t * rig.free.h)) / far) : 1, w = (q: [number, number, number]) => new THREE.Vector3(...q).applyMatrix4(root.matrixWorld).toArray() as [number, number, number]
    rig.fly({ at: w(p.at.map((v, k) => p.look[k] + (v - p.look[k]) * near) as [number, number, number]), look: w(p.look), fov: p.fov }, true)
  })
  // a tap in the damaged cable part: on a line the wiring view picks it; anywhere else on the car, what runs near that place
  useEffect(() => {
    if (!cable) return
    const el = gl.domElement, rc = new THREE.Raycaster(); let down = [0, 0]
    const press = (e: PointerEvent) => { down = [e.clientX, e.clientY] }
    const click = (e: MouseEvent) => {
      if (e.target !== el || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return
      e.stopPropagation(); const root = carRoot(scene), before = useWiring.getState().picked, x = e.clientX, y = e.clientY
      setTimeout(() => {
        const now = useWiring.getState().picked; if (now && now !== before) { useFault.setState({ near: [now] }); return }
        if (!root || !lines) return
        const r = el.getBoundingClientRect(); rc.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), camera); rc.near = 0.01
        const h: THREE.Intersection[] = []; for (const m of carMeshes(root)) if (seen(m) && !m.userData.batch && ![m.material].flat().every(q => q.transparent || !q.visible)) m.raycast(rc, h)
        h.sort((a, b) => a.distance - b.distance); if (!h[0]) return
        const list = near(root.worldToLocal(h[0].point.clone()).toArray(), lines); pickWire(list[0] ?? null); useFault.setState({ near: list.length ? list : ['none'] })
      })
    }
    window.addEventListener('pointerdown', press, true); window.addEventListener('click', click, true)
    return () => { window.removeEventListener('pointerdown', press, true); window.removeEventListener('click', click, true) }
  }, [cable, gl, scene, camera])
  // a tap on the open box takes the nearest fuse or relay, seen from close by only; before the scene sees it
  const picks = !!tap
  useEffect(() => {
    if (!which || !picks) return
    const el = gl.domElement, v = new THREE.Vector3(); let down = [0, 0]
    const press = (e: PointerEvent) => { down = [e.clientX, e.clientY] }
    const click = (e: MouseEvent) => {
      if (e.target !== el || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5 || !useUI.getState().open[which === 'bonnet' ? 'bonnet' : 'FR']) return
      const r = el.getBoundingClientRect(); let best = '', most = FINGER
      for (const s of SLOTS) { if (s.box !== which) continue; v.set(...onCar(s)).applyMatrix4(wrap.current.matrixWorld); if (v.distanceTo(camera.position) > ARM) return; v.project(camera); const d = Math.hypot(((v.x + 1) / 2) * r.width + r.left - e.clientX, ((1 - v.y) / 2) * r.height + r.top - e.clientY); if (v.z < 1 && d < most) { most = d; best = s.key } }
      if (best) { e.stopPropagation(); useFault.getState().tap?.(best) }
    }
    window.addEventListener('pointerdown', press, true); window.addEventListener('click', click, true)
    return () => { window.removeEventListener('pointerdown', press, true); window.removeEventListener('click', click, true) }
  }, [which, picks, gl, camera])
  useEffect(() => { // for the picture scripts, like __wire
    ;(window as any).__slot = (key: string) => { const v = new THREE.Vector3(...onCar(SLOT.get(key)!)).applyMatrix4(wrap.current.matrixWorld).project(camera), r = gl.domElement.getBoundingClientRect(); return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height] }
  }, [camera, gl])
  return <group ref={wrap} matrixAutoUpdate={false}>{lit && SLOT.has(lit) && <Mark key={lit} id={lit} />}{part && TARGETS.get(part.id)?.box && carRoot(scene) && <PartMark key={part.id + part.side} p={part} root={carRoot(scene)!} />}</group>
}
