import { BUILDERS } from './builders'
import { pack } from './pack'

/** Makes a shape from its source: always in the dev server, and in production when its ready-made file could not be read. */
const post = self as unknown as { postMessage(m: unknown, t?: Transferable[]): void }
self.onmessage = async (e: MessageEvent<{ name: string }>) => {
  const { name } = e.data
  try {
    const make = (BUILDERS as Record<string, () => Promise<() => unknown>>)[name], move = new Set<ArrayBuffer>()
    const out = pack((await make())(), move); post.postMessage({ name, out }, [...move])
  } catch (x) { post.postMessage({ name, error: String(x) }) }
}
