import * as THREE from 'three'
import { CHART_BASE } from './ride'
import { cyl, floorTop, rest, merge, rbox, type V3 } from './geo'

/**
 * The seven heat plates between the exhaust and the floor. All seven are on the UK parts list for this car (view 85243).
 * PHOTO: outlines traced from three pictures of a 2007 US car from below (NHTSA test 5664, photos 26, 28 and 30) through their solved cameras, good to about 15 mm in plan.
 * DRAWING: shapes and fixings from Honda's US exhaust page (SLN4B0200A), which has 74603, 74604 and 74606 under the same numbers, and the UK manual's tank page (28501, part B).
 * EST: every height. Plates follow the floor with a gap, so they move with `floorTop`. Bead depths and the fixings' exact places are EST too.
 */
const PI = Math.PI, GAP = 0.008, T = 0.0008
const soft = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Smooth curve through points given with falling x. */
const line = (p: [number, number][]) => (x: number) => { let i = 1; while (i < p.length - 1 && x < p[i][0]) i++; const [a, u] = p[i - 1], [b, v] = p[i]; return u + (v - u) * soft(0, 1, (x - a) / (b - a)) }
/** A plate has two faces, so that it has an edge to catch the light. */
function plate(rows: V3[][]) {
  const n = rows[0].length, m = rows.length, flat = rows.flat(2), id: number[] = [], one = m * n
  for (let a = 0; a < m - 1; a++) for (let b = 0; b < n - 1; b++) { const q = a * n + b, r = q + n; id.push(q, r, q + 1, q + 1, r, r + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(flat, 3)); g.setIndex(id); g.computeVertexNormals()
  const N = g.attributes.normal, p = [...flat], uv: number[] = []
  for (let k = 0; k < one; k++) p.push(flat[3 * k] + N.getX(k) * T, flat[3 * k + 1] + N.getY(k) * T, flat[3 * k + 2] + N.getZ(k) * T)
  for (let k = 0; k < one * 2; k++) uv.push(p[3 * k] * 8, p[3 * k + 2] * 8)
  const all: number[] = []; for (let k = 0; k < id.length; k += 3) all.push(id[k], id[k + 2], id[k + 1], id[k] + one, id[k + 1] + one, id[k + 2] + one)
  const rim = (a: number, b: number) => all.push(a, b, b + one, a, b + one, a + one)
  for (let b = 0; b < n - 1; b++) { rim(b, b + 1); rim((m - 1) * n + b + 1, (m - 1) * n + b) } for (let a = 0; a < m - 1; a++) { rim((a + 1) * n, a * n); rim(a * n + n - 1, (a + 1) * n + n - 1) }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); o.setIndex(all); o.computeVertexNormals(); return o
}
type Edge = (x: number) => number
/** Plate under the floor between two edges. `y` gives its height; the outer 10 mm turn down in a rolled lip. */
function tray(x0: number, x1: number, l: Edge, r: Edge, y: (x: number, z: number, e: number) => number, nx: number, nz = 40, lip = 0.004) {
  return plate(Array.from({ length: nx + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / nx, a = l(x), b = r(x)
    return Array.from({ length: nz + 1 }, (_, k): V3 => { const v = (1 - Math.cos((k / nz) * PI)) / 2, z = a + (b - a) * v, e = Math.min(z - a, b - z, Math.abs(x - x0), Math.abs(x - x1)); return [x, y(x, z, e) - lip * (1 - soft(0, 0.008, e)), z] }) }))
}
/** Floor height smoothed over a plate's stiffness, so that it does not copy the floor's narrow ribs. */
const under = (x: number, z: number, w = 0.012) => Math.min(floorTop(x, z), floorTop(x - w, z), floorTop(x + w, z), floorTop(x, z - w), floorTop(x, z + w)) - GAP
const bead = (d: number, w: number) => 1 - soft(w * 0.35, w, Math.abs(d))

/** Fixing points, car axes, on the plate's lower face. The floor's studs and holes go here. */
export const FIXINGS: Record<string, { kind: 'nut' | 'bolt' | 'rivet'; at: [number, number] }[]> = {
  '74601': [{ kind: 'nut', at: [0.731, 0.147] }, { kind: 'nut', at: [0.731, -0.092] }, { kind: 'nut', at: [1.028, 0.05] }],
  '74600/74602': [{ kind: 'bolt', at: [0.497, -0.128] }, { kind: 'bolt', at: [0.497, 0.146] }, { kind: 'nut', at: [0.482, 0.33] }],
  '74603': [{ kind: 'bolt', at: [0.378, 0.505] }, { kind: 'nut', at: [0.378, 0.588] }],
  '74604': [{ kind: 'rivet', at: [-0.012, 0.531] }, { kind: 'rivet', at: [-0.012, 0.622] }],
  '74606': [{ kind: 'bolt', at: [-0.24, 0.539] }, { kind: 'bolt', at: [-0.24, 0.635] }, { kind: 'bolt', at: [-0.712, 0.53] }],
  '74605': [{ kind: 'rivet', at: [-1.222, 0.3] }, { kind: 'rivet', at: [-1.215, 0.44] }, { kind: 'rivet', at: [-1.6, 0.274] }],
}
const fixing = (kind: string, x: number, y: number, z: number) => kind === 'rivet'
  ? merge([cyl(0.0075, 0.0022, 20).translate(x, y - 0.0012, z), cyl(0.0032, 0.0034, 12).translate(x, y - 0.0026, z)])
  : merge([cyl(0.0088, 0.0016, 24).translate(x, y - 0.0009, z), cyl(0.0056, 0.0058, 6).translate(x, y - 0.0045, z), ...(kind === 'nut' ? [cyl(0.003, 0.0045, 12).translate(x, y - 0.0085, z)] : [])])

export function heatPlates() {
  const H: Record<string, (x: number, z: number, e: number) => number> = {}, out: THREE.BufferGeometry[] = [], add = (id: string, y: (typeof H)[string], ...g: THREE.BufferGeometry[]) => { H[id] = y; out.push(...g) }

  // 74601, plate A: tray over the catalyst, up the toe board under a narrower tongue
  const a = (x: number, z: number, e: number) => under(x, z) - 0.002 * (bead(x - 0.76, 0.012) + bead(x - 0.82, 0.012) + bead(x - 0.88, 0.012)) * soft(0.012, 0.03, e)
  add('74601', a, tray(1.042, 0.716, line([[1.042, -0.05], [1.02, -0.072], [0.945, -0.076], [0.911, -0.082], [0.854, -0.09], [0.789, -0.097], [0.704, -0.109]]), line([[1.042, 0.066], [1.02, 0.076], [0.95, 0.08], [0.925, 0.142], [0.834, 0.153], [0.772, 0.162], [0.704, 0.16]]), a, 130, 48))

  // 74600 and 74602: ribbed pair that hangs between the crossing pipe and the tank. Section from the photo's upper and lower edges: 65 mm fore and aft, sloping back as it goes down. The photo's right end is at z 0.44, below the rail; ours stops at the rail's inner side, 0.39
  const rear = (z: number) => 0.422 + 0.009 * Math.exp(-((z / 0.075) ** 2)) - 0.052 * soft(0.2, 0.47, z), guard = (z0: number, z1: number, pitch: number, d: number, back: number) => {
    const n = Math.round(Math.abs(z1 - z0) / 0.0025), top = CHART_BASE - 0.004
    return plate(Array.from({ length: n + 1 }, (_, i) => { const z = z0 + ((z1 - z0) * i) / n, f = rear(z) + back, wave = d * Math.sin(((z - z0) / pitch) * PI * 2) * soft(0, 0.012, z - z0) * soft(0, 0.012, z1 - z)
      const pts: [number, number, number][] = [[0.082, top, 0], [0.066, top, 0], [0.061, top - 0.003, 0.3], [0.048, top - 0.02, 1], [0.034, top - 0.036, 1], [0.02, top - 0.052, 1], [0.009, top - 0.066, 0.6], [0.003, top - 0.071, 0], [-0.008, top - 0.072, 0], [-0.01, top - 0.069, 0]]
      return pts.map(([x, y, w]): V3 => [f + x + wave * w * 0.74, y - wave * w * 0.67, z]) }))
  }
  H['74600/74602'] = () => CHART_BASE - 0.004
  out.push(guard(-0.145, 0.162, 0.042, 0.0028, 0), guard(0.152, 0.389, 0.029, 0.0028, -0.0016))

  // 74603: hood over the bend ahead of the middle silencer, with side walls. It passes under the front seat's mount (0.246 at x 0.39, rising to the rear)
  const hl = line([[0.392, 0.492], [0.355, 0.497], [0.286, 0.502], [0.205, 0.512]]), hr = line([[0.392, 0.592], [0.354, 0.608], [0.323, 0.636], [0.272, 0.642], [0.205, 0.64]])
  const hood = (x: number, z: number, e: number) => Math.min(under(x, z), CHART_BASE + 0.017, 0.2415 + 0.4 * (0.392 - x)) - 0.012 * (1 - soft(0.002, 0.026, Math.min(z - hl(x), hr(x) - z))) * soft(0.39, 0.36, x) + 0.0025 * (bead(z - 0.55, 0.012) + bead(z - 0.6, 0.012)) * soft(0.01, 0.03, e) * soft(0.36, 0.34, x) * soft(0.215, 0.235, x)
  add('74603', hood, tray(0.392, 0.205, hl, hr, hood, 70))

  // 74604: small plate over the pipe behind that silencer
  const small = (x: number, z: number, e: number) => Math.min(under(x, z), CHART_BASE + 0.022) - 0.009 * (1 - soft(0, 0.02, Math.min(z - 0.519, 0.638 - z))) + 0.0025 * bead(z - 0.578, 0.022) * soft(0.01, 0.025, e)
  add('74604', small, tray(0.002, -0.096, () => 0.519, line([[0.002, 0.633], [-0.096, 0.64]]), small, 40))

  // 74606: long waved plate over the side run. The photo has its widest place at z 0.68; it stops at 0.648 here, inside our sill's flange. Two feet at its front end reach under the tank's rear member, one on each side of the pipe
  const wl = line([[-0.205, 0.532], [-0.262, 0.529], [-0.334, 0.519], [-0.374, 0.505], [-0.471, 0.478], [-0.615, 0.484], [-0.662, 0.484], [-0.73, 0.484]]), wr = line([[-0.205, 0.643], [-0.262, 0.645], [-0.286, 0.648], [-0.314, 0.648], [-0.374, 0.645], [-0.442, 0.632], [-0.5, 0.618], [-0.625, 0.618], [-0.682, 0.62], [-0.73, 0.606]])
  const waved = (x: number, z: number, e: number) => under(x, z, 0.02) - 0.002 - 0.003 * (bead(z - wl(x) - 0.013, 0.006) + bead(wr(x) - 0.013 - z, 0.006)) * soft(0.004, 0.02, e)
  const foot = (x: number, z: number, e: number) => { const low = 0.2145 - 0.75 * Math.max(0, 0.55 - z), up = waved(Math.min(x, -0.286), z, e); return low + (up - low) * soft(-0.267, -0.286, x) }
  const inR = line([[-0.205, 0.546], [-0.262, 0.549], [-0.286, 0.576]]), inL = line([[-0.205, 0.625], [-0.262, 0.623], [-0.286, 0.6]])
  add('74606', (x, z, e) => (x > -0.286 ? foot : waved)(x, z, e), tray(-0.286, -0.73, wl, wr, waved, 150, 44), tray(-0.205, -0.286, wl, inR, foot, 30, 14, 0.001), tray(-0.205, -0.286, inL, wr, foot, 30, 14, 0.001))

  // 74605: over the rear silencer, down between it and the side rail, then out under the rail to the wheel arch
  const sl = line([[-1.203, 0.285], [-1.277, 0.273], [-1.464, 0.269], [-1.572, 0.257], [-1.622, 0.262]]), sr = line([[-1.203, 0.446], [-1.24, 0.453], [-1.3, 0.462], [-1.34, 0.534], [-1.42, 0.546], [-1.481, 0.56], [-1.51, 0.579], [-1.522, 0.626], [-1.622, 0.629]])
  const wrap = (x: number, z: number, e: number) => { const roof = Math.min(under(x, z) - 0.001, CHART_BASE + 0.175 - 0.0007 * (soft(-1.31, -1.322, x) - soft(-1.478, -1.49, x))), down = soft(0.458, 0.4675, z)
    return roof + (0.291 - roof) * down - 0.012 * (1 - soft(0, 0.02, z - sl(x))) + 0.003 * [-1.25, -1.285, -1.52, -1.56].reduce((q, c) => q + bead(x - c, 0.011), 0) * soft(0.012, 0.035, e) * (1 - soft(0.42, 0.44, z)) }
  // columns are packed at the fold, or the wall between silencer and rail would come out as a slope
  add('74605', wrap, plate(Array.from({ length: 121 }, (_, i) => { const x = -1.203 - (i / 120) * 0.419, p = sl(x), q = sr(x), cols = [...Array.from({ length: 26 }, (_, k) => p + ((Math.min(q, 0.452) - p) * k) / 25), ...Array.from({ length: 9 }, (_, k) => 0.457 + 0.00145 * k), ...Array.from({ length: 12 }, (_, k) => 0.469 + (Math.max(q, 0.4695) - 0.469) * ((k + 1) / 12))]
    return cols.map((c): V3 => { const z = Math.min(c, q), e = Math.min(z - p, Math.abs(x + 1.203), Math.abs(x + 1.622)); return [x, wrap(x, z, e) - 0.003 * (1 - soft(0, 0.008, Math.min(e, q - z))), z] }) })))

  // the threaded stud or bolt that carries each plate, up to the floor where the two are apart, with its weld or nut there (EST). The seat mount is just above two of them and the tank's rear member above two others
  const stud = (kind: string, x: number, y: number, z: number) => { const top = x === 0.378 ? 0.25 : x === -0.24 ? y : rest(x, z, 0.0066, -1) + 0.0066, gap = top - y; return kind === 'rivet' || gap < 0.002 || gap > 0.09 ? [] : [cyl(0.003, gap, 12).translate(x, y + gap / 2, z), cyl(0.0065, 0.0024, 20, 0.0045).translate(x, top - 0.0022, z)] }
  const fix = merge(Object.entries(FIXINGS).flatMap(([id, l]) => l.flatMap(({ kind, at: [x, z] }) => { const y = H[id](x, z, 0.05); return [fixing(kind, x, y, z), ...stud(kind, x, y, z)] })))
  return { plates: merge(out), fix, ears: merge([rbox(0.02, 0.0016, 0.022, 0.0006).translate(0.497, CHART_BASE - 0.0035, -0.128), rbox(0.02, 0.0016, 0.022, 0.0006).translate(0.497, CHART_BASE - 0.0035, 0.146)]) }
}
