import { MeshoptDecoder as D } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

/* Reads the files that encode.mjs makes. Runs on the building thread; the result has the form of pack(), ready to be posted. */
export const FORMAT = 1
interface Blob { k: 'v' | 'r' | 'g' | 'o' | 'x' | 'i' | 'q'; o: number; l: number; n: number; s: number; t?: string; q?: number; pad?: number; zero?: number[] }
interface Ref { b: number; s: number; n: boolean }
interface Geo { a: Record<string, Ref>; i: number | null; sphere: number[]; groups: unknown[]; data: unknown; relative: boolean; m: Record<string, Ref[]> }
const TYPES = { Float32Array, Float64Array, Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array } as unknown as Record<string, new (b: ArrayBuffer | number) => Float32Array>

/** Unzips with the browser's own code where it has it. */
export async function unzip(res: Response): Promise<ArrayBuffer> {
  if (typeof DecompressionStream === 'function' && res.body) return new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const { gunzipSync } = await import('three/examples/jsm/libs/fflate.module.js'); const u = gunzipSync(new Uint8Array(await res.arrayBuffer())); return u.slice().buffer
}
export async function decode(file: ArrayBuffer, move: Set<ArrayBuffer>): Promise<unknown> {
  await D.ready
  const size = new DataView(file).getUint32(0, true), base = 4 + size, head = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, size))) as { f: number; t: unknown; geos: Geo[]; blobs: Blob[] }
  if (head.f !== FORMAT) throw new Error(`shape file of format ${head.f}, expected ${FORMAT}`)
  const done: ArrayBufferView[] = []
  const blob = (id: number, s = 1): ArrayBufferView => done[id] ??= (() => {
    const b = head.blobs[id], src = new Uint8Array(file, base + b.o, b.l)
    if (b.k === 'r') return new TYPES[b.t!](src.slice().buffer)
    if (b.k === 'i' || b.k === 'q') { const out = new Uint8Array(b.n * b.s); if (b.n) (b.k === 'i' ? D.decodeIndexBuffer : D.decodeIndexSequence)(out, b.n, b.s, src); return b.s === 2 ? new Uint16Array(out.buffer) : new Uint32Array(out.buffer) }
    const out = new Uint8Array(b.n * b.s); if (b.n) D.decodeVertexBuffer(out, b.n, b.s, src, b.k === 'o' ? 'OCTAHEDRAL' : undefined)
    if (b.k === 'v') return new TYPES[b.t!](out.buffer)
    if (b.k === 'g') { const v = new Int32Array(out.buffer), f = new Float32Array(v.length), q = 1 / b.q!; for (let k = 0; k < v.length; k++) f[k] = v[k] * q; return f }
    if (b.k === 'o') { const v = new Int16Array(out.buffer), f = new Float32Array(b.n * 3); for (let k = 0; k < b.n; k++) { const x = v[k * 4], y = v[k * 4 + 1], z = v[k * 4 + 2], l = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); f[k * 3] = x * l; f[k * 3 + 1] = y * l; f[k * 3 + 2] = z * l } for (const k of b.zero ?? []) f[k * 3] = f[k * 3 + 1] = f[k * 3 + 2] = 0; return f }
    const w = new TYPES[b.t!](out.buffer); if (b.pad === s) return w
    const f = new TYPES[b.t!](b.n * s); for (let k = 0; k < b.n; k++) for (let c = 0; c < s; c++) f[k * s + c] = w[k * b.pad! + c]; return f
  })()
  const take = (id: number, s?: number) => { const a = blob(id, s); move.add(a.buffer as ArrayBuffer); return a }
  const attr = (r: Ref) => ({ a: take(r.b, r.s), s: r.s, n: r.n }), made: unknown[] = []
  const geometry = (id: number): unknown => made[id] ??= (() => {
    const g = head.geos[id], i = g.i === null ? null : { a: take(g.i), s: 1, n: false }
    return { __geo: true, attrs: Object.fromEntries(Object.entries(g.a).map(([k, r]) => [k, attr(r)])), index: i, sphere: g.sphere, groups: g.groups, data: tree(g.data), morphs: Object.fromEntries(Object.entries(g.m).map(([k, l]) => [k, l.map(attr)])), relative: g.relative }
  })()
  const lists = (id: number) => { const g = head.geos[id]; return { p: take(g.a.position.b, 3), n: take(g.a.normal.b, 3), i: take(g.i!) } }
  function tree(v: any): unknown {
    if (Array.isArray(v)) return v.map(tree)
    if (!v || typeof v !== 'object') return v
    if ('$' in v) return v.$ === 'u' ? undefined : v.$ === 'n' ? Number(v.v) : v.$ === 'g' ? geometry(v.v) : v.$ === 'm' ? { __mesh: true, ...lists(v.v) } : take(v.v)
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tree(x)]))
  }
  return tree(head.t)
}
