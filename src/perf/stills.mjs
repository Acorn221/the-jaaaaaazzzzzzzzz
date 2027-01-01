/* Takes the still pictures that index.html shows until the car is up, from a running page. `npm run release` does this for every
   release and puts them into that release only, never into the source, so that they cannot show an old car.
   playwright-core is not a dependency of this project: set PLAYWRIGHT to the path of its index.mjs. */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const src = join(dirname(fileURLToPath(import.meta.url)), '..'), fit = readFileSync(join(src, 'scene/find/fit.ts'), 'utf8')
const shot = /const CAR: \{.*?\} = (\{.*\})/.exec(fit)[1] // the numbers, not the types before them
const three = k => new RegExp(`${k}: \\[([^\\]]+)\\]`).exec(shot)[1].split(',').map(Number), num = (k, n) => +new RegExp(`${k}: \\{[^}]*?${n}: ([\\d.]+)`).exec(fit)[1]
const at = three('at'), look = three('look'), fov = +/fov: ([\d.]+)/.exec(shot)[1]
if (![...at, ...look, fov].every(Number.isFinite)) throw new Error('stills.mjs cannot read the camera from fit.ts.')
/** Heights in pixels. Every shape is taken in the look of the phone level and in that of all others, which stand in another room: index.html picks one. */
const KINDS = { wide: 1200, side: 1000, tall: 3000 }, LOOKS = { '': 'high', '-phone': 'phone' }
export async function shoot(address) {
  let lib; try { lib = await import(process.env.PLAYWRIGHT ?? 'playwright-core') } catch { throw new Error('The still pictures need playwright-core. Set PLAYWRIGHT to the path of its index.mjs.') }
  const b = await (lib.chromium ?? lib.default.chromium).launch({ timeout: 250000, executablePath: process.env.CHROME ?? process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell', args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist'] })
  const out = {}
  try {
    for (const [name, high] of Object.entries(KINDS)) for (const [room, quality] of Object.entries(LOOKS)) {
      const k = num(name, 'back'), tall = num(name, 'tall'), p = await b.newPage({ viewport: { width: Math.round(high * num(name, 'shape')), height: high } })
      await p.goto(`${address}?quality=${quality}`); await p.waitForFunction('window.__ready && !window.__batches?.stats.pending', null, { timeout: 200000 })
      await p.addStyleTag({ content: '.hud,#still,#first{display:none!important}' })
      const eye = at.map((v, i) => look[i] + (v - look[i]) * k), wide = 2 * Math.atan(tall * Math.tan((fov * Math.PI) / 360)) * 180 / Math.PI
      await p.evaluate(([e, l, f]) => { window.__cam(...e, ...l); window.__camera.fov = f; window.__camera.updateProjectionMatrix() }, [eye, look, wide]); await p.waitForTimeout(4000)
      // the paint is light blue and nothing in either room is: without it there is no car in the picture
      const png = (await p.screenshot({ type: 'png' })).toString('base64')
      out[name + room] = Buffer.from(await p.evaluate(async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let blue = 0; for (let k = 0; k < d.length; k += 4) if (d[k + 2] > 110 && d[k + 2] - d[k] > 35) blue++; if (blue < d.length / 4 / 100) return ''; return c.toDataURL('image/webp', 0.72).split(',')[1] }, png), 'base64')
      if (!out[name + room].length) throw new Error(`there is no car in the ${name + room} picture`)
      await p.close()
    }
  } finally { await b.close() }
  return out
}
