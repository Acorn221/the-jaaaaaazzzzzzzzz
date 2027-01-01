import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { aimMirror } from './Mirror'

/** What the mirror's picture holds at a place on the floor, and where that place is on the screen, both 0 to 1. */
function both(shift: [number, number], spot: THREE.Vector3) {
  const eye = new THREE.PerspectiveCamera(30, 1.5, 0.1, 200); eye.position.set(3.45, 1.46, 2.22); eye.lookAt(1.2, 0.5, 0.4)
  eye.setViewOffset(1200, 800, ...shift, 1200, 800); eye.updateMatrixWorld()
  const low = new THREE.PerspectiveCamera(), map = new THREE.Matrix4(), flat = new THREE.Matrix4().makeRotationX(-Math.PI / 2); aimMirror(eye, low, flat, map)
  const on = spot.clone().applyMatrix4(map), see = spot.clone().applyMatrix4(flat).project(eye)
  return { on, see: [(see.x + 1) / 2, (see.y + 1) / 2], low }
}
describe('the mirrored floor', () => {
  // turned over from side to side, the mirror's picture has to cover the screen exactly, or its edge pixels are drawn on as streaks
  it.each([[0, 0], [-180, 0], [240, 0], [-180, 90]] as [number, number][])('covers the screen with the view shifted by %i, %i', (x, y) => {
    for (const [a, b] of [[1.2, 0.4], [2, 0], [0.3, -0.8], [1.9, -1.2]]) {
      const { on, see } = both([x, y], new THREE.Vector3(a, b, 0))
      expect(on.x).toBeCloseTo(1 - see[0], 5); expect(on.y).toBeCloseTo(see[1], 5)
    }
  })
  it('cuts off what is below the floor', () => {
    const { low } = both([-180, 0], new THREE.Vector3()), depth = (y: number) => new THREE.Vector3(1.2, y, 0.4).applyMatrix4(low.matrixWorldInverse).applyMatrix4(low.projectionMatrix).z
    expect(depth(-0.05)).toBeLessThan(-1); expect(depth(0.05)).toBeGreaterThan(-1)
  })
})
