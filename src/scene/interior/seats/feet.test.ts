import { expect, it } from 'vitest'
import { buildSeats } from './build'

/* The front seats' feet are drawn by missing/Small.tsx and checked in missing/feet.test.ts. This file is on the list for deletion. */
it('makes no second pair of feet for the front seats', () => expect(buildSeats().front).not.toHaveProperty('feet'))
