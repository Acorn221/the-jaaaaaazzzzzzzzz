/**
 * Boot floor: one lid over the spare wheel that folds up along its front strip. Metres, car axes.
 * DRAWING: Honda workshop manual, trunk floor trim ("spare tire lid"): one piece; a strip along the front held by seven clips, a fold behind it, a slot and a loop near the rear edge.
 * PHOTO: the spare wheel of a 2008 UK 1.4 i-DSI SE, taken under the lifted lid: dark underside with a row of grey foam pads, and a light braided cord hanging in a loop, a white tab at one end.
 * Thickness and height are the ones in interior/boot/geo.ts, and so is the outline but for its rear edge. EST: where the fold lies to a centimetre, how far it opens, the pads' and the cord's exact places.
 */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { DIM } from '../interior/boot/geo'
import { done, rbox, plan, rect, round, type V2, type V3 } from './shapes'
import { tube } from '../../geo/mech'
type G = THREE.BufferGeometry

/** Fold line, and how far the lid opens: just under the roller cover */
export const FOLD = { x: -1.0, y: DIM.floorY - 0.003 }, LIFT = 0.64
/** Upper end of the cord, measured from the fold: back, down, across */
export const CORD: V3 = [-0.735, -0.016, -0.125]
/** Turn of the cord against the lid, which is open by the share k. Lifted, it hangs straight down. Shut, there are 3 cm between lid and steel: it lies folded forward under the lid. */
export const cordTurn = (k: number) => k * LIFT + 1.5 * Math.max(0, 1 - k / 0.35)
/** Rear edge: how far back from the fold the lid may reach at each distance from the middle, so that it rises past the load lip, the tailgate's seal and the side trims.
    CALCULATED from this model's own trims, swept through every angle, less 4 mm; only the parts under the lip are cut back, where nobody sees it. */
const REACH: V2[] = [[0, 0.754], [0.12, 0.75], [0.2, 0.747], [0.26, 0.742], [0.3, 0.735], [0.32, 0.73], [0.34, 0.721], [0.36, 0.703], [0.38, 0.694], [0.42, 0.688], [0.46, 0.684], [0.48, 0.678], [0.5, 0.666], [0.5145, 0.654]]
const rear = (z: number) => { const a = Math.abs(z); let i = 1; while (i < REACH.length - 1 && REACH[i][0] < a) i++; const [p, u] = REACH[i - 1], [q, v] = REACH[i]; return FOLD.x - (u + ((v - u) * (a - p)) / (q - p)) }, H = 0.5145, [nx, nz] = DIM.notch

/** Keeps the texture coordinates, which the carpet needs. */
const lay = (p: V2[], top: number, thick: number, holes: V2[][] = []) => plan(p, top - thick, top, 0.002, holes)
/** Outline from the front edge x0 back to the rear edge. */
function outline(x0: number, half: number): V2[] {
  const back = Array.from({ length: 41 }, (_, i): V2 => { const z = -half + (2 * half * i) / 40, e = half - Math.abs(z), R = 0.022, c = e < R ? R - Math.sqrt(R * R - (R - e) ** 2) : 0; return [rear(z) + c, z] })
  const edge = (s: number): V2[] => (x0 > nx ? [[x0, s * Math.min(nz, half)], [nx, s * Math.min(nz, half)], [nx, s * half]] : [[x0, s * half]])
  return [...edge(-1), ...back, ...edge(1).reverse()]
}
export function buildLid() {
  const local = (g: G) => g.translate(-FOLD.x, -FOLD.y, 0), y = DIM.floorY
  const slot = round(rect(CORD[0] + FOLD.x - 0.006, -0.036, CORD[0] + FOLD.x + 0.006, 0.036), 0.0055, 4)
  const pads = [-0.4, -0.24, -0.08, 0.08, 0.24, 0.4].map(z => rbox(0.03, 0.009, 0.056, 0.002, [-1.13, y - 0.018 - 0.004, z]))
  const cord = (() => { const w = 0.108, d = 0.118, p: V3[] = Array.from({ length: 15 }, (_, i) => { const t = (i / 14) * 2 - 1; return [0.012 * t * t - 0.012, -d * (1 - Math.abs(t) ** 2.4), w * t * (1 - 0.12 * (1 - t * t))] }); return p })()
  const half = (a: number, b: number) => tube(cord.slice(a, b), 0.0021, 20, 6)
  return {
    strip: mergeGeometries([lay([[DIM.front, -nz], [DIM.front, nz], [FOLD.x + 0.001, nz], [FOLD.x + 0.001, -nz]], y, 0.006), lay([[DIM.front, -0.443], [DIM.front, 0.443], [FOLD.x + 0.001, 0.443], [FOLD.x + 0.001, -0.443]], y - 0.004, 0.014)]),
    creases: done([-0.976, -1.0].map(x => rbox(0.0035, 0.0016, nz * 2 - 0.01, 0.0006, [x, y + 0.0002, 0]))),
    top: local(lay(outline(FOLD.x - 0.001, H), y, 0.006, [slot])), under: done([local(lay(outline(FOLD.x - 0.001, 0.443), y - 0.004, 0.014, [slot]))]), pads: done(pads.map(local)),
    white: done([half(0, 8), rbox(0.011, 0.03, 0.02, 0.003, [0, -0.002, -0.108])]), black: done([half(7, 15), rbox(0.008, 0.012, 0.012, 0.002, [0, 0.002, 0.108])]),
  }
}
