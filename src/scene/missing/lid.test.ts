import { Matrix4, Vector3 } from 'three'
import { expect, test } from 'vitest'
import { buildLid, CORD, cordTurn, FOLD, LIFT } from './lid'

/** Steel under the rear edge of the lid, and where it ends towards the back of the car, measured on the model. */
const STEEL = { y: 0.429, back: -1.76 }
test('the cord under the boot floor never goes through the steel, shut, open or on the way', () => {
  const g = buildLid(), v = new Vector3()
  for (let k = 0; k <= 1; k += 0.05) {
    const m = new Matrix4().makeTranslation(FOLD.x, FOLD.y, 0).multiply(new Matrix4().makeRotationZ(-k * LIFT)).multiply(new Matrix4().makeTranslation(...CORD)).multiply(new Matrix4().makeRotationZ(cordTurn(k))); let low = Infinity, back = Infinity
    for (const q of [g.white, g.black]) { const p = q.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); low = Math.min(low, v.y); back = Math.min(back, v.x) } }
    expect(low, `open ${k.toFixed(2)}`).toBeGreaterThan(STEEL.y); expect(back).toBeGreaterThan(STEEL.back)
  }
  expect(cordTurn(1)).toBeCloseTo(LIFT, 6) // open, it hangs straight down
})
