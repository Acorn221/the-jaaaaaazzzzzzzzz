/** Shapes only, built on another thread (build.ts): nothing here may need the page. */
import * as THREE from 'three'
import type { Cut } from './common'
import { FLYWHEEL } from '../../gearbox/layout'
import { bar, bolt, box, circle, cyl, ext, poly, type V2 } from '../../../geo/mech'
import { fin, around, hex, link, spring, thread, tub, turn, wedge } from './shapes'
import { SOCKET, TERMINAL } from './sockets'

// MANUAL: 0.6 kW, permanent magnet field, commutator 27.9-28.0 mm, four brushes 9.7-10.3 mm long, mica 0.45-0.75 mm deep, bolts 10 and 12 mm
// DRAWING (armature side view, scaled on the 28 mm commutator): core 47.4 mm across and 73 mm with its windings, clutch 28.5 mm, pinion 13 mm long
export const TEETH = 9 // counted from the drawing
export const RP = (FLYWHEEL.ringR * 1000 * TEETH) / FLYWHEEL.teeth, D = FLYWHEEL.ringR * 1000 + RP + 0.4, DIR = Math.atan2(72, 122)
/** Starter axis: on the front of the engine [Honda Fig. 1], at the distance the teeth need */
export const AT: V2 = [D * Math.cos(DIR), D * Math.sin(DIR)]
export const SOL: V2 = [8, 50], REST = -177, RING = -194
export const CUT: Cut = [[-1, 0, 0], 0]
export function build() {
  const [ax, ay] = AT, [sx, sy] = SOCKET.starterS.at, [bx, by, bz] = TERMINAL.starterB.at
  const sol = (g: THREE.BufferGeometry) => g.translate(SOL[0], SOL[1], 0)
  const gear: V2[] = around(TEETH, a => ([[-0.2, RP - 2.6], [-0.12, RP], [-0.055, RP + 1.9], [0.055, RP + 1.9], [0.12, RP], [0.2, RP - 2.6]] as V2[]).map(([d, r]): V2 => [r * Math.cos(a + d), r * Math.sin(a + d)])).flat()
  const flange = poly([[-34, -26], [-30, 22], [-20, 60], [6, 76], [26, 66], [34, 34], [40, 4], [34, -28], [10, -44], [-12, -40]], [circle(0, 0, 19)])
  return {
    // cast gear housing with the nose that reaches into the bell housing
    nose: fin([ext(flange, -170, -160, 1), tub([[32, -161], [32, -142]], [[29, -161], [29, -142]]), tub([[7, -218], [11, -214], [12, -207]], [[5.2, -218], [5.2, -214], [5.2, -207]]), tub([[12, -208], [17.5, -202], [22, -170]], [[5.2, -208], [15, -201], [18.8, -170]]),
      sol(tub([[22, -162], [22, -146]], [[15, -162], [15, -146]])), ext(link(0, 0, 24, SOL[0], SOL[1], 18, [[0, 0, 23]]), -160, -156), ...[[28, 62], [-26, -36]].map(([x, y]) => cyl(10, 22, 'z', [x, y, -164])), ...[-0.5, 0.5, 2.6, 3.7].map(a => box(3, 12, 18, [0, 27, -151]).rotateZ(a))]),
    can: fin([tub([[32, -142], [32, -50]], [[29.6, -142], [29.6, -50]]), sol(tub([[18.5, -146], [18.5, -90]], [[16.5, -146], [16.5, -90]]))]),
    // DRAWING: end cover with inner ribs and two long through bolts
    end: fin([tub([[33, -50], [33, -38], [29, -34], [9, -33], [9, -29], [0.02, -29]], [[30.5, -50], [30.5, -39], [27, -36.5], [6, -36], [5, -33], [0.02, -31]]), box(16, 8, 10, [0, 34, -45]), box(16, 8, 10, [0, -34, -45])]),
    bolts: fin([...[36, -36].flatMap(y => [cyl(2.6, 106, 'z', [0, y, -92]), ...bolt([0, y, -40], 'z', 5)]), ...bolt([28, 62, -153], 'z', 10), ...bolt([-26, -36, -175], '-z', 12), thread(4, 0, 16, 1.25).rotateX(Math.PI / 2).translate(bx - ax, by - ay, bz - 6), ...bolt([bx - ax, by - ay, bz - 2], 'z', 8)]),
    // black solenoid cap carrying the B (battery), M (motor) and S (switch) terminals
    cap: fin([sol(turn([[18.5, -90], [18.5, -84], [16, -78]])), bar([SOL[0], SOL[1], -84], [sx - ax, sy - ay, -90], 9, 8), box(15, 13, 12, [sx - ax, sy - ay, -94]), cyl(6, 8, 'z', [bx - ax, by - ay, -78]), cyl(5, 8, 'z', [-4, 32, -78])]),
    strap: fin([box(9, 3, 22, [-4, 33, -66]), box(9, 12, 3, [-4, 29, -76]), hex(10, 5, [-4, 32, -72])]),
    magnets: fin([...around(4, a => wedge(24.8, 29.4, a, 0.62, 0.62, -138, -72, 8), 0.4), sol(turn([[8, -100], [8, -90]]))]),
    coil: fin([sol(tub([[16, -144], [16, -102]], [[8.6, -144], [8.6, -102]]))]),
    // permanent parts of the motor's brush gear
    brushes: fin([...around(4, a => box(10, 6, 9, [19.2, 0, -57]).rotateZ(a), 0.78)]),
    holder: fin([tub([[29, -52], [29, -50.5]], [[26, -52], [26, -50.5]]), ...around(4, a => box(11, 9, 1.5, [21.5, 0, -51.4]).rotateZ(a), 0.78), ...around(4, a => spring(2.4, 5, 4, 0.5).rotateZ(-Math.PI / 2).translate(24.5, 0, -57).rotateZ(a), 0.78)]),
    core: fin([...around(17, a => wedge(9, 23.7, a, 0.15, 0.15, -132, -78, 3)), cyl(9.6, 54, 'z', [0, 0, -105]), cyl(5, 178, 'z', [0, 0, -119])]),
    copper: fin([...around(25, a => wedge(9.5, 14, a, 0.108, 0.108, -66, -47, 2)), ...around(17, a => bar([22 * Math.cos(a), 22 * Math.sin(a), -132], [14 * Math.cos(a + 0.6), 14 * Math.sin(a + 0.6), -141], 2.6, 2.2, 8)), ...around(17, a => bar([22 * Math.cos(a), 22 * Math.sin(a), -78], [12.5 * Math.cos(a - 0.6), 12.5 * Math.sin(a - 0.6), -66], 2.6, 2, 8)), ...around(17, a => cyl(1.5, 54, 'z', [22.4 * Math.cos(a + 0.185), 22.4 * Math.sin(a + 0.185), -105], 1.5, 6))]),
    // slides on the shaft: pinion, one-way clutch and the collar the lever grips. Origin at the middle of the pinion
    pinion: fin([ext(poly(gear, [circle(0, 0, 5.2)]), -6.5, 6.5, 0.6), tub([[9, 6.5], [9, 10], [14.25, 11], [14.25, 23], [11, 24], [9, 25], [9, 26], [12, 26], [12, 28]], [[5.2, 6.5], [5.2, 28]])]),
    plunger: fin([sol(turn([[8, -158], [8, -106]])), sol(cyl(2.5, 14, 'z', [0, 0, -163])), sol(cyl(5, 3, 'z', [0, 0, -169]))]),
    lever: fin([bar([0, -22, 0], [0, 22, 0], 3, 3, 8), box(5, 6, 6, [0, 22, 0]), ...[-1, 1].map(s => bar([0, -14, 0], [s * 11, -28, 0], 2.4, 2.4, 8))]),
    spring: fin([sol(spring(10.5, 12, 3, 0.8).rotateX(Math.PI / 2).translate(0, 0, -160))]),
  }
}
