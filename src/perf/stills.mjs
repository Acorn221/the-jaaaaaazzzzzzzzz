/* Takes the still pictures that index.html shows until the car is up, from a running page. `npm run release` does this for every
   release and puts them into that release only. GitHub has no graphics card to take them with, so `npm run stills` keeps a set in
   src/perf/stills for it, with a mark of the car it shows: after a change to the car that set is left out until it is taken again.
   playwright-core is not a dependency of this project: set PLAYWRIGHT to the path of its index.mjs. */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { first } from './bake/budget.mjs'

const src = join(dirname(fileURLToPath(import.meta.url)), '..'), fit = readFileSync(join(src, 'scene/find/fit.ts'), 'utf8')
const shot = /const CAR: \{.*?\} = (\{.*\})/.exec(fit)[1] // the numbers, not the types before them
const three = k => new RegExp(`${k}: \\[([^\\]]+)\\]`).exec(shot)[1].split(',').map(Number), num = (k, n) => +new RegExp(`${k}: \\{[^}]*?${n}: ([\\d.]+)`).exec(fit)[1]
const at = three('at'), look = three('look'), fov = +/fov: ([\d.]+)/.exec(shot)[1]
if (![...at, ...look, fov].every(Number.isFinite)) throw new Error('stills.mjs cannot read the camera from fit.ts.')
/** Heights in pixels. Every shape is taken in the look of the phone level and in that of all others, which stand in another room: index.html picks one. */
const KINDS = { wide: 1200, side: 1000, tall: 3000 }, LOOKS = { '': 'high', '-phone': 'phone' }
export async function shoot(address) {
  let lib; try { lib = await import(process.env.PLAYWRIGHT ?? 'playwright-core') } catch { throw new Error('The still pictures need playwright-core. Set PLAYWRIGHT to the path of its index.mjs.') }
  const b = await (lib.chromium ?? lib.default.chromium).launch({ timeout: 250000, executablePath: process.env.CHROME ?? process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell', args: process.env.CHROME_ARGS?.split(' ') ?? ['--use-angle=gl-egl', '--ignore-gpu-blocklist'] })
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
const KEPT = join(src, 'perf/stills'), names = Object.keys(KINDS).flatMap(k => Object.keys(LOOKS).map(l => k + l))
/** What the pictures show: the shapes of the first view, the camera, the light and the materials. */
function mark(dir) {
  const h = createHash('sha256'), now = first(), fx = join(src, 'scene/fx')
  for (const f of readdirSync(join(dir, 'shapes')).sort()) if (now.includes(f.split('.')[0])) h.update(f)
  for (const f of [join(src, 'scene/find/fit.ts'), ...readdirSync(fx).filter(f => !f.includes('.test.')).sort().map(f => join(fx, f))]) if (statSync(f).isFile()) h.update(readFileSync(f))
  return h.digest('hex').slice(0, 16)
}
/** The kept set, if it shows the car of this build. */
function kept(dir) {
  const file = join(KEPT, 'mark.txt'); if (!existsSync(file) || readFileSync(file, 'utf8').trim() !== mark(dir)) throw new Error('the kept pictures show an older car. Run `npm run stills` on a computer with a graphics card.')
  return Object.fromEntries(names.map(n => [n, readFileSync(join(KEPT, `${n}.webp`))]))
}
/** Takes the pictures of the build in `dir` and names them in its index.html. `base` is the folder the page will be served from. */
export async function put(dir, base = '/', how = 'take') {
  const file = join(dir, 'index.html'), blank = readFileSync(file, 'utf8'), place = k => `id="still-${k}" `
  if (!Object.keys(KINDS).every(k => blank.includes(place(k)))) throw new Error('index.html has changed: stills.mjs no longer finds the places of the still pictures.')
  // a small server of its own, on any free port of this machine only: vite allows one preview per project, and that is the one people use
  const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp' }
  const own = createServer((q, a) => {
    const p = new URL(q.url, 'http://x').pathname, f = join(dir, p === base ? 'index.html' : p.startsWith(base) ? p.slice(base.length) : 'none')
    if (!f.startsWith(dir + sep) || !existsSync(f) || !statSync(f).isFile()) { a.writeHead(404).end(); return }
    a.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] ?? 'application/octet-stream' }).end(readFileSync(f))
  })
  try {
    await new Promise((ok, no) => { own.once('error', no); own.listen(0, '127.0.0.1', ok) })
    const pictures = how === 'kept' ? kept(dir) : await shoot(`http://127.0.0.1:${own.address().port}${base}`); let page = blank
    if (how === 'keep') { mkdirSync(KEPT, { recursive: true }); for (const n of names) writeFileSync(join(KEPT, `${n}.webp`), pictures[n]); writeFileSync(join(KEPT, 'mark.txt'), mark(dir) + '\n') }
    for (const [k, d] of Object.entries(pictures)) { const f = `assets/${k}-${createHash('sha256').update(d).digest('hex').slice(0, 8)}.webp`, p = place(k.replace('-phone', '')); writeFileSync(join(dir, f), d); page = page.replace(p, `${p}${k.endsWith('-phone') ? 'data-phone' : 'data-all'}="${base}${f}" `) }
    writeFileSync(file, page)
  } catch (e) { console.log(`Built without the still picture: ${String(e.message).split('\n')[0]}`) }
  own.closeAllConnections(); own.close()
}
