import * as THREE from 'three'
import { END, HIGH, LOW, lower, upper } from './repeater'

/**
 * What shows through the clear lens, drawn flat over its (s, y): 2.1 mm pyramid facets, a fluted border above and below, the dark line over the lower
 * border, a silver reflector and the amber bulb near the outer end (places measured on Honda's close-up; the colours paler than there, as in photos of cars, because its backdrop is orange). Behind the outer end EST from two distant photos.
 */
const PITCH = 0.0021, FLUTE = 0.00105
type C3 = [number, number, number]
const clear: C3 = [192, 194, 191], silver: C3 = [148, 157, 163], bulb: C3 = [190, 176, 158], amber: C3 = [208, 200, 176]
const mix = (a: C3, b: C3, t: number): C3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const step = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const behind = (s: number): C3 => mix(mix(mix(mix(clear, silver, step(s, 0.098, 0.104)), bulb, step(s, 0.1135, 0.1155)), amber, step(s, 0.12, 0.123)), clear, step(s, 0.136, 0.146))
const rand = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }

export function lensMaps(W: number) {
  const H = Math.round((W * (HIGH - LOW)) / END), col = new Uint8Array(W * H * 4), nor = new Uint8Array(W * H * 4)
  for (let x = 0; x < W; x++) {
    const s = ((x + 0.5) / W) * END, u = upper(s), l = lower(s), k = (upper(s + 1e-4) - u) / 1e-4, c = 1 / Math.hypot(1, k), i = Math.floor(s / PITCH), fu = s / PITCH - i - 0.5
    for (let y = 0; y < H; y++) {
      const h = LOW + ((y + 0.5) / H) * (HIGH - LOW), du = (u - h) * c, dl = h - l
      let nx = 0, ny = 0, tone = 1, q = behind(s)
      if (du < 0.0031) { const f = (s + du * 0.6) / FLUTE, w = f - Math.floor(f) - 0.5; nx = w * 1.3; tone = 0.52 + w * 0.3 } // slanted flutes under the upper edge
      else if (dl < 0.0024) { if (dl > 0.0018) tone = 0.07; else { const f = s / FLUTE, w = f - Math.floor(f) - 0.5; nx = w * 1.3; ny = -0.15; tone = 0.72 + w * 0.35 } }
      else {
        const j = Math.floor((h - LOW) / PITCH), fv = (h - LOW) / PITCH - j - 0.5, r = rand(i, j), side = Math.abs(fu) > Math.abs(fv)
        q = behind(s + (r - 0.5) * 0.005 + (side ? Math.sign(fu) * 0.0015 : 0))
        if (side) nx = Math.sign(fu) * 0.5; else ny = Math.sign(fv) * 0.5
        if (s > 0.1 && s < 0.142 && rand(j, i + 7) > 0.72) q = mix(q, clear, 0.45) // clear glints between the coloured ones
        tone = (side ? (fu > 0 ? 1.18 : 0.9) : fv > 0 ? 0.7 : 0.98) * (0.94 + 0.12 * r)
      }
      if (s > 0.14) for (const at of [0.1425, 0.152, 0.1615]) if (Math.abs(s - at) < 0.0004) tone *= 0.62
      const o = (y * W + x) * 4, len = 127 / Math.hypot(nx, ny, 1)
      col.set([Math.min(255, q[0] * tone), Math.min(255, q[1] * tone), Math.min(255, q[2] * tone), 255], o); nor.set([128 + nx * len, 128 + ny * len, 128 + len, 255], o)
    }
  }
  const glow = new Uint8Array(64 * 4)
  for (let x = 0; x < 64; x++) { const s = ((x + 0.5) / 64) * END, v = 255 * (0.2 + 0.8 * Math.exp(-(((s - 0.125) / 0.055) ** 2))); glow.set([v, v, v, 255], x * 4) }
  const tex = (d: Uint8Array<ArrayBuffer>, w: number, h: number, srgb = false) => {
    const t = new THREE.DataTexture(d, w, h); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8
    if (srgb) t.colorSpace = THREE.SRGBColorSpace
    t.needsUpdate = true; return t
  }
  return { map: tex(col, W, H, true), normalMap: tex(nor, W, H), emissiveMap: tex(glow, 64, 1) }
}
