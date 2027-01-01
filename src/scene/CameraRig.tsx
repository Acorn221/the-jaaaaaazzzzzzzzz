import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { vehicle } from '../sim/vehicle'
import { useUI, type View } from '../store'
import { useLocal } from '../ui/controls'
import { RebuildScene } from '../ui/rebuild/Entry'
import { TakeScene } from '../ui/takeoff/Entry'
import { WiringScene } from '../ui/wiring/Entry'
import { WrongScene } from '../ui/wrong/Entry'
import { FindScene } from './find/FindScene'
import { rig } from './find/rig'
import { CAR, back, edgeOf } from './find/fit'
import { between } from './find/flight'
import { surface } from './find/pick'
import './find/quick'
import { Nav } from './nav'
import { GROUND_Y } from './chassis/ride'

interface Shot { at: [number, number, number]; look: [number, number, number]; fov: number; fit: boolean }
const SHOTS: Record<View, Shot> = {
  car: { ...CAR, fit: true },
  engine: { at: [2.55, 1.0, 1.15], look: [1.37, 0.53, 0.06], fov: 32, fit: true },
  valves: { at: [1.98, 1.0, 0.61], look: [1.403, 0.66, 0.12], fov: 28, fit: true },
  gearbox: { at: [1.75, 0.95, -1.3], look: [1.31, 0.34, -0.22], fov: 32, fit: true },
  chassis: { at: [3.7, 0.75, 3.1], look: [0.1, 0.42, 0], fov: 34, fit: true },
  under: { at: [-1.5, -3.1, 1.9], look: [0.05, 0.3, 0], fov: 38, fit: true },
  cabin: { at: [-0.01, 1.18, 0.36], look: [0.26, 1.12, 0.35], fov: 62, fit: false },
  rear: { at: [-5.6, 1.9, 3.3], look: [-0.75, 0.9, 0], fov: 32, fit: true },
}
type V3 = [number, number, number]
const free = () => (window as any).__freecam === true
/** Sitting in the car and looking ahead, not at one part: a drag then turns the head. */
const seated = (eye: THREE.Vector3, look: THREE.Vector3) => eye.x > -1.5 && eye.x < 0.75 && Math.abs(eye.z) < 0.68 && eye.y > 0.45 && eye.y < 1.45 && eye.distanceTo(look) < 0.33

/** How much of the window panels cover, in pixels from the left, right, top and bottom. Panels say so with data-pane; "auto" is for one that lies along the bottom of an upright phone and at a side elsewhere. */
function room(w: number, h: number) {
  const o = [0, 0, 0, 0]
  document.querySelectorAll<HTMLElement>('[data-pane]').forEach(e => {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) return
    const k = e.dataset.pane === 'auto' ? edgeOf(r.left, r.width, w) : e.dataset.pane
    if (k === 'left') o[0] = Math.max(o[0], r.right); else if (k === 'right') o[1] = Math.max(o[1], w - r.left); else if (k === 'top') o[2] = Math.max(o[2], r.bottom); else o[3] = Math.max(o[3], h - r.top)
  })
  // a list that fills a phone's screen is about to close, so it does not count
  return o[2] + o[3] > h * 0.8 || o[0] + o[1] > w * 0.7 ? [0, 0, 0, 0] : o
}

export function CameraRig() {
  const camera = useThree(s => s.camera) as THREE.PerspectiveCamera, size = useThree(s => s.size), get = useThree(s => s.get), set = useThree(s => s.set)
  const nav = useMemo(() => {
    const ray = new THREE.Raycaster(), at = new THREE.Vector2()
    const n: Nav = new Nav(camera, {
      hit: (x, y) => {
        const { gl, scene } = get(), r = gl.domElement.getBoundingClientRect(); camera.updateMatrixWorld()
        ray.layers.mask = get().raycaster.layers.mask; ray.setFromCamera(at.set(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), camera)
        const h = surface(scene, ray), o = ray.ray.origin, down = ray.ray.direction.y < -1e-4 ? (GROUND_Y - o.y) / ray.ray.direction.y : -1
        // the floor counts as solid from above, whatever it is drawn with
        return down > 0 && down < 30 && !(h && h.distance < down) ? ray.ray.at(down, new THREE.Vector3()) : h && h.distance < 30 ? h.point : null
      },
      inside: () => seated(camera.position, n.target), ground: GROUND_Y,
      tap: e => { (get().internal as unknown as { initialClick: [number, number] }).initialClick = [e.offsetX, e.offsetY] }, // parts only take a click that did not move; what counts as moved is decided here
      start: () => { still.current = false; fly.current = null; rig.touched = true; rig.want = null },
    }); return n
  }, [camera, get]) // eslint-disable-line react-hooks/exhaustive-deps
  const c = useRef(nav); c.current = nav
  useLayoutEffect(() => { const was = get().controls; set({ controls: nav as unknown as THREE.EventDispatcher }); const off = nav.connect((get().events.connected ?? get().gl.domElement) as HTMLElement); return () => { off(); set({ controls: was }) } }, [nav, get, set])
  const tick = useUI(s => s.viewTick), mode = useUI(s => s.mode)
  useLayoutEffect(() => { nav.enabled = mode === 'workshop'; nav.settle() }, [nav, mode])
  /** The one movement under way: from a to b, looking from la to lb, with the middle of the picture going from oa to ob, or to the middle of the free space if that is null */
  const fly = useRef<{ t: number; a: V3; la: V3; b: V3; lb: V3; fa: number; fb: number; oa: [number, number]; ob: [number, number] | null } | null>(null)
  /** The picture keeps to the middle of the space the panels leave free only up to the first touch or key, just after the window has changed its width, and as part of a movement. A card that opens or closes must not push it. */
  const pane = useRef({ n: 0, o: [0, 0, 0, 0], x: 0, y: 0, until: Infinity, w: 0 })
  const chase = useRef({ yaw: 0, look: new THREE.Vector3(), snap: true, off: '' })

  /** The camera stands where a view put it, and nobody has moved it since. */
  const still = useRef(false)
  const start = (b: V3, lb: V3, fb: number, ob: [number, number] | null) => { c.current.settle(); fly.current = { t: 0, a: camera.position.toArray(), la: c.current.target.toArray(), b, lb, fa: camera.fov, fb, oa: [pane.current.x, pane.current.y], ob } }
  const aim = (v: View, now: boolean) => {
    still.current = true
    const s = SHOTS[v], look = new THREE.Vector3(...s.look), at = new THREE.Vector3(...s.at)
    // further back in a narrow window, and where a panel at the side leaves little width
    const [l, r] = room(size.width, size.height)
    if (s.fit) at.sub(look).multiplyScalar(back(size.width, size.height, l + r)).add(look)
    if (now) { camera.position.copy(at); camera.fov = s.fov; camera.updateProjectionMatrix(); c.current.settle(); c.current.target.copy(look); c.current.update(); return }
    start(at.toArray(), look.toArray(), s.fov, null)
  }
  useEffect(() => {
    rig.snapshot = () => [...camera.position.toArray(), ...c.current.target.toArray(), camera.fov]
    rig.offset = () => [pane.current.x, pane.current.y]; rig.flying = () => !!fly.current
    rig.fly = (p, fresh) => {
      if (free()) return
      still.current = false
      const m = fly.current
      if (m && !fresh) { m.b = p.at; m.lb = p.look; return }
      if (!fresh && camera.position.distanceTo(new THREE.Vector3(...p.at)) < 0.03) return
      start(p.at, p.look, p.fov, p.off ?? null)
    }
  }, [camera])
  useEffect(() => { if (!free()) aim(useUI.getState().view, true) }, []) // eslint-disable-line
  useEffect(() => { if (tick && mode === 'workshop' && !free()) aim(useUI.getState().view, false) }, [tick, mode]) // eslint-disable-line
  useEffect(() => {
    rig.measure = () => { const o = pane.current.o = room(size.width, size.height); rig.free = { w: 1 - (o[0] + o[1]) / size.width, h: 1 - (o[2] + o[3]) / size.height }; rig.aspect = size.width / size.height }
  }, [size.width, size.height])
  useEffect(() => {
    const rest = () => { pane.current.until = Math.min(pane.current.until, 0) }, on = ['pointerdown', 'keydown', 'wheel'] as const
    on.forEach(k => window.addEventListener(k, rest, { capture: true, passive: true })); const stop = useUI.subscribe((u, was) => { if (u.selected !== was.selected) rest() })
    return () => { on.forEach(k => window.removeEventListener(k, rest, { capture: true })); stop() }
  }, [])
  // turning a phone or resizing the window fits the view again, once the panels have found their new places. Not for the keyboard of a phone, and not while a part is picked
  useEffect(() => {
    const p = pane.current, wider = p.w !== size.width; if (p.w && wider) p.until = Math.max(p.until, performance.now() + 1200); p.w = size.width
    if (!still.current || free() || useUI.getState().mode !== 'workshop' || useUI.getState().selected || document.activeElement?.tagName === 'INPUT') return
    const id = setTimeout(() => { if (still.current && !fly.current) aim(useUI.getState().view, true) }, 120)
    return () => clearTimeout(id)
  }, [size.width, size.height]) // eslint-disable-line
  useEffect(() => { chase.current.snap = true; if (mode === 'drive') fly.current = null }, [mode])

  useFrame((_, dt) => {
    if (free()) { if (camera.view?.enabled) camera.clearViewOffset(); return }
    if (pane.current.n++ % 12 === 0) rig.measure()
    const [l, r, t, b] = pane.current.o, ease = Math.min(1, dt * 7), p = pane.current, m = mode === 'drive' ? null : fly.current, mx = (r - l) / 2, my = (b - t) / 2
    if (m) {
      m.t = Math.min(1, m.t + Math.min(dt, 1 / 30) / 1.1) // one slow picture must not make the flight leap
      const e = m.t < 0.5 ? 4 * m.t ** 3 : 1 - (-2 * m.t + 2) ** 3 / 2, q = between(m.a, m.la, m.b, m.lb, e), [ox, oy] = m.ob ?? [mx, my]
      camera.position.set(...q.at); c.current.target.set(...q.look); camera.fov = e === 1 ? m.fb : m.fa + (m.fb - m.fa) * e; camera.updateProjectionMatrix(); c.current.update()
      p.x = e === 1 ? ox : m.oa[0] + (ox - m.oa[0]) * e; p.y = e === 1 ? oy : m.oa[1] + (oy - m.oa[1]) * e
      if (m.t === 1) fly.current = null
    } else if (mode === 'workshop') c.current.step(dt)
    if (!m && (mode === 'drive' || performance.now() < p.until)) {
      p.x += (mx - p.x) * ease; p.y += (my - p.y) * ease
      if (Math.abs(mx - p.x) < 0.5) p.x = mx; if (Math.abs(my - p.y) < 0.5) p.y = my
    }
    const ox = Math.round(p.x), oy = Math.round(p.y)
    const off = [size.width, size.height, ox, oy].join()
    if (chase.current.off !== off) { chase.current.off = off; camera.setViewOffset(size.width, size.height, ox, oy, size.width, size.height) }

    if (mode === 'drive') {
      const k = chase.current, cam = useLocal.getState().cam, v = vehicle
      const f = new THREE.Vector3(Math.cos(v.yaw), 0, -Math.sin(v.yaw)), r = new THREE.Vector3(Math.sin(v.yaw), 0, Math.cos(v.yaw)), o = new THREE.Vector3(v.x, 0, v.z)
      const put = (p: THREE.Vector3, l: THREE.Vector3, fov: number) => {
        camera.position.copy(p); camera.lookAt(l); c.current.target.copy(l)
        if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix() }
      }
      if (cam === 'chase') {
        if (k.snap) k.yaw = v.yaw
        k.yaw += (v.yaw - k.yaw) * (1 - Math.exp(-dt * 3.2))
        const tall = Math.min(1.7, Math.max(1, 1.2 / (size.width / size.height))), dist = (5.7 + Math.min(1.6, Math.abs(v.v) * 0.05)) * tall
        const look = o.clone().addScaledVector(f, 0.5).setY(0.85)
        put(new THREE.Vector3(v.x - Math.cos(k.yaw) * dist, 1.95 * tall, v.z + Math.sin(k.yaw) * dist), look, 42)
      } else {
        const [x, y, z] = cam === 'cabin' ? [-0.01, 1.18, 0.36] : [1.12, 1.24, 0]
        const p = o.addScaledVector(f, x).addScaledVector(r, z); p.y = y + v.heave
        put(p, p.clone().addScaledVector(f, 5).setY(p.y - (cam === 'cabin' ? 0.45 : 0.3) + v.pitch * 5), 60)
      }
      k.snap = false
    }
  })
  return <><FindScene /><RebuildScene /><TakeScene /><WiringScene /><WrongScene /></>
}
