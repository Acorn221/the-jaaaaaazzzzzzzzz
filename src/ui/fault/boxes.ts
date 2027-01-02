/** Where every fuse and relay sits in the two boxes: for the picture in the panel, the marks on the car and the words. No three here.
    scene/wiring/fuseShapes.ts puts its fuses and relays here too, and fault.test.ts compares the two. */
import { DASHBOX, FUSEBOX } from '../../scene/wiring/anchors'
import type { Box as Space } from '../find/places'

export type BoxId = 'bonnet' | 'cabin'
/** One slot. x, y, w, h: in the picture, millimetres from the middle of the box, as one looks at it. `where`: read out in a dark footwell. */
export interface Slot { key: string; no: string; box: BoxId; kind: 'fuse' | 'relay'; x: number; y: number; w: number; h: number; top: number; where: string }
const nth = (n: number) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th')
const slot = (box: BoxId, kind: Slot['kind'], no: string, x: number, y: number, w: number, h: number, top: number, where: string, key = ''): Slot => ({ key: key || (kind === 'relay' ? `relay:${box}:${no}` : box === 'bonnet' ? `bonnet:${no}` : `cabin29:${no}`), no, box, kind, x, y, w, h, top, where })

const h = (x: number, y: number) => [(x - 722) * 0.19, (y - 288) * 0.19] as const
const LEFT = 'left-hand column', RIGHT = 'right-hand column'
const hood: Slot[] = [
  ...([[7, 222], [10, 257], [9, 290], [8, 324], [11, 358]] as const).map(([n, y], i) => slot('bonnet', 'fuse', String(n), ...h(419, y), 11, 4.6, -1.5, `${LEFT}, ${i ? i === 4 ? 'at the bottom' : `${nth(i + 1)} from the top` : 'at the top'}`)),
  ...([[16, 384], [15, 418], [14, 452]] as const).map(([n, y], i) => slot('bonnet', 'fuse', String(n), ...h(957, y), 11, 4.6, -1.5, `short ${RIGHT}, ${['top', 'middle', 'bottom'][i]} of the three`)),
  slot('bonnet', 'fuse', '12', ...h(487, 238), 4.6, 11, -1.5, 'upper left, the left one of two upright fuses'), slot('bonnet', 'fuse', '13', ...h(520, 238), 4.6, 11, -1.5, 'upper left, the right one of two upright fuses'),
  slot('bonnet', 'fuse', '5', ...h(703, 268), 12, 13, 4, 'in the middle, the left one of two big square fuses'), slot('bonnet', 'fuse', '6', ...h(777, 268), 12, 13, 4, 'in the middle, the right one of two big square fuses'),
  slot('bonnet', 'fuse', '4', ...h(996, 315), 12, 13, 4, 'big square fuse above the short right-hand column'),
  slot('bonnet', 'fuse', '3', ...h(783, 181), 20.5, 14, 7, 'top middle, bolted down'), slot('bonnet', 'fuse', '2', ...h(875, 345), 14, 20.5, 7, 'right of the middle, bolted down'), slot('bonnet', 'fuse', '1', ...h(1081, 255), 14, 20.5, 7, 'far right, bolted down'),
  ...([['headlamp', 606, 227, 'the upper one, left of bolted fuse 3'], ['ac clutch', 505, 334, 'lower row, far left'], ['condenser fan', 599, 349, 'lower row, 2nd from the left'], ['horn', 693, 371, 'lower row, 3rd from the left'], ['radiator fan', 785, 389, 'lower row, far right']] as const)
    .map(([k, x, y, w]) => slot('bonnet', 'relay', k, ...h(x, y), 16, 22, 8, w)),
]
// Numbers, and which place has which, as before (two fuse diagram sites). The measures are Honda's 2008 US manual, G05456573, scaled on the 10.9 mm fuse: that box has the same two rows, and a photo of a real 29-fuse box has the lower row just as close together.
/** Relay places with a relay in them: where the diagrams name one. No. 12, the starter inhibitor, belongs to automatics [INFERRED]; the rest are empty. */
export const FITTED = new Set([1, 2, 5, 7, 13, 14, 15])
const UPPER = [-71.5, -54.7, -38, -21.2, 5.3, 22, 38.7, 55.4, 72.1], LOWER = [-55, -27.2, 34.6, 64.9]
const dash: Slot[] = [
  ...Array.from({ length: 29 }, (_, i) => i + 1).map(n => {
    const long = n < 22, i = long ? n - 1 : n - 22, of = long ? 21 : 8, back = of - 1 - i
    const at = i === 0 ? 'far right' : back === 0 ? (long ? 'far left' : 'last on the left, just right of the metal can') : i <= back ? `${nth(i + 1)} from the right` : `${nth(back + 1)} from the left`
    return slot('cabin', 'fuse', String(n), long ? 75.3 - i * 7.52 : 71 - i * 13.24, long ? 15.8 : 26.3, long ? 4.6 : 11, long ? 11 : 4.6, 9, `${long ? 'long upper row, ' : 'lower row, '}${at}`)
  }),
  ...([[1, UPPER[0], -52.5], [2, UPPER[1], -52.5], ...UPPER.map((x, i) => [i + 3, x, -26.8]), ...LOWER.map((x, i) => [i + 12, x, -2.3])] as [number, number, number][])
    .map(([n, x, y]) => slot('cabin', 'relay', String(n), x, y, n > 11 ? 18 : 13.7, n > 11 ? 13.5 : 17.8, FITTED.has(n) ? (n > 11 ? 20 : 16) : 3, n < 3 ? `on top at the left, ${n === 1 ? 'left' : 'right'} one of two` : n < 12 ? `upper relay row, ${nth(n - 2)} from the left` : `lower relay row, ${['far left', '2nd from the left', '2nd from the right', 'far right'][n - 12]}`)),
]
export const SLOTS: Slot[] = [...hood, ...dash], SLOT = new Map(SLOTS.map(s => [s.key, s]))
export const BOX: Record<BoxId, { name: string; short: string; view: string; look: string; open: string; frame: [number, number, number, number]; edge: string }> = {
  bonnet: { name: 'the fuse box under the bonnet', short: 'Under the bonnet', view: 'As you see it from the front of the car.', look: 'On the driver’s side, beside the wing. Its black lid unclips at both ends.', open: 'Open the bonnet and unclip the lid of the box.', frame: [-85, -51, 177, 98], edge: 'M-79-16L-74.500-18.600L-76-22L-75-29L-68-31L-67-34L-54-37L-52-34L-45-35L-44-24.400L20-36.600L19-42L27-44L28-49L42-50L43-47.500L50-49L52-43L64-45L77.500-44.500L79.600-41V-15L81-14V-12H90V13H85V18L82 15H79.600V41.200L77 44.500L64 45.400L-74.500 18.400L-79 15.600V10.500H-83V-10.500H-79Z' },
  cabin: { name: 'the fuse box under the dash', short: 'Under the dash', view: 'As you see it from the driver’s footwell.', look: 'By the driver’s right knee, behind a cover.', open: 'Pull the cover off.', frame: [-90, -66, 190, 118], edge: 'M-82-36.700L-80-38.700H-71V-41.800H-80V-63.200H-46V-41.800H-55V-38.700H80.600L82.600-36.700V25.600H97V30H87V36H97V40.600H82.600V47.500L80.600 49.500H-82V-36.700Z' },
}
/** The middle of a slot's face on the car, in metres, `out` metres in front of it. */
export function onCar(s: Slot, out = 0): [number, number, number] {
  const m = 0.001
  if (s.box === 'bonnet') { const [x, y, z] = FUSEBOX.at; return [x + s.y * m, y + (20 + s.top) * m + out, z - s.x * m] }
  const [x, y, z] = DASHBOX.at; return [x - s.top * m - out, y - s.y * m, z + s.x * m]
}
/** A box on the car round a fuse, snug across and `deep` millimetres down from its top: for cutting it out of the drawn shape. */
export function around(key: string, deep = 10): [number, number, number, number, number, number] {
  const s = SLOT.get(key)!, [x, y, z] = onCar(s), a = (s.w + 0.5) / 2000, b = (s.h + 0.5) / 2000, u = 0.0005, t = deep / 1000
  return s.box === 'bonnet' ? [x - b, y - t, z - a, x + b, y + u, z + a] : [x - u, y - b, z - a, x + t, y + b, z + a]
}
/** Meshes that hold what is plugged into the two boxes (scene/wiring/FuseBoxes.tsx), without the boxes themselves. */
export const PLUGGED = ['fuse-parts', 'fuse-metal', 'fuse-glass', 'fuse-clear', 'fuse-fine', 'fuse-marks']
/** Width along the picture's x, along its y, and depth, turned to the car's axes. */
export const sizeOnCar = (s: Slot, more = 1.5, deep = 7): [number, number, number] => (s.box === 'bonnet' ? [s.h + more, deep, s.w + more] : [deep, s.h + more, s.w + more]).map(v => v / 1000) as [number, number, number]
/** What to fly to: the box round the slot, so that one can tell where in it the slot is. */
export function spaceOf(box: BoxId): Space { const l = SLOTS.filter(s => s.box === box).map(s => onCar(s)); return [0, 1, 2].map(k => Math.min(...l.map(p => p[k])) - 0.01).concat([0, 1, 2].map(k => Math.max(...l.map(p => p[k])) + 0.01)) as unknown as Space }
