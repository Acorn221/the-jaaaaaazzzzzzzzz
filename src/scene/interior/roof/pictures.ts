import * as THREE from 'three'

/* Small pictures for the roof's fittings, drawn at start-up. */
const canvas = (w: number, h: number, f: (c: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
/** PHOTO: ON and OFF engraved at the ends of the switch pill, nothing in the middle. */
export const words = () => canvas(512, 98, c => {
  c.font = '600 46px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'
  for (const [t, x] of [['ON', 52], ['OFF', 454]] as const) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillText(t, x + 1.5, 51); c.fillStyle = 'rgba(70,68,64,.8)'; c.fillText(t, x, 49) }
})
/** PHOTO: a pale strip with a yellow warning block on the passenger's visor. EST: what is printed on it, so the small print is left as grey lines. */
export const label = () => canvas(720, 156, c => {
  c.fillStyle = '#d9d8d2'; c.fillRect(0, 0, 720, 156); c.fillStyle = '#e8b21c'; c.fillRect(0, 0, 230, 156)
  c.fillStyle = '#161616'; c.beginPath(); c.moveTo(48, 118); c.lineTo(88, 44); c.lineTo(128, 118); c.fill(); c.fillStyle = '#e8b21c'; c.font = '700 54px Arial'; c.textAlign = 'center'; c.fillText('!', 88, 112)
  c.fillStyle = '#161616'; c.font = '700 26px Arial'; c.fillText('AIRBAG', 180, 92)
  c.fillStyle = '#6f6e6a'; for (let b = 0; b < 3; b++) for (let k = 0; k < 6; k++) c.fillRect(252 + b * 154, 26 + k * 19, k === 5 ? 80 : 136, 6)
})
/** Rows of four-sided pyramids moulded into the lens, as surface directions. PHOTO: square cross-hatch, about 2 mm a facet. */
export const facets = (across: number, along: number, pitch = 0.0021) => {
  const n = 16, d = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x + 0.5) / n - 0.5, v = (y + 0.5) / n - 0.5, side = Math.abs(u) > Math.abs(v), k = 0.5, q = new THREE.Vector3(side ? Math.sign(u) * k : 0, side ? 0 : Math.sign(v) * k, 1).normalize()
    d.set([q.x * 127 + 128, q.y * 127 + 128, q.z * 127 + 128, 255], (y * n + x) * 4)
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(across / pitch, along / pitch); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t
}
/** How a lit lens glows: a hot streak over the bulb, broken into the facets, falling off to the ends. `at` and `half`: middle and half length of the bulb, 0 to 1; `turned` when it lies across the lens. */
export const hot = (at: [number, number], half: number, turned: boolean, cells: [number, number]) => {
  const w = 128, h = 128, d = new Uint8Array(w * h * 4)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const u = (i + 0.5) / w, v = (j + 0.5) / h, a = turned ? v - at[1] : u - at[0], b = turned ? u - at[0] : v - at[1], along = Math.max(0, Math.abs(b) - half), q = Math.hypot(a * 1.1, along * 1.5)
    const fu = (u * cells[0]) % 1, fv = (v * cells[1]) % 1, f = 0.8 + 0.2 * Math.max(0, 1 - 2.2 * Math.hypot(fu - 0.5, fv - 0.5)), e = 255 * Math.min(1, (0.2 + 0.8 * Math.exp(-q * q * 26)) * f)
    d.set([e, e, e, 255], (j * w + i) * 4)
  }
  const t = new THREE.DataTexture(d, w, h); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t
}
