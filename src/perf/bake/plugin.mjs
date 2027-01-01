/* Production build only: runs every entry of builders.ts once in Node and ships the results as files (encode.mjs).
   A file's name holds the hash of its contents, so a changed shape always gets a new name and no browser can mix old and new.
   Results are kept in node_modules/.cache/shapes under a hash of every source file a builder reads, of this encoder and of
   three's version, so that unchanged shapes need no second run. */
import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, utimesSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import { createServer } from 'vite'
import { install, remove, watch } from './dom.mjs'
import { encode, FORMAT, ready } from './encode.mjs'

/** Modules that only hold numbers worked out from the body when they load. The build ships the numbers instead. */
const PLAIN = ['src/scene/body/marks.ts', 'src/scene/interior/dash/latch.ts']
/** The same for single constants, each on one line as `export const NAME = ...` in a file that does more. */
const NUMBERS = [['src/scene/bay/front.ts', 'STRIKER_X']]
const HERE = dirname(fileURLToPath(import.meta.url)), SMALL = 1 // mm
const hash = (...x) => { const h = createHash('sha256'); for (const a of x) h.update(a); return h.digest('hex').slice(0, 16) }

/** Hash of everything a module imports, itself included. */
function sources(server, root, id) {
  const seen = new Set(), files = new Set(), walk = m => { if (!m || seen.has(m)) return; seen.add(m); if (m.file && !m.file.includes('node_modules')) files.add(m.file); for (const c of m.ssrImportedModules ?? m.importedModules ?? []) walk(c) }
  walk(server.environments.ssr.moduleGraph.getModuleById(id)); if (!files.size) throw new Error(`no sources found for ${id}`)
  return [...files].sort().map(f => f.replace(root, '') + '\n' + hash(readFileSync(f)))
}
export function shapes({ log = true } = {}) {
  let root = '', list = null
  const plain = new Map(), numbers = new Map()
  return {
    name: 'shapes', apply: 'build', enforce: 'pre',
    configResolved(c) { root = c.root },
    async buildStart() {
      if (list) return
      await ready; const t0 = Date.now(), cache = resolve(root, 'node_modules/.cache/shapes'); mkdirSync(cache, { recursive: true })
      const tool = hash(readFileSync(resolve(HERE, 'encode.mjs')), readFileSync(resolve(root, 'node_modules/three/package.json')), String(FORMAT))
      const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] }, cacheDir: resolve(root, 'node_modules/.cache/shapes-vite') })
      list = {}; let made = 0; const say = []
      try {
        for (const f of PLAIN) {
          const m = await server.ssrLoadModule('/' + f), text = Object.keys(m).map(k => { const s = JSON.stringify(m[k]); if (!isDeepStrictEqual(JSON.parse(s ?? 'null'), m[k])) throw new Error(`${f}: ${k} is not plain data`); return `export const ${k} = ${s}` }); plain.set(resolve(root, f), text.join('\n'))
        }
        for (const [f, k] of NUMBERS) { const v = (await server.ssrLoadModule('/' + f))[k]; if (!Number.isFinite(v)) throw new Error(`${f}: ${k} is not a number`); numbers.set(resolve(root, f), [...(numbers.get(resolve(root, f)) ?? []), [k, v]]) }
        for (const [file, set, page] of [['src/perf/builders.ts', 'BUILDERS', false], ['src/perf/pageBuilders.ts', 'PAGE_BUILDERS', true]]) {
          const id = resolve(root, file), text = readFileSync(id, 'utf8'); if (page) install()
          const all = (await server.ssrLoadModule('/' + file))[set]
          for (const name of Object.keys(all)) {
            if (list[name]) throw new Error(`${name} is in both lists of builders`)
            const line = text.split('\n').find(l => new RegExp(`^\\s*${name}:`).test(l)), at = /import\('([^']+)'\)/.exec(line ?? '')?.[1]; if (!at) throw new Error(`${file}: ${name} must be on one line, as name: async () => (await import('...')).function`)
            const make = await all[name](), url = (await server.pluginContainer.resolveId(at, id)).id, key = hash(tool, name, line, ...sources(server, root, url))
            const files = ['full', 'small'].map(k => resolve(cache, `${name}.${k}.${key}`)); let data
            try { data = files.map(f => { const b = readFileSync(f); utimesSync(f, new Date(), new Date()); return b }) } catch {
              const v = await watch(make); data = [encode(v), encode(v, { mm: SMALL })]; files.forEach((f, k) => writeFileSync(f, data[k])); made++
            }
            list[name] = Object.fromEntries(['full', 'small'].map((k, j) => { const fileName = `shapes/${name}.${k}.${hash(data[j])}.bin`; this.emitFile({ type: 'asset', fileName, source: data[j] }); return [k, [fileName, data[j].length]] }))
            say.push(`${name} ${(data[0].length / 1024).toFixed(0)}/${(data[1].length / 1024).toFixed(0)}`)
          }
        }
      } finally { await server.close(); remove() }
      for (const f of readdirSync(cache)) if (Date.now() - statSync(resolve(cache, f)).mtimeMs > 7 * 864e5) { try { unlinkSync(resolve(cache, f)) } catch { /* gone already */ } }
      if (log) { const sum = j => Object.values(list).reduce((t, l) => t + l[j][1], 0) / 1048576; console.log(`shapes (KB full/phone): ${say.join(', ')}\n${Object.keys(list).length} shapes, ${made} built again, ${sum('full').toFixed(1)} MB full, ${sum('small').toFixed(1)} MB phone, ${((Date.now() - t0) / 1000).toFixed(1)} s`) }
    },
    transform(code, id) {
      const l = numbers.get(id.split('?')[0]); if (!l) return
      for (const [k, v] of l) { const line = new RegExp(`^export const ${k} = .*$`, 'm'); if (!line.test(code)) throw new Error(`${id}: ${k} must be on one line`); code = code.replace(line, `export const ${k} = ${v}`) }
      return { code, map: null }
    },
    load(id) { const p = plain.get(id.split('?')[0]); if (p) return p; if (list && id.split('?')[0].endsWith('/src/perf/shapes.ts')) return `export const SHAPES = ${JSON.stringify(list)}` },
  }
}
