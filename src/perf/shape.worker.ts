import { decode, unzip } from './bake/decode'

/** Only fetches and unpacks a ready-made file, so that it is small and starts quickly. If that fails, build.worker.ts makes the shape. */
const post = self as unknown as { postMessage(m: unknown, t?: Transferable[]): void }
self.onmessage = async (e: MessageEvent<{ name: string; url: string }>) => {
  const { name, url } = e.data
  try {
    const res = await fetch(url); if (!res.ok) throw new Error(`${res.status} for ${url}`)
    const move = new Set<ArrayBuffer>(), out = await decode(await unzip(res), move); post.postMessage({ name, out }, [...move])
  } catch (x) { post.postMessage({ name, error: String(x) }) }
}
