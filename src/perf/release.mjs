/* Builds the production version and puts it up on 127.0.0.1:5200:  npm run release
   The old version stays up until the new one is complete and within budget. Every version keeps its own folder in dist; nothing is deleted. The dev server on 5199 is not touched. */
import { execFileSync, spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { over, weigh } from './bake/budget.mjs'
import { shoot } from './stills.mjs'

const PORT = +(process.env.PORT ?? 5200), DAY = 864e5
const root = join(dirname(fileURLToPath(import.meta.url)), '../..'), dist = join(root, 'dist'), name = `v-${new Date().toISOString().slice(0, 19).replace(/\D/g, '')}`, next = join(dist, name), site = join(dist, 'site')
// the tools in node_modules, called directly: npx would download one that is missing
const tool = n => { const f = join(root, 'node_modules/.bin', n); if (!existsSync(f)) { console.error(`${n} is not installed in node_modules, so nothing was done.`); process.exit(1) } return f }
const run = (n, ...a) => execFileSync(tool(n), a, { cwd: root, stdio: ['ignore', 'inherit', 'inherit'] })
const page = () => fetch(`http://127.0.0.1:${PORT}/`).then(r => r.text(), () => null)

const there = await page()
if (there !== null && !there.includes('Honda Jazz')) { console.error(`Port ${PORT} belongs to something else, so nothing was done.`); process.exit(1) }
run('tsc', '--noEmit')
run('vite', 'build', '--config', 'vite.build.config.ts', '--outDir', `dist/${name}`, '--logLevel', 'error')
// The still pictures are taken from this very build, so that they never show an old car. Without a browser on this machine the page goes up without them.
{ const file = join(next, 'index.html'), blank = readFileSync(file, 'utf8'), place = k => `id="still-${k}" `
  if (!['wide', 'side', 'tall'].every(k => blank.includes(place(k)))) { console.error('index.html has changed: release.mjs no longer finds the places of the still pictures.'); process.exit(1) }
  // a small server of its own, on any free port of this machine only: vite allows one preview per project, and that is the one people use
  const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp' }
  const own = createServer((q, a) => {
    const p = new URL(q.url, 'http://x').pathname, f = join(next, p === '/' ? 'index.html' : p)
    if (!f.startsWith(next + sep) || !existsSync(f) || !statSync(f).isFile()) { a.writeHead(404).end(); return }
    a.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] ?? 'application/octet-stream' }).end(readFileSync(f))
  })
  try {
    await new Promise((ok, no) => { own.once('error', no); own.listen(0, '127.0.0.1', ok) })
    const pictures = await shoot(`http://127.0.0.1:${own.address().port}/`); let page = blank
    for (const [k, d] of Object.entries(pictures)) { const f = `assets/${k}-${createHash('sha256').update(d).digest('hex').slice(0, 8)}.webp`, p = place(k.replace('-phone', '')); writeFileSync(join(next, f), d); page = page.replace(p, `${p}${k.endsWith('-phone') ? 'data-phone' : 'data-all'}="/${f}" `) }
    writeFileSync(file, page)
  } catch (e) { console.log(`Built without the still picture: ${String(e.message).split('\n')[0]}`) }
  own.closeAllConnections(); own.close()
}
const w = weigh(next), bad = over(w)
for (const [k, v] of Object.entries(w)) console.log(`${k}: ${Math.round(v)}`)
if (bad.length) { console.error(`Over budget, so the old version stays up:\n${bad.join('\n')}`); process.exit(1) }
// a page that is open now may still ask for files of the old version: keep them for a day
for (const d of ['assets', 'shapes']) if (existsSync(join(site, d))) for (const f of readdirSync(join(site, d))) {
  const from = join(site, d, f), to = join(next, d, f); if (!existsSync(to) && Date.now() - statSync(from).mtimeMs < DAY) cpSync(from, to, { preserveTimestamps: true })
}
symlinkSync(name, join(dist, `${name}.link`)); renameSync(join(dist, `${name}.link`), site) // the switch is one step, so no request finds half a version
if (there === null) {
  mkdirSync(dist, { recursive: true }); const log = openSync(join(dist, 'server.log'), 'a')
  const server = spawn(tool('vite'), ['preview', '--config', 'vite.build.config.ts', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort', '--outDir', 'dist/site'], { cwd: root, detached: true, stdio: ['ignore', log, log] }); server.unref(); writeFileSync(join(dist, 'server.pid'), String(server.pid))
  for (let i = 0; i < 40 && (await page()) === null; i++) await new Promise(r => setTimeout(r, 250))
}
const now = await page(), js = readdirSync(join(site, 'assets')).filter(f => /^index-.*\.js$/.test(f))
if (!js.some(f => now?.includes(f))) { console.error(`Port ${PORT} does not serve the new version.`); process.exit(1) }
console.log(`Up on http://127.0.0.1:${PORT}/`)
const olds = readdirSync(dist).filter(f => /^v-\d+$/.test(f) && f !== name); if (olds.length) console.log(`Older versions, kept and safe to delete: ${olds.map(f => `dist/${f}`).join(', ')}`)
// the number is only worth printing if it still belongs to that server
const pid = (() => { try { const n = readFileSync(join(dist, 'server.pid'), 'utf8').trim(); return /preview/.test(readFileSync(`/proc/${n}/cmdline`, 'utf8')) ? n : null } catch { return null } })()
console.log(`The server on port ${PORT} goes on running in the background after this command ends.\nTo stop it: ${pid ? `kill ${pid}` : `find its number with  ss -ltnp | grep :${PORT}  and then  kill <number>`}`)
