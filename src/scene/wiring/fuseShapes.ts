/**
 * The two fuse boxes, opened. Millimetres until packed; local x and z are the picture's right and down (ui/fault/boxes.ts, which says where each fuse and relay sits), y towards the person.
 * Under the bonnet: layout and outline DRAWING, Honda 2008 US manual, G05456572, which has the same 16 numbers. PHOTO (car-box.info, a used box of a first Jazz or Fit, year not stated): windows on the
 * big fuses, how far relays stand out, the walls between the places, black throughout. Heights EST.
 * Under the dash: the 29 numbers are LIKELY only (research/docs-ecu.md, section 5). Outline and measures DRAWING, G05456573; rails, green plugs, the metal can and the yellow plug PHOTO (fuseandrelay.com, a
 * 29-fuse box, car not stated). Places 30 to 33 of the US box are left out: no European source has them. Depths and the run of the harness EST. Wire colours not published here: grey.
 * Runs on the building thread (perf/builders.ts).
 */
import * as THREE from 'three'
import { cyl, type V2, type V3 } from '../../geo/mech'
import { FITTED, SLOT, SLOTS } from '../../ui/fault/boxes'
import { DASHBOX, FUSEBOX } from './anchors'
import { bar, bins, block, fork, inset, loft, mini, packMarks, plate, relay, rr, screw, wall, window_, word, type Bins } from './fuseKit'
import { band, conduit, pack, ring, tint, wire } from './kit'
type G = THREE.BufferGeometry

/** Ratings the sources give for each place, as in data/circuits.json (fault.test.ts holds them together). Places without a line have no fuse. */
export const RATED: Record<string, number | number[]> = {
  ...Object.fromEntries(Object.entries({ 1: 80, 2: 40, 3: 50, 4: 40, 5: 40, 6: 40, 7: 30, 8: 15, 9: 10, 10: 20, 11: 30, 12: 20, 13: 20, 14: 10, 15: 30, 16: [10, 15] }).map(([n, a]) => [`bonnet:${n}`, a])),
  ...Object.fromEntries(Object.entries({ 1: 10, 2: 15, 3: [7.5, 10], 4: 10, 5: 7.5, 6: 20, 9: 20, 10: 7.5, 11: 15, 12: 10, 13: 10, 14: 15, 15: 20, 16: 20, 17: 20, 18: 10, 19: 20, 21: 20, 24: 15, 25: 7.5, 26: 7.5, 27: 15, 28: 20, 29: 20 }).map(([n, a]) => [`cabin29:${n}`, a])),
}
/** What is drawn: the rating, or null where the sources do not agree. Then the fuse is pale grey and has no number. */
export const DRAWN: Record<string, number | null> = Object.fromEntries(Object.entries(RATED).map(([k, a]) => [k, typeof a === 'number' ? a : null]))
const BLACK = '#1f2225', DECK = '#2b2e32', RAIL = '#383b3f', HOLD = '#222528', DEEP = '#15171a', RELAY = '#2b2d31', GREEN = '#4fae84', INK = '#c9ccc8', ZINC = '#b9ab80'

const K = 0.19, X = (p: number) => (p - 722) * K, Y = (p: number) => (p - 288) * K
/** Outline of the bonnet box, clockwise from its narrow end. */
export const OUTLINE: V2[] = ([[306, 205], [330, 190], [1058, 50], [1130, 54], [1141, 72], [1141, 505], [1128, 522], [1058, 527], [330, 385], [306, 370]] as V2[]).map(([x, y]) => [X(x), Y(y)])
/** The three screwed cable ends at the wide end: alternator, battery, steering. Which is which: Honda's European manual for this car, SAA2E00J54226562100DCAD01 (8, 7, 6), and the same in the US one, G05456570. */
export const ENDS: V2[] = [[69.2, Y(97)], [69.2, Y(410)], [69.2, Y(478)]]
const at = (k: string) => SLOT.get(k)!, moved = (p: V2[], x: number, z: number): V2[] => p.map(q => [q[0] + x, q[1] + z])

function hood(l: Bins) {
  const c = (g: G, hex = BLACK) => l.tray.push(tint(g, hex)), FLOOR = -20, TOP = -3
  // ---- tray: body, then a rim that is open at the wide end, where the cables come in
  c(loft([[inset(OUTLINE, 5), -54], [inset(OUTLINE, 2.6), -53], [inset(OUTLINE, 1.6), -50], [inset(OUTLINE, 1.2), -24], [inset(OUTLINE, 0), -22.5], [inset(OUTLINE, 0), FLOOR]], true, true))
  const way = (i: number) => { const p = inset(OUTLINE, i); return [...p.slice(5), ...p.slice(0, 5)] }; c(plate([...way(0), ...way(1.9).reverse()], FLOOR, -4, [], 0))
  for (const [a, b] of [[-31.6, 18.6], [27.8, 31.5], [40.4, 41.6]]) c(bar(1.9, 16, b - a, 78.65, -12, (a + b) / 2))
  for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9, x = -70 + 130 * t; for (const s of [-1, 1]) c(bar(1.1, 26, 1.1, x, -36, s * (17.8 + 26.4 * (x + 74.5) / 138.5) * 1)) } // ribs down both long sides
  // ---- the deck, with a well for everything that plugs in, and low walls between the wells
  const wells: V2[][] = [], big: [string, 0 | 1][] = [['3', 0], ['2', 1], ['1', 1]]
  const relays = SLOTS.filter(s => s.box === 'bonnet' && s.kind === 'relay'), small = SLOTS.filter(s => s.box === 'bonnet' && s.kind === 'fuse' && Math.min(s.w, s.h) < 6), square = ['4', '5', '6'].map(n => at('bonnet:' + n)), ELD = [X(973), Y(180)] as V2
  for (const s of relays) { wells.push(moved(rr(s.w + 0.4, s.h + 0.4, 0.6, 1), s.x, s.y)); c(wall(s.w + 0.4, s.h + 0.4, 0.7, -9, TOP, s.x, s.y)) }
  wells.push(moved(rr(22.4, 30.6, 0.6, 1), ...ELD)); c(wall(22.4, 30.6, 0.7, -9, TOP, ...ELD))
  for (const s of square) { wells.push(moved(rr(12.6, 13.6, 0.5, 1), s.x, s.y)); c(wall(12.6, 13.6, 0.8, -9, TOP + 1, s.x, s.y)) }
  for (const s of small) wells.push(moved(rr(s.w + 0.5, s.h - 0.1, 0.5, 1), s.x, s.y))
  for (const [n, v] of big) { const s = at('bonnet:' + n), cross: V2[] = ([[-23.3, -5.9], [-10.9, -5.9], [-10.9, -7.6], [10.9, -7.6], [10.9, -5.9], [23.3, -5.9], [23.3, 5.9], [10.9, 5.9], [10.9, 7.6], [-10.9, 7.6], [-10.9, 5.9], [-23.3, 5.9]] as V2[]).map(([a, b]) => (v ? [b + s.x, a + s.y] : [a + s.x, b + s.y])); wells.push(v ? cross.reverse() : cross) }
  for (const e of ENDS) wells.push(moved(rr(11.4, 10.6, 0.5, 1), ...e))
  c(plate(inset(OUTLINE, 2.2), FLOOR, -8, wells, 0), HOLD); c(plate(inset(OUTLINE, 2.4), FLOOR, FLOOR + 0.3, [], 0), DEEP)
  // raised rows for the small fuses, each with its number on the edge
  for (const [x, z, w, d, ns] of [[-60, 0.35, 17.5, 33.6, ['7', '10', '9', '8', '11']], [47, 24.75, 17.2, 20.2, ['16', '15', '14']], [-41.5, -11.3, 12.8, 15.6, ['12', '13']]] as [number, number, number, number, string[]][]) {
    c(plate(moved(rr(w, d, 1, 1), x, z), -8, TOP, ns.map(n => { const s = at('bonnet:' + n); return moved(rr(s.w + 0.5, s.h - 0.1, 0.5, 1), s.x, s.y) }), 0.2), HOLD)
  }
  for (const s of small) {
    const k = s.key, flat = s.w > s.h; mini(l, DRAWN[k], s.x, s.y, s.top, flat ? 'x' : 'z')
    word(l, s.no, flat ? (s.x < 0 ? s.x - 8 : s.x + 7.7) : s.x, TOP, flat ? s.y : s.y - 7.8, 3, INK)
  }
  for (const s of square) { window_(l, DRAWN[s.key]!, 11.6, 12.6, FLOOR, s.top, s.x, s.y, 2.4); word(l, '40', s.x + 2.9, s.top, s.y, 4.2, '#fbfbf6', 1) }
  // ---- bolted fuses 1 to 3: body with window, a tab at each end under a screw, and walls round the screws
  for (const [n, v] of big) {
    const s = at('bonnet:' + n), p = (a: number, b: number): V2 => (v ? [s.x + b, s.y + a] : [s.x + a, s.y + b])
    window_(l, DRAWN[s.key]!, s.w - 0.6, s.h - 0.6, FLOOR, s.top, s.x, s.y, 3.6); { const [x, z] = v ? [s.x + 3.6, s.y] : [s.x, s.y + 4.5]; word(l, String(DRAWN[s.key]), x, s.top, z, 5, '#fbfbf6', v) }
    for (const q of [-1, 1]) { const [x, z] = p(q * 16.8, 0); l.metal.push(tint(block(v ? 9.6 : 12.4, v ? 12.4 : 9.6, FLOOR, -16.4, x, z, 1, 0.3), ZINC)); screw(l, x, -16.4, z, 0.3 + q * 0.5 + +n)
      const [u, w] = p(q * 17.2, 0); c(wall(v ? 11.8 : 12.6, v ? 12.6 : 11.8, 0.8, -9, TOP - 1, u, w)) }
  }
  // printed numbers beside the big fuses, each nearest to its own and not behind a taller one; 1 has no free spot of its own and its rating says enough
  for (const [n, x, z, y] of [['3', 11.6, -30, 4], ['2', 39, 7.4, TOP], ['5', -12.2, -3, TOP], ['6', 19.6, -6, TOP], ['4', 58.9, 14.2, TOP]] as const) { const d = +n > 3 ? 2.2 : 2.9; c(block(d * 1.5, d, -9, y, x, z, 0.4, 0.2), HOLD); word(l, n, x, y, z, d * 1.05, INK) }
  // ---- cable ends; the rings of the alternator and battery cables come with the cables (bodyShapes.ts)
  for (const [i, [x, z]] of ENDS.entries()) { l.metal.push(tint(block(10.6, 10, FLOOR, -18.1, x, z, 0.8, 0.3), ZINC)); screw(l, x, -16.7, z, i * 0.7); c(wall(11.4, 10.6, 0.7, -9, TOP - 1, x - 0.4, z)) }
  { const [x, z] = ENDS[2], r = ring([x, -18, z], [0, 1, 0], [1, 0, 0], 5, '#1b1c1f', false); l.metal.push(...r.m); l.body.push(...r.s, tint(tube([r.end, [95, -18, z], [98, -25, z - 1], [96, -42, z - 6], [84, -59, z - 14], [40, -62, 14], [-10, -62, 10], [-26, -60, 8]], 3.6), '#17181a')) } // steering feed, back under the box into the harness
  // ---- load detector, its plug side open
  const e = (g: G, hex: string) => l.body.push(tint(g, hex)); e(block(21.6, 29.8, FLOOR, 1.4, ...ELD, 1.4, 0.9), '#34383d'); e(block(16, 9, 1, 2.6, ELD[0], ELD[1] + 7, 1, 0.5), '#3c4045'); for (const q of [-1, 1]) e(block(1.6, 20, 1, 2.2, ELD[0] + q * 8.6, ELD[1] - 2, 0.5, 0.3), '#3c4045')
  for (const s of relays) relay(l, s.w - 1, s.h - 1.2, FLOOR, s.top, s.x, s.y, '#25272a')
  // ---- outside: bracket at the wide end, catch at the narrow one, two lugs along the rear side, and the harness below
  c(plate([[79, -14.5], [81, -14.5], [82, -12.5], [89.6, -12.5], [89.6, 12.6], [85.4, 12.6], [85.4, 17.8], [83.2, 17.8], [83.2, 15], [79, 15]], -26, -23, [[[82.2, -8], [86.4, -8], [86.4, 8], [82.2, 8]]])); c(bar(3.4, 15, 1.4, 81, -24, -12)); c(bar(3.4, 15, 1.4, 81, -24, 12)); c(bar(1.6, 14, 25, 89, -22, 0))
  c(plate([[-78, -9], [-81.6, -9], [-81.6, -12.6], [-83.2, -12.6], [-83.2, 12], [-81.6, 12], [-81.6, 9], [-78, 9]], -30, -14))
  for (const [x, z] of [[-58, -24.4], [33.5, -42]]) { const g = (p: V2[]): V2[] => p.map(([a, b]) => [x + a, z + b - a * 0.19]); c(plate(g([[-15, 4], [-15.4, -2], [-14, -3.6], [-8, -4], [-7.6, -7], [5.4, -7.4], [6.4, -4.6], [13, -4.2], [14, -2.6], [14.4, 4]]), -24, -20.6)); c(plate(g([[-6.4, 4], [-6.4, -5.6], [4.4, -5.6], [4.4, 4]]), -32, -12)) }
  c(cyl(12.6, 9, 'y', [-31.5, -57.5, 8], 11.4, 24)); c(cyl(13.6, 2, 'y', [-31.5, -54.8, 8], 13.6, 24))
}
const tube = (p: V3[], r: number, n = 48) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q)), false, 'centripetal'), n, r, 10)

/** Plugs along the lower edge: left, right, top and bottom in G05456573, ways (page 10469), and which outline. */
const PLUGS: [number, number, number, number, number, string][] = [
  [-82 + 1.9, -67, 32.6, 48.2, 6, '#8d938f'], [-64, -45.2, 34.6, 48, 8, GREEN], [-42, -26.2, 34.6, 48, 6, GREEN], [-22.8, 2.2, 33.8, 46.6, 14, GREEN], [4.6, 25.2, 33.8, 46.6, 13, GREEN], [27.8, 55.4, 32.4, 47.8, 6, GREEN], [58, 68.4, 32.6, 48, 4, GREEN], [70.2, 81, 32.4, 48, 6, GREEN],
]
function dash(l: Bins) {
  const c = (g: G, hex = BLACK) => l.tray.push(tint(g, hex)), box = moved(rr(164.6, 88.2, 3, 2), 0.3, 5.4), relays = SLOTS.filter(s => s.box === 'cabin' && s.kind === 'relay'), SEAT = -9
  const inBox = relays.filter(s => +s.no > 2), empty = relays.filter(s => !FITTED.has(+s.no)), full = relays.filter(s => FITTED.has(+s.no))
  // ---- body: a deck with wells, over a closed box with ribs round it
  c(loft([[inset(box, 2), -30], [inset(box, 1), -29], [inset(box, 1), -12.5], [inset(box, 0), -12], [inset(box, 0), SEAT]], true, true), BLACK)
  const wells = [...inBox.map(s => moved(rr(s.w - 0.2, s.h - 0.2, 0.6, 1), s.x, s.y)), moved(rr(158.6, 10.8, 0.8, 1), 0.1, 15.8), ...Array.from({ length: 8 }, (_, i) => moved(rr(11.3, 4.5, 0.5, 1), at(`cabin29:${22 + i}`).x, 26.3))]
  c(plate(box, SEAT, 0, wells, 0.3), DECK)
  for (let i = 0; i < 14; i++) c(bar(1.2, 15, 1.4, -74 + i * 11.4, -20, 48.7)); for (const x of [-81.6, 82.2]) for (const z of [-24, -6, 12]) c(bar(1.4, 15, 1.2, x, -20, z))
  // ---- upper row: two toothed rails, a pair of thin walls beside every fuse, contacts where there is none
  const P = 7.52, tooth = (s: 1 | -1): V2[] => { const p: V2[] = [], z = (a: number) => 15.8 + s * a; p.push([-79.4, z(5.5)]); for (let i = 20; i >= 0; i--) { const x = 75.3 - i * P; p.push([x - 2.9, z(5.5)], [x - 2.5, z(5.1)], [x + 2.5, z(5.1)], [x + 2.9, z(5.5)]) } p.push([79.6, z(5.5)])
    for (let i = 0; i < 21; i++) { const x = 75.3 - i * P; p.push([x + 3, z(6.5)], [x + 2.2, z(7.2)], [x - 2.2, z(7.2)], [x - 3, z(6.5)]) } p.push([-79.4, z(6.5)]); return p }
  for (const s of [-1, 1] as const) c(plate(tooth(s), -1, 7.6, [], 0.22), RAIL)
  c(plate(rr(158, 3.6, 0.5, 1), -1, 6.9, [], 0.3).translate(0.1, 0, 6.8), DECK) // the numbers stand on a ledge, so that the rail does not hide them from below
  for (const x of [-79.9, 79.9]) c(block(1.3, 14, -1, 7.6, x, 15.8, 0.4, 0.3), DECK)
  for (let n = 1; n < 30; n++) {
    const s = at(`cabin29:${n}`), k = s.key, long = n < 22
    if (long) { for (const q of [-1, 1]) c(bar(0.7, 15, 10.6, s.x + q * 2.5, -1.4, 15.8), DECK); c(bar(5.6, 1, 10.8, s.x, SEAT + 0.4, 15.8), DEEP) }
    else { c(wall(11.3, 4.5, 0.85, -1, 7.6, s.x, s.y, 0.5), RAIL); c(bar(11.2, 1, 4.4, s.x, SEAT + 0.4, s.y), DEEP) }
    if (k in DRAWN) mini(l, DRAWN[k], s.x, s.y, s.top, long ? 'z' : 'x'); else { fork(l, s.x, s.y, -2, long ? 'z' : 'x'); c(bar(long ? 4.2 : 1.6, 7, long ? 1.6 : 3.4, s.x, -5, s.y), DECK) }
    if (!long) c(bar(10.6, 7.6, 2.7, s.x, 3.6, 30.75), DECK) // a ledge here too, EST
    word(l, s.no, s.x, long ? 6.9 : 7.4, long ? 6.7 : 30.75, 3, INK)
  }
  // ---- relays, and the empty places for them: a seat with four contacts
  for (const s of full) { const up = +s.no < 3 ? -2 : 0; relay(l, s.w - 1.2, s.h - 1.2, up + (+s.no > 2 ? SEAT : 0), s.top, s.x, s.y, { 13: '#7b7f82', 14: '#2f9c8d' }[+s.no] ?? RELAY); if (+s.no > 2) for (const q of [-1, 1]) { const w = s.w > s.h; c(block(w ? 1.2 : s.w * 0.55, w ? s.h * 0.55 : 1.2, 0, 5.5, s.x + (w ? q * (s.w / 2 + 0.5) : 0), s.y + (w ? 0 : q * (s.h / 2 + 0.5)), 0.4, 0.3), DECK) } }
  for (const s of empty) {
    const wide = s.w > s.h, L = Math.max(s.w, s.h), M = Math.min(s.w, s.h), p = (a: number, b: number): V2 => (wide ? [s.x + a, s.y + b] : [s.x + b, s.y + a]), put = (to: G[], a: number, b: number, la: number, lb: number, y0: number, y1: number, hex: string) => { const [x, z] = p(a, b); to.push(tint(bar(wide ? la : lb, y1 - y0, wide ? lb : la, x, (y0 + y1) / 2, z), hex)) }
    c(wall(s.w - 0.2, s.h - 0.2, 0.9, -0.5, s.top, s.x, s.y), DECK); const [x, z] = [s.x, s.y]; c(bar(s.w - 0.4, 0.6, s.h - 0.4, x, SEAT + 0.3, z), DEEP)
    put(l.body, 0, 0, 1.2, M - 1, SEAT, -1.5, DECK); put(l.body, L * 0.24, 0, L * 0.4, 1, SEAT, -2.5, DECK)
    for (const [a, b, turn] of [[-L * 0.3, 0, 1], [L * 0.34, -M * 0.26, 0], [L * 0.34, M * 0.26, 0], [L * 0.13, M * 0.26, 0]]) for (const q of [-0.9, 0.9]) put(l.metal, a + (turn ? q : 0), b + (turn ? 0 : q), turn ? 0.7 : 3, turn ? 5 : 0.7, SEAT, -3, '#a9966c')
  }
  // ---- carrier above for the two fog lamp relays
  c(plate([[-71, -38], [-71, -42.6], [-80, -42.6], [-80, -63.2], [-46, -63.2], [-46, -42.6], [-55, -42.6], [-55, -38]], -12, -1.5, [], 0.4)); for (const s of relays.filter(r => +r.no < 3)) c(wall(s.w - 0.2, s.h - 0.2, 0.7, -2, 3, s.x, s.y), DECK)
  // ---- small things between the relays: two diode places, a yellow plug, a wide seat; and the can beside fuse 29
  for (const z of [-31.6, -21]) { c(wall(6, 7.4, 0.9, -0.5, 4, -8, z), DECK); c(bar(6, 0.5, 7.4, -8, 0.1, z), DEEP); for (const q of [-1, 1]) l.metal.push(tint(bar(0.7, 2.6, 2.4, -8 + q * 1.5, 1.2, z), '#a9966c')) }
  c(plate([[-13, -7.4], [-3.4, -7.4], [-3.4, 0], [-5, 0], [-5, 2.8], [-11.4, 2.8], [-11.4, 0], [-13, 0]], -0.5, 6.5, [[[-11.6, -5.8], [-4.8, -5.8], [-4.8, -0.6], [-11.6, -0.6]]], 0.3), '#d3b73a'); c(bar(6, 0.5, 4.6, -8.2, 0.3, -3.2), DEEP); c(block(4.4, 3, 0, 5, -8.2, -3.2, 0.5, 0.3), '#c3a630'); for (const q of [-1, 1]) l.fine.push(tint(bar(1.1, 0.2, 1.3, -8.2 + q * 1.1, 5, -3.2), DEEP))
  c(wall(18.4, 8, 1, -0.5, 4, 10.4, -1.6), DECK); c(bar(18.2, 0.5, 7.8, 10.4, 0.1, -1.6), DEEP); for (const q of [-1, 1]) c(cyl(1.5, 1, 'y', [10.4 + q * 7.2, 0.8, 1], 1.5, 12), DECK)
  l.metal.push(tint(loft([[rr(9.4, 9.8, 2.2, 3), -1], [rr(9.4, 9.8, 2.2, 3), 11.6], [rr(8.6, 9, 1.9, 3), 12.6], [rr(7, 7.4, 1.2, 3), 13]]).translate(-36.2, 0, 28.6), '#c3c6c6'))
  for (const x of [-74, -66.4, -58.8, -51.2, -43.6]) c(block(1, 8, -0.5, 2.6, x, 27.4, 0.3, 0.2), DECK)
  for (const x of [-30, 37]) { c(plate([[x - 15, -37.5], [x - 15, -48.4], [x - 13.4, -50], [x + 13.4, -50], [x + 15, -48.4], [x + 15, -37.5]], -22, -6, [], 0.6), '#cfcec4'); for (let i = 0; i < 7; i++) c(bar(1, 13, 0.9, x - 12 + i * 4, -14, -50.2), '#bab9ae') } // pale plugs behind the upper edge
  // ---- plugs along the lower edge
  const drop: V3[] = []
  for (const [x0, x1, z0, z1, n, hex] of PLUGS) {
    const x = (x0 + x1) / 2, z = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, e = 1.5, ear: V2[] = ([[-w / 2, -d / 2 + 2.4], [-w / 2, -d / 2], [-w / 2 + 2.4, -d / 2], [-w / 2 + 3.4, -d / 2 + 1], [w / 2 - 3.4, -d / 2 + 1], [w / 2 - 2.4, -d / 2], [w / 2, -d / 2], [w / 2, -d / 2 + 2.4], [w / 2 - 0.9, -d / 2 + 3.4], [w / 2 - 0.9, d / 2 - 3.4], [w / 2, d / 2 - 2.4], [w / 2, d / 2], [w / 2 - 2.4, d / 2], [w / 2 - 3.4, d / 2 - 1], [w * 0.14, d / 2 - 1], [w * 0.1, d / 2], [-w * 0.1, d / 2], [-w * 0.14, d / 2 - 1], [-w / 2 + 3.4, d / 2 - 1], [-w / 2 + 2.4, d / 2], [-w / 2, d / 2], [-w / 2, d / 2 - 2.4], [-w / 2 + 0.9, d / 2 - 3.4], [-w / 2 + 0.9, -d / 2 + 3.4]] as V2[])
    c(plate(moved(ear, x, z), -1, 9, [moved(rr(w - 2 * e - 1.8, d - 2 * e - 2, 0.5, 1), x, z)], 0.35), hex)
    const W = w - 2 * e - 2.2, D = d - 2 * e - 2.4, rows = w < 12 ? 1 : 2, tall = w < 12, per = Math.ceil(n / rows); c(block(W, D, 0, 7.4, x, z, 0.5, 0.4), new THREE.Color(hex).lerp(new THREE.Color('#fff'), 0.16).getStyle())
    c(block(Math.min(7, w * 0.4), 2.4, 2, 10.6, x, z1 - 0.4, 0.5, 0.4), hex) // catch
    const meet: V3 = [x + (x > 20 ? -4 : 5), 4, 57]; drop.push(meet)
    for (let i = 0; i < n; i++) { const r = Math.floor(i / per), q = (i % per) - (per - 1) / 2, px = x + (tall ? 0 : q * (W - 2) / per), pz = z + (tall ? q * (D - 1) / per : (r - 0.5) * D * 0.46)
      l.fine.push(tint(bar(tall ? W * 0.6 : Math.min(2.4, W / per - 0.7), 0.2, tall ? D / per - 0.7 : D * 0.34, px, 7.45, pz), DEEP))
      const s = (i % 3 - 1) * 1.3, t = Math.floor(i / 3) * 0.9 - 1.5; l.body.push(wire([[px, 6, pz], [px, 11.5 + r, pz + 0.4], [px * 0.55 + meet[0] * 0.45, 13.5 - r * 2, pz * 0.35 + 54 * 0.65], [meet[0] + s, 7 + t * 0.5, 56 + t]], 'NEUTRAL', 0.62, 7, 5)) }
  }
  // ---- harness: two sleeves below the plugs, round the right end and behind the box
  const A: V3[] = [[-70, -1, 56.5], [-40, 1, 57.5], [0, 2, 57.8], [40, 1, 57.5], [56, 0, 57.5], [65, -7, 57], [66, -22, 56.5], [62, -36, 49], [56, -42, 40]], B: V3[] = [[-76, -13, 57], [-30, -12, 57.8], [20, -13, 57.5], [44, -15, 57.3], [56, -24, 56.8], [54, -38, 48], [48, -42, 36]]
  for (const p of [A, B]) l.body.push(conduit(p, 6, 4.5), band(p, 0.004, 6.6, 9), band(p, 0.42, 6.5, 12)); for (const [x, y, z] of drop) l.body.push(tint(cyl(3.9, 4.5, 'z', [x, y + 1.5, z - 1], 3.2, 10), '#141518'))
  // ---- a hook open downwards at the left, a fork open to the side at the right, and a nut in each. Hook: Honda's European manual, right-hand drive, SAA2EK4J54200000000DEAD04, and both 29-fuse diagrams; the US box, for left-hand drive, has a round lug instead
  const arc = (r: number, from: number, to: number): V2[] => Array.from({ length: 7 }, (_, i) => { const q = from + (i / 6) * (to - from); return [-92.1 + r * Math.cos(q), -18.3 + r * Math.sin(q)] })
  c(plate([[-81, -39.4], [-83.5, -35], [-87.1, -32], [-99.5, -31.3], [-103, -29.8], [-104.8, -25.7], [-104.8, -5.9], [-95.2, -5.9], ...arc(3.1, Math.PI, 2 * Math.PI), [-89, -8.4], [-87, -5], [-81, -0.9]], -18, -13.5, [], 0.4))
  c(plate([[81, 25.6], [97, 25.6], [97, 30], [90, 30], [87.8, 31.2], [87, 33.1], [87.8, 35], [90, 36.2], [97, 36.2], [97, 40.6], [81, 40.6]], -18, -13.5, [], 0.4))
  for (const [x, y, z] of NUTS) { const m = (g: G, hex: string) => l.metal.push(tint(g.translate(x, y, z), hex)); m(cyl(6.2, 1.4, 'y', [0, 0.7, 0], 6, 22), '#b3a982'); m(cyl(5.6, 4.6, 'y', [0, 3.6, 0], 5.3, 6), '#bcb28c'); m(cyl(3, x > 0 ? 24 : 42, 'y', [0, x > 0 ? -5 : -14, 0], 2.7, 12), '#aaa17e') }
}
/** The two nuts that hold the box under the dash, in its own axes. The left one in its hook, the right one G05456573. */
export const NUTS: V3[] = [[-92.1, -13.5, -18.3], [90, -13.5, 33.1]]

export function buildFuseBoxes() {
  const f = FUSEBOX.at, d = DASHBOX.at, H = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)).setPosition(f[0], f[1] + 0.02, f[2])
  const D = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, -1, 0)).setPosition(...d)
  const out = (make: (l: Bins) => void, M: THREE.Matrix4) => { const l = bins(); make(l); const one = (g: G) => { g.applyMatrix4(M); g.computeBoundingSphere(); return g }; return { tray: one(pack(l.tray)), body: one(pack(l.body)), metal: one(pack(l.metal)), glass: one(pack(l.glass)), clear: l.clear.length ? one(pack(l.clear)) : null, fine: one(pack(l.fine)), marks: one(packMarks(l.marks)) } }
  return { hood: out(hood, H), dash: out(dash, D) }
}
/** Lid of the box under the bonnet: black, flat on top with soft edges [PHOTO, G00444794 and Gd3engine.jpg], a small blue-green sticker, a tongue at each end; ribs inside EST. */
export function lidShapes(): G[] {
  const o = (i: number) => inset(OUTLINE, i), out: G[] = [], c = (g: G, hex = BLACK) => out.push(tint(g, hex))
  c(loft([[o(-2.7), -7], [o(-2.8), -5], [o(-1.9), -4.6], [o(-1.3), 9.6], [o(-0.6), 11.9], [o(0.9), 13.3], [o(2.8), 13.8], [o(5.4), 13.9], [o(5.8), 14.3], [o(7), 14.4]], true, false, 0.7))
  c(loft([[o(-2.7), -7], [o(-0.5), -7]], false)); const under = loft([[o(-0.5), -7], [o(-0.2), 9], [o(1), 11.4]], true), p = under.attributes.position, n = under.attributes.normal // the inside, turned to face in
  for (let i = 0; i < p.count; i += 3) { const a = [p.getX(i), p.getY(i), p.getZ(i)], b = [n.getX(i), n.getY(i), n.getZ(i)]; p.setXYZ(i, p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)); n.setXYZ(i, n.getX(i + 1), n.getY(i + 1), n.getZ(i + 1)); p.setXYZ(i + 1, a[0], a[1], a[2]); n.setXYZ(i + 1, b[0], b[1], b[2]) } for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); c(under)
  for (const x of [-52, -20, 12, 44]) c(bar(1, 1.6, 2 * (17 + 25.5 * (x + 74.5) / 138.5), x, 10.8, 0)) // ribs across the inside
  c(plate(moved(rr(26, 7, 0.6, 1), 48, 26), 14.3, 14.55, [], 0), '#6db7bd'); c(new THREE.TorusGeometry(1.7, 0.16, 4, 18).rotateX(Math.PI / 2).translate(-18, 14.4, 6))
  for (const [x, s, w] of [[-80.4, -1, 15], [81, 1, 22]]) { c(plate(rr(2.2, w, 0.7, 1), -15, 8.5, [], 0.3).translate(x + s * 1.1, 0, 0)); c(block(3.4, w - 4, -15, -11.5, x + s * 1.9, 0, 0.7, 0.5)); for (const q of [-1, 1]) c(bar(2.6, 13, 1.1, x + s * 1.2, 2.5, q * (w / 2 + 1.4))) }
  for (const [x, z] of [[-58, -24.4], [33.5, -42]]) c(plate(([[-5.2, 3], [-5.2, -2.4], [3.2, -2.4], [3.2, 3]] as V2[]).map(([a, b]): V2 => [x + a, z + b - a * 0.19]), -11.6, 1, [], 0.3)) // tabs over the two lugs
  return out
}
