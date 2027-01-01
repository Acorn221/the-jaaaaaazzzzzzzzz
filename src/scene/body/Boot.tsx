import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { FIELDS, flange, normalAt, openingAt, tailX, toGeometry, type Panels } from '../../geo/body'
import { built } from '../../perf/build'
import { Stage } from '../../perf/stage'
import { input } from '../../sim/vehicle'
import { useUI } from '../../store'
import { useQuality } from '../fx/quality'
import { M } from '../mats'
import { Part } from '../Part'
import { HBadge, jazz } from './Badges'
import { LAMP } from './frit'
import { grommet, hingeBody, rib, STRUT, strutZ, TUBE } from './gate'
import { facing, lerp, loft, merge, normals, rbox, ss, strip, turn, type V3 } from './geom'
import { AXIS, SWING } from './hinges'
import { sideOn } from './lamps/side'
import { MARK } from './marks'
import { B } from './mats'
import { NumberPlate } from './Plate'
import { RearWiper } from './Wipers'

const stop = new THREE.MeshPhysicalMaterial({ color: '#30060a', roughness: 0.2, specularIntensity: 0.5, emissive: '#ff0a10', emissiveIntensity: 0, envMapIntensity: 0.35, side: THREE.DoubleSide })
const black = new THREE.MeshStandardMaterial({ color: '#0b0c0e', roughness: 0.7, side: THREE.DoubleSide }), sill = new THREE.MeshStandardMaterial({ color: '#17191c', roughness: 0.6, side: THREE.DoubleSide }), heater = new THREE.MeshStandardMaterial({ color: '#4a2a1c', roughness: 0.7 })
/** Bare painted steel, seen from both sides through its openings. */
const sealant = new THREE.MeshStandardMaterial({ color: '#070708', roughness: 0.85, side: THREE.DoubleSide }), pressing = M.paint.clone(), gateTrim = M.trim.clone(); pressing.side = gateTrim.side = THREE.DoubleSide
const plateLamp = new THREE.MeshStandardMaterial({ color: '#f1f1ec', roughness: 0.2, emissive: '#fff1d0', emissiveIntensity: 0 })

const GATE: ['gate'] = ['gate'] // loaded once the outside is up: with the lid shut only its return beside the glass can be seen. Phones wait until the lid opens
const SOLO = { solo: true } // simplified copies of this many-creased panel show as patches in its reflections
/** The lid's inner steel, latch, mounts and lower trim. */
function GateInside() {
  const g = use(built('gate'))
  return <>
    <mesh geometry={g.inner} material={pressing} castShadow receiveShadow userData={SOLO} /><mesh geometry={g.sealant} material={sealant} />
    <mesh geometry={g.mounts.plates} material={pressing} /><mesh geometry={g.mounts.bolts} material={M.steel} /><mesh geometry={g.mounts.rubber} material={M.rubber} />
    <mesh geometry={g.works.steel} material={M.steelDark} /><mesh geometry={g.works.black} material={M.blackPart} /><mesh geometry={g.works.alloy} material={M.steelDark} />
    <Part id="gateTrim" explode={[0.32, 0, 0]} label={[-1.72, 0.85, 0]}><mesh geometry={g.trim} material={gateTrim} /><mesh geometry={g.pocket} material={black} /></Part>
  </>
}
/** Shapes, for perf/pageBuilders.ts */
export function fittingShapes(p: Pick<Panels, 'tailgate' | 'licence'>) {
  const at = (y: number, z: number): V3 => [tailX(y, z), y, z], n = (y: number, z: number) => normalAt(...at(y, z))
  // the script ends 45 mm short of the panel edge (manual) and, on two facelift cars, its foot is 45 mm under the body line
  const line = MARK.bodyLine, py = line - 0.076, hy = line + 0.074, base = line - 0.043; let edge = 0.4; while (edge < 0.8 && FIELDS.tailgate(tailX(base, edge), base, edge) < 0) edge += 0.002
  const jz = edge - 0.045 - 0.075, jn = n(base + 0.012, jz)
  // the plate leans with the floor of its recess
  let floor = Infinity; const slope: number[] = []; for (const m of [p.tailgate, p.licence]) for (let k = 0; k < m.p.length; k += 3) if (Math.abs(m.p[k + 2]) < 0.02 && Math.abs(m.p[k + 1] - py) < 0.055) slope.push(m.p[k], m.p[k + 1])
  const mean = [0, 1].map(o => slope.filter((_, i) => i % 2 === o).reduce((a, v) => a + v, 0) / (slope.length / 2)); let xy = 0, yy = 0; for (let k = 0; k < slope.length; k += 2) { xy += (slope[k] - mean[0]) * (slope[k + 1] - mean[1]); yy += (slope[k + 1] - mean[1]) ** 2 }
  const lean = xy / yy; for (let k = 0; k < slope.length; k += 2) floor = Math.min(floor, slope[k] - lean * (slope[k + 1] - py))
  // high-level brake light: a dark tapered lens filling its window at the top of the glass, in a black housing
  const face = (o: number, d: number) => { const a = LAMP, q = (y: number, z: number): V3 => { const x = tailX(y, z), m = normalAt(x, y, z); return [x - m[0] * d, y - m[1] * d, z] }; return Array.from({ length: 7 }, (_, j) => Array.from({ length: 21 }, (_, i) => { const t = j / 6, w = lerp(a.w0, a.w1, t) + o; return q(lerp(a.y0 - o, a.y1 + o, t), (i / 10 - 1) * w) })) }
  const hood = face(0.007, 0.003), ends = (r: V3[][]) => [...r[0], ...r.slice(1, -1).map(q => q[20]), ...[...r[6]].reverse(), ...r.slice(1, -1).reverse().map(q => q[0])], deep = face(0.002, 0.04)
  const heat = Array.from({ length: 9 }, (_, k) => { const y = 1.333 - k * 0.0305; let w = 0.6; while (w > 0.2 && FIELDS.rearClear(tailX(y, w), y, w) > 0.004) w -= 0.004; const q = Array.from({ length: 25 }, (_, i): V3 => { const z = (i / 12 - 1) * w; return [tailX(y, z), y, z] }); return strip(q, normals(q), () => 0.0011, () => -0.003, () => -0.0026, 1) })
  const jet = at(MARK.rearGlass[1] - 0.034, -0.19)
  return {
    hem: toGeometry(flange(p.tailgate, 0.004, true)), seam: toGeometry(flange(p.licence, 0.006, true)),
    badge: { position: at(hy, 0), quaternion: facing([-1, n(hy, 0)[1], 0]).toArray() }, jazz: { position: [tailX(base, jz) + jn[0] * 0.0005, base, jz] as V3, quaternion: facing(jn).toArray() },
    plate: { position: [floor - 0.002, py, 0] as V3, quaternion: facing([-1, lean, 0]).toArray() }, heat: merge(heat), lens: loft(face(0, -0.0012), false), hood: merge([loft([ends(hood), ends(deep)]), loft(deep, false)]),
    jet: merge([new THREE.SphereGeometry(0.0115, 18, 12).scale(1.2, 0.8, 1).translate(...jet), rbox(0.012, 0.007, 0.008, 0.002).translate(jet[0] - 0.009, jet[1] - 0.002, jet[2])]),
    lamps: merge([-0.11, 0.11].map(z => rbox(0.012, 0.007, 0.05, 0.002).translate(tailX(line - 0.007, z) + 0.01, line - 0.0075, z))),
  }
}
/** Everything that swings with the tailgate. */
export function BootFittings() {
  const open = useUI(s => s.open.boot), taken = useUI(s => s.explode > 0 || s.body !== 'solid'), phone = useQuality(s => s.tier === 'phone')
  const g = use(built('bootParts')).fittings
  useFrame(() => { stop.emissiveIntensity = input.brake > 0.02 ? 5 : 0; plateLamp.emissiveIntensity = sideOn(useUI.getState()) ? 3 : 0 })
  return (
    <>
      <mesh geometry={g.hem} material={pressing} /><mesh geometry={g.seam} material={B.edge} />
      <Stage step={phone ? Infinity : 1} need={open || taken} shapes={GATE}><GateInside /></Stage>
      <HBadge open {...g.badge} />
      <group {...g.jazz}><mesh geometry={jazz.chrome} material={M.chrome} position={[0.075, 0, 0]} /><mesh geometry={jazz.edge} material={B.gap} position={[0.075, 0, 0]} /><mesh geometry={jazz.dot} material={B.dot} position={[0.075, 0, 0]} /></group>
      <NumberPlate rear {...g.plate} />
      <mesh geometry={g.lamps} material={plateLamp} />
      <mesh name="high-brake-light" geometry={g.lens} material={stop} /><mesh name="high-brake-light" geometry={g.hood} material={black} /><mesh geometry={g.heat} material={heater} /><mesh geometry={g.jet} material={M.dark} />
      <RearWiper />
    </>
  )
}

const tube = turn([[0, 0], [0.007, 0.004], [0.011, 0.012], [0.011, 0.21], [0.0055, 0.214]], 20), rod = turn([[0.005, -0.2], [0.005, 0]], 16), ball = new THREE.SphereGeometry(0.008, 16, 12)
/** Shapes, for perf/pageBuilders.ts */
export function bootParts(p: Pick<Panels, 'tailgate' | 'licence' | 'gate'>) {
  const { y } = STRUT, z = strutZ(), x = tailX(y, z), n = normalAt(x, y, z), d = STRUT.deep
  return { fittings: fittingShapes(p), sill: sillShapes(), marks: markShapes(p), joints: { pins: hingeBody(), brackets: strutBrackets(p), lid: TUBE.lid(), strut: [x - n[0] * d, y - n[1] * d, z - n[2] * d] as V3 } }
}
/** Gas struts, thick end on the body (manual). The body's ball joint was solved from four views in two photos of UK cars, to about 10 mm (30 mm along
    the car); it stands on a bracket outside the seal. Replacement struts are 414 mm long when open, with 160 mm of travel, a 22 mm body and a 10 mm rod: with this hinge and
    opening angle that puts the tailgate's bracket at y = 1.1. The manual's drawing, measured roughly, gives 1.13. */
export function Struts() {
  const body = useRef<(THREE.Group | null)[]>([]), gate = useRef<(THREE.Group | null)[]>([])
  const made = use(built('bootParts')).joints, s = useMemo(() => {
    return { a: new THREE.Vector3(...STRUT.body), b: new THREE.Vector3(...made.strut), h: new THREE.Vector3(...AXIS.boot), v: new THREE.Vector3(), w: new THREE.Vector3(), Z: new THREE.Vector3(0, 0, 1) }
  }, [])
  useFrame(() => {
    s.v.copy(s.b).sub(s.h).applyAxisAngle(s.Z, SWING.boot).add(s.h); s.w.copy(s.v).sub(s.a).normalize()
    for (const i of [0, 1]) {
      const m = i ? 1 : -1, t = body.current[i], r = gate.current[i]; if (!t || !r) continue
      s.w.z = Math.abs(s.w.z) * Math.sign(s.b.z - s.a.z) * m
      t.quaternion.setFromUnitVectors(s.Z, s.w); r.position.set(s.v.x, s.v.y, s.v.z * m); r.quaternion.copy(t.quaternion)
    }
  })
  const pins = made.pins
  return <><mesh geometry={pins} material={pressing} /><mesh geometry={made.brackets} material={M.blackPart} /><WiringTube />{[-1, 1].map((m, i) => (
    <group key={m}>
      <group ref={q => { body.current[i] = q }} position={[s.a.x, s.a.y, s.a.z * m]}><mesh geometry={tube} material={M.blackPart} castShadow name="strut" /><mesh geometry={ball} material={M.blackPart} /></group>
      <group ref={q => { gate.current[i] = q }}><mesh geometry={rod} material={M.steel} name="strut" /><mesh geometry={ball} material={M.blackPart} /></group>
    </group>
  ))}</>
}
const RIBS = 13, ribs = rib(), ring = grommet()
/** Ribbed rubber tube that carries the wiring to the lid. Its ribs spread out along a curve as the lid opens. */
function WiringTube() {
  const tube = useRef<THREE.InstancedMesh>(null!), end = useRef<THREE.Mesh>(null!)
  const lid = use(built('bootParts')).joints.lid, s = useMemo(() => {
    const V = () => new THREE.Vector3(), { p, n } = lid
    return { a: new THREE.Vector3(...TUBE.body), out: new THREE.Vector3(...TUBE.out), b: new THREE.Vector3(...p), n: new THREE.Vector3(...n), h: new THREE.Vector3(...AXIS.boot), Z: new THREE.Vector3(0, 0, 1), was: NaN, e: V(), m: V(), c: V(), d: V(), p: V(), t: V(), k: V(), q: new THREE.Quaternion(), M: new THREE.Matrix4(), base: facing(TUBE.out) }
  }, [])
  useFrame(() => {
    const w = SWING.boot; if (w === s.was) return; s.was = w
    s.e.copy(s.b).sub(s.h).applyAxisAngle(s.Z, w).add(s.h); s.m.copy(s.n).applyAxisAngle(s.Z, w)
    const l = s.e.distanceTo(s.a) * 0.45; s.c.copy(s.a).addScaledVector(s.out, l); s.d.copy(s.e).addScaledVector(s.m, l)
    const at = (u: number, v: THREE.Vector3) => { const o = 1 - u; return v.set(0, 0, 0).addScaledVector(s.a, o * o * o).addScaledVector(s.c, 3 * o * o * u).addScaledVector(s.d, 3 * o * u * u).addScaledVector(s.e, u * u * u) }
    for (let i = 0; i < RIBS; i++) { at(i / RIBS, s.p); at((i + 1) / RIBS, s.t).sub(s.p); const g = s.t.length(); s.q.setFromUnitVectors(s.Z, s.t.divideScalar(g)); tube.current.setMatrixAt(i, s.M.compose(s.p, s.q, s.k.set(1, 1, g))) }
    tube.current.instanceMatrix.needsUpdate = true; end.current.position.copy(s.e); end.current.quaternion.setFromUnitVectors(s.Z, s.m)
  })
  return <><instancedMesh ref={tube} args={[ribs, M.rubber, RIBS]} frustumCulled={false} /><mesh geometry={ring} material={M.rubber} position={s.a} quaternion={s.base} /><mesh ref={end} geometry={ring} material={M.rubber} /></>
}

/** Shapes, for perf/pageBuilders.ts */
export function sillShapes() {
  const W = 0.352, base = 0.597, e = 0.01
  const rear = (t: number): V3 => { const p = openingAt(t), q = openingAt(t + e), l = Math.hypot(q[1] - p[1], q[2] - p[2]); return [p[0] + 0.012, p[1] + (0.028 * (q[2] - p[2])) / l, p[2] - (0.028 * (q[1] - p[1])) / l] }
  const at = (z: number): V3 => { let a = -Math.PI / 2, b = -0.3; for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if (rear(m)[2] < Math.abs(z)) a = m; else b = m } const p = rear(a); return [p[0], p[1], z] }
  const tuck = [W + 0.0004, W + 0.008] // the ends dip 2 to 7 mm, under the corner mouldings (EST)
  const zs = [...new Set([...Array.from({ length: 41 }, (_, i) => (i / 20 - 1) * W), ...tuck.flatMap(v => [v, -v]), ...[0.031, 0.036, 0.0373, 0.0385, 0.0397, 0.041, 0.048, 0.101, 0.105, 0.109, 0.113, 0.117, 0.121, 0.125].flatMap(v => [v, -v])])].sort((a, b) => a - b)
  const floor = base + 0.01
  const rows = zs.map(z => {
    const a = Math.abs(z), under = a > W + 1e-6 ? 0.002 + (a - W) * 0.6 : 0, [x0, y0] = at(z), x = x0 - under, y = y0 - under, foot = base - 0.019 + 0.04 * ss(0.1, 0.3, a), flat = ss(0.103, 0.123, a), low = Math.min(y, floor + 0.001)
    return ([[0, foot], [0, 0], [0.005, 0.0045], [0.013, 0.007], [0.026, 0.007], [0.04, 0.007], [0.047, 0.007], [0.0515, 0.007], [0.056, 0.0045], [0.06, foot]] as const).map(([u, v], i, all): V3 => {
      const k = Math.min(1, u / 0.047), q = z + Math.sign(z) * (0.0055 - 0.011 * k) * ss(0.02, 0.031, a) * ss(0.1, 0.048, a) // columns follow the well's slanting sides
      if (i === 0 || i === all.length - 1) return [x + u, v, q]
      const ramp = lerp(low, y + v, k), top = lerp(ramp, y + v, flat) // the well narrows forwards: 44 mm either side at the back, 33 at the front
      const well = ss(0.041, 0.036, a) * ss(0.0515, 0.047, u)
      return [x + u, lerp(top, Math.min(top, floor), well), q]
    })
  })
  const ribs = [-1, 1].flatMap(m => Array.from({ length: 10 }, (_, i) => { const [x, y, z] = at(m * (0.138 + i * 0.021)); return rbox(0.032, 0.0016, 0.0022, 0.0004).translate(x + 0.0315, y + 0.0075, z) }))
  const hook = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -0.006], [0, 0.026], [0.008, 0.036], [0.026, 0.036], [0.034, 0.026], [0.034, -0.006]].map(([u, v]) => new THREE.Vector3(-1.797 + u, base + v, 0)), false, 'catmullrom', 0.2), 40, 0.0042, 12)
  const trim = toCreasedNormals(loft(rows, false), 0.7)
  return { lip: merge([trim, ...ribs]), striker: merge([hook, rbox(0.046, 0.0016, 0.013, 0.0007).translate(-1.78, base + 0.011, 0)]) }
}
/** Black sill trim along the bottom of the opening, with a well for the striker. PHOTO (three 2008 cars): the forward edge runs level past
    the well, and the ribbed top gives way to a ramp that falls backwards to the well's floor, so the well's sides are wedges. Its joints with the side trims, 0.352 m either side, and the
    striker were solved from two photos of 2008 cars; it follows the opening's edge, 28 mm in from it and 12 mm forward, to clear the seal. */
export function LoadLip() {
  const g = use(built('bootParts')).sill
  return <><mesh geometry={g.lip} material={sill} castShadow /><mesh geometry={g.striker} material={M.steel} /></>
}

const washer = new THREE.MeshStandardMaterial({ color: '#9b9fa3', roughness: 0.45, metalness: 0.6 }), worn = new THREE.MeshStandardMaterial({ color: '#cfd4d3', roughness: 0.7 })
/** The painted channel round the opening, to stand parts on: first point met from behind at a height and width. */
function channel(p: Pick<Panels, 'gate'>) {
  const steel = toGeometry(p.gate), mesh = new THREE.Mesh(steel, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), ray = new THREE.Raycaster()
  return { steel, hit: (y: number, z: number): THREE.Vector3 | undefined => { ray.set(new THREE.Vector3(-3, y, z), new THREE.Vector3(1, 0, 0)); return ray.intersectObject(mesh)[0]?.point } }
}
/** Bracket for the strut's ball, bolted to the channel outside the seal. PHOTO (two UK cars, lid up): a flat black arm with its bolt up and inwards from the ball, about 60 mm away. EST: width, thickness, bend. */
function strutBrackets(p: Pick<Panels, 'gate'>) {
  const { hit, steel } = channel(p), [bx, by, bz] = STRUT.body, a = hit(1.364, 0.431), b = hit(1.351, 0.452), c = hit(1.356, 0.445); steel.dispose()
  if (!a || !b || !c) return new THREE.BufferGeometry()
  const ball = new THREE.Vector3(bx, by, bz), n = new THREE.Vector3(-0.85, 0.46, 0.24).normalize(), end = ball.clone().addScaledVector(n, -0.012), u = end.clone().sub(a).normalize(), side = new THREE.Vector3().crossVectors(n, u).normalize(), up = new THREE.Vector3().crossVectors(u, side).normalize()
  const out = a.clone().addScaledVector(u, -0.011), rows = [[out, 0.007], [a, 0.0105], [b.clone().addScaledVector(up, 0.003), 0.0105], [end, 0.008], [end.clone().addScaledVector(u, 0.009), 0.005]] as const
  const arm = loft(rows.map(([q, w]) => ([[-w, 0.001], [w, 0.001], [w, 0.004], [-w, 0.004]] as const).map(([k, h]): V3 => q.clone().addScaledVector(side, k).addScaledVector(up, h).toArray() as V3)), true).toNonIndexed(); arm.computeVertexNormals()
  const stud = new THREE.CylinderGeometry(0.0045, 0.0045, 0.014, 14).rotateX(Math.PI / 2).applyQuaternion(facing(n.toArray() as V3)).translate(...end.clone().addScaledVector(n, 0.006).toArray() as V3)
  const bolt = turn([[0, 0.0065], [0.0052, 0.006], [0.006, 0.0048], [0.0062, 0.002], [0.0092, 0.0012], [0.0092, 0]].reverse() as [number, number][], 18).applyQuaternion(facing(up.toArray() as V3)).translate(...a.clone().addScaledVector(up, 0.004).toArray() as V3)
  const one = merge([arm, stud, bolt]), two = one.clone().scale(1, 1, -1), at = Object.values(two.attributes) as THREE.BufferAttribute[]
  for (const v of at) for (let i = 0; i < v.count; i += 3) for (let k = 0; k < v.itemSize; k++) { const q = v.getComponent(i, k); v.setComponent(i, k, v.getComponent(i + 2, k)); v.setComponent(i + 2, k, q) } // mirrored: turn the triangles round
  return merge([one, two])
}
/** Shapes, for perf/pageBuilders.ts */
export function markShapes(p: Pick<Panels, 'gate'>) {
  const { hit, steel } = channel(p)
  const on = (o: THREE.BufferGeometry, y: number, z: number) => { // stands on the plane through three points round its middle
    const e = 0.006, c = hit(y, z), a = hit(y + e, z), b = hit(y - e, z - e), d = hit(y - e, z + e); if (!c || !a || !b || !d) return o.scale(0, 0, 0)
    const n = b.clone().sub(a).cross(d.clone().sub(a)).normalize(); if (n.x > 0) n.negate()
    return o.applyQuaternion(facing([n.x, n.y, n.z])).translate(c.x + n.x * 0.0004, c.y + n.y * 0.0004, c.z + n.z * 0.0004)
  }
  const both = (o: () => THREE.BufferGeometry, y: number, z: number) => [-1, 1].map(s => on(o(), y, s * z))
  const out = {
    washers: merge(both(() => turn([[0.0076, 0], [0.0075, 0.001], [0.0066, 0.0019], [0.0046, 0.0016], [0.0032, 0.0004]], 28), 0.742, 0.49)),
    sockets: merge(both(() => turn([[0.0033, 0.0005], [0, 0.0005]], 20), 0.742, 0.49)),
    seats: merge(both(() => turn([[0.014, 0], [0.0125, 0.0014], [0.0106, 0.0014], [0.0095, 0.0006]], 32), 0.985, 0.582)), pads: merge(both(() => turn([[0.0097, 0.0008], [0, 0.0009]], 28), 0.985, 0.582)),
  }
  steel.dispose(); return out
}
/** Fixings on the painted channel round the boot opening, found on its surface. PHOTO (two UK cars, lid up): a screw in a dished washer at each upper corner
    of the bumper, and by the top of each tail lamp a round seat pressed into the body, its middle worn pale where the lid's cushion lands. Sizes from those photos, about 3 mm. */
export function BootMarks() {
  const g = use(built('bootParts')).marks
  return <><mesh geometry={g.washers} material={washer} /><mesh geometry={g.sockets} material={black} /><mesh geometry={g.seats} material={pressing} /><mesh geometry={g.pads} material={worn} /></>
}
