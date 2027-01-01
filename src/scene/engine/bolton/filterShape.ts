/** Shapes only, built on another thread (build.ts): nothing here may need the page. */
import { circle, cyl, ext, poly, type V2 } from '../../../geo/mech'
import { fin, around, spring, tub, turn, wedge } from './shapes'
// DRAWING (oil pan page): the round boss is on the long front face of the pan, so the filter points forwards. Boss agreed with castings.tsx, good to about 2 cm.
export const X = 108, Y = -80, Z = 20
// MANUAL: built-in bypass valve, screws onto the oil pan. DRAWING: eight inlet holes round a threaded centre, fluted closed end,
// about as long as 1.15 times its width. Diameter 66 mm EST.
export function build() {
  const pleat: V2[] = Array.from({ length: 96 }, (_, i) => { const a = (i / 96) * Math.PI * 2, r = i % 2 ? 26 : 15; return [r * Math.cos(a), r * Math.sin(a)] })
  return {
    can: fin([tub([[0.02, -76], [24, -76], [31, -73], [33, -68], [33, -5], [34, -3], [33, -1]], [[0.02, -74.6], [23.5, -74.6], [30, -72], [31.8, -67.5], [31.8, -5], [31.8, -3], [31.8, -1]]), ...around(14, a => wedge(31, 33.6, a, 0.13, 0.13, -72, -56, 2))]),
    base: fin([ext((() => { const s = poly(around(48, a => [31.8 * Math.cos(a), 31.8 * Math.sin(a)] as V2)); s.holes.push(circle(0, 0, 9.4), ...around(8, a => circle(17 * Math.cos(a), 17 * Math.sin(a), 3.2))); return s })(), -6, -2)]),
    seal: fin([tub([[30, -3], [30, 1.5]], [[25.5, -3], [25.5, 1.5]])]), paper: fin([ext(poly(pleat, [circle(0, 0, 13)]), -58, -13)]),
    core: fin([tub([[12.8, -58], [12.8, -13]], [[12, -58], [12, -13]]), turn([[27, -60], [27, -58]]), tub([[27, -13], [27, -11.6]], [[10, -13], [10, -11.6]]), cyl(9.2, 16, 'z', [0, 0, 3])]),
    valve: fin([turn([[7, -63], [7, -60]]), spring(5, 6, 3, 0.7).rotateX(-Math.PI / 2).translate(0, 0, -63), spring(15, 5, 1.5, 1).rotateX(-Math.PI / 2).translate(0, 0, -69)]),
    flap: fin([tub([[24, -10], [24, -8.6]], [[11, -10], [11, -8.6]])]),
  }
}
