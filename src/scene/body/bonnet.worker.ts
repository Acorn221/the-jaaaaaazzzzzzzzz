import type { Mesh } from '../../geo/body'
import { pack } from '../../perf/pack'
import { bonnetUnder } from './bonnetShapes'

self.onmessage = (e: MessageEvent<Mesh>) => {
  const move = new Set<ArrayBuffer>(), out = pack(bonnetUnder(e.data), move)
  ;(self as unknown as { postMessage(m: unknown, t: Transferable[]): void }).postMessage(out, [...move])
}
