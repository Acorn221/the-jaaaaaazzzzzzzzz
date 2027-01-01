declare module 'three/examples/jsm/libs/meshopt_simplifier.module.js' {
  type Flag = 'LockBorder' | 'Sparse' | 'ErrorAbsolute' | 'Prune' | 'Regularize' | 'Permissive'
  export const MeshoptSimplifier: {
    ready: Promise<void>
    getScale(p: Float32Array, stride: number): number
    simplifyWithAttributes(i: Uint32Array, p: Float32Array, stride: number, a: Float32Array, aStride: number, weights: number[], lock: Uint8Array | null, target: number, error: number, flags?: Flag[]): [Uint32Array, number]
  }
}
