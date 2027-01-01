// @vitest-environment node
// @ts-expect-error the project has no types for Node
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { make } from './lines.make'

declare const process: { env: Record<string, string | undefined> }
const file = 'src/ui/wrong/lines.json'
it('the lines along the seals follow the body', () => {
  const now = make(); if (process.env.MAKE) writeFileSync(file, JSON.stringify(now))
  expect(existsSync(file)).toBe(true); const was = JSON.parse(readFileSync(file, 'utf8')) as typeof now
  expect(Object.keys(was)).toEqual(Object.keys(now))
  for (const k of Object.keys(now)) now[k].forEach((p, i) => p.forEach((v, j) => expect(Math.abs(v - was[k][i][j]), `${k} ${i}: the body has changed, make lines.json again`).toBeLessThan(0.004)))
})
