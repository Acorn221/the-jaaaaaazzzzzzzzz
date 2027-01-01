import { MeshoptSimplifier as S } from 'three/examples/jsm/libs/meshopt_simplifier.module.js'
import { compact, ERRORS, type LodJob, type LodResult } from './lod'

const post = self as unknown as { postMessage(m: LodResult, t: Transferable[]): void }
/** How far shading may turn at each level, as the length of the change in the normal: about 3, 7 and 23 degrees. */
const TURN = [0.05, 0.12, 0.4]
self.onmessage = async (e: MessageEvent<LodJob>) => {
  await S.ready
  const { id, p, n, i } = e.data, levels: LodResult['levels'] = [], count = p.length / 3
  // corners that differ only by rounding are treated as one, or the seams between them could not close up
  const q = p.map(v => Math.round(v * 2e5) / 2e5)
  // the simplifier weighs shading against a mesh scaled to unit size, so the weight has to be scaled the same way
  const size = S.getScale(q, 3) || 1
  let last = i.length
  ERRORS.forEach((err, k) => {
    // Only the last level, kept for shadows, may join the two sides of a hard edge: in view that smears the shading.
    const w = err / size / TURN[k]
    const [out] = S.simplifyWithAttributes(i, q, 3, n ?? new Float32Array(count * 3), 3, [w, w, w], null, 0, err, k === 2 ? ['ErrorAbsolute', 'Permissive', 'Prune'] : ['ErrorAbsolute'])
    if (out.length && out.length < last * 0.75) { levels.push(compact(out, count)); last = out.length } else levels.push(null)
  })
  post.postMessage({ id, levels }, levels.flatMap(l => l ? [l.i.buffer, l.from.buffer] : []))
}
