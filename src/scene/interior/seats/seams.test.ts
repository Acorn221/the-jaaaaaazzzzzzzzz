import { expect, it } from 'vitest'
import { Vector3 } from 'three'
import { mirrored, Pad, type P2 } from './upholstery'

it('sews smooth lines, also close to and along the edge of a pad', () => {
  const half: P2[] = [[-0.03, 0.1], [-0.02, 0.215], [0.08, 0.255], [0.2, 0.268], [0.33, 0.272], [0.45, 0.271], [0.53, 0.266], [0.58, 0.246], [0.606, 0.212], [0.614, 0.1]], pad = new Pad(mirrored(half), [0.3, 0], 0.07, 0.038, { flip: true, n: 6, seg: 110 })
  for (const g of [pad.edge([0.08, 0.255], [0.606, 0.212]), pad.seam(half.slice(2, 8).map(([a, b]): P2 => [a, b * 0.96]), { n: 40 }), pad.seam([[0.588, -0.166], [0.596, -0.08], [0.596, 0.08], [0.588, 0.166]], { n: 40 })]) {
    const c = g.parameters.path.getSpacedPoints(120); let worst = 0
    for (let i = 1; i < c.length - 1; i++) worst = Math.max(worst, new Vector3().subVectors(c[i], c[i - 1]).angleTo(new Vector3().subVectors(c[i + 1], c[i])))
    expect(worst).toBeLessThan(0.22) // a zigzag turns sharply from step to step
  }
})
