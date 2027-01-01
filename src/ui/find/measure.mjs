/* Measures every part in the running car and writes boxes.ts, which the finder uses for its words, its map of the car and the
   first camera move. Run it again after parts have moved. Needs a running server and playwright-core:
     PLAYWRIGHT=/path/to/playwright-core/index.mjs node src/ui/find/measure.mjs [port] [id ...]
   Give ids to change only their lines. */
const args = process.argv.slice(2), port = /^\d+$/.test(args[0] ?? '') ? args.shift() : 5199, only = args
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core')
import { readFileSync, writeFileSync } from 'node:fs'
const b = await chromium.launch({ timeout: 250000, executablePath: process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell', args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: 800, height: 600 } }); p.setDefaultTimeout(200000)
await p.goto(`http://127.0.0.1:${port}/?quality=low`); await p.waitForFunction('window.__ready && window.__find')
const take = ids => p.evaluate(ids => { const { find, carRoot, TARGETS, scene } = window.__find, root = carRoot(scene), out = {}; scene.updateMatrixWorld(true)
  for (const [id, t] of TARGETS) { if (ids && !ids.includes(id)) continue; const f = find(t, root); if (f) out[id] = [f.box.map(x => +x.toFixed(3)), f.pair, f.inner] } return out }, ids)
const all = await take(null)
await p.evaluate(() => window.__ui.getState().toggle('bonnet')); await p.waitForTimeout(3000); await p.evaluate(() => window.__ui.getState().toggle('bonnet')); await p.waitForTimeout(4000); for (const [k, v] of Object.entries(await take(null))) all[k] ??= v // built only once the bonnet has opened
await p.evaluate(() => window.__ui.getState().set({ selected: 'mainshaft' })); await p.waitForFunction('window.__ready'); await p.waitForTimeout(8000)
Object.assign(all, Object.fromEntries(Object.entries(await take(null)).filter(([k]) => !all[k])))
await p.evaluate(() => window.__ui.getState().set({ selected: 'fuseBox' })); await p.waitForTimeout(1500); Object.assign(all, await take(['fuseBoxCabin']))
await p.evaluate(() => window.__ui.getState().set({ selected: null, body: 'frame' })); await p.waitForTimeout(15000)
for (const [k, v] of Object.entries(await take(null))) if (all[k] && k.startsWith('gb')) all[k][2] = v[2] // with nothing picked, what is inside the casing is not drawn
Object.assign(all, Object.fromEntries(Object.entries(await take(null)).filter(([k]) => !all[k])))
const missing = await p.evaluate(have => [...window.__find.TARGETS.keys()].filter(k => !have.includes(k)), Object.keys(all))
// lines for things that did not show this time are kept; with ids given, only those lines change
const file = new URL('./boxes.ts', import.meta.url), text = readFileSync(file, 'utf8'), old = Object.fromEntries([...text.matchAll(/^  (\w+): \[(.*)\],$/gm)].map(m => [m[1], m[2]])), names = await p.evaluate(() => [...window.__find.TARGETS.keys()])
const lines = Object.fromEntries(names.filter(k => old[k]).map(k => [k, old[k]])); for (const k of names) if (all[k] && (!only.length || only.includes(k))) lines[k] = all[k][0].join(', ') + (all[k][1] ? ', 1' : '')
const was = new Set(text.match(/Set<string>\('(.*)'\.split/)?.[1].split(' ')), inner = names.filter(k => k.startsWith('gb') && (all[k] && (!only.length || only.includes(k)) ? all[k][2] : was.has(k)))
writeFileSync(file, `import type { Box } from './places'\n\n/** Written by measure.mjs. Box of each part in car axes, metres; a trailing 1 means one on each side, and the box is the right one. */\nexport const BOXES: Record<string, Box> = {\n${Object.entries(lines).map(([k, v]) => `  ${k}: [${v}],`).join('\n')}\n}\n/** Shut away inside a casing. */\nexport const INNER = new Set<string>('${inner.join(' ')}'.split(' '))\n`)
console.log(only.length ? only.map(k => `${k}: ${all[k] ? lines[k] : 'NOT FOUND in the scene'}`).join('\n') : `${Object.keys(all).length} measured; not in the scene: ${missing.join(' ') || 'none'}`); await b.close()
