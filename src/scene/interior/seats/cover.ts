import * as THREE from 'three'
import { cyl, merge, rbox } from '../../chassis/geo'

/** Shapes of the roller boot cover; where the figures come from is in CargoCover.tsx. */
const AT = { y: 1.038, front: -1.22, bar: -1.603, flap: 0.098, corner: 0.095, catch: 0.525, end: 0.613 }
export function buildCover() {
  const hb = AT.catch - 0.018, nz = 120, nx = 40
  // the sheet sags a little between the cassette and the bar, and the flap droops behind it
const crease = (x: number, z: number) => { const dx = x - AT.bar, dz = hb - Math.abs(z), q = Math.hypot(dx, dz), a = Math.atan2(dx, dz + 1e-6), s = z > 0 ? 0 : 1.3; return 0.0022 * Math.min(1, q / 0.02) * Math.exp(-q / 0.075) * (Math.sin(9 * a + s) + 0.5 * Math.sin(16 * a + 2 * s)) }
  const y = (x: number, z: number) => {
    const u = (AT.front - x) / (AT.front - AT.bar), e = 1 - Math.min(1, Math.abs(z) / hb) ** 4, fold = crease(x, z)
    if (u <= 1) return AT.y - 0.013 * 4 * u * (1 - u) * e * (1 + 0.18 * Math.sin(5 * z + 0.6)) + fold
    const d = (AT.bar - x) / AT.flap; return AT.y - 0.02 * d ** 1.1 + 0.007 * d * d * Math.cos(6.5 * z + 0.5) + fold
  }
  /** Rear edge of the flap: nearly straight across, turning in at the corners. */
  const edge = (z: number, w = hb) => { const d = Math.max(0, Math.abs(z) - (w - AT.corner)) / AT.corner; return AT.bar - AT.flap * (1 - 0.12 * (z / w) ** 2) * Math.sqrt(Math.max(0, 1 - d * d)) }
  const sheet = (x0: (z: number) => number, x1: (z: number) => number, w0: number, w1: number) => {
    const p: number[] = [], idx: number[] = []
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const u = i / nx, z = Math.sin((j / nz - 0.5) * Math.PI) * (w0 + (w1 - w0) * u), a = x0(z), x = a + (x1(z) - a) * u; p.push(x, y(x, z), z); if (i && j) { const k = i * (nz + 1) + j; idx.push(k, k - 1, k - nz - 2, k, k - nz - 2, k - nz - 1) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); return g
  }
  const line = (f: (z: number) => number, w: number, r: number, n = 90) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => { const z = Math.sin((i / n - 0.5) * Math.PI) * w, x = f(z); return new THREE.Vector3(x, y(x, z) + 0.0008, z) })), n * 2, r, 5)
/** Dashed sewing thread on the sheet: 4 mm stitches, 2 mm apart. */
  const sewn = (f: (z: number) => number, w: number) => {
    const c = new THREE.CatmullRomCurve3(Array.from({ length: 121 }, (_, i) => { const z = Math.sin((i / 120 - 0.5) * Math.PI) * w; return new THREE.Vector3(f(z), 0, z) })), n = Math.round(c.getLength() / 0.006), P = c.getSpacedPoints(n * 3), p: number[] = [], idx: number[] = []
    for (let i = 0; i < n; i++) { const a = P[i * 3], b = P[i * 3 + 2], l = Math.hypot(b.x - a.x, b.z - a.z), ox = (-(b.z - a.z) / l) * 0.0006, oz = ((b.x - a.x) / l) * 0.0006, k = p.length / 3; for (const [v, s] of [[a, 1], [a, -1], [b, 1], [b, -1]] as const) p.push(v.x + s * ox, y(v.x, v.z) + 0.0012, v.z + s * oz); idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); g.setIndex(idx); return g
  }
  const hc = AT.end - 0.015, SIDES = [-1, 1]
  return {
    sheet: merge([sheet(() => AT.front, () => AT.bar, hc - 0.03, hb), sheet(() => AT.bar, z => edge(z), hb, hb)]),
    hem: line(z => edge(z), hb, 0.0028), stitches: merge([sewn(z => edge(z, hb - 0.007) + 0.007, hb - 0.012), ...[-0.012, 0.014, 0.082, 0.09].map(d => sewn(() => AT.bar + d, hb - 0.006))]),
    ridge: sheet(() => AT.bar + 0.005, () => AT.bar - 0.005, hb - 0.012, hb - 0.012).translate(0, 0.0014, 0),
    cassette: merge([rbox(0.046, 0.04, hc * 2, 0.012).translate(AT.front + 0.006, AT.y - 0.008, 0), ...SIDES.map(s => rbox(0.06, 0.05, 0.03, 0.01).translate(AT.front + 0.006, AT.y - 0.01, s * hc))]),
    bar: merge([rbox(0.024, 0.006, hb * 2, 0.0025).translate(AT.bar, AT.y - 0.0065, 0), ...SIDES.flatMap(s => [rbox(0.026, 0.004, 0.024, 0.0015).translate(AT.bar, AT.y + 0.0045, s * (hb - 0.004)), cyl(0.004, 0.003, 14).translate(AT.bar, AT.y + 0.0072, s * (hb - 0.004))]), ...SIDES.map(s => cyl(0.006, 0.03, 14).rotateX(Math.PI / 2).translate(AT.bar, AT.y - 0.004, s * (hb + 0.008)))]),
    // catches moulded to the side trim; these stay when the cover is out
    hooks: merge(SIDES.map(s => rbox(0.05, 0.022, 0.03, 0.007).translate(AT.bar + 0.004, AT.y - 0.018, s * (AT.catch + 0.005)))),
  }
}
