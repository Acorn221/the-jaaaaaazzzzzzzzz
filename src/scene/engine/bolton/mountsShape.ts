/**
 * Engine and gearbox mounts: right (engine), left (gearbox, top), front left (gearbox, manual cars only) and rear.
 * Body bolts: Honda frame repair chart, top view SAA2E00J20100000000LEAD90 and side view LEAD91. Distances ahead of the chart's vertical line
 * (car x 1.225), from the centre line, and above its base line. The height of that line in the car is estimated once
 * for the whole model, in chassis/ride.ts (+-20 mm); heights relative to each other are Honda's.
 * Type and layout: DRAWING, engine installation SAA2E95A18223800000KCAD02 to 06 and gearbox removal SAA2E01E34150100000KAAD08 to 19.
 * Sizes of the rubber and brackets EST.
 */
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { ENGINE_AT } from '../../../data/layout'
import { bar, bolt, box, circle, cyl, hole, poly, type V2, type V3 } from '../../../geo/mech'
import { TRAY } from '../../chassis/corner/geo'
import { CHART_BASE } from '../../chassis/ride'
import { FACE_Z, fromPhoto, REAR_HOLES, REAR_NORMAL, TOP_AXIS, TOP_STUDS } from '../../gearbox/face'
import { fin, around, link, lug, tub, turn } from './shapes'

export const car = (x: number, y: number, z: number): V3 => [(x - ENGINE_AT[0]) * 1000, (y - ENGINE_AT[1]) * 1000, (z - ENGINE_AT[2]) * 1000]
export const BASE = CHART_BASE, LINE = 1.225
/** Top of the left side rail, where the gearbox mount sits: 289 mm above the base line (point c4) */
export const RAIL = BASE + 0.289
/** CHART: engine mount bolts, points d (front) and d1 (rear). They stand 51 and 62 mm above the rail, on the inner wing. */
export const D = [LINE + 0.218, BASE + 0.34, 0.481] as const, D1 = [LINE + 0.102, BASE + 0.351, 0.471] as const
/** CHART: front gearbox mount bolts, points c5 and c6. The chart does not say how far they are from the centre line: EST, under the rail and inboard of the wheel well (z -0.455). */
export const C5 = [LINE + 0.22, BASE + 0.213, -0.443] as const, C6 = [LINE + 0.14, BASE + 0.222, -0.443] as const, UNDER = BASE + 0.166 // underside of the rail
/** PHOTO: the three tapped bosses down the front edge of the gearbox's end, as in gearbox/housing.ts [photo frame x, y, depth] */
export const END_BOSSES: V3[] = [[42, -55, 343], [71, -2, 331], [69, 44, 304]]
/** Top of the floor of the subframe's tray (chassis/corner/geo.ts, TRAY), car millimetres */
const REAR_FLOOR = TRAY.floor * 1000
/** Flat bar swept along a curve. Its thickness turns from direction t0 at the start to t1 at the end. */
export function strap(p: THREE.Vector3[], w: number, t: number, t0: THREE.Vector3, t1: THREE.Vector3, n = 20): THREE.BufferGeometry {
  const c = new THREE.CatmullRomCurve3(p), v: number[] = [], ix: number[] = [], N = new THREE.Vector3(), B = new THREE.Vector3()
  for (let i = 0; i <= n; i++) {
    const k = i / n, q = c.getPoint(k), T = c.getTangent(k), e = k * k * (3 - 2 * k)
    N.copy(t0).lerp(t1, e).addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N)
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) v.push(...q.clone().addScaledVector(B, (a * w) / 2).addScaledVector(N, (b * t) / 2).toArray())
    if (i < n) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + ((j + 1) % 4); ix.push(a, b, a + 4, b, b + 4, a + 4) }
  }
  ix.push(0, 2, 1, 0, 3, 2, n * 4, n * 4 + 1, n * 4 + 2, n * 4, n * 4 + 2, n * 4 + 3)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix)
  const f = g.toNonIndexed(); f.computeVertexNormals(); return toCreasedNormals(f, 0.6)
}
export function build() {
  const a = car(...D), b = car(...D1), c = car(D1[0] + 0.002, D1[1], D1[2] - 0.041), [mx, my, mz]: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] // right mount
  const flat = (s: THREE.Shape, y0: number, y1: number) => lug(s, y0, y1, 1).rotateX(-Math.PI / 2)
  // DRAWING KCAD04: one bolt at the front end of the flange and two at the rear. The second rear one is not on the chart, so its place is EST.
  const ears: V2[] = [a, b, c].map(p => [p[0] - mx, -(p[2] - mz)]), tilt = Math.atan2(a[1] - b[1], a[0] - b[0]) // d is 11 mm lower than d1
  const lean = (g: THREE.BufferGeometry) => g.rotateZ(tilt).translate(mx, my, mz)
  const plate = ears.map(([x, y]) => flat(link(0, 0, 46, x, y, 13, [[0, 0, 38], [x, y, 5]]), 0, 7))
  // gearbox mount. Body bolt: CHART. DRAWING (page 34150100000KAAD08): round bush housing with its axis fore and aft, a long bolt through a
  // fork with curved arms, held to the gearbox by nuts on two studs and by one bolt. Studs: PHOTO, solved from four photos to about 4 mm.
  // No photo shows where the bolt goes, so its place is EST.
  const g = car(1.4, RAIL, -0.445), G: V3 = [g[0], g[1] + 32, g[2] + 62] // bush centre, inboard of the rail and standing above it as drawn; height EST
  const axis = new THREE.Vector3(...TOP_AXIS, 0).normalize(), stand = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis)
  const [S1, S2] = TOP_STUDS.map(p => p.map(v => v * 1000) as V3), S3: V3 = [44, 84, S1[2] - 40]
  const on = (p: V3, m: THREE.BufferGeometry) => m.applyQuaternion(stand).translate(...p), up = (p: V3, h: number) => new THREE.Vector3(...p).addScaledVector(axis, h)
  const eyes = [-30, 30].map(x => new THREE.Vector3(G[0] + x, G[1], G[2]))
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), SHELF = 269.4, ARM = SHELF + 14.6, RISE = SHELF - my, [e0, e1] = eyes, P = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
  // rear mount. DRAWING (page 34150100000KAAD17, removal step 24, and KAAD15): cast bracket on the gearbox's rear flange with two curved arms
  // that end in eyes, the outer one tapped for the long bolt; a deep cast body with a teardrop opening and rubber round a sleeve. The body hangs
  // from two ears on top of the subframe into its tray, two bolts from above and one from below. Flange holes: PHOTO, gearbox/face.ts.
  // Sizes EST, scaled off the drawing by its 10 mm bolts and eyes: opening about twice an eye's width. Bush position EST: 5 mm between the body and
  // the rack tube (axis x 1.050, y 0.297, radius 19 mm), eyes and long bolt over 10 mm. The body stops short of the lower gearbox bolt's head.
  const holes = REAR_HOLES.map(h => h.map(v => v * 1000) as V3), n = REAR_NORMAL, low: V2 = [(holes[2][0] + holes[3][0]) / 2, (holes[2][1] + holes[3][1]) / 2], top: V2 = [(holes[0][0] + holes[1][0]) / 2, (holes[0][1] + holes[1][1]) / 2]
  const span = Math.hypot(top[0] - low[0], top[1] - low[1]), at = (s: number, d: number): V2 => [low[0] + n[1] * s + n[0] * d, low[1] - n[0] * s + n[1] * d]
  const at2 = (x: number, y: number): V2 => car(x / 1000, y / 1000, 0).slice(0, 2) as V2, zed = (z: number) => car(0, 0, z / 1000)[2] // car millimetres
  const r: V3 = [...at2(1082, 254), (holes[0][2] + holes[1][2]) / 2], bed = at2(0, 241)[1], tray = at2(0, REAR_FLOOR)[1]
  const BODY = [zed(-114), zed(-84)], EYES = [[zed(-134), zed(-116)], [zed(-70), zed(-58)]], EARS: V2[] = [[1062, -152], [1062, -28]].map(([x, z]) => [at2(x, 0)[0], zed(z)])
  const curve = (p: V2[]) => new THREE.SplineCurve(p.map(q => new THREE.Vector2(...q))).getPoints(16).map((q): V2 => [q.x, q.y])
  const drop = (R: number, x0: number, x1: number, low: number, c: number): V2[] => { // round the bush above, tapering to a rounded foot below
    const o: V2[] = []; for (let i = 0; i <= 24; i++) { const a = (-12 + i * 8.5) * Math.PI / 180; o.push([r[0] + R * Math.cos(a), r[1] + R * Math.sin(a)]) }
    const [a, b, y] = [at2(x0, 0)[0], at2(x1, 0)[0], at2(0, low)[1]]; for (let i = 0; i <= 6; i++) { const q = Math.PI * (1 + i / 12); o.push([a + c + c * Math.cos(q), y + c + c * Math.sin(q)]) }
    for (let i = 0; i <= 6; i++) { const q = Math.PI * (1.5 + i / 12); o.push([b - c + c * Math.cos(q), y + c + c * Math.sin(q)]) } return o
  }
  const arm = poly([at(66, 7), at(66, 8.5), ...curve([at(40, 8.5), at2(1101, 293), at2(1097, 276), at2(1097, 258)]), at2(1082, 246), ...curve([at2(1068, 259), at2(1076, 275), at2(1083, 294), at2(1093, 317), at2(1106, 337)])])

  // front gearbox mount (manual cars). DRAWING KCAD02 and KAAD19: a round rubber mount with its bolt pointing across the car. Its ring hangs from a
  // wedge-shaped bracket held up to the left rail by two long bolts from below; its centre is bolted to a bracket with three bolts (10 x 1.25 mm,
  // 39 N·m) in the bosses on the gearbox's end. The bolts reach up inside the rail to the chart's two holes: my reading, since those are 47 and
  // 56 mm above its underside. Ring 76 mm across, scaled on the 80 mm between the holes; its centre EST, +/- 25 mm
  // (as high as the rail allows: the drawing shows the wedge's top edge level with the ring's).
  const p5 = car(...C5), p6 = car(...C6), under = car(0, UNDER, 0)[1], F: V3 = [car(1.53, 0, 0)[0], under - 42, -544], SEAT5 = under - 31, SEAT6 = under - 15 // undersides where the bolts seat, EST
  const ends = END_BOSSES.map(([x, y, z]): V3 => [...fromPhoto([x, y]).map(v => v * 1000) as V2, FACE_Z * 1000 - z]), PL = -523 // inner face of the gearbox bracket
  return {
    alu: fin([
      // wedge between the ring and the rail, tapering to the rear, with the drawing's triangular window; each bolt has a flat seat below
      lug(poly([[p6[0] - 15, under], [p6[0] - 15, SEAT6], [p6[0] + 12, SEAT6], [p5[0] - 14, SEAT5], [p5[0] + 13, SEAT5], ...Array.from({ length: 13 }, (_, i): V2 => { const q = (205 - i * 11.25) * Math.PI / 180; return [F[0] + 35 * Math.cos(q), F[1] + 35 * Math.sin(q)] }), [F[0] + 13, under]],
        [hole([[p6[0] + 18, under - 7], [p5[0] - 13, under - 7], [p5[0] - 13, under - 23]])]), -574, -552, 1.5),
      tub([[37, -14], [38, -13], [38, 13], [37, 14]], [[33.5, -14], [33.5, 14]], 'z').translate(...F),
      ...ends.map(([x, y]) => lug(link(F[0], F[1], 17, x, y, 13, [[F[0], F[1], 6.2], [x, y, 5.4]]), PL - 9, PL, 1)), ...ends.map(([x, y, z]) => { // spacers, flat on the side next to the casing's round end
        const l = Math.hypot(x, y), o = Array.from({ length: 28 }, (_, i): V2 => { const u = 11 * Math.cos(i * Math.PI / 14), v = 11 * Math.sin(i * Math.PI / 14), t = Math.max(0, -(u * x + v * y) / l - 7); return [x + u + (t * x) / l, y + v + (t * y) / l] })
        return lug(poly(o, [circle(x, y, 5.4)]), PL - 1, z, 0)
      }),
      ...plate.map(lean), tub([[42, -34], [42, 9], [40, 12]], [[38, -34], [38, 7], [36, 12]], 'y').translate(mx, my, mz),
      // arm: bolted down on the timing case's shelf and running level to the centre stud, with a raised rib along each edge
      flat(link(4, 97, 34, 0, 0, 24, [[0, 0, 7]]), SHELF, ARM).translate(mx, 0, mz), ...[-1, 1].map(k => bar([mx + k * 17, ARM, mz - 26], [mx + 3 + k * 23, ARM, mz - 92], 4, 4, 12)),
      // gearbox side
      ...eyes.map(e => tub([[15, -6.5], [16, -5.5], [16, 5.5], [15, 6.5]], [[5.4, -6.5], [5.4, 6.5]], 'x', 36).translate(e.x, e.y, e.z)),
      ...[S1, S2, S3].map(p => on(p, tub(p === S3 ? [[15, -14], [14, 13]] : [[11.5, 0], [11.5, 13]], [[5.4, p === S3 ? -14 : 0], [5.4, 13]], 'y', 28))),
      // curved arms: both studs to the inboard eye, the bolt to the other, and a tie across the foot
      strap([P(e0.x, S1[1] + 4, S1[2] + 4), P(e0.x, S1[1] + 46, S1[2] - 14), P(e0.x, e0.y - 14, e0.z + 40), e0], 27, 10, X, X),
      strap([P(S2[0] - 17, S2[1] + 3, S2[2]), P(S2[0] - 18, S2[1] + 40, S2[2] - 1), P(S2[0] - 9, S2[1] + 84, S2[2] - 8), P(e0.x - 26, e0.y - 30, e0.z + 12), e0], 25, 10, X, X),
      strap([P(e1.x, S3[1] + 13, S3[2]), P(e1.x, S3[1] + 46, S3[2] - 8), P(e1.x, e1.y - 18, e1.z + 28), e1], 27, 10, X, X),
      strap([up(S1, 7), up(S1, 9).lerp(up(S3, 12), 0.5), up(S3, 11)], 20, 9, axis, axis),
      ...[[S1, e0.x + 1], [S2, S2[0] - 14]].map(([p, x]) => { const q = p as V3, h = (x as number) - q[0]; return strap([up(q, 8), P(q[0] + h / 2, q[1] + 8, q[2] + 1), P(q[0] + h, q[1] + 8, q[2] + 2)], 21, 9, axis, axis, 4) }),
      // rear bracket: plate on the gearbox flange, two webs, two eyes
      // (its back is relieved between the four pads, which keeps it 10 mm from the differential)
      lug(poly([at(-13, 4.6), at(-13, 9), at(span + 12, 9), at(span + 12, 4.6)]), r[2] - 28, r[2] + 41, 1),
      ...holes.map(h => turn([[10, 0], [10, 5]], 'y', 24).rotateZ(Math.atan2(n[1], n[0]) - Math.PI / 2).translate(...h)),
      ...[-120.5, -65.5].map(z => lug(arm, zed(z) - 4.5, zed(z) + 4.5, 1)), // inboard of two bosses that stand out from the casing
      ...EYES.map(([a, b]) => tub([[15, a], [16, a + 1], [16, b - 1], [15, b]], [[5.4, a], [5.4, b]], 'z', 36).translate(r[0], r[1], 0)),
      lug(poly([at(14, 7), at(14, 14), at(44, 14), at(48, 7)]), r[2] - 25, r[2] + 25, 1),
      // rear mount: the body, with a thicker rim at each end of the opening, its foot, and the band behind it that joins the two ears
      lug(poly(drop(29.5, 1056, 1106, REAR_FLOOR, 8), [hole(drop(23.5, 1066, 1100, REAR_FLOOR + 15, 9))]), BODY[0], BODY[1], 1.5),
      cyl(12, 12, 'y', [at2(1080, 0)[0], tray + 6, zed(-92)]),
      flat(poly([[EARS[0][0] - 22, -EARS[1][1] - 4], [EARS[0][0] - 22, -EARS[0][1] + 4], [EARS[0][0] - 3, -EARS[0][1] + 4], [EARS[0][0] - 3, -BODY[0] + 4], [EARS[0][0] + 3, -BODY[0] - 3], [EARS[0][0] + 3, -BODY[1] + 3], [EARS[0][0] - 3, -BODY[1] - 4], [EARS[0][0] - 3, -EARS[1][1] - 4]]), bed, bed + 12),
      ...EARS.map(([x, z]) => flat(link(x, -z, 13, x - 11, -z, 11, [[x, -z, 5.4]]), bed, bed + 13)),
    ]),
    steel: fin([
      cyl(6, 56, 'z', [F[0], F[1], -541]), ...bolt([F[0], F[1], PL], 'z', 12), ...bolt([F[0], F[1], F[2] - 15], '-z', 12), ...ends.flatMap(([x, y]) => bolt([x, y, PL - 9], '-z', 10)),
      ...([[p5, SEAT5], [p6, SEAT6]] as [V3, number][]).flatMap(([[x, y, z], seat]) => [cyl(5, y + 2 - seat, 'y', [x, (y + 2 + seat) / 2, z]), ...bolt([x, seat, z], '-y', 10)]),
      tub([[36, -23], [36, 23]], [[33, -23], [33, 23]], 'x').translate(...G), cyl(5, 84, 'x', G), ...bolt([G[0] + 37, G[1], G[2]], 'x', 10), ...bolt([G[0] - 37, G[1], G[2]], '-x', 10),
      // housing's seat on the rail, tied to the ring by two gussets
      flat(link(-36, -g[2] - 4, 14, 36, -g[2] - 4, 14, [[-36, -g[2] - 4, 5.4], [0, -g[2], 5.4], [36, -g[2] - 4, 5.4]]), 0, 5).translate(g[0], g[1], 0), ...[-19, 19].map(x => lug(poly([[74, g[1] + 3], [26, g[1] + 3], [26, G[1] - 24], [34, G[1] + 12], [42, G[1] + 12], [60, g[1] + 32]].map(([z, y]): V2 => [z - G[2], y])), x - 2, x + 2).rotateY(Math.PI / 2).translate(G[0], 0, 0)),
      box(36, G[1] - g[1] - 2, 4, [G[0], (G[1] + g[1]) / 2, G[2] - 36]),
      ...[-36, 0, 36].flatMap(x => bolt([g[0] + x, g[1] + 5, x ? g[2] + 4 : g[2]], 'y', 10)), ...[S1, S2].flatMap(p => bolt([0, 13, 0], 'y', 10).map(m => on(p, m))), ...bolt([0, 13, 0], 'y', 10).map(m => on(S3, m)),
      ...[a, b, c].flatMap(p => bolt([p[0], p[1] + 7.5, p[2]], 'y', 10)), cyl(6, 34, 'y', [mx, ARM - 13, mz]), ...bolt([mx, ARM, mz], 'y', 12),
      ...[-16, 16].flatMap(x => bolt([mx + 6 + x, ARM, mz - 116], 'y', 10)),
      // rear mount: long bolt from the engine side into the tapped eye, three short ones into the gearbox
      cyl(5.2, 77, 'z', [r[0], r[1], zed(-95.5)]), ...bolt([r[0], r[1], EYES[1][1]], 'z', 10.5), tub([[9, EYES[0][1] + 0.3], [9, EYES[1][0] - 0.3]], [[5.4, EYES[0][1] + 0.3], [5.4, EYES[1][0] - 0.3]], 'z', 28).translate(r[0], r[1], 0),
      ...[0, 1, 3].flatMap(i => bolt([0, 0, 0], 'y', 10).map(m => m.rotateZ(Math.atan2(n[1], n[0]) - Math.PI / 2).translate(holes[i][0] + n[0] * 9, holes[i][1] + n[1] * 9, holes[i][2]))),
      ...EARS.flatMap(([x, z]) => bolt([x, bed + 13, z], 'y', 10)), ...bolt([at2(1080, 0)[0], tray - 3, zed(-92)], '-y', 10),
    ]),
    rubber: fin([
      tub([[33.5, -12], [33.5, 12]], [[30, -12], [30, 12]], 'z').translate(...F), tub([[14, -14.5], [14, 14.5]], [[6, -14.5], [6, 14.5]], 'z').translate(...F), ...around(3, q => box(20, 12, 24, [22, 0, 0]).rotateZ(q + 0.5).translate(...F)),
      turn([[37.9, -32], [37.9, 6], [35.5, 18], [28, 32], [19, RISE - 6], [17, RISE - 4], [17, RISE]], 'y').translate(mx, my, mz),
      ...[-1, 1].map(s => lug(link(0, 0, 12, s * 24, -14, 9), -21, 21).rotateY(Math.PI / 2).translate(...G)), tub([[13, -23], [13, 23]], [[5, -23], [5, 23]], 'x').translate(...G), tub([[33, -21], [33, 21]], [[30, -21], [30, 21]], 'x').translate(...G),
      // round the sleeve, two arms down to the walls, and a stop above and below
      tub([[15.5, BODY[0] + 3], [15.5, BODY[1] - 3]], [[8.8, BODY[0] + 3], [8.8, BODY[1] - 3]], 'z', 32).translate(r[0], r[1], 0),
      ...([[-20, -24], [16.5, -27]] as V2[]).map(([x, y]) => lug(link(r[0] + x * 0.35, r[1] + y * 0.35, 7, r[0] + x, r[1] + y, 6), BODY[0] + 4, BODY[1] - 4, 1)),
      lug(link(r[0] - 8, r[1] + 21, 3.5, r[0] + 8, r[1] + 21, 3.5), BODY[0] + 3, BODY[1] - 3), lug(link(at2(1078, 0)[0], tray + 17, 6, at2(1088, 0)[0], tray + 17, 6), BODY[0] + 3, BODY[1] - 3, 1),
    ]),
  }
}
