/* Builds the version for GitHub Pages into dist/pages:  npm run pages -- /name-of-the-repo/
   The same build as `npm run release`, but for a folder of a site and without a server of its own. .github/workflows/pages.yml runs it.
   `npm run stills` does the same and takes the loading pictures again, which needs a graphics card (see stills.mjs). */
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { over, weigh } from './bake/budget.mjs'
import { put } from './stills.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '../..'), dir = join(root, 'dist/pages'), keep = process.argv.includes('--keep'), base = process.argv.slice(2).find(a => a !== '--keep') ?? '/'
if (!/^\/(.+\/)?$/.test(base)) { console.error('The folder must start and end with a slash, such as /jazz/'); process.exit(1) }
execFileSync(join(root, 'node_modules/.bin/vite'), ['build', '--config', 'vite.build.config.ts', '--outDir', 'dist/pages', '--emptyOutDir', '--base', base, '--logLevel', 'error'], { cwd: root, stdio: ['ignore', 'inherit', 'inherit'] })
await put(dir, base, keep ? 'keep' : 'kept')
const w = weigh(dir), bad = over(w)
for (const [k, v] of Object.entries(w)) console.log(`${k}: ${Math.round(v)}`)
if (bad.length) { console.error(`Over budget:\n${bad.join('\n')}`); process.exit(1) }
