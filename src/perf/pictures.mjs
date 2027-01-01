/* Picture test: every quality tier with and without the coarse meshes, from set views. Exits 1 if the car looks different.
   Needs a running server and playwright-core, which is not a dependency of this project:
     PLAYWRIGHT=/path/to/playwright-core/index.mjs node src/perf/pictures.mjs [port] [folder for the pictures]
   With the faulty meshes of 30 December 2026 it reported 3.4 to 4.7% of the car changed; it now reports under 0.3%. */
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core')
import { writeFileSync, mkdirSync } from 'node:fs'
const port = process.argv[2] ?? 5199, DIR = process.argv[3] ?? 'tiers', LIMIT = { mean: 0.6, off: 0.6 } // mean change per channel, and % of the car's pixels changed by over 24
const V = { corner: "u.go('car');cam=[2.75,1.0,1.55,1.55,.6,.5]", wheel: "u.go('car');cam=[1.3,.55,2.35,1.25,.32,.75]", lamp: "u.go('car');cam=[2.9,.95,1.2,1.75,.75,.6]", car: "u.go('car')", rear5: "u.go('car');cam=[-7.2,1.1,.6,-1.8,.8,0]", front5: "u.go('car');cam=[7.0,.9,1.2,1.8,.6,0]", rear8: "u.go('car');cam=[-9.8,1.3,1.6,-1.8,.8,0]", front8: "u.go('car');cam=[9.6,1.1,1.9,1.8,.6,0]", cabin: "u.go('cabin')", engine: "u.go('engine')", under: "u.go('car');cam=[2.6,.12,1.6,1.2,.35,0]" }
mkdirSync(DIR, { recursive: true })
const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell', args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist'] })
let bad = 0
for (const tier of ['high', 'medium', 'low']) {
  const p = await b.newPage({ viewport: { width: 1100, height: 700 } }); await p.goto(`http://127.0.0.1:${port}/?quality=${tier}`); await p.waitForFunction('window.__ready', null, { timeout: 90000 }).catch(() => { throw new Error('not ready') })
  await p.addStyleTag({ content: '#root > :not(:first-child){display:none!important}' }); await p.waitForFunction('window.__batches.stats.pending === 0', null, { timeout: 90000 }).catch(async () => { throw new Error('coarse meshes late: ' + JSON.stringify(await p.evaluate(() => window.__batches.stats))) })
  for (const [n, js] of Object.entries(V)) {
    await p.evaluate(js => { window.__freecam = false; const u = window.__ui.getState(); let cam; u.set({ mode: 'workshop', hand: true, explode: 0, selected: null }); eval(js); window.__pend = cam }, js); await p.waitForTimeout(2500); await p.evaluate(() => { if (window.__pend) window.__cam(...window.__pend); window.__ui.getState().set({}) }); await p.waitForTimeout(900)
    const shots = []; for (const full of [true, false]) { await p.evaluate(f => { window.__batches.full = f; window.__ui.getState().set({}) }, full); await p.waitForTimeout(700); shots.push(await p.screenshot()); writeFileSync(`${DIR}/${n}-${tier}-${full ? 'full' : 'thin'}.png`, shots.at(-1)) }
    const r = await p.evaluate(async ([a, z]) => { const px = async s => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }
      const A = await px(a), Z = await px(z); let s = 0, n = 0, off = 0; const W = 1100; for (let k = 0; k < A.length; k += 4) { const e = Math.max(Math.abs(A[k] - A[k + 4]), Math.abs(A[k] - A[k + 4 * W])), d = Math.max(Math.abs(A[k] - Z[k]), Math.abs(A[k + 1] - Z[k + 1]), Math.abs(A[k + 2] - Z[k + 2])); const bg = Math.abs(A[k] - 190) < 12 && Math.abs(A[k + 1] - 198) < 12 && e < 2; if (bg && d < 8) continue; n++; s += d; if (d > 24) off++ } return [s / n, off / n * 100] }, shots.map(x => x.toString('base64')))
    const fail = r[0] > LIMIT.mean || r[1] > LIMIT.off; if (fail) bad++; console.log(`${fail ? 'FAIL' : 'ok  '} ${tier.padEnd(7)}${n.padEnd(8)} mean ${r[0].toFixed(2)}  changed ${r[1].toFixed(2)}%`)
  }
  await p.close()
}
await b.close(); process.exit(bad ? 1 : 0)
