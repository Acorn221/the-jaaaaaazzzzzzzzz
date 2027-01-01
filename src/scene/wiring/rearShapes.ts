/**
 * Rear end of the floor harness (Honda 32107-SAA), tailgate harness (32109-SAA) and the fuel pump's lead, each a shape set of its own. Car axes, millimetres; right side positive.
 * DRAWING = Honda's wiring location drawings of the right-hand drive car: over both wheel arches, four plugs at each rear lamp, across behind the rear panel to the left lamp, a plug ahead of the left lamp, two plugs by the right one for the tailgate.
 * RELATED = Honda's tailgate drawing, most likely the left-hand drive car's, mirrored here because the plugs above and photos of UK cars put this car's sleeve on the right.
 * EST = every size, height and exact place, fitted into the room this model has between the trims and the steel. The pump lead's way is EST throughout.
 */
import * as THREE from 'three'
import { tailX } from '../../geo/body'
import { cyl, type V3 } from '../../geo/mech'
import { steel, TUBE } from '../body/gate'
import { MARK } from '../body/marks'
import { rest } from '../chassis/geo'
import { COVER, coverTop } from '../chassis/pumpCover'
import { TANK } from '../chassis/tank'
import { note, pack, plug, socket, stand, taped, tint, wire } from './kit'
type G = THREE.BufferGeometry
const DARK = '#26282b', PALE = '#d9d8cf'
/** A plug with its wires from a point on the run. `dir`: from the part it is pushed into, back along the wires. */
function end(s: G[], id: string, from: V3, via: V3[], at: V3, dir: V3, lock: V3, codes: string[], body = DARK, size = 0.75) {
  const M = stand(at, dir, lock), y = new THREE.Vector3(...dir).normalize(), tail = new THREE.Vector3(...at).addScaledVector(y, 17 * size), out = tail.clone().addScaledVector(y, 9), run: V3[] = [from, ...via, out.toArray() as V3, tail.toArray() as V3]
  for (const g of plug(codes.length, body)) s.push(g.scale(size, size, size).applyMatrix4(M))
  const side = new THREE.Vector3().crossVectors(y, new THREE.Vector3(...lock)).normalize()
  codes.forEach((c, i) => { const o = (i - (codes.length - 1) / 2) * 2.3; s.push(wire(run.map(([a, b, d], k) => { const w = k ? o : o * 0.5; return [a + side.x * w, b + side.y * w, d + side.z * w] }), c, 0.95, 5 + 4 * run.length, c.includes('/') ? 6 : 4)) })
  note(id, [...run, at], at, codes)
}
const N = (n: number) => Array<string>(n).fill('NEUTRAL')

/** Over the wheel arch, from the end of the sill run in floorShapes.ts: between the boot's side trim and the outer steel, above the wheel housing. */
const ARCH: V3[] = [[-715, 391, 650.5], [-765, 410, 660], [-815, 425, 676], [-860, 458, 694], [-900, 515, 702], [-950, 590, 699], [-1000, 660, 692], [-1080, 715, 694], [-1180, 738, 692], [-1300, 738, 690], [-1400, 728, 686]]
/** On to the right lamp. */
const LAMP: V3[] = [[-1480, 708, 680], [-1550, 698, 668], [-1610, 698, 655], [-1640, 690, 643]]
/** From the right lamp down behind the boot's end trim, across, and up to the left lamp. */
const ACROSS: V3[] = [[-1640, 690, 643], [-1672, 640, 632], [-1715, 575, 598], [-1757, 540, 550], [-1779, 535, 490], [-1800, 535, 400], [-1809.5, 535, 350], [-1813, 535, 300], [-1821, 535, 200], [-1829.5, 535, 0]]
const flip = (p: V3[]): V3[] => p.map(([x, y, z]) => [x, y, -z])
export function buildRearWires() {
  const s: G[] = []
  s.push(taped([...ARCH, ...LAMP], 5)); note('rear run right', [...ARCH, ...LAMP])
  s.push(taped(flip(ARCH.slice(0, 8)), 4)); note('rear run left', flip(ARCH.slice(0, 8)))
  const cross = [...ACROSS, ...flip(ACROSS).reverse().slice(1)]; s.push(taped(cross, 3.4)); note('rear panel run', cross)
  for (const k of [1, -1] as const) {
    const name = 'rear lamp ' + (k > 0 ? 'right' : 'left'), root: V3 = [-1636, 694, k * 645]
    // EST: one plug behind each bulb: brake and tail, indicator, reversing or fog, and the lower red field. Their wires' colours are known for two circuits only
    // `gap`: from the plug's face to the lamp's housing (body/lamps/geo.ts), which its holder reaches into. Holders EST
    for (const [y, z, x, gap, codes] of [[975, 640, -1684, 16.4, ['RED/BLK', 'NEUTRAL', 'BLK']], [886, 672, -1649, 16.2, ['NEUTRAL', 'BLK']], [886, 610, -1682, 9.3, ['GRN/BLK', 'BLK']], [800, 606, -1708, 10.8, ['NEUTRAL', 'BLK']]] as const) {
      const at: V3 = [x + 9, y, k * z], M = stand(at, [1, 0, 0], [0, 1, 0]); for (const g of socket(codes.length, DARK)[0]) s.push(g.scale(0.7, 0.7, 0.7).applyMatrix4(M)); s.push(tint(cyl(13, Math.max(5, gap - 7), 'y', [0, 2 - gap + Math.max(5, gap - 7) / 2 - 4, 0], 13, 10), DARK).applyMatrix4(M))
      end(s, name, root, y > 850 ? [[-1622, 740, k * 652], [Math.max(x + 34, -1632), y - 45, k * (z + 660) / 2]] : [[-1630, 740, k * 630]], at, [1, 0, 0], [0, 1, 0], [...codes], DARK, 0.7)
    }
    // harness half for the rear wheel sensor's lead, on the floor under the boot trim's front edge. Place: photos of the real lead (57470- and 57475-SAA-003) have the plug some 6 cm above the floor grommet (chassis/corner/sensors.ts). Way there EST
    end(s, 'wheel sensor ' + (k > 0 ? 'right' : 'left'), [-765, 410, k * 660], [[-800, 429.5, k * 654], [-830, 438, k * 648], [-862, 446, k * 634], [-895, 450, k * 610]], [-948, 446.5, k * 597], [1, 0, 0], [0, 1, 0], N(2), PALE, 0.8)
  }
  end(s, 'boot lamp', [-1080, 715, -694], [[-1150, 745, -680], [-1235, 752, -625]], [-1282, 728, -533], [0, 0.1, -1], [0, 1, 0], N(2), PALE, 0.65)
  // tailgate harness, the part that stays with the body: plug by the right lamp, up the rear pillar, into the ribbed sleeve
  const up: V3[] = [[-1440, 850, 684], [-1490, 895, 677], [-1535, 930, 675], [-1549, 965, 664], [-1547, 1000, 638], [-1543, 1035, 613], [-1537, 1065, 608], [-1526, 1100, 600], [-1512, 1150, 582], [-1500, 1200, 557], [-1494, 1290, 505], [-1484, 1340, 452], [-1476, 1376, 421], [TUBE.body[0] * 1000, TUBE.body[1] * 1000, TUBE.body[2] * 1000]]
  s.push(taped(up, 3.8)); note('tailgate pillar', [[-1430, 780, 690], ...up])
  end(s, 'tailgate join', [-1400, 728, 686], [[-1415, 740, 690]], [-1432, 797, 690], [0.12, -1, 0], [0, 0, 1], N(10), DARK, 0.6)
  for (let i = 0; i < 5; i++) s.push(wire([[-1436 + i * 2, 800, 690], [-1438 + i * 1.2, 826, 689], [-1440, 852, 687]], 'NEUTRAL', 0.95, 8, 4))
  return { s: pack(s) }
}

/** In the hollow of the lid: `f` 0 at the skin, 1 at the inner steel. */
const lid = (y: number, z: number, f = 0.5): V3 => { const a = tailX(y, z), [x, b, c] = steel(y, z); return [(a + (x - a) * f) * 1000, (y + (b - y) * f) * 1000, (z + (c - z) * f) * 1000] }
export function buildGateWires() {
  const s: G[] = [], { p } = TUBE.lid(), into: V3 = [p[0] * 1000, p[1] * 1000, p[2] * 1000]
  const side = (k: number): V3[] => [lid(1.28, k * 0.476, 0.62), lid(1.24, k * 0.498, 0.62), lid(1.2, k * 0.519, 0.62), lid(1.16, k * 0.536, 0.62), lid(1.12, k * 0.548, 0.62), lid(1.08, k * 0.548, 0.6), lid(1.05, k * 0.53), lid(1.025, k * 0.485), lid(1.015, k * 0.4)]
  const main: V3[] = [into, lid(1.392, 0.42), lid(1.36, 0.436), lid(1.34, 0.4425, 0.45), lid(1.32, 0.4475, 0.42), lid(1.3, 0.462, 0.42), ...side(1), ...[0.3, 0.15, 0, -0.15, -0.3].map(z => lid(1.012, z)), ...side(-1).slice(3).reverse()]
  s.push(taped(main, 2.9)); note('tailgate run', main)
  const on = (y: number, z: number, f: number) => lid(y, z, f)
  end(s, 'high brake lamp', into, [on(1.41, 0.38, 0.45), on(1.408, 0.33, 0.38), on(1.408, 0.3, 0.38), on(1.405, 0.255, 0.2), on(1.394, 0.215, 0.22), [-1555, 1388, 170]], [-1552, 1387, 124], [0, 0, 1], [-1, 0, 0], N(2), PALE, 0.65)
  // one plug on each side of the heated glass: low by the sleeve's side, higher on the other (DRAWING, mirrored)
  end(s, 'heater right', on(1.05, 0.53, 0.5), [on(1.07, 0.54, 0.25)], on(1.115, 0.543, 0.25), [0, -1, 0], [0, 0, 1], ['BLK/ORN'], PALE, 0.65)
  end(s, 'heater left', on(1.16, -0.536, 0.62), [on(1.18, -0.529, 0.5)], on(1.222, -0.513, 0.4), [0, -1, 0], [0, 0, -1], ['BLK'], PALE, 0.65)
  end(s, 'rear wiper motor', on(1.015, 0.4, 0.5), [on(0.975, 0.385, 0.5)], [-1781, 927.5, 309], [0, -0.34, 0.94], [0, 1, 0.3], N(4), DARK, 0.6)
  for (const z of [0.11, -0.11]) { const y = MARK.bodyLine - 0.0075, x = tailX(MARK.bodyLine - 0.007, z) * 1000 + 24; end(s, 'number plate lamps', on(1.012, z, 0.5), [], [x, y * 1000, z * 1000], [0.6, 0.8, 0], [0.8, -0.6, 0], ['RED/BLK', 'BLK'], PALE, 0.55) }
  end(s, 'tailgate latch', on(1.012, -0.15, 0.5), [on(0.96, -0.16, 0.5), on(0.89, -0.14, 0.5)], [-1780, 832.5, -62], [0, 1, 0], [1, 0, 0], ['GRN/RED', 'BLK', 'NEUTRAL', 'NEUTRAL'], DARK, 0.6)
  return { s: pack(s) }
}

/** From the crossing back along the top of the tunnel under the carpet, over the pump's cover, down through its grommet and forward to the flat plug on the pump. Plug and colours MANUAL; its place on the pump, the grommet and the clip on the cover (chassis/pumpCover.ts) DRAWING (SAA2E07A20326428301KBAD04 and KBAD02, scaled on the lock ring, about 5 mm). The rest of the way EST. */
export function buildTankWires() {
  const s: G[] = [], codes = ['YEL/GRN', 'BLK', 'YEL/BLK', 'BLK', 'NEUTRAL'], { pump, top } = TANK, y = top * 1000 + 10, z0 = 2 /* between the feet of the gear lever's housing */, R = 2, at: V3 = [pump.x * 1000 + 32, y, pump.z * 1000 + 15]
  const [gx, gz] = COVER.grommet.map(v => v * 1000), on = (x: number, z: number): V3 => [x, rest(x / 1000, z / 1000, 0.0011, 1) * 1000 + 1.25, z], lid = (x: number, z: number, up = R + 0.2): V3 => [x, coverTop(x / 1000, z / 1000) * 1000 + up, z], M = stand(at, [1, 0, 0], [0, 1, 0])
  for (const g of plug(5, PALE)) s.push(g.scale(0.55, 0.42, 0.75).applyMatrix4(M))
  const floor: V3[] = [466, 448, 438, 432, 420, 392, 385.5, 379, 370, 350, 325].map(x => on(x, z0)), sleeve: V3[] = [[314, on(314, z0)[1] + 1.4, z0], lid(300, 9), lid(286, 22, 3), lid(272, 33, 3.2), lid(256, 38.5), lid(236, 34, 3), lid(212, 22, 3), lid(186, 9, 3.4), lid(166, 2.5, 3.6), lid(gx + 8, gz, 3.6), lid(gx + 1.8, gz, 2.4), lid(gx, gz, -2.5), [gx + 1.5, y + 2, gz], [gx + 8, y, gz], [gx + 30, y, gz + 0.6], [gx + 62, y, gz + 0.6], [gx + 88, y, gz - 0.4]]
  const tail: V3[] = [[at[0] + 28, y, gz + 2], [at[0] + 30.5, y, gz + 7], [at[0] + 27, y, at[2] - 1.5], [at[0] + 20, y, at[2]], [at[0] + 14, y, at[2]]], way = [...floor, ...sleeve, ...tail]
  codes.forEach((c, i) => { const o = (i - 2) * 2.2, k = c.includes('/') ? 6 : 4; s.push(wire([...floor, sleeve[0]].map(([a, b, d], j) => [a, b, d + o * (j < 11 ? 1 : 0.35)]), c, 0.8, 34, k), wire([tail[2], tail[3], tail[4]].map(([a, b, d], j) => [a, b, d + o * [0.3, 0.8, 1][j]]), c, 0.8, 6, k)) })
  s.push(taped([...sleeve, tail[0], tail[1], tail[2]], R))
  note('fuel pump', way, at, codes)
  return { s: pack(s) }
}
