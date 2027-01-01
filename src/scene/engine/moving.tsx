/** Everything that turns, slides or burns inside the engine. */
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { ENGINE } from '../../data/spec'
import { bar, box, circle, cyl, ext, fin, lathe, poly, type V2, type V3 } from '../../geo/mech'
import { DEG, FIRE_AT, LIFT, ROLLER, TDC, THROW, VG, camProfile, cycleOf, exhaustLift, intakeLift, mod, pistonY, flameRadius, rockerAngle, rodAngle, sparkTiming } from '../../sim/kinematics'
import { vehicle } from '../../sim/vehicle'
import { useUI } from '../../store'
import { M } from '../mats'
import { Part } from '../Part'
import { Coils, SparkPlugs } from './bolton'
import { GROOVE, NOSE, arcZ, nosePath, ringGeo, sector } from './internalShapes'
import { CHAINING, chainCounter, fixedGuide, links, pinAt, sprockets, tensioner } from './chain'
import { BOWL, VALVE_Z, crownAt } from './chamber'
import { CX, CZ, DK, OX, PLUG } from './dims'
import { GAP, gasGeometry, gasMaterial } from './flame'

const mm = 0.001, R = 40, L = ENGINE.rod * 1000
const CAMY = DK + VG.cam[1] * 1000, SHY = DK + VG.shaft[1] * 1000
const MR = ENGINE.mainJournalD * 500, PR = ENGINE.rodJournalD * 500

const PI3 = Math.PI / 3
/** Journal size codes stamped on the first web, as drawn in the manual. */
function stampTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 220; const x = c.getContext('2d')!
  x.font = 'bold 84px monospace'; x.textAlign = 'center'; x.fillStyle = '#14171a'; x.fillText('2 2 2 2 2', 256, 88); x.fillText('A A A A \u2190', 262, 190)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
function crankGeo() {
  // The bore in the rear flange takes the tip of the gearbox's input shaft, which ends at z -168. Its size is judged: 2 mm of air round the tip and at its end [E]
  const ring = (r: number): V2[] => Array.from({ length: 64 }, (_, i) => [r * Math.cos((i / 32) * Math.PI), r * Math.sin((i / 32) * Math.PI)])
  // outline scaled from the crank end view in the manual's bearing page (4.7 px/mm on the 40 mm throw) [M]
  const half: V2[] = [[0, 61.7], [13, 59], [23, 51.5], [31, 37], [34.7, 18.7], [33.6, 4], [30.4, -13], [35.3, -22], [46, -26.5], [49.6, -34], [46, -42], [33, -52.8], [16, -60], [0, -62]]
  const pts = [...half, ...half.slice(1, -1).reverse().map(([x, y]): V2 => [-x, y])].map(p => new THREE.Vector2(...p))
  const webShape = new THREE.Shape(new THREE.SplineCurve([...pts, pts[0]]).getPoints(120).slice(0, -1))
  const journals = [], webs = [], holes = [], disc = (a: V3, b: V3, r = 2.4) => bar(a, b, r, r, 18)
  for (let i = 0; i < 4; i++) {
    const up = THROW[i] === 0
    for (const s of [-1, 1]) { const w = ext(webShape, -6.3, 6.3, 1.4); if (!up) w.rotateZ(Math.PI); webs.push(w.translate(0, 0, CZ[i] + s * 16.6), box(9, 30, 3, [0, up ? 43 : -43, CZ[i] + s * 22.6]), (() => { const e = Math.abs(CZ[i] + s * 25.4) > 140; return cyl(29, e ? 2.7 : 5, 'z', [0, 0, CZ[i] + s * (e ? 24.25 : 25.4)], 29, 44) })() /* shoulder beside the bearing, thinner at the two end ones */) }
    const y0 = up ? 1 : -1; holes.push(disc([0, y0 * (R + PR - 1), CZ[i]], [0, y0 * (R + PR + 0.05), CZ[i]]))
    journals.push(cyl(PR, 22, 'z', [0, up ? R : -R, CZ[i]], PR, 40))
  }
  for (const z of [-80, 0, 80]) journals.push(cyl(MR - 0.05, 35, 'z', [0, 0, z], MR - 0.05, 40))
  journals.push(cyl(MR - 0.05, 27, 'z', [0, 0, 156.5]), ext(poly(nosePath()), 169.5, 181), cyl(NOSE.flat - 0.2, 59, 'z', [0, 0, 209.5]), cyl(MR - 0.05, 24.5, 'z', [0, 0, -153.25]), ext(poly(ring(MR - 0.05), [circle(0, 0, 9.5)]), -171, -165.5), ext(poly(ring(33), [circle(0, 0, 9.5)]), -171.9, -166.9))
  for (const z of [158, 80, 0, -80, -158]) holes.push(disc([MR - 1, 0, z], [MR + 0.02, 0, z]))
  for (let i = 0; i < 6; i++) holes.push(cyl(4.6, 0.3, 'z', [22 * Math.cos(i * PI3), 22 * Math.sin(i * PI3), -171.9])) // flywheel bolt holes [M]
  return { holes: fin(holes), webs: fin(webs), journals: fin(journals) }
}
function camGeo() {
  const lobes = CZ.flatMap((z, i) => (['in', 'ex'] as const).map(k => {
    const s = poly(camProfile(k, 240).map(p => [p[0] * 1000, p[1] * 1000] as V2))
    const zz = z + (k === 'in' ? -VALVE_Z : VALVE_Z)
    return ext(s, zz - 3.1, zz + 3.1).rotateZ((FIRE_AT[i] / 2) * DEG)
  }))
  return {
    shaft: fin([cyl(12.5, 346, 'z', [0, 0, 8]), ...[-162.9, -80, 0, 80, 165].map(z => cyl(23.3, Math.abs(z) > 100 ? 11 : 13, 'z', [0, 0, z], 23.3, 48)), cyl(11, 9, 'z', [0, 0, 194], 11, 6), cyl(16, 4, 'z', [0, 0, 190])]),
    lobes: fin(lobes),
  }
}
function pistonGeo() {
  const c = ENGINE.pinToCrown * 1000, [w1, w2, w3] = GROOVE.w, { top, second, oil } = GROOVE, gr = (d: number, w: number, r: number): V2[] => [[36, c - d], [r, c - d], [r, c - d - w], [36, c - d - w]]
  // flat-bottomed bowl between sloping ledges [Fig. 6], ring belt, then a slipper skirt on the two thrust faces only, joined by the pin bosses and webs [M, piston drawings]
  const belt = lathe([...[0.01, 10, BOWL.floor, 21.3, 22.8, 24.3, 25.8, BOWL.lip, 31, 35.4].map((r): V2 => [r, c + crownAt(r)]), [36, c + crownAt(36) - 0.5], ...gr(top, w1, 33.8), ...gr(second, w2, 33.8), ...gr(oil, w3, 33.2), [36, c - 16.5], [32, c - 16.5], [28, c - 11.5], [0.01, c - 9.5]], 'y', [0, 0, 0], 72)
  const skirt = [0, Math.PI].map(a => sector(33, 36.08, a - 0.62, a + 0.62, -20, c - 16.4))
  return {
    body: fin([belt, ...skirt, ...[-1, 1].flatMap(s => [box(56, 21, 3, [0, 1.6, s * 20.5]), (() => { const o = new THREE.Shape(); o.absarc(0, 0, 13.5, 0, Math.PI * 2, false); o.holes.push(circle(0, 0, 9)); return ext(o, s > 0 ? 15 : -29.5, s > 0 ? 29.5 : -15, 0.6) })()])]),
    coat: fin([0, Math.PI].map(a => sector(36.05, 36.16, a - 0.52, a + 0.52, -17, c - 18))),
    mark: fin([ext(poly([[-2.4, 0], [2.4, 0], [0, 4.6]]), 0, 0.2).rotateX(Math.PI / 2 + Math.atan(BOWL.edge / (BOWL.out - BOWL.lip))).translate(0, c + crownAt(28.5) + 0.2, 28.5)]), // arrow towards the chain
    rings: ringGeo(c), pin: fin([(() => { const o = new THREE.Shape(); o.absarc(0, 0, 8.95, 0, Math.PI * 2, false); o.holes.push(circle(0, 0, 5.4)); return ext(o, -29, 29, 0.5) })()]),
  }
}
function rodGeo() {
  const shank = (w: number) => poly([[-w * 1.5, 24], [-w, 52], [-w * 0.72, L - 11], [w * 0.72, L - 11], [w, 52], [w * 1.5, 24]])
  const eye = (r: number, i: number, w: number, y: number) => ext((() => { const s = new THREE.Shape(); s.absarc(0, y, r, 0, Math.PI * 2, false); s.holes.push(circle(0, y, i)); return s })(), -w / 2, w / 2, 0.8)
  const rail = (s: number) => bar([s * 13, 22, 0], [s * 7, L - 12, 0], 2.6, 2.2, 10)
  return {
    rod: fin([eye(27, 21.5, 18, 0), eye(13.5, 9, 20, L), ext(shank(10), -2.4, 2.4, 0.5), rail(1), rail(-1), ...[-1, 1].map(s => box(11, 26, 16, [s * 26, 0, 0]))]),
    // big end bore 43.0 mm [M]; the shells are in halves that meet at the cap joint
    shell: fin([0, 1].map(k => arcZ([[20.05, -8.6], [21.5, -8.6], [21.5, 8.6], [20.05, 8.6], [20.05, -8.6]], Math.PI / 2 + k * Math.PI + 0.012, Math.PI - 0.024))),
    joint: fin([-1, 1].flatMap(s => [box(11.1, 0.35, 16.1, [s * 26, 0, 0]), box(3, 4, 0.2, [s * 27, 3, 8.05])])),
    bolts: fin([-1, 1].flatMap(s => [cyl(4.2, 34, 'y', [s * 27, 0, 0], 4.2, 12), cyl(6, 6, 'y', [s * 27, -16, 0], 6, 6)])),
  }
}
const VLEN = VG.valveLength * 1000, SR = ENGINE.valveStemD * 500
function valveGeo(r: number) {
  return fin([lathe([[0.01, 0], [r - 0.8, 0], [r, 1.2], [r, 2.6], [r - 2.4, 4.6], [r * 0.45, 9], [r * 0.24, 15], [SR, 23], [SR, VLEN - 0.4], [SR - 0.4, VLEN], [0.01, VLEN]], 'y')])
}
/** Coils sit closer together at the cylinder head end [M] */
class Helix extends THREE.Curve<THREE.Vector3> {
  getPoint(t: number, o = new THREE.Vector3()) { const a = t * Math.PI * 2 * 6.5; return o.set(10.2 * Math.cos(a), (0.7 * t + 0.3 * t * t) * (SPRINGH - 1) + 0.5, 10.2 * Math.sin(a)) }
}
// the spring seat is 46.3 mm below the stem tip and the retainer sits 3.6 mm below it [manual, P4]
const SPRING0 = VLEN - 46.3, SPRINGH = 41
/** Top of the valve guide, 16.1 mm above the head [M: 15.85-16.35] */
const GT = SPRING0 + 16.1
/** Hardened seat insert pressed into the head [E size] */
const seatRing = (r: number) => lathe([[r - 2.3, 4.9], [r - 0.1, 2.75], [r + 1.8, 2.75], [r + 1.8, 8.2], [r - 2.3, 8.2], [r - 2.3, 4.9]], 'y')
/** Rocker arms cross: the tip is on one side of the shaft and the roller hangs on the other. [P4] */
function rockerGeo() {
  const rx = (ROLLER[0] - VG.shaft[0]) * 1000, ry = (ROLLER[1] - VG.shaft[1]) * 1000, tx = VG.tip[0] * 1000, ty = (VG.tip[1] - VG.shaft[1]) * 1000
  const sn = Math.sin(ENGINE.valveHalfAngle), cs = Math.cos(ENGINE.valveHalfAngle), al = (t: number): V3 => [tx + sn * t, ty + cs * t, 0]
  const rr = VG.rollerR * 1000, sr = VG.shaftR * 1000, b = 16.8
  const cheek = () => { // boss blended down to the roller pin
    const s = new THREE.Shape(), a = Math.atan2(ry, rx), d = Math.hypot(rx, ry), e = Math.acos((b - 10.5) / d)
    s.absarc(0, 0, b, a + e, a - e + Math.PI * 2, false); s.absarc(rx, ry, 10.5, a - e, a + e, false); s.closePath(); s.holes.push(circle(0, 0, sr)); return s
  }
  const beam = () => {
    const s = poly([[2, b - 0.2], [22, 17.6], [40, 17], [tx + 1, 16.5], [tx + 1, 1.5], [44, 3.6], [30, 1.5], [18, -4], [9, -12], [0, -b + 1], [sr + 1.6, 0]]); return s
  }
  return {
    arm: fin([ext(cheek(), 3.5, 5.6, 0.3), ext(cheek(), -5.6, -3.5, 0.3), ext(beam(), -4.4, 4.4, 1), ext((() => { const s = new THREE.Shape(); s.absarc(0, 0, b, 0, Math.PI * 2, false); s.holes.push(circle(0, 0, sr)); return s })(), -3.6, 3.6), bar(al(3.5), al(21), 5.6, 5.6, 24)]),
    screw: fin([bar(al(0), al(30), 3, 3, 16), bar(al(21), al(26.5), 5.6, 5.6, 6)]),
    roller: fin([cyl(rr, 6.4, 'z', [0, 0, 0], rr, 40)]), axle: fin([cyl(5.6, 11.6, 'z', [rx, ry, 0], 5.6, 20)]), at: [rx * mm, ry * mm, 0] as V3,
  }
}

/** For the room tests */
export const movingShapes = { crankGeo, camGeo, pistonGeo, rodGeo }

export function Moving() {
  const g = useMemo(() => ({ crank: crankGeo(), cam: camGeo(), piston: pistonGeo(), rod: rodGeo(), vIn: valveGeo(16), vEx: valveGeo(14), rocker: rockerGeo(),
    spring: new THREE.TubeGeometry(new Helix(), 150, 1.7, 8).scale(mm, mm, mm), retainer: fin([lathe([[4.2, -3], [12.6, -3], [12.6, 0], [8.5, 1.2], [6.4, 2.2], [5.3, 2.2], [4.2, -3]], 'y')]),
    keepers: fin([0, 1].map(k => new THREE.LatheGeometry(([[SR, -3], [4.1, -3], [5.2, 2.4], [SR, 2.4], [SR, -3]] as V2[]).map(p => new THREE.Vector2(...p)), 20, k * Math.PI + 0.12, Math.PI - 0.24))),
    guide: fin([cyl(5, 53, 'y', [0, VLEN - 30.2 - 26.5, 0]), cyl(13, 2, 'y', [0, SPRING0 - 1, 0])]),
    seal: fin([lathe([[5.1, GT - 9], [7.4, GT - 9], [7.4, GT + 0.6], [5.6, GT + 1.2], [5.6, GT + 4], [SR + 0.05, GT + 4], [SR + 0.05, GT + 0.4], [5.1, GT + 0.2], [5.1, GT - 9]], 'y')]),
    garter: fin([new THREE.TorusGeometry(5.7, 0.7, 8, 28).rotateX(Math.PI / 2).translate(0, GT + 2.8, 0)]),
    seatIn: fin([seatRing(16)]), seatEx: fin([seatRing(14)]), stamp: stampTexture(),
    shaft: fin([cyl(VG.shaftR * 1000 - 0.1, 329, 'z', [CX, SHY, 0])]),
    // washers beside each arm and a coil spring that holds each pair apart [manual, rocker shaft drawing]; sizes [E]
    spacers: fin(CZ.flatMap(z => [...[-1, 1].flatMap(s => [VALVE_Z - 6.5, VALVE_Z + 6.5].map(d => lathe([[VG.shaftR * 1000, -0.6], [16.5, -0.6], [16.5, 0.6], [VG.shaftR * 1000, 0.6], [VG.shaftR * 1000, -0.6]], 'z', [CX, SHY, z + s * d], 32))),
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 73 }, (_, i) => { const a = (i / 72) * Math.PI * 6; return new THREE.Vector3(CX + 14 * Math.cos(a), SHY + 14 * Math.sin(a), z - 3.8 + (7.6 * i) / 72) })), 110, 0.8, 8)])),
    link: links(), wheels: sprockets(), tens: tensioner(), guide2: fixedGuide(),
    gas: gasGeometry(),
  }), [])
  const moved = useMemo(chainCounter, [])
  const crank = useRef<THREE.Group>(null!), cam = useRef<THREE.Group>(null!), chain = useRef<(THREE.InstancedMesh | null)[]>([])
  const P = useRef<(THREE.Group | null)[]>([]), Rd = useRef<(THREE.Group | null)[]>([]), Va = useRef<(THREE.Group | null)[]>([]), Sp = useRef<(THREE.Mesh | null)[]>([]), Rk = useRef<(THREE.Group | null)[]>([]), Rl = useRef<(THREE.Mesh | null)[]>([])
  const Ga = useRef<(THREE.Mesh | null)[]>([]), Sk = useRef<(THREE.Mesh | null)[]>([])
  const mats = useMemo(() => ({
    gas: CZ.map(() => gasMaterial()),
    // plates are brighter than their rivets, and the guide plates carry the assembly paint
    plate: (() => { const m = M.steelDark.clone(); m.color.set('#8a9097'); return m })(), inner: (() => { const m = M.steelDark.clone(); m.color.set('#5d636a'); return m })(),
    guide: (() => { const m = M.steelDark.clone(); m.color.set('#ffffff'); return m })(), marks: new THREE.MeshStandardMaterial({ map: g.wheels.camMarks, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }),
    spark: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 3, 3.6), toneMapped: false }) /* over 1.5, so it blooms */,
  }), [])
  useLayoutEffect(() => {
    const m = chain.current[2]!, grey = new THREE.Color('#7b8188'), paint = new THREE.Color('#e0a21a') // paint colour [E]
    for (let k = 0; k < CHAINING.links / 2; k++) m.setColorAt(k, CHAINING.painted.includes(k) ? paint : grey)
    m.instanceColor!.needsUpdate = true
  }, [])
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), air: new THREE.Color('#5aa7e8'), squeeze: new THREE.Color('#3d62d8'), fire: new THREE.Color('#ff6a14'), smoke: new THREE.Color('#8a7568') }), [])

  useFrame(() => {
    const deg = vehicle.vCrank / DEG, run = vehicle.running || useUI.getState().hand
    crank.current.rotation.z = -(vehicle.vCrank + TDC); cam.current.rotation.z = -vehicle.vCrank / 2
    const travel = moved(vehicle.vCrank)
    let [x, y] = pinAt(0, travel)
    for (let k = 0; k < CHAINING.links; k++) {
      const [x2, y2] = pinAt(k + 1, travel), n = k >> 1
      tmp.m.makeRotationZ(Math.atan2(y2 - y, x2 - x)).setPosition(x * mm, y * mm, 0); x = x2; y = y2
      if (k % 2) chain.current[0]!.setMatrixAt(n, tmp.m); else { chain.current[1]!.setMatrixAt(n, tmp.m); chain.current[2]!.setMatrixAt(n, tmp.m) }
    }
    for (const m of chain.current) m!.instanceMatrix.needsUpdate = true
    const [sIn, sEx] = sparkTiming(vehicle.rpm, vehicle.load)
    for (let i = 0; i < 4; i++) {
      const c = cycleOf(i, deg), py = pistonY(i, deg), phi = vehicle.vCrank + TDC + THROW[i]
      P.current[i]!.position.y = py
      const rd = Rd.current[i]!; rd.position.set(R * mm * Math.sin(phi), R * mm * Math.cos(phi), CZ[i] * mm); rd.rotation.z = rodAngle(i, deg)
      for (let e = 0; e < 2; e++) {
        const l = e ? exhaustLift(c) : intakeLift(c), n = i * 2 + e
        Va.current[n]!.position.y = -l
        Sp.current[n]!.scale.y = (SPRINGH * mm - l) / (SPRINGH * mm)
        const f = e ? LIFT.ex : LIFT.in; Rk.current[n]!.rotation.z = -rockerAngle((l * f.cam) / f.valve)
        Rl.current[n]!.rotation.z = vehicle.vCrank * 0.8
      }
      // gas, flame and sparks
      const gas = Ga.current[i]!, u = mats.gas[i].uniforms, col = u.uGas.value as THREE.Color
      gas.visible = run; u.uCrown.value = py + ENGINE.pinToCrown
      let op = 0.3
      if (c < 360) { col.copy(tmp.smoke); op = 0.3 }
      else if (c < 540) { col.copy(tmp.air); op = 0.26 }
      else { col.copy(tmp.air).lerp(tmp.squeeze, (c - 540) / 180); op = 0.26 + (c - 540) / 600 }
      // each front grows from its own spark gap; once they have filled the chamber the glow fades as the gas expands
      const since = mod(c + sIn + 60, 720) - 60, late = mod(c + sEx + 60, 720) - 60, done = c < 360 ? Math.max(0, c - 20) : 0
      const burning = since >= 0 && since < 200
      ;(u.uFront.value as THREE.Vector2).set(burning ? flameRadius(since, false) : -99, burning ? flameRadius(late, true) : -99)
      u.uFlame.value = burning ? 1 : 0; u.uHeat.value = burning ? Math.exp(-done / 38) * Math.min(1, 0.25 + since / 24) : 0
      u.uSeed.value = i * 7.3 + since * 0.012
      u.uDense.value = -Math.log(1 - op) / 60
      for (let e = 0; e < 2; e++) {
        const k = mod(c + (e ? sEx : sIn), 720), m = Sk.current[i * 2 + e]!
        m.visible = run && k < 14
        if (m.visible) m.scale.setScalar(1.25 - k / 14 + 0.35 * Math.sin(k * 9))
      }
    }
  })

  const seat = (z: number, s: number): V3 => [(CX + s * (VG.tip[0] * 1000 - VLEN * Math.sin(ENGINE.valveHalfAngle))) * mm, (DK + VG.tip[1] * 1000 - VLEN * Math.cos(ENGINE.valveHalfAngle)) * mm, (z - s * VALVE_Z) * mm]
  const each = <T,>(f: (z: number, i: number) => T) => CZ.map(f)
  const valves = (e: 0 | 1) => each((z, i) => (
    <group key={i} position={seat(z, e ? -1 : 1)} rotation={[0, 0, (e ? 1 : -1) * ENGINE.valveHalfAngle]}>
      <group ref={r => { Va.current[i * 2 + e] = r }}>
        <mesh geometry={e ? g.vEx : g.vIn} material={e ? M.rust : M.steel} /><mesh geometry={g.retainer} material={M.steelDark} position-y={(SPRING0 + SPRINGH + 2.5) * mm} /><mesh geometry={g.keepers} material={M.steel} position-y={(SPRING0 + SPRINGH + 2.5) * mm} />
      </group>
      <mesh ref={r => { Sp.current[i * 2 + e] = r }} geometry={g.spring} material={M.steelDark} position-y={(SPRING0 + 1) * mm} />
      {/* the manual tells the seals apart by spring colour: white for intake, black for exhaust */}
      <mesh geometry={g.guide} material={M.brass} /><mesh geometry={g.seal} material={M.rubber} /><mesh geometry={g.garter} material={e ? M.dark : M.plug} /><mesh geometry={e ? g.seatEx : g.seatIn} material={M.steelDark} />
    </group>
  ))
  const sparks = (s: 1 | -1) => each((z, i) => (
    <group key={i} position={[(OX + s * PLUG.x) * mm, (DK + PLUG.y) * mm, (z + s * PLUG.z) * mm]} rotation={[0, s > 0 ? 0 : Math.PI, -PLUG.tilt]}>
        <mesh ref={r => { Sk.current[i * 2 + (s > 0 ? 0 : 1)] = r }} position-y={-GAP * mm} material={mats.spark} visible={false} userData={{ cap: true }}><icosahedronGeometry args={[0.0042, 1]} /></mesh>
    </group>
  ))
  return (
    <>
      <Part id="crank" explode={[0, 0, 0]} label={[0, -0.03, 0]}>
        <group ref={crank}>
          <mesh geometry={g.crank.webs} material={M.steelDark} castShadow /><mesh geometry={g.crank.journals} material={M.steel} /><mesh geometry={g.crank.holes} material={M.dark} />
          <mesh position={[0, -0.043, (CZ[0] + 23.05) * mm]}><planeGeometry args={[0.044, 0.0189]} /><meshStandardMaterial map={g.stamp} transparent roughness={0.6} polygonOffset polygonOffsetFactor={-2} /></mesh>
          <group position-z={0.185} rotation-z={TDC}><mesh geometry={g.wheels.crank} material={M.steel} castShadow /><mesh geometry={g.wheels.crankMark} material={M.dark} /></group>
        </group>
      </Part>
      <Part id="rod" explode={[0, 0.27, 0]} label={[0, 0.09, 0.12]}>
        {each((_, i) => <group key={i} ref={r => { Rd.current[i] = r }}><mesh geometry={g.rod.rod} material={M.steel} castShadow /><mesh geometry={g.rod.shell} material={M.brass} /><mesh geometry={g.rod.bolts} material={M.steelDark} /><mesh geometry={g.rod.joint} material={M.dark} /></group>)}
      </Part>
      <Part id="piston" explode={[0, 0.34, 0]} label={[0.01, 0.17, 0.12]}>
        {each((z, i) => <group key={i} ref={r => { P.current[i] = r }} position={[OX * mm, 0.15, z * mm]}><mesh geometry={g.piston.body} material={M.cap} /><mesh geometry={g.piston.coat} material={M.trim} /><mesh geometry={g.piston.mark} material={M.dark} /><mesh geometry={g.piston.rings.top} material={M.steel} /><mesh geometry={g.piston.rings.second} material={M.iron} /><mesh geometry={g.piston.rings.oil} material={M.steel} /><mesh geometry={g.piston.rings.expander} material={M.steelDark} /><mesh geometry={g.piston.pin} material={M.steel} /></group>)}
      </Part>
      <Part id="valveIn" explode={[0.03, 0.43, 0]} label={[0.05, 0.3, 0]}>{valves(0)}</Part>
      <Part id="valveEx" explode={[-0.03, 0.43, 0]} label={[-0.04, 0.3, 0]}>{valves(1)}</Part>
      <Part id="rocker" explode={[0, 0.68, 0]} label={[0.04, 0.32, 0]}>
        <mesh geometry={g.shaft} material={M.steel} /><mesh geometry={g.spacers} material={M.steelDark} />
        {each((z, i) => [0, 1].map(e => (
          <group key={`${i}${e}`} position={[CX * mm, SHY * mm, (z + (e ? VALVE_Z : -VALVE_Z)) * mm]} rotation={[0, e ? Math.PI : 0, 0]}>
            {/* the exhaust arm is the intake arm turned round, so both open with the same sign */}
            <group ref={r => { Rk.current[i * 2 + e] = r }}>
              <mesh geometry={g.rocker.arm} material={M.aluDark} /><mesh geometry={g.rocker.axle} material={M.steelDark} /><mesh geometry={g.rocker.screw} material={M.steelDark} />
              <mesh ref={r => { Rl.current[i * 2 + e] = r }} geometry={g.rocker.roller} material={M.steel} position={g.rocker.at} />
            </group>
          </group>
        )))}
      </Part>
      <Part id="cam" explode={[0, 0.78, 0]} label={[0.01, 0.33, 0]}>
        <group ref={cam} position={[CX * mm, CAMY * mm, 0]}>
          <mesh geometry={g.cam.shaft} material={M.steelDark} castShadow /><mesh geometry={g.cam.lobes} material={M.steel} castShadow />
<group position-z={0.185}><mesh geometry={g.wheels.cam} material={M.steel} castShadow /><mesh position-z={g.wheels.camFace} material={mats.marks}><planeGeometry args={[0.084, 0.084]} /></mesh></group>
        </group>
      </Part>
      <Part id="chain" explode={[0, 0, 0.14]} label={[-0.03, 0.17, 0.19]}>
        <group position-z={0.185}>
          {[g.link.odd, g.link.even, g.link.guide].map((q, i) => <instancedMesh key={i} ref={r => { chain.current[i] = r }} args={[q, [mats.inner, mats.plate, mats.guide][i], CHAINING.links / 2]} frustumCulled={false} castShadow />)}
          <mesh geometry={g.tens.blades} material={M.steel} castShadow /><mesh geometry={g.tens.frame} material={M.steelDark} castShadow /><mesh geometry={g.tens.pivot} material={M.steelDark} /><mesh geometry={g.tens.slider} material={M.steelDark} />
          <mesh geometry={g.guide2.rail} material={M.blackPart} castShadow /><mesh geometry={g.guide2.bolts} material={M.steelDark} />
        </group>
      </Part>
      <Part id="plugIn" explode={[0.13, 0.68, 0]} label={[0.05, 0.25, 0]}><SparkPlugs side={1} />{sparks(1)}</Part>
      <Part id="plugEx" explode={[-0.13, 0.68, 0]} label={[-0.03, 0.25, 0]}><SparkPlugs side={-1} />{sparks(-1)}</Part>
      <Part id="coils" explode={[0.3, 0.92, 0]} label={[0.08, 0.36, 0]}><Coils side={1} /></Part>
      <Part id="coils" explode={[-0.3, 0.92, 0]}><Coils side={-1} /></Part>
      {each((z, i) => (
        <group key={i} position={[OX * mm, 0, z * mm]}>
          <mesh ref={r => { Ga.current[i] = r }} geometry={g.gas} material={mats.gas[i]} raycast={() => null} renderOrder={2} frustumCulled={false} userData={{ cap: true, solo: true }} />
        </group>
      ))}
    </>
  )
}
