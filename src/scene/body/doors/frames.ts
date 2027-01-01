/**
 * Outside of the side windows: stepped black frames, seals round the glass, belt moulding and the small front window. Every strip is a
 * section swept along the lines in geo/sideLines.ts and laid on the skin, with its shading taken from the line itself. Right-hand side; the left is a mirror image.
 * PHOTO: photos 05 and 06 (2008 facelift car), traced and projected on to the skin: surround of the front window about 18 mm,
 * belt moulding about 22 mm high, split at the front door's edge. EST: step heights, seal widths and gloss.
 */
import * as THREE from 'three'
import { FIELDS, join, normalAt, noseX, sideZ, toGeometry, type Mesh } from '../../../geo/body'
import { LINES, sillLine, stations, STRIPS, TRIM, type Loop, type P2, type Station } from '../../../geo/sideLines'
import { M } from '../../mats'

const D = THREE.DoubleSide
export const F = {
  /** satin moulding: belt line and window surrounds */
  satin: new THREE.MeshStandardMaterial({ color: '#24262a', roughness: 0.42, side: D }),
  frame: M.dark,
  seal: new THREE.MeshStandardMaterial({ color: '#070808', roughness: 0.9, side: D, envMapIntensity: 0.4 }),
  /** black border printed on the glass, so it is as glossy as the glass */
  print: new THREE.MeshStandardMaterial({ color: '#06080a', roughness: 0.08, side: D }),
}
export interface Frame { satin: THREE.BufferGeometry; frame?: THREE.BufferGeometry; seal: THREE.BufferGeometry; print?: THREE.BufferGeometry }
/** A point of a strip: place in the side view, height above the skin, and how far its face leans over towards `n` (degrees; 90 looks along it). */
interface Dot { p: P2; n: P2; h: number; lean: number }
/** Rows of points along a path, joined into a strip and laid on the skin. */
function lay(rows: Dot[][], closed = false): Mesh {
  const m: Mesh = { p: [], n: [], i: [] }, W = rows[0].length
  for (const row of rows) for (const { p: [x, y], n: [a, b], h, lean } of row) {
    const z = sideZ(x, y), N = normalAt(x, y, z, 0.02), c = -(a * N[0] + b * N[1]) / N[2], l = Math.hypot(a, b, c), k = (lean * Math.PI) / 180, co = Math.cos(k), si = Math.sin(k) / l
    m.p.push(x + N[0] * h, y + N[1] * h, z + N[2] * h); m.n.push(N[0] * co + a * si, N[1] * co + b * si, N[2] * co + c * si)
  }
  for (let r = 0; r < rows.length - (closed ? 0 : 1); r++) for (let i = 0; i < W - 1; i++) { const a = r * W + i, b = ((r + 1) % rows.length) * W + i; m.i.push(a, b, a + 1, a + 1, b, b + 1) }
  return m
}
const solid = (...m: Mesh[]) => toGeometry(m.reduce(join))
/** Section of a strip: distance inside the edge, height, lean outwards. */
type Section = [d: number, h: number, lean: number][]
/** A strip along part of the band, and its two cut ends: those are drawn in the dark rubber, or they catch the sky. */
function strip(path: (d: number) => Loop, section: Section, steps: number[], turn = 1) {
  const cols = section.map(([d]) => stations(path(d), steps, turn)), n = cols[0].length
  const rows = Array.from({ length: n }, (_, i) => section.map(([, h, lean], j): Dot => ({ p: cols[j][i].p, n: [-cols[j][i].n[0], -cols[j][i].n[1]], h, lean })))
  const end = (i: number, to: number) => { const row = rows[i], q = rows[to][0].p, a = row[0].p, n: P2 = [a[0] - q[0], a[1] - q[1]], l = Math.hypot(...n), out: P2 = [n[0] / l, n[1] / l]; return lay([row, row.map(d => ({ ...d, h: -0.002 }))].map(r => r.map(d => ({ ...d, n: out, lean: 90 })))) }
  return { face: lay(rows), ends: [end(0, 1), end(n - 1, n - 2)] }
}
const mid = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], out = ({ n }: Station): P2 => [-n[0], -n[1]], by = ({ p, n, r = 1 }: Station, d: number): P2 => { const q = Math.min(d, r * 0.95); return [p[0] + n[0] * q, p[1] + n[1] * q] } // never past the middle of a corner
const ease = (t: number) => t * t * (3 - 2 * t)

/** A door's black frame, from its shut line to the window opening, and the rubber lip on the glass. The outer 8 mm along the roof step down. */
function frame(outer: Loop, glass: Loop, steps: number[], ends: Mesh[]) {
  const T = 6, O = stations(outer, steps, T), G = stations(glass, steps, T)
  /** 1 on run `r`, fading out round the corners at its ends (`within`: already along its first and last step) */
  const on = (r: number, within = false) => { const w: number[] = []; steps.forEach((s, i) => { for (let k = 1; k < T; k++) w.push(within ? 0 : i === r ? ease(k / T) : i === (r + 1) % 4 ? ease(1 - k / T) : 0); for (let k = 0; k <= s; k++) w.push(i === r && !(within && (!k || k === s)) ? 1 : 0) }); return w }
  const roof = on(1, true), belt = on(3)
  return {
    frame: solid(lay(O.map((o, i): Dot[] => {
      const g = G[i], t = roof[i], e = 0.0029 - 0.0037 * belt[i], low = 0.0022 - 0.0027 * t, s = e + 0.0006 + 0.0053 * t, n = out(o), row = (d: number, h: number, lean: number): Dot => ({ p: by(o, d), n, h, lean })
      const inner = (d: number, h: number, lean: number): Dot => ({ p: by(g, -0.007 - d), n: g.n, h, lean }), a = by(o, s + 0.0032 * t), b = by(g, -0.0082)
      return [row(e, -0.004, 90), row(e, low - 0.0006, 40), row(e + 0.0008, low, 4), row(s, low, 0), row(s + 0.0008 * t, low + 0.0006 * t, 28 * t), row(s + 0.0024 * t, 0.0022 - 0.0006 * t, 28 * t), row(s + 0.0032 * t, 0.0022, 0),
        ...[0.25, 0.5, 0.75].map((f): Dot => ({ p: mid(a, b, f), n, h: 0.0022, lean: 0 })), inner(0.0012, 0.0022, 0), inner(0.0003, 0.0017, 45), inner(0, 0.0008, 90), inner(0, -0.0025, 90)]
    }), true)),
    seal: solid(lay(G.map((g): Dot[] => ([[-0.0073, -0.0022, 0], [-0.0052, -0.0022, 0], [-0.0036, -0.0008, -45], [-0.002, 0.0006, -20], [0, 0.0009, 0], [0.0014, 0.0007, 40], [0.0018, 0.0001, 90]] as Section).map(([d, h, lean]) => ({ p: by(g, d), n: g.n, h, lean }))), true), ...ends),
  }
}
const H = TRIM.belt, BELT: Section = [[-0.0008, -0.002, 90], [-0.0008, 0.0022, 90], [-0.0003, 0.0036, 45], [0.001, 0.0045, 10], [0.01, 0.0048, 0], [H - 0.0025, 0.0045, -10], [H - 0.0006, 0.0036, -45], [H, 0.0022, -90], [H, -0.002, -90]]
const S = TRIM.sail, SAIL: Section = [[-0.0012, -0.002, 90], [-0.0012, 0.0016, 90], [-0.0006, 0.0029, 45], [0.0008, 0.0036, 10], [S / 2, 0.0039, 0], [S - 0.002, 0.0036, -10], [S - 0.0005, 0.0028, -50], [S, 0.0015, -90], [S, -0.001, -90]]
/** Thin rubber round the rear side window, which is bonded in from outside. */
const BEAD: Section = [[-0.0012, -0.001, 90], [-0.0011, 0.0005, 70], [0, 0.0012, 20], [0.002, 0.0012, -10], [0.0035, 0.0006, -60], [0.0038, -0.0002, -90]]

/** Black sill under the small window: closes the space between the pane and the frame's post, which shows when the front door is open. The door's edge
 * ahead of the hinge swings 6 mm inwards, so it stays 10 mm behind the skin there. EST: its shape; hidden with the door shut. */
function sill(): Mesh {
  const m: Mesh = { p: [], n: [], i: [] }, step = (a: number, b: number, x: number) => ease(Math.min(1, Math.max(0, (x - a) / (b - a))))
  const at = (x: number, y: number, deep: number) => [x, y, sideZ(x, y) - deep]
  const quad = (q: number[][], n: number[]) => { const k = m.p.length / 3, l = Math.hypot(...n); for (const v of q) { m.p.push(...v); m.n.push(...n.map(c => c / l)) } m.i.push(k, k + 1, k + 2, k + 2, k + 1, k + 3) }
  /** height above the belt line, depth behind the skin */
  const face = (x: number) => { const t = step(0.75, 0.782, x), f = 0.0165 * t, c = 0.006 + 0.004 * Math.max(t, 1 - step(0.68, 0.688, x)); return [[TRIM.belt + 0.002, 0.0008], [TRIM.belt + 0.002, c], [0.0165 - f, c + 0.0008], [0.0105 - f, 0.024], [0.0055 - f, 0.036], [-f, 0.047], [-0.006 - f, 0.0545]] }
  const row = (d: (x: number) => number[][], [x, y]: P2) => d(x).map(([h, deep]) => at(x, y + h, deep)), top = () => [[TRIM.belt + 0.002, 0.0008], [TRIM.belt + 0.002, 0.058]]
  const sweep = (d: (x: number) => number[][], path: P2[]) => { for (let i = 1; i < path.length; i++) { const a = row(d, path[i - 1]), b = row(d, path[i]); for (let j = 1; j < a.length; j++) { const dy = a[j][1] - a[j - 1][1], dz = a[j][2] - a[j - 1][2]; quad([a[j - 1], b[j - 1], a[j], b[j]], d === top ? [0, 1, 0] : [0, dz, -dy]) } } }
  const path = sillLine(), shut = path.filter(([x]) => x < 0.797); sweep(top, path); sweep(face, shut)
  const [x, y] = path[0], edge = face(x); for (let j = 1; j < edge.length; j++) quad([at(x, y + edge[j - 1][0], edge[j - 1][1]), at(x, y + edge[j][0], edge[j][1]), at(x, y + edge[j - 1][0], 0.058), at(x, y + edge[j][0], 0.058)], [-1, 0, 0])
  return m
}

export function frames(): { F: Frame; R: Frame; fixed: Frame } {
  const beltF = strip(STRIPS.beltF, BELT, [40]), beltR = strip(STRIPS.beltR, BELT, [26]), sail = strip(STRIPS.sail, SAIL, [10, 18], 16), bead = strip(STRIPS.quarter, BEAD, [14, 10, 14], 12)
  const pane = stations(LINES.sailPane, [14, 8, 8], 6), clear = stations(LINES.sail, [14, 8, 8], 6)
  return {
    F: { satin: solid(beltF.face), ...frame(LINES.frontFrame, LINES.frontGlass, [10, 40, 16, 24], beltF.ends) },
    R: { satin: solid(beltR.face), ...frame(LINES.rearFrame, LINES.rearGlass, [16, 26, 22, 20], beltR.ends) },
    fixed: {
      satin: solid(sail.face),
      seal: solid(sill(), bead.face, ...bead.ends, ...sail.ends, strip(d => STRIPS.sail(S + d), [[-0.0005, 0.0006, 0], [0.0062, 0.0006, -10], [0.0065, 0, -90]], [10, 18], 8).face),
      print: solid(lay(pane.map((o, i): Dot[] => [0, 1 / 3, 2 / 3, 1].map(f => ({ p: mid(o.p, by(clear[i], 0.001), f), n: o.n, h: 0.0002, lean: 0 }))), true)),
    },
  }
}
/** Dark strips just under the shut lines of the doors, so that the gap reads as one even line from any side. EST: how deep the light reaches. */
export function shutLines(): { g: THREE.BufferGeometry; near: ('F' | 'R')[] }[] {
  const run = (path: (d: number) => Loop, a: number, b: number, steps: number[], turn = 6) => { const A = stations(path(a), steps, turn), B = stations(path(b), steps, turn); return solid(lay(A.map((q, i): Dot[] => [q, B[i]].map(s => ({ p: s.p, n: s.n, h: -0.0012, lean: 0 }))))) }
  return [{ g: run(STRIPS.shutP, -0.005, 0.0045, [44]), near: ['F', 'R'] }, { g: run(STRIPS.shutF, -0.0022, 0.0045, [20, 20, 4, 8, 36]), near: ['F'] }, { g: run(STRIPS.shutR, -0.0022, 0.0045, [22, 40, 12]), near: ['R'] }]
}
/** Black rubber down in the joint between the windscreen's side edge and the pillar; without it the pale trim inside shows through. PHOTO 05: a black line. */
export function screenLine() {
  const m: Mesh = { p: [], n: [], i: [] }, half = (y: number) => 0.665 - 0.105 * Math.min(1, Math.max(0, (y - 0.98) / 0.44)) // the windscreen's edge in geo/body.ts
  let rows = 0
  for (let k = 0; k <= 48; k++) {
    const y = 0.985 + 0.0094 * k, z = half(y), x = noseX(y, z); if (FIELDS.windscreen(x, y, z - 0.001) > 0.002) continue
    for (const d of [-0.0045, 0.0024]) { const q = noseX(y, z + d), n = normalAt(q, y, z + d, 0.02); m.p.push(q - n[0] * 0.0012, y - n[1] * 0.0012, z + d - n[2] * 0.0012); m.n.push(...n) }
    if (rows++) { const a = m.p.length / 3 - 4; m.i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) }
  }
  return toGeometry(m)
}
