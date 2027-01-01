import { buildPanels, type Mesh } from '../geo/body'

type Panels = ReturnType<typeof buildPanels>
const thread = () => new Promise<Panels>(done => {
  const here = () => done(buildPanels())
  try {
    const w = new Worker(new URL('./panels.worker.ts', import.meta.url), { type: 'module' })
    w.onerror = () => { w.terminate(); here() }
    w.onmessage = (e: MessageEvent<Record<string, { p: Float64Array; n: Float64Array; i: Uint32Array }>>) => {
      const out: Record<string, Mesh> = {}
      for (const k in e.data) { const m = e.data[k]; out[k] = { p: Array.from(m.p), n: Array.from(m.n), i: Array.from(m.i) } }
      w.terminate(); done(out as unknown as Panels)
    }
  } catch { here() }
})
let made: Promise<Panels> | undefined
/** The body panels, worked out on another thread in a browser and directly in Node. Only for making shapes: see `few`. */
export const panels = () => made ??= typeof Worker === 'undefined' ? Promise.resolve(buildPanels()) : thread()
/** The one panel a component still works from. Everything else comes ready from buildBody and the other builders. */
export const few = async () => ({ bonnet: (await panels()).bonnet })
