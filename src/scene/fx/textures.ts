import * as THREE from 'three'

/* Small tiling textures made at start-up. Each stores a surface gradient in RG, height in B and a second pattern in A,
   so one shader can use any of them. Mipmaps average the gradient to zero, so fine grain fades out with distance
   instead of shimmering. */
const N = 256
const random = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const byte = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)))

function finish(data: Uint8Array) {
  const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat)
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true
  return t
}
/** Packs a height field (0..1) with its own gradient. */
function relief(h: Float32Array, second: (i: number) => number) {
  const d = new Uint8Array(N * N * 4), at = (x: number, y: number) => h[((y + N) % N) * N + ((x + N) % N)]
  let s = 0; const gx = new Float32Array(N * N), gy = new Float32Array(N * N)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; gx[i] = at(x + 1, y) - at(x - 1, y); gy[i] = at(x, y + 1) - at(x, y - 1); s += gx[i] ** 2 + gy[i] ** 2 }
  const k = 0.16 / Math.sqrt(s / (2 * N * N))
  for (let i = 0; i < N * N; i++) { d[i * 4] = byte(0.5 + gx[i] * k); d[i * 4 + 1] = byte(0.5 + gy[i] * k); d[i * 4 + 2] = byte(h[i]); d[i * 4 + 3] = byte(second(i)) }
  return finish(d)
}
/** Smooth value noise that tiles, summed over octaves. */
function noise(cells: number[], seed: number) {
  const out = new Float32Array(N * N); let total = 0
  cells.forEach((c, o) => {
    const r = random(seed + o * 977), g = Float32Array.from({ length: c * c }, r), w = 1 / (o + 1); total += w
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N * c, v = y / N * c, a = Math.floor(u), b = Math.floor(v), f = u - a, q = v - b, s = f * f * (3 - 2 * f), t = q * q * (3 - 2 * q)
      const p = (i: number, j: number) => g[((b + j) % c) * c + ((a + i) % c)]
      out[y * N + x] += w * ((p(0, 0) * (1 - s) + p(1, 0) * s) * (1 - t) + (p(0, 1) * (1 - s) + p(1, 1) * s) * t)
    }
  })
  return out.map(v => Math.max(0, Math.min(1, 0.5 + (v / total - 0.5) * 1.7)))
}

export const grainTex = (() => { const b = noise([9, 21], 41); return relief(noise([32, 64, 128], 7), i => b[i]) })()

/** Aluminium flakes: every texel is one flake with its own tilt (RGB) and brightness (A). */
export const flakeTex = (() => {
  const r = random(99), d = new Uint8Array(N * N * 4), bell = () => (r() + r() + r()) / 3
  for (let i = 0; i < N * N; i++) { d[i * 4] = byte(bell()); d[i * 4 + 1] = byte(bell()); d[i * 4 + 2] = byte(bell()); d[i * 4 + 3] = byte(r()) }
  return finish(d)
})()

/** Knitted mesh cloth: offset rows of rounded stitches with small dark gaps. 16 x 16 stitches a tile. */
export const weaveTex = (() => {
  const h = new Float32Array(N * N), r = random(5), yarn = Float32Array.from({ length: 256 }, r), id = new Uint8Array(N * N)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = y / 16, row = Math.floor(v), u = (x / 16 + (row % 2) * 0.5) % 16, a = u - Math.floor(u) - 0.5, b = v - row - 0.5
    h[y * N + x] = Math.sqrt(Math.max(0, 1 - (a * a * 1.1 + b * b * 1.5) * 2.9)); id[y * N + x] = row * 16 + Math.floor(u)
  }
  return relief(h, i => yarn[id[i]])
})()
