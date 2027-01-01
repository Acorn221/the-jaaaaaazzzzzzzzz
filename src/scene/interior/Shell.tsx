import { use } from 'react'
import { built } from '../../perf/build'
import * as THREE from 'three'
import { sideZ } from '../../geo/body'
import { bevelled, cyl, floorTop, merge, rbox, tube, type V3 } from '../chassis/geo'
import { M } from '../mats'
import { Part } from '../Part'
import { buildBelt } from '../missing/belt'
import { BeltAdjuster } from '../missing/Small'

/**
 * Pillar and sill mouldings and belts; the boot is in boot/, the roof in trim/. Every piece is hung off the real body surface.
 * Arrangement and colours follow the boot and cabin photos in Honda's 2005 UK brochure (pages 7 and 8). All sizes are judged from them.
 */
const DIM = {
  bPillar: { top: [-0.342, 1.43], foot: [-0.25, 0.3], half: 0.045, depth: 0.122, reel: 0.004 /* extra depth at the foot, over the belt reel */ },
  belt: 0.046,
} as const
const PI = Math.PI, SIDES = [-1, 1] as const, D = THREE.DoubleSide
const light = new THREE.MeshStandardMaterial({ color: '#a9aaa6', roughness: 0.9, side: D }), black = new THREE.MeshStandardMaterial({ color: '#232323', roughness: 0.88, side: D })
const web = new THREE.MeshStandardMaterial({ color: '#272727', roughness: 0.8, side: D })
const mix = (a: number, b: number, t: number) => a + (b - a) * t, step = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Piecewise linear x for a height y, points listed bottom to top. */
const at = (pts: readonly (readonly [number, number])[], y: number) => { let i = 1; while (i < pts.length - 1 && pts[i][1] < y) i++; const [a, b] = [pts[i - 1], pts[i]]; return mix(a[0], b[0], Math.min(1, Math.max(0, (y - a[1]) / (b[1] - a[1])))) }

/** A moulded panel on the car's right side: its edges roll back towards the body. `z` gives the inner face. */
function moulding(y0: number, y1: number, xa: (y: number) => number, xb: (y: number) => number, z: (x: number, y: number) => number, nx: number, ny: number, r = 0.016, notch?: readonly [number, number, number]) {
  // notch: x from, x to, top; its edge row is moved to that height and the faces below it are left out
  const nj = notch ? Math.ceil(((notch[2] - y0) / (y1 - y0)) * ny) : -1, gap = (i: number) => { const y = notch![2]; const x = (k: number) => mix(xa(y), xb(y), k / nx); return x(i) > notch![0] && x(i - 1) < notch![1] }
  const p: number[] = [], uv: number[] = [], idx: number[] = []
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const y = j === nj && ((i && gap(i)) || (i < nx && gap(i + 1))) ? notch![2] : mix(y0, y1, j / ny), a = xa(y), b = xb(y), u = i / nx, x = mix(a, b, u)
    const e = Math.max(0, Math.min(Math.abs(x - a), Math.abs(b - x), y - y0, y1 - y) / r), roll = e < 1 ? 1 - Math.sqrt(1 - (1 - e) ** 2) : 0
    p.push(x, y, z(x, y) + roll * r * 1.5); uv.push(x, y)
    if (i && j && !(j <= nj && gap(i))) { const q = j * (nx + 1) + i; idx.push(q, q - 1, q - nx - 2, q, q - nx - 2, q - nx - 1) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g
}
/** Flat webbing along a path, its width lying fore and aft. */
function webbing(path: V3[]) {
  const c = new THREE.CatmullRomCurve3(path.map(q => new THREE.Vector3(...q)), false, 'centripetal'), n = 40, p: number[] = [], idx: number[] = []
  for (let i = 0; i <= n; i++) { const q = c.getPoint(i / n), t = c.getTangent(i / n), w = new THREE.Vector3(1, 0, 0).addScaledVector(t, -t.x).normalize().multiplyScalar(DIM.belt / 2); p.push(q.x - w.x, q.y - w.y, q.z - w.z, q.x + w.x, q.y + w.y, q.z + w.z); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g
}
/** Front edge of the rear door card, [x, y] bottom to top; copied from `card` in body/doors/geo.ts. */
const CARD = [[-0.45, 0.378], [-0.35, 0.4], [-0.318, 0.46], [-0.3, 0.6], [-0.295, 0.812], [-0.325, 0.99], [-0.33, 1.15]] as const
/** True once the painted steel sill and rear jamb (frame/side) are in: the cover then stops under the door seal and the upstand at the rear door's foot goes. */
const PAINTED_SILL = true
/** Lengths of the sill cover: x from, x to, and the foot of its inner leg (0: none). */
type Leg = readonly [number, number, number]
const LEGS: Leg[] = [[0.815, 0.405, 0.248], [0.405, 0.388, 0.2525], [0.388, 0.364, 0.2615], [0.364, 0.34, 0.271], [0.34, -0.09, 0.276], [-0.09, -0.16, 0.27]], STEP: Record<number, Leg> = { 1: [-0.16, -0.32, 0.276], [-1]: [-0.16, -0.32, 0.244] } // the floor is higher on the right here, over the exhaust
const cap = ([a, b, y]: Leg) => bevelled([...(y ? [[0.6405, y], [0.637, y], [0.637, 0.338]] : [[0.6545, 0.335], [0.6535, 0.349]]), ...(PAINTED_SILL ? [[0.655, 0.35], [0.674, 0.3475], [0.6825, 0.338], [0.681, 0.335], [0.672, 0.342]] : [[0.655, 0.35], [0.72, 0.338], [0.738, 0.312], [0.738, 0.24], [0.7345, 0.24], [0.7345, 0.311], [0.718, 0.333]]), [0.656, 0.344], ...(y ? [[0.6405, 0.335]] : [])] as [number, number][], a - b, 0.0008).rotateY(-PI / 2).translate(a, 0, 0)
/** Way out for the yellow leads of the belt tensioner and the side crash sensor at the pillar's foot (wiring/floorShapes.ts): x from, x to, top. EST: no photo shows it; behind the sill cover's inner leg, so out of sight. */
const NOTCH = [-0.25, -0.214, 0.346] as const
/** The sill cover at the pillar's foot, its outer lip cut back over the same leads. EST */
const stepTrim = (s: number) => { const [a, b, y] = STEP[s], p = -0.2225, q = -0.2715; return merge([cap([a, p, y]), bevelled([[0.6405, y], [0.637, y], [0.637, 0.338], [0.655, 0.35], [0.668, 0.3483], [0.668, 0.3428], [0.656, 0.344], [0.6405, 0.335]], p - q, 0.0008).rotateY(-PI / 2).translate(p, 0, 0), cap([q, b, y])]) }
/**
 * Rear door sill trim, along the car: [x, height of the inner top edge, outer edge z, y]. PHOTO (rear seats raised, doors open) and PICTURE (Honda's parts drawing): one dark moulding from the
 * centre pillar's foot to the rear jamb, its tall inner face standing on the carpet, its outer edge under the door seal, sweeping up at the back. EST: every size; the heights follow the carpet and the seal here.
 */
const REAR_SILL: [number, number, number, number][] = [[-0.312, 0.35, 0.6825, 0.338], [-0.42, 0.352, 0.6825, 0.338], [-0.5, 0.36, 0.6825, 0.338], [-0.6, 0.372, 0.6825, 0.338], [-0.64, 0.385, 0.6825, 0.339], [-0.67, 0.408, 0.6825, 0.343], [-0.7, 0.42, 0.6825, 0.357], [-0.73, 0.424, 0.6825, 0.38], [-0.76, 0.428, 0.6855, 0.41], [-0.79, 0.434, 0.695, 0.434], [-0.82, 0.446, 0.709, 0.448], [-0.848, 0.461, 0.72, 0.462]]
function rearSill(s: number) {
  const c = new THREE.CatmullRomCurve3(REAR_SILL.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal'), e = new THREE.CatmullRomCurve3(REAR_SILL.map(([x, , z, y]) => new THREE.Vector3(x, y, z)), false, 'centripetal')
  const p: number[] = [], uv: number[] = [], ix: number[] = [], N = 36, R = 0.008
  for (let i = 0; i <= N; i++) {
    const { x, y } = c.getPoint(i / N), o = e.getPoint(i / N), IN = 0.637, foot = Math.min(y - 0.02, floorTop(x, s * 0.635, false) + 0.004), dz = o.z - IN - R, up = o.y - y
    // foot, inner face, the rounded edge, the top falling to the seal, and a lip that goes on under it
    const row: [number, number][] = [[IN + 0.001, foot], [IN, y - R], ...[1, 2, 3].map((k): [number, number] => [IN + R - R * Math.cos((k * PI) / 6), y - R + R * Math.sin((k * PI) / 6)]), [IN + R + dz * 0.35, y + up * 0.22], [IN + R + dz * 0.7, y + up * 0.6], [o.z, o.y], [o.z + 0.005, o.y - 0.003]]
    row.forEach(([z, h], j) => { p.push(x, h, z); uv.push(x, z + h); if (i && j) { const q = i * row.length + j, u = q - row.length; ix.push(u - 1, q - 1, u, u, q - 1, q) } })
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g
}
/** Shapes, for perf/pageBuilders.ts */
export function build() {
  const B = DIM.bPillar, bx = (y: number) => at([B.foot, B.top] as [number, number][], y)
  const bFace = (x: number, y: number) => sideZ(x, y) - B.depth - B.reel * step(0.62, 0.5, y), // the rear door card reaches the pillar's centre line below the window, so there the trim stops just short of the card's front edge
    pw = (y: number) => mix(0.08, 0.052, step(0.3, 0.7, y)), card = (y: number) => at(CARD, y) + 0.004,
    rearEdge = (y: number, half: number) => mix(Math.max(bx(y) - half, card(y)), bx(y) - half, step(1.005, 1.045, y)), mx = (y: number) => (rearEdge(y, pw(y)) + bx(y) + pw(y)) / 2,
    onB = (y: number, d = 0.012): V3 => [mx(y), y, bFace(mx(y), y) - d]
  const beltTop: V3 = onB(1.2, 0.028), rearTop: V3 = [-1.03, 1.33, sideZ(-1.03, 1.33) - 0.085], rearFoot: V3 = [-0.85, 0.515, 0.655],
    rearRun: V3[] = [rearTop, [-0.975, 1.1, 0.623], [-0.945, 1.0, 0.642], [-0.905, 0.85, 0.662], [-0.875, 0.66, 0.664], rearFoot] // PHOTO (2008 car, rear door open; Honda's boot photo): hangs between the seatback's outer edge and the door; the back, 0.645 at its widest, swings past it
  const mid = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
  return {
    // height adjuster of the front belt
    belt: buildBelt([bx(1.105), 1.105, bFace(bx(1.105), 1.105)], [bx(1.315), 1.315, bFace(bx(1.315), 1.315)], [bx(1.2), 1.203, beltTop[2]]),
    rear: { 1: rearSill(1), [-1]: rearSill(-1) } as Record<number, THREE.BufferGeometry>, step: { 1: stepTrim(1), [-1]: stepTrim(-1) } as Record<number, THREE.BufferGeometry>,
    light: merge([
      moulding(0.965, 1.476, y => rearEdge(y, B.half), y => bx(y) + B.half, bFace, 14, 40),
    ]),
    black: merge([
      moulding(0.3, 0.985, y => rearEdge(y, pw(y)), y => mix(-0.17, -0.2, step(0.35, 0.8, y)), (x, y) => bFace(x, y) - 0.006, 16, 40, 0.016, NOTCH),
      // a cover over the steel sill's inner side (frame/layout SILL), from the carpet up to the flange, its edge under the door seal. PHOTO: outboard of the seal the sill is painted
      // the inner leg ends on the floor, which changes height
      ...LEGS.map(cap), ...(PAINTED_SILL ? [] : [bevelled([[-0.66, 0.385], [-0.66, 0.425], [-0.735, 0.437], [-0.785, 0.47], [-0.885, 0.482], [-0.885, 0.405]], 0.01, 0.003).translate(0, 0, 0.7)]),
    ]),
    web: merge([webbing([beltTop, onB(0.9, 0.02), onB(0.42, 0.024)]), webbing(rearRun)]),
    kit: merge([
      rbox(0.075, 0.09, 0.03, 0.01).translate(...onB(0.4, 0.016)), rbox(0.034, 0.05, 0.012, 0.004).translate(...onB(0.74, 0.024)),
      rbox(0.06, 0.05, 0.02, 0.008).translate(...rearTop), rbox(0.05, 0.05, 0.02, 0.006).translate(...rearFoot), rbox(0.034, 0.05, 0.012, 0.004).translate(...mid(rearRun[4], rearFoot, 0.12)),
    ]),
    tongue: merge([rbox(0.022, 0.018, 0.003, 0.001).translate(...onB(0.708, 0.024)), rbox(0.022, 0.018, 0.003, 0.001).translate(...mid(rearRun[4], rearFoot, 0.31))]),
  }
}
export function Shell() {
  const G = use(built('shell'))
  return (
    <>
      {SIDES.map(s => (
        <group key={s} scale={[1, 1, s]}>
          <mesh name="b-pillar-trim" geometry={G.light} material={light} receiveShadow /><mesh name="front-sill-trim" geometry={G.black} material={black} receiveShadow /><Part id="rearSillTrim" label={[-0.6, 0.38, 0.66]}><mesh name="rear-sill-trim" geometry={G.rear[s]} material={black} receiveShadow /></Part><mesh name="front-sill-trim" geometry={G.step[s]} material={black} />
          <mesh name="seat-belt" geometry={G.web} material={web} /><mesh name="seat-belt" geometry={G.kit} material={M.blackPart} /><mesh name="seat-belt" geometry={G.tongue} material={M.steelDark} /><BeltAdjuster g={G.belt} />
        </group>
      ))}
    </>
  )
}
