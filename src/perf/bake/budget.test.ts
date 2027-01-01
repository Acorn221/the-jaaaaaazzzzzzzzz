// @ts-expect-error the project has no types for Node
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs'
// @ts-expect-error the project has no types for Node
import { tmpdir } from 'node:os'
// @ts-expect-error the project has no types for Node
import { join } from 'node:path'
import { expect, test } from 'vitest'
// @ts-expect-error plain JavaScript, shared with release.mjs
import { built, over, reached, ready, weigh } from './budget.mjs'

/** Weighs the last production build. `npm run release` makes one, and refuses to put it up when its first view is over the limits. */
test('only the first view is limited, not the total', () => {
  const fine = { 'phone, first view KB': 3400, 'phone, everything KB': 90000, 'full, first view KB': 7000, 'full, everything KB': 90000, 'phone, first view triangles (thousands)': 290 }
  expect(over(fine)).toEqual([])
  for (const k of ['phone, first view KB', 'full, first view KB', 'phone, first view triangles (thousands)'] as const) { expect(over({ ...fine, [k]: 90000 })).toHaveLength(1); expect(over({ ...fine, [k]: undefined })).toHaveLength(1) }
})
test.skipIf(!ready())('the first view of the production build stays within its limits', () => { expect(over(weigh(built))).toEqual([]) })

/** Two releases in a new folder: the older one, and the newer one that is up, with one stray file in it. */
function two() {
  const dist = mkdtempSync(join(tmpdir(), 'jazz-dist-')), put = (v: string, files: Record<string, string>) => { for (const d of ['assets', 'shapes']) mkdirSync(join(dist, v, d), { recursive: true }); for (const [f, text] of Object.entries(files)) writeFileSync(join(dist, v, f), text) }
  put('v-1', { 'index.html': 'assets/index-a.js', 'assets/index-a.js': '"shapes/body.full.1.bin"', 'shapes/body.full.1.bin': 'old' })
  put('v-2', { 'index.html': 'assets/index-b.js', 'assets/index-b.js': 'import("./Part-b.js")', 'assets/Part-b.js': '"shapes/body.full.2.bin"', 'shapes/body.full.2.bin': 'new', 'shapes/body.full.0.bin': 'stray' })
  symlinkSync('v-2', join(dist, 'site')); return dist
}
test('only files the page can ask for are counted', () => { expect(reached(join(two(), 'site'))).toEqual({ assets: ['index-b.js', 'Part-b.js'], shapes: ['body.full.2.bin'] }) })
test('a shape that the code names and the folder lacks is an error', () => { const dist = two(); writeFileSync(join(dist, 'v-2/assets/Part-b.js'), '"shapes/body.full.3.bin"'); expect(() => reached(join(dist, 'site'))).toThrow('body.full.3.bin') })
