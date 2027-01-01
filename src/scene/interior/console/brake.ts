/**
 * Handbrake below the hood, down to the cables' guide on the tunnel.
 * DRAWING (Honda manual, lever and cables apart, and the linkage in the car; US 2007-08 parts drawing 47105-SLN-A02; UK parts list 85189 for the names and counts): a pressed bracket with a foot
 * in front and a leg behind, one bolt each; a lever plate on a large pivot; a curved skirt under the hood that turns with it and closes the slot; the warning switch on the bracket with one screw;
 * the rod with its thread, the spring, the equaliser with a cross pin, the long adjusting nut; the cables' barrel ends; and a guide of two saddles with one bolt.
 * PHOTO (a 2008 UK SE, from above): the hood's rounded end stands on a flat dark surface, which is the skirt.
 * EST: every size and place, and the shapes of the toothed sector, the pawl, the button's rod and its spring, which the drawings hardly show. The drawings are of drum-brake cars.
 */
import * as THREE from 'three'
import { bevelled, coil, cyl, floorTop, merge, rbox, tube, type V3 } from '../../chassis/geo'
import { turn, type V2 } from '../controls/build'
import { CLICK, GUIDE, HAND, hookAt, hookCar, PAWL, ROD } from './brakeMotion'

const PI = Math.PI, SIDES = [-1, 1] as const
const at = (r: number, a: number): V2 => [r * Math.cos(a), r * Math.sin(a)]
/** Flat plate, `t` thick, its middle at `z`, with round holes [x, y, r] */
function plate(pts: V2[], z: number, t: number, holes: V3[] = []) {
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), b = 0.0004; for (const [x, y, r] of holes) s.holes.push(new THREE.Path().absarc(x, y, r, 0, 2 * PI, true) as THREE.Path)
  return new THREE.ExtrudeGeometry(s, { depth: t - 2 * b, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 8 }).translate(0, 0, z - t / 2 + b)
}
const pin = (x: number, y: number, r: number, z0: number, z1: number, seg = 18) => cyl(r, Math.abs(z1 - z0), seg).rotateX(PI / 2).translate(x, y, (z0 + z1) / 2)
/** Bolt with its own washer, 8 x 20 mm, head up */
const bolt = (x: number, y: number, z: number) => merge([cyl(0.0088, 0.0016, 20).translate(x, y + 0.0008, z), cyl(0.0068, 0.0055, 6).translate(x, y + 0.0042, z), cyl(0.004, 0.02, 12).translate(x, y - 0.009, z)])

/** Teeth: the pawl's tip sits at angle TIP in the lever's axes and in a gap at every click */
export const TEETH = { r: 0.04, deep: 0.0022, tip: -0.1 }
/** Feet of the bracket: x from the pivot, z of the bolt */
export const FEET: V2[] = [[0.066, -0.028], [-0.028, -0.028]]
/** The feet stand on raised seats on the tunnel, level with the carpet. EST: with the 20 mm bolts of the parts list the tips would otherwise reach the fuel tank, 12 mm below the tunnel. */
const SEAT = 0.008
const footY = (x: number) => floorTop(HAND.at[0] + x, HAND.at[2] - 0.028) - HAND.at[1] + 0.0004 + SEAT
const OUTER = -0.0095, SHEET = 0.0026

function bracket() {
  const [f, r] = FEET, yf = footY(f[0]), yr = footY(r[0]), foot = (x: number, y: number) => {
    const s = Math.atan2(floorTop(HAND.at[0] + x + 0.01, -0.05) - floorTop(HAND.at[0] + x - 0.01, -0.05), 0.02), g = rbox(0.028, SHEET, 0.03, 0.001, 1); return merge([g.rotateZ(s).translate(x, y + SHEET / 2, f[1]), cyl(0.0125, SEAT, 24).translate(0, -SEAT / 2, 0).rotateZ(s).translate(x, y + 0.0002, f[1])])
  }
  const w = 0.012, side = plate([[-0.0085, 0], [-0.0055, 0.0065], [0.006, 0.0085], [0.054, -0.019], [0.0615, -0.05], [f[0] + w, yf + 0.03], [f[0] + w, yf + 0.002], [f[0] - w, yf + 0.001], [f[0] - w - 0.004, yf + 0.04], [0.02, -0.1], [0.0, -0.1], [r[0] + w + 0.004, yr + 0.045], [r[0] + w, yr + 0.002], [r[0] - w, yr + 0.001], [r[0] - w, yr + 0.03], [-0.0245, -0.052], [-0.0145, -0.037], [-0.003, -0.0225]], OUTER, SHEET, [[0.028, -0.078, 0.009], [-0.016, -0.066, 0.008]])
  // toothed sector, held off the side plate by the pivot and two rivets
  const { r: R, deep, tip } = TEETH, from = tip + HAND.off - 1.5 * CLICK, n = HAND.clicks + 3, edge: V2[] = []
  for (let i = 0; i < n; i++) edge.push(at(R + deep, from + i * CLICK), at(R + deep, from + (i + 0.12) * CLICK), at(R, from + (i + 0.3) * CLICK), at(R, from + (i + 0.62) * CLICK))
  const end = from + n * CLICK, sector = plate([[-0.009, 0], at(0.011, 2.2), at(0.016, 1.1), at(R - 0.003, end + 0.08), at(R, end), ...edge.slice().reverse(), at(R + 0.001, from - 0.05), [0.0525, -0.019], [0.0605, -0.04], [0.058, -0.052], [0.049, -0.05], [0.0445, -0.03], at(0.033, -0.5), at(0.02, -0.7), [-0.004, -0.0105]], 0, 0.0034)
  return merge([side, foot(f[0], yf), foot(r[0], yr), sector, pin(0, 0, 0.0065, OUTER, 0.0105, 24), pin(0, 0, 0.0075, OUTER - 0.0022, OUTER - 0.0013, 28), pin(0, 0, 0.0088, 0.0086, 0.0112, 28), pin(0.0545, -0.045, 0.003, OUTER - 0.0028, 0.0028), pin(0.0508, -0.0245, 0.003, OUTER - 0.0028, 0.0028)])
}
/** Two cheeks of the lever, the right one with a window on the teeth, joined by the rod's hook pin and the pawl's pin. They reach up into the hood. */
function cheeks() {
  const h = hookAt(0), l = Math.hypot(h.x, h.y), u: V2 = [h.x / l, h.y / l], q = (d: number, s: number): V2 => [u[0] * d - u[1] * s, u[1] * d + u[0] * s]
  const pts: V2[] = [[-0.0085, 0.006], [0.0, 0.0115], [0.03, 0.028], [0.075, 0.041], [0.075, 0.024], [0.062, 0.006], [0.0395, -0.0105], [0.0385, -0.033], [0.031, -0.037], q(l + 0.002, 0.0062), q(l + 0.0065, 0.002), q(l + 0.0062, -0.0035), q(l - 0.004, -0.0075), [-0.0105, -0.005]]
  return merge([plate(pts, -0.0065, 0.0024), plate(pts, 0.0065, 0.0024, [[0.04, 0.0045, 0.0085]]), pin(h.x, h.y, 0.0036, -0.0078, 0.0098), pin(h.x, h.y, 0.0052, 0.0078, 0.0096), pin(PAWL[0], PAWL[1], 0.0028, -0.0078, 0.0108)])
}
/** Pawl, origin on its pin: a nose for the teeth and an arm for the button's rod */
export function pawl() {
  const t = at(TEETH.r + 0.0003, TEETH.tip), n: V2 = [t[0] - PAWL[0], t[1] - PAWL[1]], back = (d: number, a: number): V2 => { const [x, y] = at(TEETH.r + d, TEETH.tip + a); return [x - PAWL[0], y - PAWL[1]] }
  return merge([plate([n, back(0.0008, 0.005), back(0.0035, 0.018), [-0.0065, -0.0005], [-0.0045, 0.0055], [-0.0032, 0.0205], [0.0022, 0.021], [0.0058, 0.004], [0.0045, -0.0055], back(0.0075, -0.12), back(0.0029, -0.0125), back(0.0005, -0.004)], 0, 0.0034, [[0, 0, 0.0031]]),
    ...SIDES.map(s => pin(0, 0, 0.0052, s * 0.0019, s * 0.0048, 14))])
}
/** The skirt: narrow in front, where it rises through the slot, wider than the slot behind the pivot, where it only swings down, and curved round the pivot in front so that the slot stays closed as the lever rises. Hollow where the plates go through it, inside the hood. */
export function skirt() {
  const R = 0.1325, line: [V2, number][] = [[[-0.0548, -0.0338], 0.0208], [[-0.045, -0.032], 0.0208], [[-0.037, -0.0275], 0.0208], [[-0.026, -0.021], 0.0208], [[-0.0175, -0.0182], 0.0208], [[-0.0128, -0.0172], 0.0208], [[-0.0108, -0.0171], 0.0208], [[0.0, -0.0168], 0.0178], [[0.012, -0.0166], 0.0142], [[0.03, -0.0166], 0.0142], [[0.06, -0.0166], 0.0136], [[0.0785, -0.0166], 0.0136], [[0.085, -0.0166], 0.0136], [[0.1, -0.0166], 0.0136], [[0.122, -0.0168], 0.0136], [[0.1298, -0.0196], 0.0136]]
  for (let i = 0; i <= 8; i++) line.push([at(R, -0.187 - (0.36 * i) / 8), 0.0136 - 0.002 * (i / 8) ** 2])
  const t = 0.0024, out: THREE.BufferGeometry[] = [], hollow = (x: number) => x > -0.011 && x < 0.079
  const strip = (a: number, b: number, z0: (w: number) => number, z1: (w: number) => number) => {
    const p: number[] = [], ix: number[] = []
    for (let i = a; i <= b; i++) { const [[x, y], w] = line[i], q = line[Math.min(b, i + 1)][0], o = line[Math.max(a, i - 1)][0], l = Math.hypot(q[0] - o[0], q[1] - o[1]), nx = -(q[1] - o[1]) / l, ny = (q[0] - o[0]) / l; for (const [d, z] of [[0, z0(w)], [0, z1(w)], [-t, z1(w)], [-t, z0(w)]]) p.push(x + nx * d, y + ny * d, z) }
    for (let i = 0; i < b - a; i++) for (let k = 0; k < 4; k++) { const u = i * 4 + k, v = i * 4 + ((k + 1) % 4); ix.push(u, v, u + 4, v, v + 4, u + 4) }
    const e = (b - a) * 4; ix.push(0, 2, 1, 0, 3, 2, e, e + 1, e + 2, e, e + 2, e + 3)
    let g: THREE.BufferGeometry = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g = g.toNonIndexed(); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((g.attributes.position.count) * 2), 2)); return g
  }
  const first = line.findIndex(l => hollow(l[0][0])), last = line.length - 1 - [...line].reverse().findIndex(l => hollow(l[0][0]))
  // the opening is narrower at the rear, where the hood tapers, so that no metal shows beside it; the bracket's plate comes up through its left side
  const wider = line.findIndex(l => l[0][0] > 0.02)
  // whole behind and in front of the opening, a rail either side of it
  out.push(strip(0, first, w => -w, w => w), strip(last, line.length - 1, w => -w, w => w), strip(first, wider, w => -w, () => -0.0113), strip(first, wider, () => 0.0086, w => w), strip(wider, last, w => -w, () => -0.0119), strip(wider, last, () => 0.0119, w => w))
  return merge(out)
}
/** Warning lamp switch 47342-SAA-014: its plunger is held down by the released lever. One 4 x 10 mm screw. */
const SW: V2 = [0.0335, -0.0575]
function lampSwitch() {
  const [x, y] = SW
  return { body: merge([rbox(0.017, 0.017, 0.0056, 0.0012).translate(x, y, -0.0053), rbox(0.009, 0.011, 0.005, 0.001).translate(x + 0.0115, y - 0.004, -0.0053), pin(x, y + 0.0025, 0.0038, OUTER, -0.0053, 14)]), plunger: cyl(0.0019, 0.0145, 12).translate(x, y + 0.0142, -0.0057),
    screw: merge([pin(x, y - 0.003, 0.0037, OUTER - 0.0036, OUTER - 0.0013, 16), pin(x, y - 0.003, 0.0019, OUTER, -0.004, 10), ...[0, PI / 2].map(a => rbox(0.0042, 0.0009, 0.0006, 0.0002, 1).rotateZ(a).translate(x, y - 0.003, OUTER - 0.0038))]) }
}
/** Spread of the two cables at the equaliser and the guide, either side of the rod. EST */
export const SPREAD = 0.023
/** Rod, spring, equaliser, pin, nut and the cables' ends in the line's own axes: origin on the hook, +y back along the rod, z across the car. Everything here moves as one, held in line by the pull. */
function draw() {
  const E = ROD, t = 0.002, eq = merge([ // two folded ears round the barrel ends, joined by a flat web round the pin. DRAWING
    ...[-1, 1].flatMap(s => [rbox(t, 0.021, 0.066, 0.0006, 1).translate(s * 0.0062, E - 0.001, 0)]), ...[-1, 1].map(s => rbox(0.0144, t, 0.018, 0.0006, 1).translate(0, E - 0.0125, s * 0.024))])
  const ends = SIDES.map(s => merge([cyl(0.0048, 0.0156, 16).rotateZ(PI / 2).translate(0, E - 0.004, s * SPREAD), cyl(0.0015, 0.085, 8).translate(0, E + 0.0385, s * SPREAD)]))
  return {
    rod: merge([rbox(0.0045, 0.02, 0.0075, 0.0012).translate(0, 0.009, 0), new THREE.TorusGeometry(0.0053, 0.0022, 8, 18), cyl(0.003, E - 0.05 - 0.012, 14).translate(0, (E - 0.05 + 0.012) / 2, 0),
      cyl(0.0062, 0.0014, 18).translate(0, E - 0.0538, 0), cyl(0.0027, 0.078, 12).translate(0, E - 0.013, 0), ...Array.from({ length: 60 }, (_, i) => cyl(0.0031, 0.0006, 14).translate(0, E - 0.0505 + i * 0.00125, 0))]),
    spring: coil(0.0054, 0.0008, 11, 0.0445).translate(0, E - 0.053, 0), eq,
    // the pin lies across the ears and the rod goes through it; the long nut's rounded nose seats in it
    pin: merge([cyl(0.0052, 0.021, 20).rotateZ(PI / 2).translate(0, E, 0), turn([[0.0033, 0], [0.0046, 0.0012], [0.0052, 0.004], [0.0052, 0.013], [0.0033, 0.013]], [0, E + 0.0042, 0], [0, E + 0.02, 0], 20), cyl(0.0065, 0.0075, 6).translate(0, E + 0.0208, 0)]), ends: merge(ends),
  }
}
/** Direction from the guide to the hook at half travel, and the cables' places across it */
const lineTo = () => hookCar((HAND.off + HAND.on) / 2).sub(GUIDE).normalize()
/** Guide on the tunnel, cable ends in it, and the sheaths from there to the grommets in the tunnel (frame/floor.ts CABLES). Car axes. */
function guide() {
  const u = lineTo(), z = new THREE.Vector3(0, 0, 1).addScaledVector(u, -u.z).normalize(), n = new THREE.Vector3().crossVectors(z, u).normalize(), M = new THREE.Matrix4().makeBasis(n, u, z.clone().negate()).setPosition(GUIDE), p = (a: number, b: number, c: number) => new THREE.Vector3(a, b, -c).applyMatrix4(M).toArray() as V3
  if (n.y < 0) throw new Error('guide is upside down')
  const X = GUIDE.x + 0.006, slope = Math.atan2(floorTop(X + 0.02, 0) - floorTop(X - 0.02, 0), 0.04), y0 = floorTop(X, 0) + 0.0004, lie = (x: number, q: number, h: number): V3 => [x, floorTop(x, q) + h, q]
  const saddle = (s: number) => { const a = Array.from({ length: 19 }, (_, i) => (i / 18) * PI), o = a.map((v): V2 => [0.0088 * Math.sin(v), 0.0088 * Math.cos(v)]), i = a.map((v): V2 => [0.0066 * Math.sin(v), 0.0066 * Math.cos(v)]).reverse(), sh = new THREE.Shape([...o, ...i].map(q => new THREE.Vector2(...q))); return new THREE.ExtrudeGeometry(sh, { depth: 0.026, bevelEnabled: false }).rotateX(PI / 2).translate(0, 0.013, s * SPREAD).applyMatrix4(M) }
  const lean = Math.tan(slope), legs = SIDES.flatMap(k => [-1, 1].map(e => { // straight sides of each saddle, down to the base
    const g = rbox(0.03, 0.026, 0.0022, 0.0005, 1).translate(-0.015, 0, 0), q = g.attributes.position, v = new THREE.Vector3(); g.translate(0, 0, k * SPREAD + e * 0.0077)
    for (let i = 0; i < q.count; i++) { const low = q.getX(i) < -0.015; v.fromBufferAttribute(q, i).applyMatrix4(M); if (low) v.addScaledVector(n, (y0 + 0.001 + lean * (v.x - X) - v.y) / (n.y - lean * n.x)); q.setXYZ(i, v.x, v.y, v.z) }
    g.computeVertexNormals(); return g }))
  return {
    base: merge([...SIDES.map(saddle), ...legs, rbox(0.0022, 0.011, 2 * SPREAD - 0.015, 0.0006, 1).translate(0.0015, -0.006, 0).applyMatrix4(M), // DRAWING: a plate joins the two saddles
      rbox(0.062, 0.0024, 0.074, 0.0008, 1).rotateZ(slope).translate(X, y0 + 0.0012, 0)]), bolt: bolt(0, 0, 0).rotateZ(slope).translate(X, y0 + 0.0024, 0),
    ferrules: merge(SIDES.map(s => turn([[0.0021, 0], [0.0048, 0], [0.0048, 0.012], [0.0042, 0.0125], [0.0042, 0.0145], [0.0062, 0.015], [0.0062, 0.0365], [0.0055, 0.0375], [0.0055, 0.041], [0.0021, 0.041]], p(0, 0.022, s * SPREAD), p(0, -0.019, s * SPREAD), 20))),
    sheath: merge(SIDES.map(s => tube([p(0, -0.012, s * SPREAD), p(0, -0.02, s * SPREAD), lie(-0.136, s * 0.032, 0.0066), lie(-0.165, s * 0.043, 0.0068), [-0.19, floorTop(-0.19, 0.05) - 0.004, s * 0.05], [-0.197, floorTop(-0.19, 0.05) - 0.017, s * 0.0535]], 0.0046, 36, 8))),
  }
}
/** All that lies hidden under the console, a shape set of its own (src/perf/builders.ts `handbrake`), fetched when it can first be seen. The plates, pawl and button's rod have the pivot as origin and turn with the lever; bracket, bolts and switch are fixed, from the pivot; `draw` is along the rod; `guide` is in car axes. */
export function buildBrake() {
  const s = lampSwitch(), [f, r] = FEET
  return {
    bracket: bracket(), bolts: merge([bolt(f[0], footY(f[0]) + SHEET, f[1]), bolt(r[0], footY(r[0]) + SHEET, r[1])]), switchBody: s.body, plunger: s.plunger, screw: s.screw,
    cheeks: cheeks(), pawl: pawl(), pawlSpring: coil(0.0062, 0.0005, 3, 0.0032).rotateX(PI / 2).translate(PAWL[0], PAWL[1], 0.0079),
    // from the pawl's arm up the tube to the button, with the spring that pushes the button out; hidden by the grip
    pushRod: cyl(0.0021, 0.122, 8).rotateZ(PI / 2).translate(0.1225, 0.0325, 0), pushSpring: coil(0.0062, 0.0006, 8, 0.036).rotateZ(PI / 2).translate(0.188, 0.0325, 0),
    draw: draw(), guide: guide(),
  }
}
