import * as THREE from 'three'
import { cyl, latheZ, merge, rbox, tube, type V3 } from '../../chassis/geo'
import { LATCH, LEG, LEG_AT } from './linkage'
import { box, BoxPad, mirrored, Pad, plate, smooth, split, ss, within, type P2 } from './upholstery'

/**
 * Seats of the UK 1.4 SE.
 * PHOTO: outlines traced from Honda's 2005 brochure, images 13 (seats from behind), 7 to 10 (side views) and 17 (cushion),
 *   and from dealer photos of three 2008 SEs (see seats/fabric.ts), which decide wherever the two differ: the inserts
 *   run over the top of the back and the front of the cushion.
 * DRAWING: arrangement of frames, covers, legs, latches and buckles from the workshop manual's seat chapter.
 * EST: all sizes. The photos were scaled by the 720 mm between the front seats' centres, itself judged; the split measures about 60:40.
 */
export const DIM = { z: 0.36, lean: 0.39, tall: 0.905 /* PHOTO: side view, backrest length and rake */, rearW: 1.19, split: 0.605 /* PHOTO: boot view */, front: [-0.07, -0.025] /* PHOTO: seat position x solved from the side view and two cabin photos, height from the side view; the frame sinks, the rails stay on the floor */, baseAt: [0.3, 0.49], pivotAt: [0.045, 0.495], isofix: 0.28 /* ISO 13216 */ } as const
const PI = Math.PI, SIDES = [-1, 1] as const
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number) => g.translate(x, y, z)
const hump = (b: number, a: number, w: number) => ss(a, a + w, Math.abs(b))

/**
 * Head restraint, x up from its underside, facing -y; `w` half width, `h` height, `d` depth, `notch` half width and height of the arch, `lean` how far its middle stands forward at the foot, half way and at the top.
 * PHOTO: a 2008 UK car from behind (A10) and from the front (dl2/17): broad dome, nearly straight sides, small half-round arch, feet resting on the backrest.
 * Rear side profile: Honda's side view through the solved camera, seats up and folded, which agree to about 10 mm. In the first the front outline is the edge furthest from the camera.
 */
function headrest(w: number, h: number, d: number, notch: P2, lean: [number, number, number]) {
  const [nw, nh] = notch, side: P2[] = [[nh, 0], [nh * 0.92, nw * 0.45], [nh * 0.6, nw * 0.86], [0.008, nw + 0.004], [0, nw + 0.018], [0, w - 0.03], [0.01, w - 0.008], [h * 0.17, w], [h * 0.36, w * 0.975], [h * 0.55, w * 0.89], [h * 0.73, w * 0.71], [h * 0.87, w * 0.48], [h * 0.97, w * 0.2], [h, 0]]
  const pad = new Pad(mirrored(side), [h * 0.45, 0], d / 2, d / 2, { flip: true, n: 5, m: 2.1, seg: 132 }), mid = (a: number) => { const k = a / h; return k < 0.5 ? lean[0] + (lean[1] - lean[0]) * ss(-0.5, 0.5, k) * 1 : lean[1] + (lean[2] - lean[1]) * (k - 0.5) * 2 }
  const bend = (g: THREE.BufferGeometry) => { const q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) - mid(q.getX(i))); g.computeVertexNormals(); return g }
  const half: P2[] = [[0.03, w * 0.93], [h * 0.36, w * 0.905], [h * 0.55, w * 0.82], [h * 0.71, w * 0.65], [h * 0.84, w * 0.42], [h * 0.92, w * 0.18]]
  return { pad: bend(pad.geo(15)), seam: bend(pad.seam([...half, [h * 0.94, 0], ...[...half].reverse().map(([a, b]): P2 => [a, -b])], { r: 0.0009, off: 0, n: 44 })) }
}

// ---------- front ----------
function front() {
  // cushion: x forward from its middle
  const seat: P2[] = [[-0.255, 0.12], [-0.25, 0.2], [-0.16, 0.238], [0, 0.254], [0.14, 0.256], [0.225, 0.235], [0.262, 0.16], [0.27, 0.06]]
  const base = new Pad(mirrored(seat), [0, 0], 0.07, 0.062, {
    n: 5, m: 2.1, seg: 110, under: a => -0.028 * ss(0.06, 0.2, a) /* PHOTO (A9, dl2/17): a deep, round front edge */, shape: (a, b) => 0.036 * hump(b, 0.13, 0.075) * ss(0.27, 0.06, a) * ss(-0.27, -0.1, a) + 0.012 * ss(0.05, 0.2, a) - 0.016 * ss(0.12, -0.12, a) * (1 - hump(b, 0.08, 0.1)),
  })
  const pan = mirrored([[0.34, 0], [0.34, 0.166], [0.25, 0.168], [0.15, 0.163], [0.08, 0.15], [0.01, 0.112], [-0.03, 0.055], [-0.04, 0]]) // PHOTO: front half, over the front edge
  // backrest: x up from the pivot, facing -y
  const half: P2[] = [[-0.03, 0.1], [-0.02, 0.215], [0.08, 0.255], [0.2, 0.268], [0.33, 0.269], [0.45, 0.256], [0.53, 0.247], [0.58, 0.23], [0.606, 0.2], [0.614, 0.1]] // PHOTO: broad, squared shoulders, a little narrower towards the top (dl2/17). EST: how much, from the clearance to the B-pillar trim
  const back = new Pad(mirrored(half), [0.3, 0], 0.07, 0.038, {
    flip: true, n: 6, seg: 110, shape: (a, b) => 0.034 * hump(b, 0.135, 0.075) * ss(0.6, 0.4, a) * ss(-0.02, 0.12, a) + 0.012 * Math.exp(-(((a - 0.17) / 0.09) ** 2)) - 0.01 * ss(0.3, 0.5, a),
  })
  const mid = mirrored([[0.596, 0], [0.596, 0.08], [0.595, 0.15], [0.588, 0.166], [0.57, 0.168], [0.45, 0.163], [0.33, 0.152], [0.2, 0.128], [0.12, 0.095], [0.085, 0.045], [0.08, 0]])
  const rest = headrest(0.152, 0.235, 0.085, [0.054, 0.055], [0.004, 0.012, 0.03]) // EST: depth and lean
  const panel = mirrored([[0.395, 0], [0.395, 0.15], [0.39, 0.232], [0.3, 0.238], [0.15, 0.232], [0.03, 0.212], [0.012, 0.18], [0.008, 0]]), pocket = mirrored([[0.262, 0], [0.262, 0.15], [0.256, 0.226], [0.15, 0.224], [0.035, 0.205], [0.018, 0.17], [0.014, 0]])
  const lobes = new THREE.Shape(); for (let i = 0; i <= 90; i++) { const t = (i / 90) * 2 * PI, r = 0.031 + 0.0035 * Math.cos(6 * t); if (i) lobes.lineTo(r * Math.cos(t), r * Math.sin(t)); else lobes.moveTo(r, 0) }
  const [baseIn, baseOut] = split(base.geo(18), within(pan)), [backIn, backOut] = split(back.geo(18), within(mid)), thin = { r: 0.0009, off: 0 }
  // the U-shaped joins, from edge to edge
  const cut = (half: P2[]): P2[] => [...half.map(([a, b]): P2 => [a, b]), ...[...half].reverse().slice(1).map(([a, b]): P2 => [a, -b])]
  return {
    base: baseOut, baseIn,
    baseSeam: merge([base.seam(cut([[0.258, 0.167], [0.25, 0.168], [0.15, 0.163], [0.08, 0.15], [0.01, 0.112], [-0.03, 0.055], [-0.04, 0]]), { ...thin, n: 60 }), ...SIDES.map(s => base.seam([[0.06, s * 0.142], [0.02, s * 0.18], [-0.06, s * 0.21], [-0.17, s * 0.222]], thin)), ...SIDES.map(s => base.edge([0.27, 0], [-0.16, s * 0.238]))]),
    back: backOut, backIn,
    backSeam: merge([back.seam(cut([[0.588, 0.166], [0.57, 0.168], [0.45, 0.163], [0.33, 0.152], [0.2, 0.128], [0.12, 0.095], [0.085, 0.045], [0.08, 0]]), { ...thin, n: 60 }), /* PHOTO (dl2/17): the insert ends at a straight seam just under the head restraint */ back.seam([[0.588, -0.166], [0.595, -0.15], [0.596, -0.08], [0.596, 0], [0.596, 0.08], [0.595, 0.15], [0.588, 0.166]], { ...thin, n: 40 }), ...SIDES.map(s => back.seam([[0.125, s * 0.1], [0.07, s * 0.15], [0.03, s * 0.2]], thin)), ...SIDES.map(s => back.edge([0.08, s * 0.255], [0.614, 0])), back.seam([[0.402, -0.255], [0.402, -0.15], [0.402, 0], [0.402, 0.15], [0.402, 0.255]], { ...thin, side: -1 }), ...SIDES.map(s => back.seam([[0.4, s * 0.236], [0.2, s * 0.24], [0.03, s * 0.217]], { side: -1, r: 0.0012 }))]),
    panel: back.patch(panel, [0.2, 0], { side: -1, lift: 0.004, puff: 0 }), pocket: back.patch(pocket, [0.13, 0], { side: -1, lift: 0.006, puff: 0.002 }),
    hem: back.seam([[0.258, -0.224], [0.262, -0.1], [0.262, 0.1], [0.258, 0.224]], { side: -1, off: 0.006, r: 0.004 }),
    rest: rest.pad, restSeam: rest.seam,
    posts: merge(SIDES.flatMap(s => [cyl(0.006, 0.14, 16).rotateZ(PI / 2).translate(0.62, 0, s * 0.108), rbox(0.012, 0.03, 0.04, 0.005).translate(0.612, -0.002, s * 0.108)])),
    rails: merge(SIDES.flatMap(s => [rbox(0.45, 0.018, 0.04, 0.005).translate(0.325, 0.392, s * 0.19), rbox(0.42, 0.026, 0.024, 0.005).translate(0.3, 0.412, s * 0.19), rbox(0.36, 0.05, 0.012, 0.004).translate(0.28, 0.445, s * 0.19)])),
    bar: tube([[0.4, 0.425, -0.17], [0.575, 0.415, -0.15], [0.59, 0.415, 0], [0.575, 0.415, 0.15], [0.4, 0.425, 0.17]], 0.006, 50, 8, 0.2),
    // outboard side cover, recliner disc and lever (image 7), built for the car's right side
    shield: merge([plate([[0.02, 0.446], [0.0, 0.5], [0.03, 0.56], [0.075, 0.556], [0.12, 0.5], [0.44, 0.492], [0.47, 0.47], [0.44, 0.436], [0.1, 0.43]], 0.022, 0, 0.007), latheZ([[0.001, 0.017], [0.034, 0.016], [0.043, 0.01], [0.046, -0.006], [0.001, -0.006]], 40).translate(0.045, 0.52, 0.008)]),
    lever: merge([rbox(0.12, 0.022, 0.014, 0.007).translate(0.12, 0.462, 0.02), rbox(0.05, 0.03, 0.02, 0.008).translate(0.075, 0.468, 0.012)]),
    knob: at(new THREE.ExtrudeGeometry(lobes, { depth: 0.014, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 3 }), 0.29, 0.468, 0.01),
    // side airbag cover and shoulder lever, in backrest axes
    bag: merge([rbox(0.2, 0.062, 0.012, 0.006), rbox(0.172, 0.036, 0.004, 0.0015).translate(0, 0, 0.006)]),
    walk: merge([latheZ([[0.001, -0.004], [0.014, -0.003], [0.017, 0.002], [0.0185, 0.0025], [0.02, 0.0005], [0.02, -0.006], [0.001, -0.006]], 36).scale(1.75, 1, 1)]), walkLever: rbox(0.044, 0.011, 0.007, 0.003).rotateZ(0.3).translate(0, 0, 0.0005),
    // buckle, from the middle of its top face, +z outboard (towards the cushion). PHOTO: both were triangulated from two photos of a 2008 car, to about 3 mm:
    // casing 45 x 28 mm with its long side fore and aft, leaning forward, red button on the console side and the slot beside it
    buckle: rbox(0.045, 0.085, 0.028, 0.006).translate(0, -0.0425, 0), button: rbox(0.038, 0.007, 0.013, 0.002).translate(0, -0.001, -0.006), slot: rbox(0.035, 0.002, 0.007, 0.0008).translate(0, -0.0002, 0.0065),
    stalk: merge([rbox(0.026, 0.056, 0.01, 0.003).translate(0, -0.108, 0), rbox(0.026, 0.008, 0.06, 0.003).translate(0, -0.132, 0.027)]),
  }
}

// ---------- rear ----------
/** PHOTO: the cushion lies this far ahead of and below its pivot */
export const SEAT: P2 = [0.11, -0.11]
const LEG_W = 0.3 // DRAWING: the leg spans about 45 % of the wide cushion, on both sections

/**
 * How much further out the backrest reaches than the cushion, and above which height (along the back, in its foam's axes): it fills the space up to the side
 * trim above the wheel arch. PHOTO: outer edge of the carpet and of the cloth beside the release handle, left and right, in A10 and dl2/10 through the solved
 * boot cameras: 0.644 to 0.656 from the car's middle in twelve readings. That stands on the trims' own scale and on the backrest's plane; if the back stood
 * 40 mm further rearward it would be 0.63. EST: where it narrows at the foot, hidden by the trim in both photos.
 * Not matched: from 0.45 up, this model's door seal and trims come in further than the photos allow, so the back narrows to 0.6 at the top (photo: 0.644 at
 * the load cover). CALCULATED: turned through its whole swing, the back passes them, the belt and the door trim by about 3 mm.
 */
export const OUT = 0.048
/** How far the outer edge runs in towards the hinge. PHOTO (A14): one smooth curve. EST: its course; it stays inside what clears the wheel arch and shows the arm's cover. */
const FOOT: P2 = [0.12, 0.275], footIn = (a: number) => (OUT + 0.045) * ss(FOOT[1], FOOT[0], a)
const lerp = (t: P2[], x: number) => { let i = 1; while (i < t.length - 1 && t[i][0] < x) i++; const [[a, u], [b, v]] = [t[i - 1], t[i]], k = Math.min(1, Math.max(0, (x - a) / (b - a))); return u + (v - u) * k }
const TOP_IN: P2[] = [[0.42, 0], [0.45, 0.006], [0.48, 0.015], [0.5, 0.022], [0.52, 0.029], [0.54, 0.037], [0.56, 0.045]]
/** The backrest's foot is flattened by the carpet when folded; the cushion hides it otherwise. EST. */
function flatten(g: THREE.BufferGeometry, o: number) {
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - footIn(p.getX(i)) * ss(o - 0.14, o + OUT, p.getZ(i)))
  for (let i = 0; i < p.count; i++) p.setY(i, Math.max(p.getY(i), -0.06 + 0.05 * ss(0.18, 0.02, p.getX(i))))
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - lerp(TOP_IN, p.getX(i)) * ss(o - 0.12, o + OUT - 0.012, p.getZ(i)))
  // room for the loop on the body, which enters from behind; the plate and the side panel cover it
  for (let i = 0; i < p.count; i++) { const k = ss(0.05, 0.03, Math.abs(p.getX(i) - LATCH[0])) * ss(o - 0.02, o + 0.004, p.getZ(i)); if (k > 0) p.setY(i, Math.min(p.getY(i), 0.018 - 0.045 * k)) }
  g.computeVertexNormals(); return g
}
/** PHOTO (raised cushions of a 2006 Fit and of the 2006 brochure, where the side is full depth up to 100 mm from the rear): the underside is cut away at the outer rear corner, which lets the folded cushion down past the step beside the footwell. EST: its size, from that step. */
function cutaway(g: THREE.BufferGeometry, o: number) {
  const p = g.attributes.position
  // PHOTO (A14, dl2/18, 2006 Fit): foam hangs down at the front and the outer side, round a recessed pan that takes the leg. EST: 36 mm and 20 mm deeper, all that the folded seat's floor allows
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.004) { const k = Math.max(0.036 * ss(0.312, 0.345, p.getX(i)) * (o > 0.3 ? ss(-0.12, -0.08, p.getZ(i)) : 1) /* not over the tunnel */, (o > 0.3 ? 0.02 : 0.002 /* over the exhaust channel */) * ss(o - 0.075, o - 0.05, p.getZ(i))); p.setY(i, p.getY(i) - k * ss(0.004, -0.03, p.getY(i))) }
  // PHOTO (A14): narrower at the outer rear corner, beside the arm
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - 0.03 * ss(0.05, -0.02, p.getX(i)) * ss(o - 0.12, o, p.getZ(i)))
  for (let i = 0; i < p.count; i++) { const k = ss(o - 0.082, o - 0.05, p.getZ(i)) * ss(0.12, 0.02, p.getX(i)); if (k > 0) p.setY(i, Math.max(p.getY(i), -0.066 + 0.1 * k)) }
  g.computeVertexNormals(); return g
}

/** Slot in the outer edge that the body's loop enters from behind: half its width, and where it ends, measured from the cushion's outer edge. */
const SLOT = { half: 0.012, in: 0.012 }
const slot = (o: number, edge: number): P2[] => [[LATCH[0] - SLOT.half, o + edge], [LATCH[0] - SLOT.half, o + SLOT.in], [LATCH[0] + SLOT.half, o + SLOT.in], [LATCH[0] + SLOT.half, o + edge]]
/** Outline of the carpeted board, [along the back, across], from its inner edge `i` to beyond the cushion's outer edge `o`. */
function boardEdge(i: number, o: number): P2[] {
  const e = o + OUT - 0.003 /* the rounded edge adds as much */ // corners in the order top outer, bottom outer, bottom inner, top inner
  const top = ([[0.572, 0.012], [0.569, 0.004], [0.56, 0], [0.54, 0], [0.52, 0], [0.5, 0], [0.48, 0], [0.447, 0]] as P2[]).map(([x, d]): P2 => [x, e - lerp(TOP_IN, x) - d])
  return [...top, ...[...slot(o, e - o)].reverse(), ...[0.275, 0.26, 0.245, 0.23, 0.215, 0.2, 0.19].map((x): P2 => [x, Math.max(o - 0.004, e - footIn(x))]), ...box(0.036, 0.572, i, o - 0.004, 0.022).slice(6)]
}

/** One section. Its own +z is outboard; `centre` is true for the wide one, which carries the middle seat inboard. */
function rear(w: number, centre: boolean) {
  const o = w / 2, p = o - 0.008, m = centre ? 0.115 : 0, div = m - 0.215
  const crease = (b: number) => (centre ? Math.exp(-(((b - div) / 0.018) ** 2)) : 0)
  const lines = centre ? [-0.034, -0.022, -0.014, -0.007, 0, 0.007, 0.014, 0.022, 0.034].map(q => div + q) : []
  const base = new BoxPad(-0.055, 0.405, -p, p, 0.05, 0.046, 0.036, { lines, shape: (a, b) => 0.012 * ss(0.08, 0.3, a) - 0.012 * crease(b) + 0.01 * ss(o - 0.15, o - 0.05, b) * ss(0.38, 0.2, a) })
  const pan = mirrored([[0.48, 0], [0.48, 0.17], [0.38, 0.17], [0.3, 0.163], [0.22, 0.138], [0.17, 0.09], [0.152, 0.045], [0.148, 0]], m) // PHOTO: front half, over the front edge
  const back = new BoxPad(-0.045, 0.575, -p, p + OUT, 0.036, 0.052, 0.018, { flip: true, lines, rows: [0.115, 0.128, 0.141, 0.154, 0.167, 0.18, 0.193, 0.206, 0.219, 0.232, 0.245, 0.258, 0.271], shape: (a, b) => 0.011 * ss(o + OUT - 0.13, o + OUT - 0.06, b) * ss(0.06, 0.16, a) /* PHOTO (2006 brochure, cushion raised): the side is about 100 mm deep with the board */ + 0.014 * Math.exp(-(((a - 0.22) / 0.09) ** 2)) - 0.012 * crease(b) - 0.042 * ss(0.13, 0.05, a) /* PHOTO: reaches down to the cushion; thin at the foot, to lie over the floor step */ })
  const mid = mirrored([[0.64, 0], [0.64, 0.155], [0.56, 0.155], [0.43, 0.146], [0.32, 0.128], [0.22, 0.098], [0.165, 0.055], [0.152, 0]], m)
  const rest = headrest(0.145, 0.215, 0.072, [0.053, 0.043], [0.022, 0.063, 0.084])
  // the narrow section's leg stands further in, clear of the exhaust channel beside the right footwell (PHOTO: a 2006 Fit's right guide is about midway between tunnel and sill). EST: how far
  const legW = centre ? LEG_W : LEG_W - 0.02, inn = centre ? 0 : -0.077, n = m + inn, half = legW / 2, r = 0.0105, hinges = [-o + 0.11, o - 0.11]
  const tray = box(0.0, 0.375, -o + 0.03, o - 0.062, 0.04) // stops short of the cut-away corner
  // cushion arm in cushion axes, from the pivot bolt round to the cushion's lower rear corner (PHOTO: traced from the side view, with its lower edge drawn in up to 20 mm to clear the floor step)
  const arm = (z: number, thick = 0.008) => plate(smooth([[0.018, 0.018], [-0.002, 0.016], [-0.013, 0.003], [-0.012, -0.012], [0.003, -0.023], [0.029, -0.047], [0.04, -0.09], [0.064, -0.135], [0.094, -0.15], [0.112, -0.12], [0.1, -0.085], [0.076, -0.05], [0.046, -0.01]], 40), thick, z, 0.0025)
  // PHOTO (2006 brochure, A14): the outer arm wears a broad black cover, 50 mm wide where it joins the cushion. Its lower edge stays the arm's, which the floor step limits; the photo's reaches some 25 mm lower
  const cover = (z: number) => plate(smooth([[0.022, 0.016], [0.006, 0.02], [-0.01, 0.013], [-0.013, -0.005], [0.003, -0.023], [0.029, -0.047], [0.04, -0.09], [0.064, -0.135], [0.094, -0.15], [0.118, -0.12], [0.106, -0.084], [0.076, -0.07], [0.05, -0.042], [0.036, -0.008]], 60), 0.022, z, 0.005)
  // underside. PHOTO (2006 brochure): closed with black panels between which the leg lies, a rimmed pocket near the front edge, two straps, a separate plate by the hinge
  const bot = (x: number) => -0.054 - 0.012 * ss(0.02, 0.33, x), slab = (x0: number, x1: number, z0: number, z1: number, d = 0, top = -0.044) => plate([[x0, top], [x1, top], [x1, bot(x1) - d], [x0, bot(x0) - d]], z1 - z0, (z0 + z1) / 2, 0.002)
  const lo = n - half + 0.0135, hi = n + half - 0.0135, hole = [0.215, 0.275, n - 0.052, n + 0.052] as const, outer = o - 0.04
  const cover2 = [slab(0.118, 0.16, lo, hi, 0.0025), slab(0.163, hole[0], lo, hi), slab(hole[1], 0.318, lo, hi), slab(hole[0], hole[1], lo, hole[2]), slab(hole[0], hole[1], hole[3], hi), ...[-0.03, 0.03].map(s => slab(0.166, hole[0] - 0.008, n + s - 0.009, n + s + 0.009, 0.0022)), slab(-0.02, 0.022, Math.max(-o + 0.03, n - half - 0.02), Math.min(o - 0.086, n + half + 0.02), -0.002),
    ...([[Math.max(-o + 0.03, centre ? -0.115 : -9), n - half - 0.0135], [n + half + 0.0135, outer]] as P2[]).filter(([a, b]) => b - a > 0.012).map(([a, b]) => slab(a < n ? 0.03 : 0.125, 0.318, a, b, centre || a < n ? 0 : -0.0125 /* over the exhaust channel */))]
  const rim = [slab(hole[0] - 0.005, hole[0] + 0.004, hole[2] - 0.005, hole[3] + 0.005, 0.002), slab(hole[1] - 0.004, hole[1] + 0.005, hole[2] - 0.005, hole[3] + 0.005, 0.002), ...[hole[2], hole[3]].map(z => slab(hole[0], hole[1], z - 0.004, z + 0.004, 0.002))]
  const disc = (z: number) => latheZ([[0.001, 0.0045], [0.012, 0.0045], [0.015, 0.0035], [0.015, -0.0035], [0.012, -0.0045], [0.001, -0.0045]], 28).translate(0, 0, z)
  const [baseIn, baseOut] = split(cutaway(base.geo(), o), within(pan)), [foot, upper] = split(flatten(back.geo(), o), within(box(-0.09, -0.012, -o - 0.05, o + 0.05, 0.01))), [backIn, backOut] = split(upper, within(mid)), thin = { r: 0.0009, off: 0 }
  const cut = (half: P2[]): P2[] => [...half.map(([a, b]): P2 => [a, m + b]), ...[...half].reverse().slice(1).map(([a, b]): P2 => [a, m - b])]
  const inner = centre ? -o + 0.00135 : -o - 0.00855 // the two halves meet here, 0.120 from the car's middle, under 0.5 mm apart
  return {
    hinges,
    base: baseOut, baseIn, baseSeam: merge([base.seam(cut([[0.403, 0.17], [0.38, 0.17], [0.3, 0.163], [0.22, 0.138], [0.17, 0.09], [0.152, 0.045], [0.148, 0]]), { ...thin, n: 60 }), ...(centre ? [base.seam([[-0.02, div], [0.2, div], [0.37, div]], { off: 0.0002, r: 0.0009, n: 30 })] : [])]),
    tray: merge([base.patch(tray, [0.19, 0], { side: -1, lift: 0.003, puff: 0 }), ...[-0.12, 0, 0.12].filter(b => Math.abs(b) < o - 0.08).map(b => rbox(0.13, 0.008, 0.02, 0.003).translate(0.12, -0.043, b)), ...SIDES.map(s => cyl(0.013, 0.012, 20).translate(0.03, -0.04, s * (o - 0.09))), ...SIDES.map(s => rbox(0.05, 0.035, 0.026, 0.007).translate(LEG_AT[0] - SEAT[0], LEG_AT[1] - SEAT[1] + 0.012, n + s * (half + 0.004)))]),
    cover: merge(cover2), rim: merge([...rim, rbox(0.026, 0.006, 0.03, 0.002).translate(0.245, -0.052, n + 0.012)]),
    latchBox: rbox(0.07, 0.022, 0.05, 0.006).translate(0.245, -0.041, n + half - 0.01), cable: tube([[0.24, -0.045, n + half - 0.01], [0.14, -0.047, n + half + 0.02], [0.04, -0.044, o - 0.075], [0.0, -0.028, o - 0.066]], 0.003, 40, 6),
// PHOTO: only the foot end of the leg shows bare metal, its sides are black
    leg: merge([...SIDES.map(s => tube([[0, 0, s * half], [LEG * 0.4, 0, s * half], [LEG - 0.06, 0, s * half]], r, 16, 8, 0.4)), cyl(0.0075, legW + 0.05, 14).rotateX(PI / 2)]).translate(0, 0, inn),
    legEnd: tube([[LEG - 0.062, 0, -half], [LEG - 0.035, 0, -half + 0.004], [LEG - 0.006, 0, -half + 0.034], [LEG, 0, -half + 0.07], [LEG, 0, 0], [LEG, 0, half - 0.07], [LEG - 0.006, 0, half - 0.034], [LEG - 0.035, 0, half - 0.004], [LEG - 0.062, 0, half]], r - 0.0005, 56, 8, 0.4).translate(0, 0, inn),
    guides: merge([
      plate([[-0.03, -0.022], [-0.034, 0.012], [-0.018, 0.034], [0.006, 0.036], [0.012, 0.028], [-0.012, 0.018], [-0.016, 0.002], [-0.012, -0.012], [0.052, -0.014], [0.056, -0.022]], 0.11, 0, 0.005), ...SIDES.map(s => plate([[-0.03, -0.022], [-0.034, 0.012], [-0.018, 0.034], [0.004, 0.034], [0.05, -0.008], [0.056, -0.022]], 0.008, s * 0.055, 0.003))]).translate(0, 0, inn),
    back: backOut, backIn, backSeam: merge([back.seam(cut([[0.573, 0.155], [0.56, 0.155], [0.43, 0.146], [0.32, 0.128], [0.22, 0.098], [0.165, 0.055], [0.152, 0]]), { ...thin, n: 60 }), ...SIDES.map(s => back.seam([[0.22, m + s * 0.098], [0.15, m + s * 0.128], [0.08, m + s * 0.13]], thin)), ...(centre ? [back.seam([[0.06, div], [0.3, div], [0.56, div]], { off: 0.0002, r: 0.0009, n: 30 })] : [])]),
    skirt: merge([foot, back.patch(box(-0.043, 0.06, -p + 0.002, p - 0.002, 0.012), [0.01, 0], { side: -1, lift: 0.002, puff: 0, tension: 0 }) /* PHOTO (A10): carpet down to the boot floor */, rbox(0.103, 0.006, -o + 0.03 - inner - 0.003, 0.001).translate(0.0085, 0.017, (inner + 0.003 - o + 0.03) / 2)]), // PHOTO (2006 brochure): black below the raised cushion; hidden behind it otherwise
    board: merge([plate(boardEdge(centre ? -o + 0.004 : -o - 0.004 /* PHOTO (A10): no light between the two boards */, o), 0.012, 0, 0.003).rotateX(PI / 2).translate(0, 0.0215, 0)]),
    arms: merge([cover(o - 0.03), disc(o - 0.018), arm(-o + 0.0055), disc(-o + 0.0055)]), // outer one with its plastic cover (PHOTO: A14)
    feet: merge([...hinges.map(z => rbox(0.2, 0.014, 0.036, 0.004).translate(0.085, 0.006, z)), plate([[0.13, -0.009], [0.122, 0.006], [0.13, 0.024], [0.25, 0.024], [0.25, -0.009]], 0.008, o - 0.05, 0.002)]), pins: merge(hinges.map(z => cyl(0.006, 0.066, 14).rotateX(PI / 2).translate(0, 0, z))),
    brackets: merge(hinges.flatMap(z => [rbox(0.06, 0.006, 0.07, 0.002).translate(0.0, -0.022, z), ...SIDES.map(s => plate([[-0.024, -0.022], [-0.014, 0.008], [0.014, 0.008], [0.024, -0.022]], 0.005, z + s * 0.028))])),
    // side latch with its slot, pull rod, and the release handle on the top corner
    latch: merge([...SIDES.map(s => rbox(0.006, 0.022, 0.02, 0.002).translate(LATCH[0] + s * 0.0095, LATCH[1] - 0.018, o + 0.034)), rbox(0.026, 0.004, 0.036, 0.001).translate(LATCH[0], LATCH[1] - 0.031, o + 0.031)]),
    /* PHOTO (A10 both sides, dl2/10 both sides): black plate on the carpet round the slot, 0.594 to 0.65 from the car's middle and about 185 mm tall, rounded lower inner corner, a bolt near the bottom. The body's side carries no plate (Honda press photo of the boot with the seats folded). EST: thickness. */
    latchPlate: merge([plate([...[0.275, 0.262, 0.249, 0.236].map((x): P2 => [x, o + OUT - 0.004 - footIn(x)]), [0.236, o + 0.014], [0.24, o + 0.004], [0.25, o], [0.412, o - 0.012], [0.42, o - 0.005], [0.42, o + OUT - 0.004], ...[...slot(o, OUT - 0.004)].reverse()], 0.003, 0, 0.0008).rotateX(PI / 2).translate(0, 0.0288, 0), cyl(0.007, 0.004, 6).translate(0.254, 0.0315, o + 0.031),
      // PHOTO (A10, dl2/10): a black strip down the inner edge of each half, together about 36 mm wide, from the top to a hand's breadth above the floor; below it only a dark joint. EST: thickness
      plate([[0.095, inner], [0.57, inner], [0.57, inner + 0.018], [0.108, inner + 0.018], [0.098, inner + 0.014], [0.095, inner + 0.008]], 0.003, 0, 0.0002).rotateX(PI / 2).translate(0, 0.0288, 0), rbox(0.612, 0.0125, 0.004, 0.0004).translate(0.264, 0.0217, inner + 0.002)]),
    // PHOTO (2006 brochure): a panel about 145 mm long round the latch, with a notch at the rear
    latchCover: plate([[0.27, 0.018], [0.27, -0.02], [0.275, -0.028], [0.283, -0.031], [0.376, -0.031], [0.384, -0.028], [0.389, -0.02], [0.389, 0.018], [LATCH[0] + 0.014, 0.018], [LATCH[0] + 0.014, -0.018], [LATCH[0] - 0.014, -0.018], [LATCH[0] - 0.014, 0.018]], 0.012, o + OUT - 0.006, 0.002),
    // PHOTO (A10, both sides): surround 0.523 to 0.612 from the car's middle, the handle about 40 mm wide in it
    bezel: merge([rbox(0.012, 0.05, 0.08, 0.005), rbox(0.006, 0.06, 0.09, 0.003).translate(-0.004, 0, 0)]), pull: rbox(0.008, 0.034, 0.046, 0.003),
    rest: rest.pad, restSeam: rest.seam, posts: merge(SIDES.map(s => cyl(0.0055, 0.17, 14).rotateZ(PI / 2).translate(-0.045, -0.036, s * 0.075))), caps: merge(SIDES.map(s => rbox(0.012, 0.028, 0.034, 0.005).translate(0, -0.013, s * 0.075))),
    iso: merge(SIDES.map(s => tube([[0, 0.012, -0.02], [0, -0.008, -0.018], [0, -0.008, 0.018], [0, 0.012, 0.02]], 0.003, 24, 8, 0.2).translate(0.04, 0.007, m + s * DIM.isofix / 2))),
    // carpet flap: lies over the gap when flat, stands behind the seatback when it is up
    flap: rbox(0.182, 0.005, w - 0.008, 0.002).translate(0.077, 0, 0),
    buckle: rbox(0.07, 0.022, 0.042, 0.006), button: rbox(0.01, 0.018, 0.034, 0.003), m,
  }
}

/** Middle of the release handle, from the middle of a section `w` wide. PHOTO (A10): 0.567 from the car's middle; 16 mm less here, clear of this model's door seal. */
export const HANDLE = (w: number) => w / 2 - 0.044
/** Widths of the two rear sections: the wide one is on the car's left. */
export const WIDE = DIM.split * DIM.rearW - 0.004, SLIM = (1 - DIM.split) * DIM.rearW - 0.004

/** U-shaped bar on the body that the seatback latch closes on (DRAWING, Seat-back Striker page), measured from the cushion's outer edge. PHOTO: Honda's press photo of the empty boot shows it bare on the trim, its two legs one behind the other square to the seatback and about 38 mm apart; A10 puts its closed end 0.616 from the car's middle, both sides. */
const striker = () => tube(([[-0.02, 0, 0.066], [-0.02, 0, 0.029], [-0.012, 0, 0.021], [0.012, 0, 0.021], [0.02, 0, 0.029], [0.02, 0, 0.066]] as V3[]), 0.0055, 50, 10, 0.3)

const belt = () => ({
    // DRAWING: the centre belt comes down from a reel in the roof lining (upper mount seen in brochure image 7). PHOTO (A10): its cover, now part of the lining in roof/build.ts, hangs left of the middle
    reel: merge([rbox(0.05, 0.014, 0.055, 0.005).translate(-1.215, 1.36, -0.36)]), web: rbox(0.003, 0.05, 0.046, 0.001).rotateZ(0.2).translate(-1.215, 1.39, -0.36), tongue: rbox(0.008, 0.034, 0.04, 0.003).rotateZ(0.2).translate(-1.213, 1.368, -0.36),
})

/** Every shape of the seats. Slow, so src/perf/builders.ts makes it on another thread: nothing here may need the page. */
export const buildSeats = () => ({ front: front(), L: rear(WIDE, true), R: rear(SLIM, false), striker: striker(), belt: belt() })
