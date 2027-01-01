import * as THREE from 'three'
import { cyl, floorTop, latheZ, merge, type V3 } from './geo'
import { TANK } from './tank'

/**
 * Opening in the floor over the fuel pump, and the round cover on it, held by four screws and lying under the carpet.
 * CHART: radius of the opening (the circle Honda's frame repair chart shows there). DRAWING (SAA2E07A20326428301KBAD02, scaled on the pump's 140 mm ring, about 5 mm): four screws on a 103 mm radius,
 * the step at 76 to 85 mm, long pressed ribs, a round boss ahead of the middle, the lead's grommet, 55 mm across, 44 mm behind it, and two clips near the rim on opposite sides.
 * The drawing shows a harness across the whole cover, through both clips, with the pump's lead branching off it; where it goes on to is not known, so the left clip is empty here.
 * EST: heights (6.5 mm is what fits between the pump's lines and the carpet), that it is steel, the clips' shape, and the screws: four of 5 x 12 mm, as Honda's lists print for the tank's page without naming this cover.
 */
const { pump: P } = TANK
export const PUMP_HOLE: V3 = [P.x, P.z, 82] // x, z, radius in mm
export const COVER = { screws: 0.103, rise: 0.0065, seat: 0.0012, step: [0.0745, 0.0795], grommet: [P.x - 0.044, 0.001], boss: [P.x + 0.05, -0.0025], clips: [[P.x + 0.062, 0.0385], [P.x - 0.039, -0.045]] } as const
const ease = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Top of the cover's sheet, without its ribs */
export const coverTop = (x: number, z: number) => { const r = Math.hypot(x - P.x, z - P.z); return floorTop(x, z) + COVER.seat + (COVER.rise - COVER.seat) * (1 - ease(COVER.step[0], COVER.step[1], r)) }
/** Angles of the ribs from straight ahead; none by the boss or the grommet */
const RIBS = [-120, -96, -72, -48, -24, 24, 48, 72, 96, 120].map(d => (d * Math.PI) / 180)
const edge = (a: number) => { const q = Math.PI / 2, d = ((((a - q / 2) % q) + q * 1.5) % q) - q / 2; return 0.091 + 0.022 * Math.exp(-((d / 0.15) ** 2)) }
const rib = (r: number, a: number) => { let h = 0; for (const c of RIBS) { const u = r * Math.cos(a - c), v = r * Math.sin(a - c); if (u > 0) h = Math.max(h, 1 - ease(0.55, 1, Math.hypot((u - 0.047) / 0.019, v / 0.0052))) } return h * 0.001 }

const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z)
export function pumpCover() {
  const N = 120, R = [0, 0.02, 0.027, 0.031, 0.036, 0.042, 0.048, 0.054, 0.059, 0.063, 0.067, 0.0745, 0.0762, 0.0778, 0.0795, 0.083], p: number[] = [], uv: number[] = [], id: number[] = [], M = R.length + 2
  for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, e = edge(a), put = (r: number, dy: number) => { const x = P.x + r * Math.cos(a), z = P.z + r * Math.sin(a); p.push(x, coverTop(x, z) + dy, z); uv.push(x, z) }
    for (const r of R) put(r, rib(r, a)); put(e, 0); put(e, -0.0009) }
  for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + M; if (j) id.push(a, b, a + 1); id.push(b, b + 1, a + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals()
  const n = g.attributes.normal; for (let j = 0; j < M; j++) { const v = new THREE.Vector3().fromBufferAttribute(n, j).add(new THREE.Vector3().fromBufferAttribute(n, N * M + j)).normalize(); for (const k of [j, N * M + j]) n.setXYZ(k, v.x, v.y, v.z) } // one smooth ring
  const on = (g: THREE.BufferGeometry, x: number, z: number) => { // laid on the cover, which slopes with the floor
    const q = g.rotateX(-Math.PI / 2).translate(x, 0, z).attributes.position; for (let k = 0; k < q.count; k++) q.setY(k, q.getY(k) + coverTop(q.getX(k), q.getZ(k))); g.computeVertexNormals(); return g
  }, [bx, bz] = COVER.boss, [gx, gz] = COVER.grommet
  return {
    sheet: merge([g, on(latheZ([[0.0112, 0], [0.009, 0.0018], [0, 0.0018]], 32), bx, bz)]),
    // pan heads with a cross; screw points stand under the floor
    screws: merge([0, 1, 2, 3].map(k => { const a = Math.PI / 4 + (k * Math.PI) / 2, x = P.x + COVER.screws * Math.cos(a), z = P.z + COVER.screws * Math.sin(a); return merge([on(latheZ([[0.0047, 0], [0.0045, 0.0009], [0.0032, 0.0023], [0.0022, 0.0026], [0.0011, 0.0012], [0, 0.0011]], 24), x, z), cyl(0.0025, 0.012, 12).translate(x, coverTop(x, z) - 0.006, z)]) })),
    // each a low bridge with two feet; the lead lies in the right one, 4 mm thick
    clips: merge(COVER.clips.map(([x, z], i) => merge([box(0.005, 0.0008, 0.012).translate(0, 0.0047, 0), box(0.005, 0.0049, 0.0016).translate(0, 0.00245, -0.0052), box(0.005, 0.0049, 0.0016).translate(0, 0.00245, 0.0052)]).rotateY(i ? 0.6 : 0).translate(x, coverTop(x, z), z))),
    // the lead comes up through its middle
    grommet: on(latheZ([[0.0275, 0], [0.0262, 0.0014], [0.0225, 0.0014], [0.021, 0.0007], [0.0162, 0.0007], [0.0147, 0.0015], [0.006, 0.0014], [0.0027, 0.0013], [0.0027, -0.004]], 36), gx, gz),
  }
}
