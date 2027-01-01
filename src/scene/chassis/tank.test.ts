import { expect, test } from 'vitest'
import { floorTop } from './geo'
import { measure, TANK, tankGeo, tankTop, within } from './tank'
test('fuel tank holds 42 litres with room for expansion and its wall', () => {
  const { litres, area } = measure(tankGeo()), inside = litres - area * TANK.wall * 1000
  console.log('outside', litres.toFixed(1), 'l, area', area.toFixed(2), 'm2, inside', inside.toFixed(1), 'l, expansion', ((inside / TANK.fuel - 1) * 100).toFixed(0), '%')
  expect(inside / TANK.fuel).toBeGreaterThan(1.08); expect(inside / TANK.fuel).toBeLessThan(1.2)
})
test('fuel tank clears the floor above it', () => {
  let gap = 1; for (let x = TANK.x[0]; x <= TANK.x[1]; x += 0.01) for (let z = -TANK.half; z <= TANK.half; z += 0.01) if (within(x, z) >= 0) gap = Math.min(gap, // the outline draws in with the rails, so the box's corners hold no tank
    floorTop(x, z) - tankTop(x, z))
  expect(gap).toBeGreaterThan(0.008)
})
