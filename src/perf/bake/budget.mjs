import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync, gzipSync } from 'node:zlib'

/** What the first view of a build may weigh: it decides how soon the car is there. Sizes in KB as downloaded, triangles in thousands. Raise one only on purpose, and say why in research/handover/02-BUILDERS.md.
    The totals (`everything KB`) are weighed and printed, but have no limit: parts out of sight are to be fetched when they are looked at. */
export const LIMITS = { 'phone, first view KB': 3500, 'full, first view KB': 7500, 'phone, first view triangles (thousands)': 300 }

const src = join(dirname(fileURLToPath(import.meta.url)), '../..')
/** The shapes the first view waits for, read from App.tsx. */
export const first = () => [.../const OUTSIDE: BuilderName\[\] = \[(.*?)\]/s.exec(readFileSync(join(src, 'App.tsx'), 'utf8'))[1].matchAll(/'(\w+)'/g)].map(m => m[1])
function triangles(file) {
  const b = gunzipSync(readFileSync(file)), { geos, blobs } = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString())
  return Object.values(geos).reduce((t, g) => t + (blobs[g.i]?.n ?? 0) / 3, 0)
}
/** The files a page can ask for, starting from index.html: code named in it, code and shapes named in that code, and so on. Anything else in the folder is not part of the build. */
export function reached(dir) {
  const list = d => { try { return readdirSync(join(dir, d)) } catch { return [] } }, assets = list('assets'), shapes = list('shapes'), seen = { assets: new Set(), shapes: new Set() }
  const read = text => { for (const [, f] of text.matchAll(/shapes\/([\w.-]+\.bin)/g)) if (!shapes.includes(f)) throw new Error(`${dir} lacks the shape ${f}`); for (const f of shapes) if (text.includes(f)) seen.shapes.add(f); for (const f of assets) if (!seen.assets.has(f) && text.includes(f)) { seen.assets.add(f); if (/\.(js|css)$/.test(f)) read(readFileSync(join(dir, 'assets', f), 'utf8')) } }
  read(readFileSync(join(dir, 'index.html'), 'utf8')); return { assets: [...seen.assets], shapes: [...seen.shapes] }
}
/** Weighs the build in `dir`. */
export function weigh(dir) {
  const own = reached(dir), js = own.assets.filter(f => /\.(js|css)$/.test(f) && !/^build\.worker|\.map$/.test(f)).map(f => [f, gzipSync(readFileSync(join(dir, 'assets', f))).length])
  // what the car's outside needs: the code that the page itself names (index.html asks for the car's file as well), every file that code loads at once, and the worker
  const early = new Set(), add = f => { if (early.has(f) || !js.some(([n]) => n === f)) return; early.add(f); if (f.endsWith('.js')) for (const m of readFileSync(join(dir, 'assets', f), 'utf8').matchAll(/(?:from|import)\s*["']\.\/([^"']+)["']/g)) add(m[1]) }
  const page = readFileSync(join(dir, 'index.html'), 'utf8'), still = (k, room) => { const f = new RegExp(`id="still-${k}"[^>]* data-${room}="[^"]*?(assets/[^"]+)"`).exec(page)?.[1]; return f ? statSync(join(dir, f)).size : 0 }
  for (const [f] of js) if (page.includes(`/assets/${f}`) || f.startsWith('shape.worker')) add(f)
  if (![...early].some(f => f.endsWith('.js') && readFileSync(join(dir, 'assets', f), 'utf8').includes('WebGLRenderer'))) throw new Error(`${dir}: the car's code is not among the files that index.html names, so the first view cannot be weighed`)
  const main = js.filter(([f]) => early.has(f)).reduce((t, [, n]) => t + n, 0), code = js.reduce((t, [, n]) => t + n, 0)
  const names = first(), files = own.shapes, out = {}
  for (const [label, kind] of [['phone', 'small'], ['full', 'full']]) {
    const set = files.filter(f => f.split('.')[1] === kind), size = f => statSync(join(dir, 'shapes', f)).size, now = set.filter(f => names.includes(f.split('.')[0]))
    if (now.length !== names.length) throw new Error(`${dir} holds ${now.length} of the ${names.length} ${kind} shapes of the first view`)
    out[`${label}, first view KB`] = (main + still(...(kind === 'small' ? ['tall', 'phone'] : ['wide', 'all'])) + now.reduce((t, f) => t + size(f), 0)) / 1024
    out[`${label}, everything KB`] = (code + still(...(kind === 'small' ? ['tall', 'phone'] : ['wide', 'all'])) + set.reduce((t, f) => t + size(f), 0)) / 1024
    if (kind === 'small') out['phone, first view triangles (thousands)'] = now.reduce((t, f) => t + triangles(join(dir, 'shapes', f)), 0) / 1000
  }
  return out
}
export const over = w => Object.entries(LIMITS).filter(([k, most]) => !(w[k] <= most)).map(([k, most]) => `${k}: ${Math.round(w[k])}, limit ${most}`)
export const built = join(src, '../dist/site')
export const ready = () => existsSync(join(built, 'index.html'))
