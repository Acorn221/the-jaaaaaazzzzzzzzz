import { expect, it } from 'vitest'
import { buildPanels } from '../../../geo/body'
import { headlamp, taillamp } from './geo'
import { SIZE } from './maps'

it('the patterns are drawn for the lamps as they are', () => {
  const p = buildPanels(), H = headlamp(p.headR), T = taillamp(p.tailR)
  expect(H.main.R).toBeCloseTo(SIZE.main, 5); expect(H.turn.R).toBeCloseTo(SIZE.turn, 5); expect(T.cups[0].R).toBeCloseTo(SIZE.cup, 5); expect(T.half).toBeCloseTo(SIZE.half, 5)
}, 60000)
