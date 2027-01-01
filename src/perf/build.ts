import { BUILDERS, type BuilderName as WorkerName } from './builders'
import { PAGE_BUILDERS, type PageBuilderName } from './pageBuilders'
import { unpack } from './pack'
import { SHAPES } from './shapes'
import { thinned } from '../scene/fx/quality'

const ALL = { ...BUILDERS, ...PAGE_BUILDERS }
export type BuilderName = WorkerName | PageBuilderName
type Result<N extends BuilderName> = (typeof ALL)[N] extends () => Promise<() => infer R> ? Awaited<R> : never
/** With an address the shape is only fetched and unpacked, without one it is made. */
type Job = { key: string; name: string; url?: string }
type Back = { out?: unknown; error?: string }
/** React reads these two fields: with them set, use() returns at once instead of making the component start over. */
type Known = Promise<unknown> & { status?: 'fulfilled'; value?: unknown }
const asked = new Map<string, Known>(), waiting = new Map<string, (m: Back) => void>(), queue: Job[] = []
const cores = typeof navigator === 'undefined' ? 2 : navigator.hardwareConcurrency ?? 2, MOST = Math.max(1, Math.min(3, cores - 2))
const pool: { w: Worker; light: boolean; job: string | null }[] = []
let open = 0, rest: ReturnType<typeof setTimeout> | undefined
/** Threads with nothing to do for a while are stopped: each keeps tens of megabytes. deal() starts new ones when they are needed. */
const REST = 4000
function doze() {
  clearTimeout(rest)
  if (pool.length && !queue.length && pool.every(p => !p.job)) rest = setTimeout(() => { if (!queue.length && pool.every(p => !p.job)) for (const p of pool.splice(0)) p.w.terminate() }, REST)
}
/** Shapes wanted in full detail on phones too, for close work. One that is here already in its thinned form is fetched again at its next use. */
export const whole = new Set<BuilderName>()
/** How many shapes have been asked for and are not back yet. */
export const building = () => open

const onPage = (name: string) => (ALL as Record<string, () => Promise<() => unknown>>)[name]().then(f => f())
/** Address of the ready-made file: the thinned one on phones, unless the exact one is asked for. None in the dev server. */
function file(name: string, full: boolean) {
  const f = SHAPES[name as BuilderName]?.[thinned && !full ? 'small' : 'full'][0]
  return f && new URL(f, document.baseURI).href
}
/** Hands waiting jobs to idle threads, starting another thread while there are fewer than MOST. */
function deal() {
  doze()
  while (queue.length) {
    const { key, name, url } = queue[0], light = !!url
    let t = pool.find(p => !p.job && p.light === light)
    if (!t) {
      if (pool.length >= MOST) { // a thread of the other kind makes room
        const i = pool.findIndex(p => !p.job); if (i < 0) return
        pool.splice(i, 1)[0].w.terminate()
      }
      const w = light ? new Worker(new URL('./shape.worker.ts', import.meta.url), { type: 'module' }) : new Worker(new URL('./build.worker.ts', import.meta.url), { type: 'module' })
      const n: (typeof pool)[number] = { w, light, job: null }
      const back = (m: Back) => { const j = n.job; n.job = null; if (j) { const f = waiting.get(j); waiting.delete(j); f?.(m) } deal() }
      w.onmessage = (e: MessageEvent<Back>) => back(e.data)
      w.onerror = e => back({ error: e.message || 'the thread did not start' })
      pool.push(t = n)
    }
    queue.shift(); t.job = key; t.w.postMessage({ name, url })
  }
}
/** A shape from builders.ts, made on another thread the first time it is asked for. Read it with React's use(), and list it in
    the `shapes` of the <Stage> it is in: a component that has to wait makes React build everything beside it a second time. */
export function built<N extends BuilderName>(name: N): Promise<Result<N>> {
  const exact = whole.has(name) && thinned && !!SHAPES[name], key = exact ? `${name} full` : name
  let p = asked.get(key)
  if (!p) {
    open++
    p = new Promise<unknown>((done, fail) => {
      const here = (why?: unknown) => { if (why) console.warn(`building ${name} on the page instead:`, why); onPage(name).then(done, fail) }
      if (typeof Worker === 'undefined' || (name in PAGE_BUILDERS && !SHAPES[name])) return here()
      const ask = (url?: string) => {
        waiting.set(key, m => {
          if (!m.error) return done(unpack(m.out))
          if (!url || name in PAGE_BUILDERS) return here(m.error)
          console.warn(`${name} is made on this device:`, m.error); ask()
        })
        queue.push({ key, name, url })
        try { deal() } catch (x) { waiting.delete(key); const i = queue.findIndex(q => q.key === key); if (i >= 0) queue.splice(i, 1); here(x) }
      }
      ask(file(name, exact))
    })
    const mine = p; asked.set(key, mine)
    p.then(v => { mine.status = 'fulfilled'; mine.value = v; open-- }, () => { open-- })
  }
  return p as Promise<Result<N>>
}
