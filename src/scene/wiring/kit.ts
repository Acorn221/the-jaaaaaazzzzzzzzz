/**
 * Reusable electrical parts. Millimetres until `pack` merges them; colour is stored per vertex so one material serves everything.
 * MANUAL = Honda workshop manual circuit diagrams; DRAWING = scaled from its illustrations; EST = judged, no source found.
 */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { aim, cyl, type V2, type V3 } from '../../geo/mech'
type G = THREE.BufferGeometry

export const plastic = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0 })
export const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.85 })
export const ghost = new THREE.MeshStandardMaterial({ color: '#7c93aa', transparent: true, opacity: 0.1, depthWrite: false, roughness: 0.5 })

/** Bend points of every run, for the wiring view (view/lines.ts). Written down only while `noting` runs, so the lines there are always the ones drawn here. */
export interface Note { id: string; at?: V3; p: V3[]; wires?: string[] }
let notes: Note[] | null = null
export const note = (id: string, p: V3[], at?: V3, wires?: string[]) => { notes?.push({ id, p, at, wires }) }
export function noting(build: () => unknown): Note[] { const l: Note[] = []; notes = l; try { build() } finally { notes = null } return l }

/** Honda's wire colour codes, as printed in the circuit diagrams. */
const WIRE: Record<string, string> = {
  WHT: '#e9e7df', BLK: '#1b1c1f', RED: '#c0261d', YEL: '#e6c229', GRN: '#2f8f4a', BLU: '#2a5fc0', BRN: '#6f4527', PNK: '#e79ab0', ORN: '#e07a22', LTG: '#8fce6a',
  /** colour not published anywhere we found: grey on purpose */ NEUTRAL: '#85888b', CREAM: '#e5e4da',
}
/** Standard blade fuse colours by rating (ISO 8820-3); the ratings themselves are MANUAL. */
export const FUSE: Record<string, string> = { 7.5: '#7a4a24', 10: '#c5221f', 15: '#2f7fd6', 20: '#e8c81e', 30: '#3fa650', 40: '#3f9b52', 50: '#b8322a', 80: '#26282b' }

const col = new THREE.Color()
/** Give a geometry one flat colour and strip everything that would stop it merging. */
export function tint(g: G, hex: string): G {
  const n = g.index ? g.toNonIndexed() : g
  for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') n.deleteAttribute(k)
  if (!n.attributes.color) { col.set(hex); const c = n.attributes.position.count, a = new Float32Array(c * 3); for (let i = 0; i < c; i++) col.toArray(a, i * 3); n.setAttribute('color', new THREE.BufferAttribute(a, 3)) }
  n.morphAttributes = {}; return n
}
export const pack = (l: G[]): G => { const m = mergeGeometries(l.map(g => tint(g, '#fff')))!; m.scale(0.001, 0.001, 0.001); m.computeBoundingSphere(); return m }

/** Rounded block with softened ends, standing along +y from y0 to y1. */
export function slab(w: number, d: number, y0: number, y1: number, r = 1.2, x = 0, z = 0): G {
  const s = new THREE.Shape(), q = Math.min(0.5, r * 0.5), a = w / 2 - q, b = d / 2 - q, k = Math.max(0.1, r - q)
  s.moveTo(-a + k, -b); s.lineTo(a - k, -b); s.quadraticCurveTo(a, -b, a, -b + k); s.lineTo(a, b - k); s.quadraticCurveTo(a, b, a - k, b); s.lineTo(-a + k, b); s.quadraticCurveTo(-a, b, -a, b - k); s.lineTo(-a, -b + k); s.quadraticCurveTo(-a, -b, -a + k, -b)
  return new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 2 * q, bevelEnabled: true, bevelSize: q, bevelThickness: q, bevelSegments: 1, curveSegments: 2 }).rotateX(-Math.PI / 2).translate(x, y0 + q, z)
}
/** Open rectangular shroud: four walls and a floor. */
function shroud(w: number, d: number, t: number, y0: number, y1: number): G[] {
  const h = y1 - y0, y = (y0 + y1) / 2, B = (a: number, b: number, c: number, p: V3) => new THREE.BoxGeometry(a, b, c).translate(...p)
  return [B(w, h, t, [0, y, d / 2 - t / 2]), B(w, h, t, [0, y, t / 2 - d / 2]), B(t, h, d - 2 * t, [w / 2 - t / 2, y, 0]), B(t, h, d - 2 * t, [t / 2 - w / 2, y, 0]), B(w - 2 * t, t, d - 2 * t, [0, y0 + t / 2, 0])]
}

/** Terminal positions: one row up to three ways, two rows beyond. Pitch EST (typical sealed 2.3 mm terminal housings). */
const PITCH = 5
export function ways(n: number): V2[] {
  if (n <= 3) return Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * PITCH, 0])
  const a = Math.ceil(n / 2); return Array.from({ length: n }, (_, i) => { const r = i < a ? 0 : 1, m = r ? n - a : a, k = r ? i - a : i; return [(k - (m - 1) / 2) * PITCH, r ? -2.6 : 2.6] })
}
export const shell = (n: number): V2 => { const c = n <= 3 ? n : Math.ceil(n / 2); return [(c - 1) * PITCH + 12, n <= 3 ? 12 : 16.5] }

/** Harness half. Local +y points away from the component; the nose sits in the socket below y 0. */
export function plug(n: number, body: string, seal = '#7fa6b8'): G[] {
  const [w, d] = shell(n), out: G[] = []
  const c = (g: G, h: string) => out.push(tint(g, h))
  c(slab(w - 4.4, d - 4.4, -11, 1, 1), body) // nose
  c(slab(w - 3.7, d - 3.7, -3.2, -1.6, 1), '#b8552e') // ring seal
  c(slab(w + 1.2, d + 1.2, 0.3, 3, 1.8), body); c(slab(w - 1, d - 1, 2.6, 15, 1.6), body)
  // lock: a sprung tab hinged at the rear with a thumb pad and two guard rails
  c(slab(5, 1.4, -6, 13, 0.6, 0, d / 2 + 1.7), body); c(slab(7, 2.4, 8.5, 13.4, 0.8, 0, d / 2 + 2.1), body); c(slab(5, 2, -6, -4.4, 0.6, 0, d / 2 + 1.1), body)
  for (const s of [-1, 1]) c(slab(1.4, 3.6, 1.5, 14.6, 0.5, s * 5, d / 2 + 0.8), body)
  for (const [x, z] of ways(n)) {
    c(new THREE.BoxGeometry(2.7, 0.3, 2.2).translate(x, -11.05, z), '#050506') // terminal cavity
    c(cyl(2, 3.4, 'y', [x, 16, z], 1.5, 10), seal) // wire seal
  }
  return out
}
/** Component half: open shroud with its blades. Returns plastic and metal lists. */
export function socket(n: number, body: string): [G[], G[]] {
  const [w, d] = shell(n)
  return [[...shroud(w, d, 1.5, -15, 0).map(g => tint(g, body)), tint(slab(4, 1.6, -7.5, -3, 0.5, 0, d / 2 + 0.6), body)],
    ways(n).map(([x, z]) => tint(new THREE.BoxGeometry(2.2, 10, 0.8).translate(x, -8.5, z), '#cfd3d6'))]
}
/** Matrix that stands a local part on `at`, pointing along `dir` with its lock towards `lock`. */
export function stand(at: V3, dir: V3, lock: V3): THREE.Matrix4 {
  const y = new THREE.Vector3(...dir).normalize(), z = new THREE.Vector3(...lock); z.addScaledVector(y, -z.dot(y)).normalize()
  return new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z).setPosition(...at)
}
export const curve = (p: V3[]) => new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q)), false, 'centripetal')

/** Insulated wire. "WHT/GRN" is white with a green stripe. */
export function wire(p: V3[], code: string, r = 0.95, seg = 12, sides = 6): G {
  const [a, b] = code.split('/'), g = tint(new THREE.TubeGeometry(curve(p), seg, r, sides), WIRE[a] ?? '#888')
  if (b) { const c = g.attributes.color, k = new THREE.Color(WIRE[b]); for (let i = 0; i < c.count; i++) if (Math.floor(i / 6) % 6 === 1 || Math.floor(i / 6) % 6 === 4) c.setXYZ(i, k.r, k.g, k.b) }
  return g
}
/** Tape-wrapped branch: smooth, with a slight step at every turn of the tape. */
export function taped(p: V3[], r: number): G {
  const c = curve(p), n = Math.max(6, Math.ceil(c.getLength() / 7)); return ridged(c, n, r, 0.93, 6, '#1d1e21')
}
/** Split convoluted conduit. */
export function conduit(p: V3[], r: number, pitch = 6): G {
  const c = curve(p); return ridged(c, Math.ceil(c.getLength() / (pitch / 2)), r, 0.84, 8, '#141518')
}
function ridged(c: THREE.Curve<THREE.Vector3>, n: number, r: number, k: number, rad: number, hex: string): G {
  const g = new THREE.TubeGeometry(c, n, r, rad), p = g.attributes.position, v = new THREE.Vector3(), q = new THREE.Vector3()
  for (let i = 1; i <= n; i += 2) { c.getPointAt(i / n, q); for (let j = 0; j <= rad; j++) { const a = i * (rad + 1) + j; v.fromBufferAttribute(p, a).sub(q).multiplyScalar(k).add(q); p.setXYZ(a, v.x, v.y, v.z) } }
  g.computeVertexNormals(); return tint(g, hex)
}
/** Tape collar or cable tie round a run at fraction t. */
export function band(p: V3[], t: number, r: number, h = 12, hex = '#26282c'): G {
  const c = curve(p), a = c.getPointAt(t), d = c.getTangentAt(t); return tint(aim(cyl(r, h, 'y', [0, 0, 0], r, 14), [d.x, d.y, d.z]).translate(a.x, a.y, a.z), hex)
}
/** Crimped ring terminal lying on a face at `at` with normal `n`, its barrel running along `out`. M = metal, S = sleeve. */
export function ring(at: V3, n: V3, out: V3, size = 6, sleeve = '#1b1c1f', nut = true): { m: G[]; s: G[]; end: V3 } {
  const M = stand(at, n, out), s = new THREE.Shape(), R = size * 1.05
  s.absarc(0, 0, R, 0, Math.PI * 2, false); const h = new THREE.Path(); h.absarc(0, 0, size * 0.55, 0, Math.PI * 2, true); s.holes.push(h)
  const m = [new THREE.ExtrudeGeometry(s, { depth: 1.4, bevelEnabled: false, curveSegments: 14 }).rotateX(-Math.PI / 2), new THREE.BoxGeometry(size * 1.05, 1.4, size * 1.4).translate(0, 0.7, R + size * 0.4), cyl(size * 0.48, size * 1.5, 'z', [0, size * 0.42, R + size * 1.5], size * 0.48, 12),
    ...(!nut ? [] : [cyl(size * 0.95, size * 0.62, 'y', [0, 1.4 + size * 0.31, 0], size * 0.95, 6), cyl(size * 1.0, 0.9, 'y', [0, 1.85, 0], size * 1.0, 18)])].map(g => tint(g, '#9a9ea1').applyMatrix4(M))
  const e = new THREE.Vector3(0, size * 0.42, R + size * 3.1).applyMatrix4(M)
  return { m, s: [tint(cyl(size * 0.62, size * 1.7, 'z', [0, size * 0.42, R + size * 2.3], size * 0.62, 12), sleeve).applyMatrix4(M)], end: [e.x, e.y, e.z] }
}
/** Mini blade fuse, standing on y 0: clear-coloured body with its two test points. 10.9 mm wide (ISO 8820-3 mini). */
export const blade = (amps: number, x: number, z: number, along: 'x' | 'z'): G[] => {
  const g = [tint(slab(10.9, 3.7, 0, 8.5, 0.8), FUSE[amps]), ...[-3, 3].map(a => tint(new THREE.BoxGeometry(1.6, 0.4, 1).translate(a, 8.6, 0), '#c9cdd0'))]
  return g.map(q => (along === 'z' ? q.rotateY(Math.PI / 2) : q).translate(x, 0, z))
}
