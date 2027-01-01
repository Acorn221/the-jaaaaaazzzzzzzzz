import { use } from 'react'
import { built } from '../../perf/build'
import * as THREE from 'three'
import { M } from '../mats'
import { Part } from '../Part'
import { bundle, ROW, below, fuelClimb } from './Pipes'
import { canister, vapourEnd } from './canister'
import { CHART_BASE } from './ride'
import { bevelled, cyl, floorTop, latheZ, merge, PRESS, rbox, tube, type V3 } from './geo'
import { strapZ, TANK, tankBottom, tankGeo } from './tank'

/**
 * Everything hung below the floor apart from the exhaust, brake pipes and suspension.
 * MANUAL drawings: tank, straps, cross beam 28501KBAD01; front floor under covers 27031KBAD01 (8 clips, left cover the
 * larger); rear support bracket 57298KBAD01. The repair chart gives the spare wheel well. Sizes and pipe routes not on a drawing are ESTIMATED.
 */
const DIM = {
  strapEnd: -0.088, // the straps' rear bolts go into the front flange of the member behind the tank (frame/floor)
  cover: { y: CHART_BASE - 0.082, yR: CHART_BASE - 0.075, // the right one hangs level with the rail's underside
     t: 0.0025, L: [[0.448, -0.378], [0.448, -0.257], [0.47, -0.225], [0.636, -0.158], [0.881, -0.151], [0.882, -0.278], [0.863, -0.345], [0.66, -0.345], [0.64, -0.378]], R: [[0.872, 0.225], [0.872, 0.345], [0.655, 0.345], [0.655, 0.262], [0.7, 0.178], [0.84, 0.178]] }, // left: PHOTO (under the pipes and the left floor, 10 mm); right: MANUAL draws it on the exhaust's other side with three clips; place and outline EST. The US car in the photos has none
  // PHOTO, all in plan to about 10 mm: removable beam behind the tank, guard and conduit over the filler pipe, heat shield over the exhaust. Heights and sections EST.
  beam: { x: [-0.166, -0.245], z: [-0.29, 0.305], y: CHART_BASE - 0.0815 }, guard: { x: [-0.262, -0.69], z: [-0.068, 0.054], y: CHART_BASE - 0.066 },
}
const PI = Math.PI, SIDES = [-1, 1] as const
const zinc = new THREE.MeshStandardMaterial({ color: '#6f757a', roughness: 0.62, metalness: 0.55, side: THREE.DoubleSide }), felt = new THREE.MeshStandardMaterial({ color: '#232527', roughness: 0.95, side: THREE.DoubleSide }), hose = new THREE.MeshStandardMaterial({ color: '#17181a', roughness: 0.75 })
const slotted = new THREE.MeshStandardMaterial({ color: '#1d1f21', roughness: 0.8, side: THREE.DoubleSide })

/** Flat steel band along a path in the x-y plane, `w` wide. */
function band(path: V3[], w: number, t: number) {
  const c = new THREE.CatmullRomCurve3(path.map(q => new THREE.Vector3(...q)), false, 'centripetal'), n = 90, p: number[] = [], uv: number[] = [], id: number[] = []
  for (let i = 0; i <= n; i++) {
    const q = c.getPointAt(i / n), d = c.getTangentAt(i / n), l = Math.hypot(d.x, d.y) || 1, nx = -d.y / l, ny = d.x / l
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]]) { p.push(q.x + (nx * t * b) / 2, q.y + (ny * t * b) / 2, q.z + (w * a) / 2); uv.push(i / n, a) }
    if (i) for (let k = 0; k < 4; k++) { const a = (i - 1) * 5 + k, b = a + 5; id.push(a, b, a + 1, a + 1, b, b + 1) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); const f = g.toNonIndexed(); f.computeVertexNormals(); return f
}
const bolt = (x: number, y: number, z: number, r = 0.0075) => merge([cyl(r * 1.6, 0.0025, 24).translate(x, y, z), cyl(r, 0.007, 6).translate(x, y - 0.0045, z)])

/** Shapes, for perf/pageBuilders.ts */
export function build() {
  const { pump: P, port: Q } = TANK, x0 = DIM.strapEnd, back = TANK.x[0], front = TANK.x[1]
  const strap = (s: number) => {
    const run: V3[] = Array.from({ length: 9 }, (_, i) => { const x = front - 0.05 - (i / 8) * (front - back - 0.09); return [x, tankBottom(x, s * strapZ(x)) - 0.0035, s * strapZ(x)] }), zf = s * strapZ(front), zb = s * strapZ(back), yf = CHART_BASE - 0.004
    return band([[front + 0.05, yf, zf], [front + 0.024, yf, zf], [front + 0.012, yf - 0.014, zf], [front + 0.003, CHART_BASE - 0.05, zf], [front - 0.018, tankBottom(front - 0.02, zf) - 0.0035, zf], ...run, [back + 0.026, CHART_BASE - 0.062, zb], [back + 0.02, CHART_BASE - 0.03, zb], [x0 - 0.02, CHART_BASE - 0.032, zb]], 0.03, 0.002)
  }
  const sz = strapZ(0.17), sy = tankBottom(0.17, 0) - 0.006, B = CHART_BASE
  // ribbed neck on the tank's rear face, hose, then the steel neck: back through the tunnel, under the rear beam, across to the left, past the rear edge of the wheel housing and up to the flap (PHOTO); the breather runs beside it
  const [qx, qy, qz] = Q, neck: V3[] = [[qx - 0.004, qy, qz], [-0.13, qy - 0.002, qz + 0.002], [-0.21, B - 0.031, -0.016], [-0.25, B - 0.038, -0.01], [-0.3, B - 0.04, -0.008], [-0.45, B - 0.04, -0.008], [-0.7, B - 0.04, -0.006], [-0.8, B - 0.046, 0.0], [-0.9, B - 0.05, 0.004], [-0.975, B - 0.048, 0.0], [-1.03, B - 0.036, -0.038], [-1.164, B + 0.002, -0.19], [-1.31, B + 0.04, -0.355], [-1.38, B + 0.054, -0.448], [-1.45, B + 0.058, -0.545], [-1.542, B + 0.1, -0.592], [-1.612, 0.42, -0.632], [-1.618, 0.53, -0.645], [-1.585, 0.66, -0.65], [-1.49, 0.785, -0.654], [-1.4, 0.838, -0.655], [-1.362, 0.858, -0.66], [-1.352, 0.868, -0.668]]
  const steel = neck.slice(5), vent: V3[] = [[0.09, TANK.top - 0.004, -0.03], [0.04, floorTop(0.04, -0.034) - 0.012, -0.032], [-0.085, floorTop(-0.085, -0.034) - 0.0125, -0.034], [-0.12, 0.2775, -0.034], [-0.18, 0.2625, -0.035], [-0.24, B - 0.02, -0.04], ...steel.map(([x, y, z], i): V3 => (i < 5 ? [x + (i === 4 ? 0.006 : 0), y + 0.006, z - 0.03 + (i > 2 ? 0.004 : 0)] : i < 9 ? [x + 0.02, y + 0.008, z - 0.018] : i < 11 ? [x + 0.024, y + 0.01, z + 0.002] : [x + 0.024, y + 0.012, z + 0.004]))]
  const cover = (pts: number[][], ribs: [number, number, number][], y = DIM.cover.y) => { const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); return merge([new THREE.ExtrudeGeometry(s, { depth: DIM.cover.t, bevelSize: 0.004, bevelThickness: 0.0012, bevelSegments: 2 }).rotateX(-PI / 2).translate(0, y, 0), ...ribs.map(([x, z, l]) => rbox(l, 0.005, 0.016, 0.0023).translate(x, y, z))]) }
  const C = DIM.cover, clip = (x: number, z: number, y = C.y, h = 0.03) => merge([cyl(0.011, 0.003, 24).translate(x, y - 0.002, z), cyl(0.0045, h, 12).translate(x, y + h / 2, z)])
  return {
    tank: tankGeo(), straps: merge([strap(-1), strap(1), tube([[0.17, sy, -sz], [0.17, sy, sz]], 0.005, 12, 12)]),
    strapBolts: merge(SIDES.flatMap(s => [bolt(front + 0.038, CHART_BASE - 0.0055, s * strapZ(front)), bolt(x0, CHART_BASE - 0.034, s * strapZ(back))])),
    // screwed ring that holds the pump, with its hoses' stubs
    ring: merge([latheZ([[P.r, -0.004], [P.r + 0.004, 0.002], [P.r + 0.004, 0.009], [P.r - 0.004, 0.0105], [P.r - 0.02, 0.009], [P.r - 0.022, 0.006], [0, 0.006]], 72), ...Array.from({ length: 24 }, (_, i) => rbox(0.004, 0.008, 0.007, 0.001).translate(P.r + 0.0045, 0, 0.005).rotateZ((i / 24) * PI * 2))]).rotateX(-PI / 2).translate(P.x, TANK.top - 0.004, P.z),
    stubs: merge([tube([[P.x + 0.02, TANK.top - 0.002, 0.02], [P.x + 0.03, TANK.top + 0.004, 0.03], [P.x + 0.075, TANK.top + 0.004, 0.05]], 0.0045, 24, 10), latheZ([[0, 0.012], [0.016, 0.011], [0.018, 0.004], [0.026, 0.003], [0.026, 0]], 36).rotateX(-PI / 2).translate(0.09, TANK.top - 0.004, 0.03)]),
    port: latheZ([[0.034, 0], [0.034, 0.006], [0.024, 0.008], [0.0205, 0.012], [0.0205, 0.02]], 40).rotateY(-PI / 2).translate(qx + 0.002, qy, qz),
    bellows: merge([tube(neck.slice(0, 6), 0.0165, 90, 20), ...Array.from({ length: 5 }, (_, i) => new THREE.TorusGeometry(0.0168, 0.003, 10, 32).rotateY(PI / 2).rotateZ(0.12).translate(qx - 0.016 - i * 0.0085, qy - 0.001 - i * 0.0012, qz + 0.002 + i * 0.001))]),
    neck: merge([tube(steel, 0.0155, 120, 20), tube(vent, 0.0065, 110, 12)]),
    // feed and vapour line: from the pump over the front of the tank, then in the bundle to the left of the tunnel, and through the bulkhead: the feed up to the engine, the vapour line to the charcoal canister (canister.ts)
    fuelLines: merge([0, 1].map(k => tube(fuelLine(k), 0.004, 260, 8))),
    canister: canister(),
    covers: merge([cover(C.L, [[0.77, -0.2, 0.18], [0.77, -0.25, 0.18], [0.74, -0.31, 0.2], [0.55, -0.31, 0.12]]), cover(C.R, [[0.77, 0.235, 0.13], [0.77, 0.285, 0.15]], C.yR)]),
    clips: merge([clip(0.862, -0.17), clip(0.862, -0.262), clip(0.735, -0.33), clip(0.488, -0.362), clip(0.63, -0.195), clip(0.858, 0.332, C.yR, 0.013), clip(0.672, 0.332, C.yR, 0.013), clip(0.8, 0.192, C.yR, 0.074)]),
    // flat brace from the sill's end to the rail, ahead of each trailing arm's pivot (PHOTO: both bolts, to about 10 mm)
    links: merge(SIDES.map(s => { const [ox, oy, oz] = LINK.out, [ix, iy, iz] = LINK.in, l = Math.hypot(ox - ix, oz - iz), h = new THREE.Shape(), r = 0.019; h.absarc(0, 0, r, PI / 2, PI * 1.5, false); h.lineTo(l, -r); h.absarc(l, 0, r, -PI / 2, PI / 2, false); h.closePath(); return new THREE.ExtrudeGeometry(h, { depth: 0.003, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2 }).rotateX(PI / 2).rotateZ(Math.atan2(oy - iy, l)).rotateY(Math.atan2(-s * (oz - iz), ox - ix)).translate(ix, iy, s * iz) })),
    linkBolts: merge(SIDES.flatMap(s => [LINK.out, LINK.in].map(([x, y, z]) => bolt(x, y - 0.006, s * z, 0.0085)))),
    beam: beamPlate(), guard: tunnelGuard(), conduit: conduit(steel),
  }
}
/** Fuel feed and vapour line from the pump over the tank's front edge: x, height above the tank's top, z. EST: midway between tank and floor, round the outside of the pump's lead and its grommet (0.268, -0.052) */
const OVER_TANK: V3[][] = [
  [[0.222, 0.0115, 0.02], [0.24, 0.012, 0.002], [0.262, 0.012, -0.012], [0.286, 0.012, -0.029], [0.2985, 0.0115, -0.05], [0.3, 0.008, -0.075], [0.299, -0.003, -0.095], [0.298, -0.0125, -0.114], [0.2995, -0.0145, -0.13], [0.312, -0.0205, -0.164]],
  [[0.219, 0.0115, 0.0055], [0.239, 0.012, -0.0125], [0.262, 0.012, -0.0255], [0.279, 0.012, -0.037], [0.2865, 0.0115, -0.054], [0.2875, 0.008, -0.075], [0.286, -0.003, -0.095], [0.285, -0.0125, -0.114], [0.286, -0.0145, -0.13], [0.296, -0.0142, -0.162], [0.308, -0.0182, -0.186]],
].map(l => l.map(([x, h, z]): V3 => [x, TANK.top + h, z]))
/** Middle line of the fuel feed (`n` 0) or the vapour line (1), from the pump to the engine or the canister */
export const fuelLine = (n: number): V3[] => { const k = n + 2, o = k * 0.0095, e = n * 0.006, r = ROW[k]; return [...OVER_TANK[n], ...[below(0.33 - e, -0.194 - r * 0.9, 0.0085), below(0.375, -0.232 - r, 0.0075), below(0.402, -0.234 - r, 0.007)], ...bundle(k, false).reverse(), ...(n ? vapourEnd(o) : fuelClimb(0, o))] }
/** Bolts of the flat brace, right side: at the sill's end and on the rear rail. */
const LINK = { out: [-0.859, CHART_BASE - 0.043, 0.684] as V3, in: [-0.819, CHART_BASE - 0.018, 0.497] as V3 }
/** Sheet from rows of points, both faces. */
const sheet = (rows: V3[][]) => { const n = rows[0].length, id: number[] = []; for (let a = 0; a < rows.length - 1; a++) for (let b = 0; b < n - 1; b++) { const q = a * n + b, r = q + n; id.push(q, r, q + 1, q + 1, r, r + 1) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(rows.flat(2), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(rows.flat().flatMap(q => [q[0], q[2]]), 2)); g.setIndex(id); g.computeVertexNormals(); return g }
const soft = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Centre front floor cross beam (MANUAL, part C): bolted under the member behind the tank, over the mouth of the tunnel. */
function beamPlate() {
  const { x: [a, b], z: [l, r], y } = DIM.beam, s = new THREE.Shape(); s.moveTo(a, -l); s.lineTo(b, -l); s.lineTo(b, -r); s.lineTo(a, -r); s.closePath()
  for (const [z, q] of [[-0.186, 0.0065], [-0.092, 0.009], [-0.033, 0.006], [0.025, 0.0045], [0.194, 0.0065]]) { const h = new THREE.Path(); h.absarc((a + b) / 2, -z, q, 0, PI * 2, true); s.holes.push(h) }
  const lip = (x: number) => rbox(0.004, 0.012, r - l, 0.0015).translate(x, y + 0.004, (l + r) / 2)
  return merge([new THREE.ExtrudeGeometry(s, { depth: 0.0022, bevelSize: 0.0008, bevelThickness: 0.0006, bevelSegments: 2, curveSegments: 24 }).rotateX(-PI / 2).translate(0, y, 0), lip(a), lip(b), ...[-0.275, -0.14, 0.07, 0.29].map(z => bolt(a - 0.012, y - 0.001, z, 0.0062))])
}
/** Long cover over the filler pipe in the tunnel: a tray with stepped height, two ears bolted to the tunnel's feet and six round bosses. */
function tunnelGuard() {
  const { x: [a, b], z: [l, r], y } = DIM.guard, n = 90, m = 24, rows: V3[][] = []
  for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n, step = 0.006 * soft(-0.365, -0.355, x) - 0.005 * soft(-0.49, -0.5, x) * soft(-0.68, -0.67, x), row: V3[] = []
    for (let k = 0; k <= m; k++) { const u = k / m, z = l + (r - l) * u, e = Math.min(z - l, r - z); let d = 0.034 * (1 - soft(0, 0.012, e)); for (const cx of [-0.52, -0.578, -0.636]) for (const cz of [-0.041, 0.013]) d += 0.004 * (1 - soft(0.006, 0.011, Math.hypot(x - cx, z - cz))); d += 0.004 * (1 - soft(0.012, 0.018, Math.max(Math.abs(x + 0.425), Math.abs(z + 0.013) * 0.7))); row.push([x, y + step + d, z]) }
    rows.push(row) }
  return merge([sheet(rows), ...[-0.092, 0.078].map(z => rbox(0.03, 0.003, 0.05, 0.001).translate(-0.373, y + 0.024, z)), ...[-0.106, 0.092].map(z => bolt(-0.373, y + 0.021, z, 0.006))])
}
/** Slotted conduit that carries the filler pipe under the rear beam and across to the left rail, with a cup round the pipe at the rail. */
function conduit(steel: V3[]) {
  const c = new THREE.CatmullRomCurve3(steel.slice(1, 9).map(q => new THREE.Vector3(...q))), n = 150, out: THREE.BufferGeometry[] = [], W = 0.034, w = new THREE.Vector3(), t = new THREE.Vector3(), q = new THREE.Vector3()
  const at = (u: number, a: number, d: number): V3 => { c.getPointAt(u, q); c.getTangentAt(u, t); w.set(-t.z, 0, t.x).normalize(); return [q.x + w.x * a, q.y + d, q.z + w.z * a] }
  for (const s of SIDES) out.push(sheet(Array.from({ length: n + 1 }, (_, i) => [[W * s, 0.012], [W * s, -0.021], [W * s * 0.94, -0.024], [W * s * 0.42, -0.024], [W * s * 0.4, -0.02]].map(([a, d]) => at(i / n, a, d)))))
  const L = c.getLength(), k = Math.round(L / 0.027)
  for (let i = 0; i < k; i++) out.push(sheet([0, 0.5, 1].map(v => [-0.45, 0, 0.45].map(a => at((i + 0.1 + v * 0.42) / k, a * W, -0.0235)))))
  const e = steel[8], cup = new THREE.SphereGeometry(0.052, 36, 18, 0, PI * 2, PI / 2 - 0.15, PI / 2 + 0.15).scale(1.05, 0.95, 1.2).translate(e[0], e[1] + 0.012, e[2] - 0.012)
  return merge([...out, cup])
}
export function Underbody() {
  const G = use(built('underbody'))
  return (
    <>
      <Part id="tank" explode={[0, -0.1, 0]} label={[0.36, 0.3, 0]}>
        <mesh geometry={G.tank} material={M.tank} castShadow receiveShadow /><mesh geometry={G.straps} material={zinc} /><mesh geometry={G.strapBolts} material={M.steel} /><mesh geometry={G.ring} material={M.blackPart} /><mesh geometry={G.stubs} material={M.plug} />
        <mesh geometry={G.port} material={M.blackPart} /><mesh geometry={G.bellows} material={hose} /><mesh geometry={G.neck} material={M.dark} /><mesh geometry={G.fuelLines} material={M.steelDark} />
        {/* in the engine bay */}<mesh geometry={G.canister.box} material={M.blackPart} castShadow /><mesh geometry={G.canister.hoses} material={M.hose} /><mesh geometry={G.canister.bracket} material={M.steelDark} /><mesh geometry={G.canister.bolt} material={M.steel} />
      </Part>
      <mesh name="rail-links" geometry={G.links} material={M.steelDark} /><mesh name="rail-links" geometry={G.linkBolts} material={M.steel} />
      <mesh geometry={G.covers} material={felt} castShadow receiveShadow /><mesh name="floor-beam" geometry={G.beam} material={M.floor} castShadow receiveShadow /><mesh name="filler-guard" geometry={G.guard} material={felt} castShadow receiveShadow /><mesh name="filler-conduit" geometry={G.conduit} material={slotted} castShadow receiveShadow /><mesh geometry={G.clips} material={M.blackPart} />
    </>
  )
}
