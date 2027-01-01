/**
 * The rubber seal pushed on the body's welded flange, all round each door opening, right-hand side.
 * PHOTO (open doors of two cars of this shape): one fat black section without a break, painted steel outside it, trim tucked in behind it.
 * EST: its section, 24 mm wide: a clip over the flange and a hollow bulb, as high as the gap to the shut door (measured in this model: 10 mm behind the rear door, about 38 elsewhere).
 * Along the windscreen pillar and the roof the strip in interior/ScreenPillar.tsx carries on from its ends.
 * The flange itself comes from the bare body (frame/side.ts).
 */
import * as THREE from 'three'
import { toGeometry, type Mesh } from '../../../geo/body'
import { edge, onFlange } from '../../frame/side'
import { clamp, lerp, loft, merge, turn, type P2, type V3 } from '../geom'
import { doorFace, offCard } from './geo'

/** Distance into the metal from its edge, height above the flange's outer face. Pressed by the shut door. */
const SECTION: P2[] = [[0.0135, -0.0012], [0.0145, 0.004], [0.0165, 0.0075], [0.0172, 0.012], [0.0152, 0.017], [0.0108, 0.0195], [0.0055, 0.0195], [0.0015, 0.018], [-0.001, 0.0165], [-0.0025, 0.0145], [-0.0038, 0.0122], [-0.0048, 0.009], [-0.0056, 0.0065], [-0.0063, 0.003], [-0.0065, 0], [-0.0055, -0.0055], [0.0005, -0.0072], [0.0135, -0.006]]
/** The same points once the door is open and the rubber has sprung back. PHOTO 2008 (rear door open): a round outer bulb, a groove, and a lower lip over the trim. EST: sizes. */
const FREE: P2[] = [[0.0135, -0.0012], [0.0155, 0.004], [0.0195, 0.0075], [0.0208, 0.0135], [0.0188, 0.0195], [0.0138, 0.023], [0.0082, 0.0222], [0.0042, 0.0175], [0.0022, 0.0128], [-0.0002, 0.0118], [-0.003, 0.0142], [-0.0062, 0.0155], [-0.0092, 0.0132], [-0.0108, 0.008], [-0.0098, 0.001], [-0.0065, -0.0055], [0.0005, -0.0072], [0.0135, -0.006]]
const CROWN = 0.0195, MOST = 0.058, AT = 0.008, STEP = 0.02, OPENINGS: { w: 'F' | 'R'; at: P2 }[] = [{ w: 'F', at: [0.22, 0.85] }, { w: 'R', at: [-0.63, 0.9] }]

/** Where this seal is drawn. */
const here = ([x, y]: P2) => y < 0.965 || (x < -0.262 && x > -0.392 && y < 1.425) || (x < -0.1 && x > -0.5 && y < 1.36) || (x < -0.968 && y < 1.425)
/** The line on the flange that the seal follows, walked round from the middle of an opening, in even steps. */
function path([cx, cy]: P2): P2[] {
  const ring: P2[] = [], N = 720
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = (r: number) => edge(cx + c * r, cy + s * r, 0) - AT
    let r = 0.12; while (r < 1.3 && f(r) < 0) r += 0.006
    let lo = r - 0.006, hi = r; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m }
    ring.push([cx + c * hi, cy + s * hi])
  }
  const soft = ring.map((_, i): P2 => { let x = 0, y = 0, w = 0; for (let k = -4; k <= 4; k++) { const q = ring[(i + k + N) % N], g = Math.exp(-((k / 2.2) ** 2)); x += q[0] * g; y += q[1] * g; w += g } return [x / w, y / w] }) // rubber cannot take a sharp corner
  const len = [0]; soft.forEach((p, i) => { const q = soft[(i + 1) % N]; len.push(len[i] + Math.hypot(q[0] - p[0], q[1] - p[1])) })
  const n = Math.round(len[N] / STEP); let i = 0
  return Array.from({ length: n }, (_, k): P2 => { const s = (k / n) * len[N]; while (len[i + 1] < s) i++; const p = soft[i], q = soft[(i + 1) % N], t = (s - len[i]) / (len[i + 1] - len[i] || 1); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t] })
}

type Seat = { at: V3; n: V3 }
const LIMITS = [0.001, 0.006, 0.011, 0.0175]
const cap = (w: 'F' | 'R', x: number, y: number) => w === 'F' ? (x > 0.6 ? (y > 0.76 ? 0.004 : 0.01) : MOST) : x > -0.35 ? 0.044 : x < -1.02 && y > 0.96 && y < 1.1 ? 0.005 : MOST // the rear door's steel turns in close to the flange at the waist
/** How far a point of the seal can rise from the flange before it meets the shut door, at a distance across the flange. It rises square to the flange, which leans by up to 30 degrees, so the place where it lands is found step by step. */
const gapAt = (w: 'F' | 'R', { at: q, n: N }: Seat, [ux, uy]: P2, d: number) => {
  const c = d - AT, uz = -(N[0] * ux + N[1] * uy) / (N[2] || 1), most = cap(w, q[0], q[1]); let h = Math.min(most, 0.01)
  for (let k = 0; k < 5; k++) { const f = doorFace(w, q[0] + ux * c + N[0] * h, q[1] + uy * c + N[1] * h), to = f === null ? 0.014 : (f - q[2] - uz * c - 0.0005) / Math.max(N[2], 0.6); h = k < 2 ? to : Math.min(to, (h + to) / 2); h = clamp(h, 0, most) }
  return h // lower beside the hinges, where the door's edge swings close past the flange
}

function seals(sprung: boolean) {
  const W = SECTION.length, seal = {} as Record<'F' | 'R', THREE.BufferGeometry>, edges: Record<'F' | 'R', P2[]> = { F: [], R: [] }
  for (const { w, at } of OPENINGS) {
    const line = path(at), seats = onFlange(line), n = line.length, start = 0, m: Mesh = { p: [], n: [], i: [] }, free: number[] = []; edges[w] = line
    const out = line.map((_, i): P2 => { const a = line[(i + n - 1) % n], b = line[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] }) // away from the opening, into the metal
    const even = (v: number[]) => v.map((_, i) => { let q = 9; for (let k = -2; k <= 2; k++) q = Math.min(q, v[(i + k + n) % n]); return q }).map((_, i, a) => (a[(i + n - 1) % n] + 2 * a[i] + a[(i + 1) % n]) / 4)
    const near = (v: number[]) => v.map((q, i) => Math.min(q, (v[(i + n - 1) % n] + 2 * q + v[(i + 1) % n]) / 4)) // evened out, and never more than there is
    // how high each part of the section may stand before it meets the shut door, whose card stands further in than its steel
    const room = LIMITS.map(d => near(line.map((_, i) => clamp(gapAt(w, seats[i], out[i], d), 0.004, MOST)))), high = line.map((_, i) => Math.max(...room.map(r => r[i])))
    // PHOTO 2008 (from the seats): no steel shows between seal and trim, so the pressed bulb leans in as far as the trim's edge. EST: 14 mm at most
    const lean = even(line.map((p, i) => -(p[1] > 0.9 || (w === 'F' && p[0] > 0.5) ? 0 : clamp(offCard(w, p[0] - out[i][0] * (AT + 0.0065), p[1] - out[i][1] * (AT + 0.0065)) + 0.004, 0, 0.014)))).map(v => -v)
    // where each point of the pressed section stands, and the room for it there
    const flat = high.map(h => 1 + 0.7 * clamp(1 - h / CROWN)) // where there is little room the bulb is pressed wider
    const across = SECTION.map(([d, h]) => line.map((_, i) => (d < 0.004 ? 0.004 + (d - 0.004) * flat[i] : d) - lean[i] * clamp((0.0108 - d) / 0.012) * clamp(h / 0.009)))
    const roof = SECTION.map(([, h], j) => (h > 0 ? near(line.map((_, i) => clamp(gapAt(w, seats[i], out[i], across[j][i]), 0.003, MOST))) : []))
    line.forEach((p, i) => {
      const { at: q, n: N } = seats[i], [ux, uy] = out[i], uz = -(N[0] * ux + N[1] * uy) / (N[2] || 1)
      const put = (to: number[], d: number, e: number) => to.push(q[0] + ux * (d - AT) + N[0] * e, q[1] + uy * (d - AT) + N[1] * e, q[2] + uz * (d - AT) + N[2] * e), most = cap(w, p[0], p[1])
      for (const [d, h] of FREE) put(free, d, Math.min(h, most * (d < 0.002 ? 0.7 : 1)))
      SECTION.forEach(([, h], j) => { put(m.p, across[j][i], h > 0 ? Math.min((h * high[i]) / CROWN, roof[j][i]) : h); m.n.push(0, 0, 1) })
      if (here(p) && here(line[(i + 1) % n])) for (let j = 0; j < W; j++) { const a = start + i * W + j, b = start + i * W + ((j + 1) % W), c = start + ((i + 1) % n) * W + j, k = start + ((i + 1) % n) * W + ((j + 1) % W); m.i.push(a, c, b, b, c, k) }
    })
    seal[w] = toGeometry(m); seal[w].computeVertexNormals()
    if (sprung) { const o = toGeometry({ p: free, n: m.n.slice(), i: m.i }); o.computeVertexNormals(); seal[w].morphAttributes = { position: [o.attributes.position as THREE.BufferAttribute], normal: [o.attributes.normal as THREE.BufferAttribute] } }
  }
  return { seal, edges }
}
/** With the doors shut: in the first view, so it is kept plain and small. */
export function buildDoorSeal() { const { seal, edges } = seals(false); return { seal, cover: cover(edges) } }
/** The same seals with their sprung shape as well, fetched when a door first moves. */
export const buildDoorSealOpen = () => seals(true).seal
/** Dark trim from seal to seal across the centre pillar, with its spread foot, behind the moulding in interior/Shell.tsx: with the doors shut it hides their painted steel. PHOTO: only trim and rubber show there. EST: its shape. */
function cover({ F, R }: Record<'F' | 'R', P2[]>) {
  const cross = (L: P2[], y: number, side: 1 | -1) => { let r = side * -9; L.forEach((a, i) => { const b = L[(i + 1) % L.length]; if (a[1] > y !== b[1] > y) { const x = a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]); if (side > 0 ? x > r && x < -0.25 : x < r && x > -0.25) r = x } }); return r }
  const rows: V3[][] = [], ys = [0.3455, ...Array.from({ length: 47 }, (_, i) => 0.334 + (i / 46) ** 1.5 * 0.75).filter(y => y > 0.346)] // starts inside the sill cover, above the leads to the belt tensioner. EST
  for (const y of ys) {
    const a = cross(F, y, -1), b = cross(R, y, 1); if (Math.abs(a) > 2 || Math.abs(b) > 2) continue
    const pts = Array.from({ length: 9 }, (_, i): P2 => [lerp(b + 0.002, a - 0.002, i / 8), y]), [B, A] = onFlange([pts[0], pts[8]]).map(q => q.at[2])
    rows.push(pts.map(([x], i): V3 => { const t = i / 8; return [x, y, lerp(B, A, t) - 0.0045 - 0.02 * Math.sin(Math.PI * t) ** 0.6] }))
  }
  return loft(rows, false)
}

/** Stickers and rubber parts on the painted pillars. PHOTO 2008 (UK cars): which there are, their size and place against the strikers, about 10 mm; moved outwards where they would lie under the seal. */
export function buildMarks() {
  const sticker = (cx: number, cy: number, w: number, h: number, turn: number, left: boolean) => {
    const N = 6, c = Math.cos(turn), s = Math.sin(turn), uv: number[] = [], xy: P2[] = [], ix: number[] = []
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = i / N, v = j / N, x = (u - 0.5) * w, y = (v - 0.5) * h; xy.push([cx + x * c - y * s, cy + x * s + y * c]); uv.push(left ? 1 - u : u, v); if (i && j) { const q = j * (N + 1) + i; ix.push(q, q - 1, q - N - 2, q, q - N - 2, q - N - 1) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(onFlange(xy).flatMap(({ at, n }) => at.map((v, k) => v + n[k] * 0.0007)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g
  }
  const on = (g: THREE.BufferGeometry, x: number, y: number) => { const { at, n } = onFlange([[x, y]])[0]; return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...n))).translate(...at) }
  const plug = (r: number, h: number) => turn([[r, 0], [r * 0.95, h * 0.8], [r * 0.72, h], [r * 0.6, h * 0.75], [0, h * 0.7]], 22)
  return {
    tyre: sticker(-0.178, 0.592, 0.046, 0.068, 0.1, false), bag: sticker(-0.176, 0.602, 0.048, 0.048, 0.1, true), side: sticker(-0.18, 0.525, 0.044, 0.056, 0.1, true),
    childR: sticker(-1.028, 0.683, 0.043, 0.043, 0.3, false), childL: sticker(-1.028, 0.683, 0.043, 0.043, 0.3, true),
    rubber: merge([on(plug(0.0125, 0.005).scale(1, 1.35, 1), -1.03, 0.748), on(turn([[0.005, 0.003], [0.0035, 0.0075], [0, 0.008]], 14), -1.03, 0.735)]), blank: on(plug(0.0115, 0.0016), -1.001, 0.702),
  }
}
