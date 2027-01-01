import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { DIRECTIONS, FASTENERS, LIMITS, SHAFTS, STEPS } from '../../data/rebuild'
import type { PartRef, Step } from '../../data/rebuild'
import { vehicle } from '../../sim/vehicle'
import { useUI, type UI } from '../../store'
import { useWanted } from '../../ui/rebuild/Entry'
import { ALL_PARTS, INSIDE, nameOf, SCENES } from '../../ui/rebuild/book'
import { faces, halfOf, inTurn, MANY, share, leaves, pointAt, standOf, type Path, type Stand, type V3 } from '../../ui/rebuild/logic'
import { useRebuild } from '../../ui/rebuild/state'
import { carRoot } from '../find/live'
import { rig } from '../find/rig'
import { building } from '../../perf/build'
import { DETENT_DIR, SWITCH_AXIS } from '../gearbox/face'
import { FORK_ANG } from '../gearbox/details'
import { SHIFT_N } from '../gearbox/trace'
import { board, useMarks, useScene, type Mark } from './marks'
import { along, joinBox, row, shift, travel, type Box, type Unit } from './place'
import { HELD_OPEN, Hold } from './rig3'
import { UNDRAWN } from './undrawn'

const UP3: V3 = [SHIFT_N[0], SHIFT_N[1], 0], SENSOR: V3 = [SWITCH_AXIS[0], SWITCH_AXIS[1], 0]
const DIR: Record<Path, V3> = {
  clutch: [0, 0, 1], outer: [0, 0, -1], lever: UP3, leverIn: [-UP3[0], -UP3[1], 0], arm: [-UP3[1], UP3[0], 0], top: [0, 1, 0], under: [0, -1, 0], detent: [Math.cos(DETENT_DIR), Math.sin(DETENT_DIR), 0], sensor: SENSOR, sensorIn: [-SENSOR[0], -SENSOR[1], 0],
  fork: [Math.cos(FORK_ANG), Math.sin(FORK_ANG), 0], pin: [0, 1, 0], sideA: [1, 0, 0], sideB: [-1, 0, 0], apart: [0, 0, 1],
}
/** Turn of the car that stands the gearbox on its clutch housing, puts that housing on top, or leaves it as it sits in the car. */
const STAND = Math.PI / 2, TURN: Record<Stand, number> = { car: 0, 'clutch down': STAND, 'clutch up': -STAND }
const ORANGE = '#ff5a1f', BLUE = '#1f5fd0'
const CALM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** What stays: one thin grey skin. veil.ts sees to it that only the nearest surface is drawn, so no inner edges show through. */
const ghost = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color('#77838f') } },
  vertexShader: 'varying vec3 n; void main() { n = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
  fragmentShader: `uniform vec3 c; varying vec3 n; void main() { float f = abs( normalize( n ).z ); gl_FragColor = vec4( c * ( 0.62 + 0.55 * f ), 0.36 );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
})
const warm = new WeakMap<THREE.Material, THREE.Material>()
/** The part in hand: its own metal, warmed. */
function hot(m: THREE.Material, strength: number) {
  if (!(m instanceof THREE.MeshStandardMaterial)) return m
  let g = warm.get(m) as THREE.MeshStandardMaterial | undefined
  if (!g) { g = m.clone(); g.emissive = new THREE.Color(ORANGE); g.emissiveMap = null; g.emissiveIntensity = strength; warm.set(m, g) }
  return g
}
const overlay = (color: string, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthFunc: THREE.AlwaysDepth, depthWrite: true, toneMapped: false, side: THREE.DoubleSide })
const INK = { move: overlay(ORANGE), face: overlay(BLUE), ring: overlay(BLUE, 0.42), weak: overlay('#7ea6e6', 0.75), weakRing: overlay('#7ea6e6', 0.25) }
const Y = new THREE.Vector3(0, 1, 0)
const SHAFT_GEO = new THREE.CylinderGeometry(0.0035, 0.0035, 1, 14).translate(0, 0.5, 0), HEAD_GEO = new THREE.ConeGeometry(0.0095, 0.02, 20).translate(0, 0.01, 0)
/** An arrow from `from` along `d`; not hidden by parts in front, and not something to tap. */
function arrow(d: V3, len: number, ink: THREE.Material, scale = 1) {
  const g = new THREE.Group(), a = new THREE.Mesh(SHAFT_GEO, ink), b = new THREE.Mesh(HEAD_GEO, ink)
  a.scale.set(scale, len - 0.018 * scale, scale); b.scale.setScalar(scale); b.position.y = len - 0.02 * scale
  for (const m of [a, b]) { m.renderOrder = 30; m.raycast = () => {}; m.userData.solo = true; m.frustumCulled = false; g.add(m) }
  g.quaternion.setFromUnitVectors(Y, new THREE.Vector3(...d).normalize()); return g
}
/** Slave cylinder, from the pipe end: what sits inside what. */
const SLAVE: PartRef[] = ['gbSlaveUnion', 'gbSlaveORing', 'gbRollPin', 'gbSlaveBody', 'gbSlaveSpring', 'gbSlaveCup', 'gbSlavePiston', 'gbSlaveBoot', 'gbPushRod']
/** Loose parts to look at, laid out in a column for each shaft they belong to. */
function spread(h: Hold, items: PartRef[], away: Map<PartRef, V3>) {
  const cols = SHAFTS.map(x => (x.items as PartRef[]).filter(p => items.includes(p) && h.box(p))).filter(c => c.length); if (cols.flat().length < items.length || cols.flat().some(p => p === 'gbMainshaft' || p === 'gbCountershaft' || p === 'gbShiftLever')) return
  const look = from([0, 0, 0], STAND, []), u = new THREE.Vector3(0, 0, -1).cross(new THREE.Vector3(...look)).normalize(), o = h.box(cols[0][0])!, x0 = (o[0] + o[3]) / 2, y0 = (o[1] + o[4]) / 2
  cols.forEach((c, k) => { const b = c.map(p => h.box(p)!), z = row(b, [0, 0, 1]); c.forEach((p, j) => away.set(p, [x0 + u.x * k * 0.14 - (b[j][0] + b[j][3]) / 2, y0 + u.y * k * 0.14 - (b[j][1] + b[j][4]) / 2, z[j]])) })
}
/** A seal sits in a hole of its own at the outside: it only has to clear that. */
const SEALS = new Set<PartRef>(['gbSealDiffL', 'gbSealDiffR'])
const mul = (d: V3, k: number): V3 => [d[0] * k, d[1] * k, d[2] * k]
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
/** Where to look from, in car axes: from above, on the side the parts are on, and never along a way they move. */
function from(side: V3, turn: number, ways: V3[]): V3 {
  const t = new THREE.Matrix4().makeRotationX(turn), back = t.clone().invert(), base = new THREE.Vector3(...side).applyMatrix4(t).setY(0), v = new THREE.Vector3(), best = new THREE.Vector3()
  if (base.length() < 0.03) base.set(0.85, 0, 0.5); base.normalize().applyAxisAngle(Y, 0.3); let top = -Infinity
  const w = ways.map(d => new THREE.Vector3(...d).applyMatrix4(t).normalize())
  for (let k = 0; k < 17; k++) { const n = k % 2 ? (k + 1) / 2 : -k / 2; v.copy(base).applyAxisAngle(Y, n * 0.35).setY(0.4).normalize(); const score = Math.min(0.85, ...w.map(d => Math.sqrt(1 - Math.min(1, d.dot(v) ** 2)))) - 0.045 * Math.abs(n); if (score > top + 1e-6) { top = score; best.copy(v) } }
  return best.applyMatrix4(back).toArray() as V3
}
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]

interface Plan { key: string; shown: Set<PartRef>; hot: Set<PartRef>; away: Map<PartRef, V3>; sense: 1 | -1 | 0; turn: number; view: Box; look: V3; marks: Mark[]; pins: { key: string; id: PartRef | null; at: V3 }[]; props: { o: THREE.Object3D; id: PartRef | null }[]; numbered: boolean; turn1: Map<PartRef, number>; many: boolean; quiet: boolean; /** Height of the stand, so that nothing of the picture goes below the floor. */ lift?: number }

export function Rebuild() {
  const { scene, camera, gl, size } = useThree(), draw = useRef<THREE.Group>(null!)
  const S = useMemo(() => ({ hold: null as Hold | null, plan: null as Plan | null, t: 0, wait: 0, turn: STAND, n: 0, dirty: true, fly: false, seen: 0, shot: '', sub: null as number | null, age: 0, whole: false, wide: 0, first: 0, turned: -1 }), [])

  // take over the view, and give everything back at the end
  useEffect(() => {
    const u = useUI.getState(), { body, casing, explode, hand, fixings, view, solo, open } = u, cam = rig.snapshot(), gear = vehicle.gear
    vehicle.shift(0)
    u.set({ slice: null, body: 'off', casing: 'solid', explode: HELD_OPEN, hand: true, fixings: false, view: 'gearbox', selected: null, focus: null, solo: 'auto', specs: false, before: null, hidden: [] })
    useRebuild.setState({ open: true, picked: null })
    const lots = (window as any).__batches, usual = !!lots?.full, fine = (on: boolean) => { if (lots) lots.full = on }; fine(true) // small teeth and grooves matter here, on phones too
    let moved = false // someone asked for another view meanwhile: leave what they asked for alone
    const stop = useUI.subscribe((n: UI, was: UI) => { if (n.selected !== null || n.viewTick !== was.viewTick || n.mode !== was.mode || n.shot !== was.shot) { moved = true; useWanted.setState({ on: false }) } })
    const free = useRebuild.subscribe((n, was) => { if (n.step !== was.step || n.tab !== was.tab || n.line !== was.line || n.limit !== was.limit || n.again !== was.again) { S.dirty = true; if (n.picked && n.picked === was.picked) useRebuild.setState({ picked: null }) } else if (n.solid !== was.solid || n.picked !== was.picked || n.sub !== was.sub || n.ticks !== was.ticks) S.seen = -1 })
    return () => {
      stop(); free(); fine(usual); S.hold?.release(); S.hold = null; S.plan = null; useMarks.setState({ list: [] }); useScene.setState({ ready: false, missing: [] }); useRebuild.setState({ open: false, picked: null })
      const now = useUI.getState()
      if (moved) now.set({ hand, fixings, ...(now.explode === HELD_OPEN ? { explode: 0 } : {}) })
      // the camera from before belongs to a window of another shape once the phone was turned: then the view is fitted afresh
      else if (S.wide !== S.first) now.set({ body, casing, explode, hand, fixings, view, solo, open, viewTick: now.viewTick + 1 })
      else { now.set({ body, casing, explode, hand, fixings, view, solo, open }); if (cam.length === 7) rig.fly({ at: [cam[0], cam[1], cam[2]], look: [cam[3], cam[4], cam[5]], fov: cam[6] }, true) }
      S.wide = S.first = 0; S.turned = -1
      if (gear) vehicle.shift(gear)
    }
  }, [S])

  // tap a part for its name. Taken before the car's own handlers see it
  useEffect(() => {
    const el = gl.domElement, ray = new THREE.Raycaster(), v = new THREE.Vector2(); let down = [0, 0]
    const press = (e: PointerEvent) => { down = [e.clientX, e.clientY] }
    const click = (e: MouseEvent) => {
      if (e.target !== el) return
      e.stopPropagation(); if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || !S.hold || !S.plan) return
      const r = el.getBoundingClientRect(); v.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); ray.setFromCamera(v, camera)
      const p = S.plan, clear = useRebuild.getState().solid || p.numbered
      useRebuild.setState({ picked: S.hold.pick(ray, id => p.hot.has(id)) ?? S.hold.pick(ray, id => p.shown.has(id) && (clear || (id !== 'transmissionHousing' && id !== 'clutchHousing'))) })
    }
    window.addEventListener('pointerdown', press, true); window.addEventListener('click', click, true)
    return () => { window.removeEventListener('pointerdown', press, true); window.removeEventListener('click', click, true) }
  }, [S, gl, camera])

  /** Everything about the picture of a step, or of a row of parts. */
  const make = (h: Hold): Plan | null => {
    const u = useRebuild.getState(), i = Math.max(0, STEPS.findIndex(s => s.id === u.step)), props: Plan['props'] = [], pins: Plan['pins'] = [], marks: Mark[] = []
    if (u.tab === 'line') {
      const all: PartRef[] = SHAFTS.find(s => s.id === u.line)!.items, ids = all.filter(id => h.box(id)), d: V3 = u.line === 'selector' ? DIR.lever : [0, 0, 1], b = ids.map(id => h.box(id)!), off = row(b, d), away = new Map(ids.map((id, k) => [id, mul(d, off[k])]))
      ids.forEach((id, k) => { marks.push({ key: id, text: String(all.indexOf(id) + 1), kind: 'number' }); pins.push({ key: id, id, at: h.spot(id)! }) })
      return { key: 'line' + u.line, shown: new Set(ids), hot: new Set(), away, sense: 1, turn: u.line === 'selector' ? 0 : STAND, view: joinBox(b.map((x, k) => shift(x, mul(d, off[k])))), look: u.line === 'selector' ? [0.35, 0.1, -0.9] : [0.9, 0.3, -0.15], marks, pins, props, numbered: true, turn1: new Map(), many: false, quiet: false }
    }
    const l = u.tab === 'measure' ? LIMITS.find(x => x.id === u.limit) : undefined
    if (l && l.parts.length) {
      const seen = l.parts.filter(id => h.box(id)), home = SHAFTS.find(x => (x.items as PartRef[]).includes(l.parts[0])); if (seen.length) return { key: 'limit' + l.id, shown: new Set([...(home?.items ?? []), ...l.parts]), hot: new Set([l.parts[0]]), away: new Map(), sense: 0, turn: STAND, view: h.box(l.parts[0])!.map((x, k) => x + (k < 3 ? -0.02 : 0.02)) as Box, look: from([0, 0, 0], STAND, []), marks, pins, props, numbered: false, turn1: new Map(), many: false, quiet: false }
    }
    const step: Step | undefined = STEPS[i], s = SCENES[i]; if (!step) return null
    const points = pointAt(step, s)
    const given = step.move?.way, small = new Set<unknown>(Object.values(FASTENERS).map(f => f.item).filter(Boolean)), units: (Unit & { path: Path })[] = []
    for (const ids of s.moves) {
      const have = ids.filter(id => h.box(id)); if (!have.length) continue
      const path = leaves(ids[0], step, s.sense)
      units.push({ ids, dir: DIR[path], box: joinBox(have.map(id => h.box(id)!)), path, loose: ids.length === 1 && (small.has(ids[0]) || SEALS.has(ids[0])) })
    }
    const going = new Set(units.flatMap(x => x.ids)), rest = [...s.shown].filter(id => !going.has(id)).map(id => h.box(id)).filter((b): b is Box => !!b), far = travel(units, rest).map(f => (units.length < MANY ? Math.min(f, 0.42) : f))
    h.apart = new Set(units.filter(x => x.path === 'apart').flatMap(x => x.ids))
    const away = new Map<PartRef, V3>(); units.forEach((x, k) => x.ids.forEach(id => away.set(id, mul(x.dir, far[k]))))
    if (step.trial && s.shown.has('gbSlaveCup')) { const l = SLAVE.filter(id => s.shown.has(id) && h.box(id)); row(l.map(id => h.box(id)!), [0, 0, 1]).forEach((o, k) => away.set(l[k], [0, 0, o])) }
    if (step.phase === 'inspection' && step.items.length > 7) spread(h, step.items, away)
    const seen = [...points].map(id => { const b = h.box(id); return b && s.sense === 0 && away.has(id) ? shift(b, away.get(id)!) : b }).filter((b): b is Box => !!b), swept = units.flatMap((x, k) => [x.box, shift(x.box, mul(x.dir, far[k])), ...(x.path === 'apart' ? [shift(x.box, mul(x.dir, -far[k]))] : [])])
    let view = joinBox([...(swept.length ? swept : seen.length ? seen : rest.length ? rest : [[-0.2 + 1.3, 0.2, -0.4, 1.5, 0.5, 0] as Box])])
    const whole = joinBox(rest.length ? [...rest, view] : [view]), turn = TURN[standOf(step, units[0]?.path ?? null, s.bench)]
    // enough of the rest round it to tell where it belongs, but no more
    const pad = s.bench === 'case' ? 0.035 : 0.02; view = view.map((x, k) => (k < 3 ? Math.max(whole[k] - 0.01, x - pad) : Math.min(whole[k] + 0.01, x + pad))) as Box
    const mid = (b: Box): V3 => [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2], look = from(sub(mid(view), mid(whole)), turn, units.length ? units.map(x => DIR[x.path]) : !s.aside && given && given !== 'out' ? [DIR[given]] : [])
    // off to both sides of the car: an arrow above each side, long enough to be seen from as far as that takes
    if (s.sense && units.some(x => x.path === 'apart')) for (const side of [1, -1]) {
      const c = mid(view), half = (view[5] - view[2]) / 2, len = half * 0.3, d: V3 = [0, 0, side * s.sense], o = arrow(d, len, INK.move, half * 2.2), z = c[2] + side * half * 0.62; o.position.set(c[0], view[4] + half * 0.12, z - (d[2] * len) / 2); props.push({ o, id: null })
      pins.push({ key: 'move' + side, id: null, at: [c[0], view[4] + half * 0.26, z] }); marks.push({ key: 'move' + side, text: s.sense > 0 ? 'Off' : 'On', kind: 'move' })
    }
    if (s.sense) for (const path of new Set(units.map(x => x.path))) {
      if (path === 'apart') continue
      const mine = units.map((x, j) => ({ x, f: far[j] })).filter(m => m.x.path === path), lead = mine[mine.length - 1], d = DIR[path], b = joinBox(mine.flatMap(m => [m.x.box, shift(m.x.box, mul(d, m.f))])), [lo, hi] = along(b, d), wide = Math.max(view[3] - view[0], view[4] - view[1], view[5] - view[2]), len = Math.min(Math.max(0.13, wide * 0.15), Math.max(0.045, lead.f * 0.6, wide * (units.some(x => x.path === 'apart') ? 0.15 : 0.09)))
      // beside the parts, on the right as seen from the camera
      const eye = new THREE.Vector3(...look), r = new THREE.Vector3(...d).cross(eye).normalize(), c = new THREE.Vector3(...mid(b)), reach = along(b, r.toArray() as V3)[1] - c.dot(r) + 0.016
      const from = c.clone().addScaledVector(r, reach).addScaledVector(new THREE.Vector3(...d), (lo + hi) / 2 - c.dot(new THREE.Vector3(...d)) - (len / 2) * s.sense), o = arrow(mul(d, s.sense), len, INK.move, Math.max(0.8 + Math.min(0.9, (hi - lo) * 1.6), wide * 1.2))
      o.position.copy(from); props.push({ o, id: null })
      const tip = from.addScaledVector(new THREE.Vector3(...d), -0.014 * s.sense); pins.push({ key: 'move' + path, id: null, at: tip.toArray() as V3 }); marks.push({ key: 'move' + path, text: s.sense > 0 ? 'Off' : 'On', kind: 'move' })
    }
    if (!s.sense && !s.aside && given && given !== 'out' && points.has('transmissionHousing')) { // the gearbox itself comes off or goes on
      const d = DIR[given], c = new THREE.Vector3(...mid(view)), o = arrow(d, 0.16, INK.move, 1.5); c.y = view[4] + 0.05; c.z -= d[2] * 0.08; o.position.copy(c); props.push({ o, id: null })
      c.z -= d[2] * 0.02; pins.push({ key: 'move', id: null, at: c.toArray() as V3 }); marks.push({ key: 'move', text: halfOf(step.phase) === 'down' ? 'Off' : 'On', kind: 'move' }); view[4] += 0.07
    }
    // many parts at once: each gets the number it has in the list
    const order = inTurn(s), many = order.length >= MANY, turn1 = new Map<PartRef, number>(); s.moves.forEach(u => u.forEach(id => turn1.set(id, order.indexOf(u[0]))))
    if (many) order.forEach((id, k) => { const at = h.spot(id); if (at) { marks.push({ key: id, text: String(k + 1), kind: 'number' }); pins.push({ key: id, id, at }) } })
    let n = 0; const told = faces(step, DIRECTIONS), quiet = many && told.length > 2
    for (const f of told) {
      // no arrow without a direction from the data, nor on a part whose modelled shape does not show that face yet: words only
      const words = f.points === 'unknown' ? 'Direction not known' : f.weak ? 'Copy the old part' : UNDRAWN.has(f.part) && f.points !== 'neighbour' ? `${f.face}: towards the ${f.points === 'outer' ? 'outer' : 'clutch'} end` : null
      if (words) { const b = h.box(f.part); if (b && s.shown.has(f.part)) { const c = mid(b), l = new THREE.Vector3(look[2], 0, -look[0]); if (turn) l.set(-look[1], look[0], 0).multiplyScalar(turn > 0 ? -1 : 1); l.normalize().multiplyScalar(-(b[3] - b[0]) / 2); pins.push({ key: f.id, id: f.part, at: add(c, l.toArray() as V3) }); marks.push({ key: f.id, text: words, kind: 'face', weak: true, left: true }) } continue }
      if ((f.points !== 'outer' && f.points !== 'clutch') || UNDRAWN.has(f.part)) continue
      const out = f.points === 'outer' ? -1 : 1, e = h.face(f.part, out as 1 | -1), b = h.box(f.part); if (!e || !b || !s.shown.has(f.part)) continue
      const c = mid(b), ring = new THREE.Mesh(new THREE.RingGeometry(e.inner, e.outer + 0.0008, 48), f.fromDrawing ? INK.weakRing : INK.ring); ring.position.set(c[0], c[1], e.z + out * 0.0006); ring.renderOrder = 29; ring.raycast = () => {}; ring.userData.solo = true
      const side = n++ % 2 ? -0.5 : 0.5, l = new THREE.Vector3(look[0], look[1], 0).normalize(), edge: V3 = [c[0] + l.x * e.outer * 0.8 + l.y * e.outer * side, c[1] + l.y * e.outer * 0.8 - l.x * e.outer * side, e.z], o = arrow([0, 0, out], 0.045, f.fromDrawing ? INK.weak : INK.face, f.fromDrawing ? 0.55 : 0.8); o.position.set(...edge)
      props.push({ o: ring, id: f.part }, { o, id: f.part }); pins.push({ key: f.id, id: f.part, at: add(edge, [0, 0, out * 0.045]) }); marks.push({ key: f.id, text: f.fromDrawing ? f.face + ' (from a drawing)' : f.face, kind: 'face', weak: f.fromDrawing })
    }
    // closed up, the housings hide what is in them; as ghosts it would only be a tangle
    const shut = !s.aside && s.bench === 'case' && s.shown.has('transmissionHousing') && !going.has('transmissionHousing'), shown = shut ? new Set([...s.shown].filter(p => !INSIDE.has(p) || points.has(p) || going.has(p))) : s.shown
    return { key: step.id, shown, hot: points, away, sense: s.sense, turn, view, look, marks, pins, props, numbered: false, turn1, many, quiet }
  }

  const aim = (p: Plan, h: Hold) => {
    const c = new THREE.Vector3((p.view[0] + p.view[3]) / 2, (p.view[1] + p.view[4]) / 2, (p.view[2] + p.view[5]) / 2), turn = new THREE.Matrix4().makeRotationX(p.turn), dir = new THREE.Vector3(...p.look).applyMatrix4(turn).normalize()
    const right = new THREE.Vector3().crossVectors(Y, dir).normalize(), up = new THREE.Vector3().crossVectors(dir, right), fov = 30, t = Math.tan((fov * Math.PI) / 360); let w = 0, hgt = 0, deep = 0
    const q = new THREE.Vector3(); for (let k = 0; k < 8; k++) { q.set(p.view[k & 1 ? 3 : 0], p.view[k & 2 ? 4 : 1], p.view[k & 4 ? 5 : 2]).sub(c).applyMatrix4(turn); w = Math.max(w, Math.abs(q.dot(right))); hgt = Math.max(hgt, Math.abs(q.dot(up))); deep = Math.max(deep, q.dot(dir)) }
    // room for the labels beside a row of parts
    const wide = Math.max(0.05, w) * (p.numbered ? 1.7 : p.many ? 1.55 : 1.3), tall = Math.max(0.05, hgt) * (p.numbered ? 1.08 : 1.22), far = Math.max(0.3, tall / (t * rig.free.h), wide / (t * rig.free.w * rig.aspect)) + deep * 0.6
    let low = Infinity; for (let k = 0; k < 8; k++) low = Math.min(low, q.set(p.view[k & 1 ? 3 : 0], p.view[k & 2 ? 4 : 1], p.view[k & 4 ? 5 : 2]).applyMatrix4(turn).y)
    p.lift = p.turn ? Math.max(LIFT(p.turn), 0.06 - low) : LIFT(0)
    c.applyMatrix4(turn).add(new THREE.Vector3(vehicle.x, p.lift, vehicle.z)); const at = c.clone().addScaledVector(dir, far)
    rig.fly({ at: at.toArray() as V3, look: c.toArray() as V3, fov }, true); void h
  }

  useFrame((_, dt) => {
    S.n++
    const root = S.hold?.root.parent ? S.hold.root : carRoot(scene); if (!root) return
    if (!S.hold || S.hold.root !== root) { S.hold = new Hold(root); S.dirty = true }
    const h = S.hold, u = useRebuild.getState()
    if (S.n < 4 || S.n % 20 === 0 || !h.count) { const was = h.count; h.scan(); if (h.count !== was) { S.dirty = true; S.shot = '' } S.seen = -1 }
    // the picture waits until every part has arrived; if some never do, it goes on without them after a while and says so
    S.age += Math.min(dt, 0.2)
    if (!S.whole) { if (S.n % 5) return; const lack = h.lacks(ALL_PARTS); if ((lack.length || building()) && !(h.count > 60 && S.age > 45)) return; S.whole = true; S.dirty = true; h.scan(); useScene.setState({ ready: true, missing: lack.map(nameOf) }) }
    if (S.dirty) {
      S.dirty = false; root.updateWorldMatrix(true, true) // the renderer brings these up to date only when it draws, and make() measures with them
      const was = S.plan, p = make(h); if (!p) return
      const fresh = !was || was.key !== p.key; S.plan = p; S.seen = -1
      if (fresh || u.again !== S.wait) { S.t = p.numbered || !p.sense ? 1 : p.sense < 0 ? 1 : 0; S.wait = u.again; S.fly = true }
      for (const x of was?.props ?? []) if ((x.o as THREE.Mesh).isMesh) (x.o as THREE.Mesh).geometry.dispose() // the rings are made for each step
      draw.current.clear(); for (const x of p.props) draw.current.add(x.o)
      useMarks.setState({ list: p.marks })
    }
    const p = S.plan; if (!p) return
    // a turned phone frames the step again, once CameraRig has measured the panel in its new place. The keyboard changes only the height
    if (S.wide !== size.width) { if (S.wide) S.turned = S.n + 14; else S.first = size.width; S.wide = size.width }
    if (S.turned > 0 && S.n >= S.turned) { S.turned = -1; S.fly = true }
    if (S.fly && S.n > 8) { S.fly = false; aim(p, h) }
    // the bench turns with the camera; then the part moves
    const k = 1 - Math.exp(-dt * 6), left = p.turn - S.turn; S.turn = Math.abs(left) < 0.002 || CALM ? p.turn : S.turn + left * k
    if (!p.numbered && p.sense && S.turn === p.turn && !(window as any).__still) S.t = Math.min(1, Math.max(0, S.t + (CALM ? 1 : dt / 1.6) * p.sense))
    root.rotation.x = S.turn; root.position.y = p.lift && p.turn ? p.lift * Math.min(1, Math.abs(S.turn / p.turn)) : LIFT(S.turn)
    const now = p.many ? u.sub : null; if (now !== S.sub) { S.sub = now; if (p.sense) S.t = p.sense < 0 ? 1 : 0; S.seen = -1 }
    const e = S.t * S.t * (3 - 2 * S.t), to = new Map<PartRef, V3>()
    for (const [id, o] of p.away) { const x = now === null ? e : share(p.turn1.get(id) ?? 0, now, e, p.sense); if (x > 0) to.set(id, x === 1 ? o : mul(o, x)) }
    h.move(to); h.at(to)
    if (S.seen !== S.n && S.seen < 0) {
      S.seen = S.n; h.show(p.shown)
      const line = u.tab === 'line', done = new Set(u.ticks)
      h.veil = ghost; h.paint((id, was) => (id === u.picked ? hot(was, 0.45) : line ? (done.has(u.line + ':' + id) ? ghost : null) : p.hot.has(id) && (u.picked && p.hot.has(u.picked) || (S.sub !== null && p.turn1.get(id) !== S.sub)) ? null : p.hot.has(id) ? hot(was, 0.3) : p.away.has(id) && p.sense ? null : u.solid || !p.hot.size ? null : ghost))
    }
    // with many parts at once, a face is marked only while its part has its turn or is lit up
    const alone = (id: PartRef) => u.picked === id || (S.sub !== null && !u.picked && p.turn1.get(id) === S.sub)
    if (p.quiet) for (const x of p.props) if (x.id) x.o.visible = alone(x.id)
    draw.current.matrix.copy(root.matrix); draw.current.matrixWorldNeedsUpdate = true
    for (const x of p.props) if (x.id) { const o = to.get(x.id) ?? [0, 0, 0]; x.o.userData.home ??= x.o.position.clone(); x.o.position.copy(x.o.userData.home).add(new THREE.Vector3(...o)) }
    if (board.put) {
      const at = new Map<string, [number, number] | null>(), v = new THREE.Vector3()
      for (const x of p.pins) { const o = x.id ? to.get(x.id) ?? [0, 0, 0] : [0, 0, 0]; v.set(x.at[0] + o[0], x.at[1] + o[1], x.at[2] + o[2]).applyMatrix4(root.matrix).project(camera); at.set(x.key, v.z > 1 || ((p.quiet || (p.many && size.width < 700)) && x.id && x.key !== x.id && !alone(x.id)) || (S.sub !== null && x.id && (p.turn1.get(x.id) ?? 0) > S.sub) ? null : [((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height]) }
      board.put(at, size.width, size.height)
    }
  }, -5)
  useEffect(() => { (window as any).__rebuild = { S, useRebuild, nameOf } ; return () => { delete (window as any).__rebuild } }, [S])
  return <group ref={draw} matrixAutoUpdate={false} />
}
/** Keeps the gearbox clear of the floor whichever way it stands. */
const LIFT = (turn: number) => (turn < 0 ? 0.62 * Math.min(1, -turn / STAND) : 0.12 * Math.min(1, turn / STAND))
