/** Coarser copies of a mesh. `error` is how far the surface may move, in metres. */
export const ERRORS = [0.0006, 0.0025, 0.006] as const
export interface LodJob { id: number; p: Float32Array; n: Float32Array | null; i: Uint32Array }
/** For each level: indices into the compacted vertices, and which original vertex each of those was. Null if not worth having. */
export interface LodResult { id: number; levels: ({ i: Uint32Array; from: Uint32Array } | null)[] }

export function compact(i: Uint32Array, vertices: number) {
  const map = new Int32Array(vertices).fill(-1), out = new Uint32Array(i.length), from: number[] = []
  for (let k = 0; k < i.length; k++) { const v = i[k]; if (map[v] < 0) { map[v] = from.length; from.push(v) } out[k] = map[v] }
  return { i: out, from: new Uint32Array(from) }
}
