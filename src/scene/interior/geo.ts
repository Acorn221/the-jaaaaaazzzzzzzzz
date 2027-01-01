import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const se = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e
/** Upholstered pad: a soft box with raised side bolsters. Width is z, thickness y, length x. */
export function pad(len: number, thick: number, wide: number, bolster = 0, crown = 0.12) {
  const g = new THREE.SphereGeometry(1, 56, 36).rotateX(Math.PI / 2), p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    let x = se(p.getX(i), 0.32), y = se(p.getY(i), 0.5); const z = se(p.getZ(i), 0.32)
    const m = Math.max(Math.abs(x), Math.abs(z)); if (m > 1) x /= m
    const b = Math.min(1, Math.max(0, (Math.abs(z) - 0.58) / 0.26))
    y = y * (1 + crown * (1 - x * x) * (1 - z * z)) + (bolster / thick) * 2 * b * b * (3 - 2 * b) * Math.min(1, Math.max(0, y * 1.6))
    p.setXYZ(i, (x * len) / 2, (y * thick) / 2, (z * wide) / 2)
  }
  const uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i))
  g.computeVertexNormals(); return g
}
const canvas = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
/** Cloth: 'weave' is the raised mesh on the seat centres, 'plain' the smooth surround, 'carpet' the load floor. */
export function cloth(kind: 'weave' | 'plain' | 'carpet') {
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  const [base, hi, lo, tile] = kind === 'weave' ? ['#22355c', '#34507f', '#121c33', 0.036] as const : kind === 'plain' ? ['#2c4470', '#34507f', '#263a62', 0.05] as const : ['#383a3b', '#66696b', '#1c1d1e', 0.09] as const
  const t = canvas(128, 128, g => {
    g.fillStyle = base; g.fillRect(0, 0, 128, 128)
    if (kind === 'weave') for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = i * 16 + (j % 2) * 8, y = j * 16; g.fillStyle = lo; g.beginPath(); g.ellipse(x, y + 8, 6, 5, 0, 0, 7); g.fill(); if (x < 8) { g.beginPath(); g.ellipse(x + 128, y + 8, 6, 5, 0, 0, 7); g.fill() } g.fillStyle = hi; g.fillRect(x + 6, y + 4, 4, 8) }
    else for (let i = 0; i < (kind === 'plain' ? 2600 : 5200); i++) { g.fillStyle = rnd() > 0.5 ? hi : lo; g.globalAlpha = kind === 'plain' ? 0.35 : 0.6; g.fillRect((rnd() * 128) | 0, (rnd() * 128) | 0, kind === 'plain' ? 2 : 1, 1) }
  })
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(1 / tile)
  return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: kind === 'weave' ? 1.6 : 0.8, roughness: 0.96 })
}
/** Pitted leather for the steering wheel rim. */
export function leather() {
  const t = canvas(32, 32, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#000'; for (const [x, y] of [[8, 8], [24, 24]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill() } }, false)
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(170, 14)
  return new THREE.MeshStandardMaterial({ color: '#1b1e23', roughness: 0.62, bumpMap: t, bumpScale: 1.5 })
}
/** One-piece front seat back with the looped headrest. Stands on y = 0, faces +z. The hole is drawn oversize because the bevel closes in on it. */
export function seatBack(h: number) {
  const s = new THREE.Shape(), k = h / 0.8
  s.moveTo(-0.2, 0); s.bezierCurveTo(-0.225, 0.12 * k, -0.235, 0.3 * k, -0.215, 0.42 * k); s.bezierCurveTo(-0.2, 0.54 * k, -0.115, 0.53 * k, -0.112, 0.63 * k); s.bezierCurveTo(-0.105, 0.8 * k, 0.105, 0.8 * k, 0.112, 0.63 * k)
  s.bezierCurveTo(0.115, 0.53 * k, 0.2, 0.54 * k, 0.215, 0.42 * k); s.bezierCurveTo(0.235, 0.3 * k, 0.225, 0.12 * k, 0.2, 0); s.closePath()
  const o = new THREE.Path(); o.moveTo(-0.084, 0.545 * k); o.bezierCurveTo(-0.075, 0.68 * k, 0.075, 0.68 * k, 0.084, 0.545 * k); o.bezierCurveTo(0.04, 0.552 * k, -0.04, 0.552 * k, -0.084, 0.545 * k); s.holes.push(o)
  const e = new THREE.ExtrudeGeometry(s, { depth: 0.045, bevelSize: 0.03, bevelThickness: 0.034, bevelOffset: -0.004, bevelSegments: 8, curveSegments: 40 }).translate(0, 0, -0.0225)
  e.deleteAttribute('normal'); e.deleteAttribute('uv')
  const g = mergeVertices(e, 1e-5), p = g.attributes.position, uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i); uv[i * 2 + 1] = p.getY(i) }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals(); return g
}
/** Rounded U-shaped cushion panel, like the woven centre of the front seats. Lies in x-z, thickness y. */
export function seatPanel(len: number, front: number, back: number, thick: number) {
  const s = new THREE.Shape(), l = len / 2, f = front / 2, b = back / 2
  s.moveTo(l, -f); s.lineTo(l, f); s.bezierCurveTo(l * 0.2, f * 1.02, -l * 0.5, b * 1.15, -l * 0.8, b * 0.72); s.bezierCurveTo(-l * 1.06, b * 0.3, -l * 1.06, -b * 0.3, -l * 0.8, -b * 0.72); s.bezierCurveTo(-l * 0.5, -b * 1.15, l * 0.2, -f * 1.02, l, -f)
  const edge = s.getSpacedPoints(110).slice(0, -1).map(p => new THREE.Vector3(p.x, thick / 2, p.y))
  const g = new THREE.ExtrudeGeometry(s, { depth: thick - 0.014, bevelSize: 0.012, bevelThickness: 0.007, bevelSegments: 4, curveSegments: 28 }).translate(0, 0, -(thick - 0.014) / 2).rotateX(Math.PI / 2)
  return { panel: g, seam: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge.map(v => new THREE.Vector3(v.x * 1.045, v.y - 0.004, v.z * 1.075)), true), 120, 0.0017, 6, true) }
}
