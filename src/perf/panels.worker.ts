import { buildPanels, type Mesh } from '../geo/body'

const out: Record<string, { p: Float64Array; n: Float64Array; i: Uint32Array }> = {}, move: Transferable[] = []
for (const [k, m] of Object.entries(buildPanels()) as [string, Mesh][]) {
  const o = out[k] = { p: Float64Array.from(m.p), n: Float64Array.from(m.n), i: Uint32Array.from(m.i) }
  move.push(o.p.buffer, o.n.buffer, o.i.buffer)
}
;(self as unknown as { postMessage(m: unknown, t: Transferable[]): void }).postMessage(out, move)
