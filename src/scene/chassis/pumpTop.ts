import * as THREE from 'three'
import { cyl, floorTop, merge, tube, type V3 } from './geo'
import { TANK } from './tank'

/**
 * Pump's top: three pipe ends and two round bosses. DRAWING (Honda workshop manual SAA2E07A20326428301KBAD02 and KBAD04, scaled on the lock ring; about 5 mm):
 * the feed's end points forwards and takes a quick-connect fitting, the vapour line's and the filler breather's point backwards. Which way round it sits in the car is
 * read from KBAD02 and SAA2E07A20326428001MAAD02. EST: heights, pipe sizes.
 */
const { pump: P, top } = TANK, LID = top + 0.002, Y = top + 0.0125
export const PUMP_ENDS = { feed: { at: [P.x - 0.032, -0.01], tip: P.x + 0.011 }, vapour: { at: [P.x - 0.01, 0.013], tip: P.x - 0.042 }, breather: { at: [P.x + 0.012, 0.037], tip: P.x - 0.018 } } as const
export const BOSSES = [[P.x - 0.008, -0.039], [P.x + 0.032, 0.015]] as const // the second is the electrical plug's place in the drawing
export function pumpTop() {
  const end = ({ at: [x, z], tip }: { at: readonly [number, number]; tip: number }) => merge([cyl(0.0062, Y - LID, 20).translate(x, (Y + LID) / 2, z), new THREE.SphereGeometry(0.0062, 16, 10).translate(x, Y, z), tube([[x, Y, z], [tip, Y, z]], 0.004, 6, 12)])
  const f = PUMP_ENDS.feed, fit = (r: number, a: number, b: number) => cyl(r, b - a, 24).rotateZ(Math.PI / 2).translate((a + b) / 2, Y, f.at[1])
  return { ends: merge([tube(BREATHER, 0.004, 48, 12), end(PUMP_ENDS.feed), end(PUMP_ENDS.vapour), end(PUMP_ENDS.breather), cyl(0.0085, 0.006, 24).translate(BOSSES[0][0], LID + 0.003, BOSSES[0][1])]), fitting: merge([fit(0.0068, f.tip - 0.016, f.tip + 0.008), fit(0.0055, f.tip + 0.008, f.tip + 0.02)]) }
}
/** Lines from the pump's ends to the ring's edge, inside the opening in the floor. EST between those ends */
export const FEED_START: V3[] = [[PUMP_ENDS.feed.tip + 0.004, Y, -0.01], [0.236, Y, -0.01], [0.262, Y, -0.014], [0.284, Y, -0.026], [0.2965, Y - 0.0005, -0.046]]
export const VAPOUR_START: V3[] = [[PUMP_ENDS.vapour.tip + 0.012, Y, 0.013], [0.146, Y, 0.012], [0.135, Y, 0.003], [0.131, Y, -0.013], [0.137, Y, -0.034], [0.155, Y, -0.053], [0.172, Y, -0.066], [0.184, Y, -0.08]]
/** Third hose, from the pump to the breather beside the filler's neck. EST: that it is this hose, and its way */
export const BREATHER: V3[] = [[PUMP_ENDS.breather.tip + 0.012, Y, 0.037], [0.158, Y, 0.0375], [0.139, Y, 0.037], [0.1265, Y - 0.0018, 0.0345], [0.1185, floorTop(0.1185, 0.0315) - 0.0062, 0.0315], ...[[0.108, 0.025], [0.093, 0.008], [0.076, -0.013], [0.058, -0.0265]].map(([x, z]): V3 => [x, floorTop(x, z) - 0.006, z])]
