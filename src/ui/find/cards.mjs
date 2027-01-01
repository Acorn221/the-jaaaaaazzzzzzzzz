/* Opens every card once, as "Take me there" does, and lists those with nothing drawn for them after 10 seconds: their card would stay on "Still loading this part".
   Needs a running server and playwright-core:
     PLAYWRIGHT=/path/to/playwright-core/index.mjs node src/ui/find/cards.mjs [port] [phone|high] [id ...]
   stuck = the finder matches no mesh; hidden = it does, but none of them is drawn. Slow ones (over 3 s) are listed too. */
const args = process.argv.slice(2), port = /^\d+$/.test(args[0] ?? '') ? args.shift() : 5199, phone = args[0] === 'phone'; if (/^(phone|high)$/.test(args[0] ?? '')) args.shift()
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core')
const b = await chromium.launch({ timeout: 250000, executablePath: process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell', args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist'] })
const p = await b.newPage(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1000, height: 640 } }), errs = new Set(); p.setDefaultTimeout(200000)
p.on('pageerror', e => errs.add(String(e).slice(0, 300)))
await p.goto(`http://127.0.0.1:${port}/?quality=${phone ? 'phone' : 'high'}`); await p.waitForFunction('window.__ready && window.__find')
const ids = args.length ? args : await p.evaluate(() => [...window.__find.TARGETS.keys()]), out = { stuck: [], hidden: [], slow: [] }
for (const id of ids) {
  const r = await p.evaluate(async id => {
    const { find, carRoot, TARGETS, scene } = window.__find, t = TARGETS.get(id); if (!t) return ['stuck', 0]
    const z = t.box ? (t.box[2] + t.box[5]) / 2 : 0, L = z < -0.15, one = { bay: ['bonnet'], engine: ['bonnet'], gearbox: ['bonnet'], boot: ['boot'], cabin: [L ? 'FL' : 'FR'], doors: [L ? 'FL' : 'FR'] } // as in actions.ts
    const open = { FL: false, FR: false, RL: false, RR: false, bonnet: false, boot: false }; for (const o of t.place.open ?? one[t.place.area] ?? []) open[o] = true
    const u = window.__ui.getState()
    u.set({ body: t.place.area === 'steel' ? 'frame' : 'solid', casing: 'solid', explode: 0, open, selected: t.part, focus: id === t.part ? null : id, solo: 'auto', specs: false, hidden: [], shot: u.shot + 1 })
    const drawn = m => { for (let o = m; o; o = o.parent) if (!o.visible) return false; return true }, t0 = performance.now(); let was = 'stuck'
    while (performance.now() - t0 < 10000) {
      await new Promise(f => setTimeout(f, 200)); const f = find(t, carRoot(scene)); was = !f ? 'stuck' : f.meshes.some(drawn) ? 'ok' : 'hidden'
      if (was === 'ok') break
    }
    return [was, Math.round(performance.now() - t0)]
  }, id)
  if (r[0] !== 'ok') { out[r[0]].push(id); console.log(r[0], id) } else if (r[1] > 3000) out.slow.push(`${id} ${(r[1] / 1000).toFixed(1)} s`)
}
console.log(`${ids.length} cards, ${phone ? 'phone' : 'high'}\nstuck: ${out.stuck.join(' ') || 'none'}\nhidden: ${out.hidden.join(' ') || 'none'}\nslow: ${out.slow.join(', ') || 'none'}\nerrors: ${[...errs].join(' | ') || 'none'}`); await b.close()
