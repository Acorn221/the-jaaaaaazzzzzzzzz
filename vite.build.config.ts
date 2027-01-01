import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
// @ts-expect-error plain JavaScript, run by Vite only
import { shapes } from './src/perf/bake/plugin.mjs'
/** Names the car's code (App) and what it needs in the page itself, so that it is fetched beside the search code and not after it. */
const ahead = (): Plugin => { let base = '/'; return {
  name: 'ahead', apply: 'build', configResolved(c) { base = c.base },
  transformIndexHtml: { order: 'post', handler(_, { bundle }) {
    const all = Object.values(bundle ?? {}).filter(c => c.type === 'chunk'), app = all.find(c => c.facadeModuleId?.endsWith('/src/App.tsx') || c.moduleIds.some(m => m.endsWith('/src/App.tsx'))), main = all.find(c => c.isEntry && c.facadeModuleId?.endsWith('index.html'))
    if (!app || !main) throw new Error('The build has no file for src/App.tsx.')
    const reach = (f: string, seen = new Set<string>()): Set<string> => { if (!seen.has(f)) { seen.add(f); for (const i of all.find(c => c.fileName === f)?.imports ?? []) reach(i, seen) } return seen }
    const there = reach(main.fileName), car = [...reach(app.fileName)].filter(f => !there.has(f))
    if (!car.includes(app.fileName)) throw new Error('The panels and the search would wait for the car: main.tsx imports its code.')
    // every file more is a wait of its own on a phone's connection
    if (car.length > 4) throw new Error(`The car's first code is spread over ${car.length} files: see together() in vite.build.config.ts.`)
    return car.map(f => ({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: base + f }, injectTo: 'head' as const }))
  } },
} }
/** Two files for what everybody needs at once: `first` with the panels and the search, `car` with all that App imports directly.
    Left alone, the build cuts the car's part into some 80 small files, and the car comes half a second later on a phone. What is fetched later keeps its own files.
    A group also takes in what its files import, so `first` has to choose before `car`: otherwise the search ends up in the car's file. */
type Info = { getModuleInfo: (id: string) => { importedIds: readonly string[] } | null }
const sets = new Map<string, Set<string>>()
const together = (id: string, ctx: Info): 'first' | 'car' | null => {
  const all = (from: string) => {
    const got = sets.get(from); if (got) return got
    const seen = new Set<string>(), walk = (m: string) => { if (seen.has(m)) return; seen.add(m); for (const i of ctx.getModuleInfo(m)?.importedIds ?? []) walk(i) }
    walk(fileURLToPath(new URL(from, import.meta.url))); if (seen.size < 5) throw new Error(`${from} was not found in the build.`)
    sets.set(from, seen); return seen
  }
  return all('./src/main.tsx').has(id) ? 'first' : all('./src/App.tsx').has(id) ? 'car' : null
}
/** For the production build only, so that changing it does not restart the dev server. It ships the shapes ready made: see src/perf/bake. */
export default defineConfig({ plugins: [shapes(), react(), ahead()], build: { chunkSizeWarningLimit: 2500, rolldownOptions: { output: { codeSplitting: { groups: [{ name: (id, ctx) => (together(id, ctx) === 'first' ? 'first' : null), priority: 2 }, { name: (id, ctx) => (together(id, ctx) === 'car' ? 'car' : null), priority: 1 }] } } } } })
