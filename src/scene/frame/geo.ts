/** Everything the frame view draws, as plain geometry, so that it can be built off the page. */
import { join, mirror, type Mesh } from '../../geo/body'
import { finish, weldMatrices, weldShape } from './mesh'
import { gateFrame, rearPanel, roof } from './ends'
import { frontRails } from './rail'
import { buildSide } from './side'

/** The engine bay draws the rails ahead of this. */
export const BAY_RAIL = 1.59
export function build() {
  const side = buildSide(), top = roof(), gate = gateFrame(), rear = rearPanel(), pair = (m: Mesh) => finish(join(m, mirror(m)))
  const all = (o: Record<string, Mesh>, angle = 0.5) => Object.fromEntries(Object.entries(o).map(([k, m]) => [k, finish(join(m, mirror(m)), angle)])) as Record<keyof typeof side.outer, ReturnType<typeof finish>>
  const one = [...top.welds, ...gate.welds, ...rear.welds], mats = [...weldMatrices(side.welds), ...weldMatrices(side.welds, -1), ...weldMatrices(one)], m = new Float32Array(mats.length * 16)
  mats.forEach((q, i) => q.toArray(m, i * 16))
  return {
    outer: all(side.outer, 0.95), inner: all(side.inner), header: finish(top.header), bowB: finish(top.bowB), bows: finish(top.bows), rearHeader: finish(top.rearHeader),
    gate: finish(gate.mesh), rear: finish(rear.mesh), rails: frontRails(undefined, BAY_RAIL), weld: weldShape(), welds: m, plugs: pair(side.plugs), post: finish(join(side.post, mirror(side.post)), 0.95), jamb: finish(join(side.jamb, mirror(side.jamb)), 0.95), behind: finish(join(side.behind, mirror(side.behind)), 0.95), wall: finish(join(side.wall, mirror(side.wall)), 0.95), sillLow: pair(side.sillLow), sillHigh: finish(join(side.sillHigh, mirror(side.sillHigh)), 0.95),
  }
}
