/**
 * Weight on the front subframe: a block of iron in rubber that swings against the subframe's hum. Metres, car axes.
 * UK list: 50401-SAA-000, one, and one bolt. DRAWING: US catalogue, front subframe page, same number: it sits on the front lower flange, a little to the car's right of the middle, with its bolt from above.
 * EST: size (about 95 mm across, against the subframe beside it in the drawing), and the place to about 40 mm.
 */
import { bolt, done, plan, rect, round, side } from './shapes'
import { rbox } from '../../geo/mech'
export const AT = { x: 1.15, y: 0.1955, z: 0.075 }
export function buildDamper() {
  const { x, y, z } = AT, b = 0.0265
  return {
    // folded steel: foot with the ear, and a strap up over the block
    steel: done([plan(round([[x - 0.015, z - 0.052], [x + 0.014, z - 0.052], [x + 0.016, z - 0.03], [x + 0.016, z + 0.032], [x - 0.015, z + 0.032]], 0.005), y, y + 0.0025, 0.0005), ...[z - 0.026, z + 0.0275].map(q => plan(round(rect(x - 0.013, q, x + 0.015, q + 0.0025), 0.0008), y + 0.001, y + 0.024, 0.0004)), ...bolt([x - 0.001, y + 0.0025, z - 0.041], [0, 1, 0], 0.005, 0.006, 1.7)]),
    rubber: done([rbox(0.03, 0.02, 0.0525, 0.003, [x + 0.001, y + 0.0135, z + 0.002])]),
    iron: done([side(round([[x - 0.017, y + 0.0095], [x + 0.021, y + 0.0095], [x + 0.021, y + 0.0345], [x + 0.015, y + 0.0395], [x - 0.011, y + 0.0395], [x - 0.017, y + 0.0345]], 0.003), z + 0.002 - b * 0.72, z + 0.002 + b * 0.72, 0.002), side(round(rect(x - 0.017, y + 0.0245, x + 0.021, y + 0.0395), 0.004), z - 0.034, z + 0.038, 0.002)]),
  }
}
