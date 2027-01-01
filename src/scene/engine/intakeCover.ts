/**
 * The i-DSI intake cover, one moulding (17121-PWA-000, the same part on every i-DSI): a roll along the rear edge, a low step at its chain end, a dimpled panel
 * with raised HONDA lettering, and four arches over the intake pipes. Side profile from Honda's paper, Fig. 2. Everything across the engine comes from a photo of a
 * clean engine whose camera was solved on this profile and the 80 mm pipe pitch (mean error 1.5 px on the badge, 4 mm at the arches). Millimetres, upright powertrain axes.
 */
import * as THREE from 'three'
import type { V2 } from '../../geo/mech'
import { CZ, VZ } from './dims'

const Z0 = -184, Z1 = 173
/**
 * How far the cover and the pipes in front of it stand towards the gearbox from the ports they feed. PHOTO: beside the clean engine's first pipe the first front coil stands 50 mm away
 * (camera solved on the cover), but in the photo with the intake off the same coil's collar is only 14 to 20 mm from its port. Good to about 6 mm. Numbers below are before this shift.
 */
export const SIDE = -25
const PROFILE: V2[] = [[-37, 436], [-39.5, 460], [-33, 484], [-17, 500], [4, 506], [24, 501.5], [41, 488.5], [55, 472.5], [70, 458.6], [100, 432.8], [124, 412.2], [145, 394]]
const curve = new THREE.CatmullRomCurve3(PROFILE.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal')
export const LEN = curve.getLength()
const smooth = (a: number, b: number, t: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k) }
const at = (s: number) => { const t = Math.min(1, Math.max(0, s / LEN)), p = curve.getPointAt(t), d = curve.getTangentAt(t); return { x: p.x, y: p.y, nx: -d.y, ny: d.x } }
const table = (t: V2[]) => (v: number) => { let i = 1; while (i < t.length - 1 && v > t[i][0]) i++; const [a, u] = t[i - 1], [b, w] = t[i]; return u + (w - u) * Math.min(1, Math.max(0, (v - a) / (b - a))) }
/** Outline along the slope [photo]. Chain end: straight beside the roll, then drawn in towards the first arch. */
const zHi = table([[0, 169], [97, 170.5], [125, 171.5], [155, 172], [176, 171], [181, 167.5], [187, 160.5], [204, 159], [230, 157.5], [253, 154], [272, 149], [LEN, 146]])
/** Gearbox end: rear corner rounded off, a square shoulder below the roll, then almost straight. The photo has the roll's end 5 mm further out, where our throttle body stands. */
const zLo = table([[0, -136], [60, -138], [78, -141], [89, -147], [98, -155], [106, -163], [115, -170], [126, -177], [134, -178], [142, -178], [152, -178], [162, -175], [172, -165], [180, -155], [188, -152.5], [206, -153.5], [LEN, -155]])
/** Dimpled panel [photo]: from the roll down into the valleys between the arches. */
const PANEL = { s0: 122.5, s1: 257.8, hi: 118, lo: table([[122, -131.5], [140, -128.4], [182, -121], [224, -109.4], [258, -101]]) }
const ARCH = { s: 223.5, w: 29.7, h: 20 }
const archW = (s: number) => ARCH.w * Math.min(1, Math.max(0, (s - ARCH.s) / (LEN - ARCH.s))) ** 0.42
/** Foot of the arches runs out in a small round [photo], instead of a crease that the grid would show as beads */
const soft = (h: number, r: number) => (r < 0.01 || h > r ? Math.max(0, h) : h < -r ? 0 : (h + r) ** 2 / (4 * r))
function arch(s: number, z: number) {
  const t = (s - ARCH.s + 6) / (LEN - ARCH.s + 6); if (t <= 0) return 0
  let h = 0; const w = ARCH.w * t ** 0.42 + 5 * (1 - t), k = smooth(0.25, 1, t)
  // at the edge a part of a circle round the pipe's collar; up the slope it flattens into the panel
  for (const c of CZ) { const u = Math.abs(z - (c - VZ)) / w; if (u < 1.4) h = Math.max(h, soft(ARCH.h * t ** 1.1 * (k * (u < 1 ? (Math.sqrt(1024 - (ARCH.w * u) ** 2) - 12) / 20 : 3.7 * (1 - u)) + (1 - k) * Math.max(0, 1 - u * u) ** 1.6), 6 * k)) }
  return h
}
const inPanel = (s: number, z: number, m = 0) => s > PANEL.s0 + m && s < PANEL.s1 - m && z < PANEL.hi - m && z > PANEL.lo(s) + m && CZ.every(c => Math.abs(z - (c - VZ)) > (s > ARCH.s - 3 ? archW(s) + 2 : -1) + m)
/**
 * Chain end of the roll, a smooth lobe of its own: it lies lower than the roll and dips into a valley, out of which the front part starts with a crisp edge, slightly aslant
 * [lines read off the solved photo; a second car shows the same]. The depth of the valley is EST, from the shading.
 */
const end = (s: number, z: number) => {
  const e = 170 + (z - 120) * 0.13, b = 111 + 32 * smooth(98, 150, s) // the lobe's border towards the panel is round, not straight
  return -(8 * smooth(b, b + 27, z) + 8 * smooth(116, 166, s) * smooth(108, 174, z)) * (1 - smooth(e - 9, e + 1.5, s))
}
/** Chain end's side: ahead of the lobe a sharper edge over a short wall that leans outwards [photo]; `lobe` is 1 beside the lobe, where the wall stands upright. */
const sideOf = (s: number) => { const f = smooth(177, 187, s); return { edge: 11 - 6 * f, deep: 26 - 16 * f, lean: 8 * f * (1 - smooth(240, LEN, s)), lobe: 1 - f } }
/** Lower edge of the lobe's upright wall: its front corner and the slope up to the front part are read off the solved photo, the level run behind them is EST. It starts at x = 0, so that the wall's rear edge slopes and the wall never folds back on itself */
const footY = (x: number) => 417 + Math.max(0, x - 45) * 0.93
/** Height of the surface above the plain profile. */
function lift(s: number, z: number) {
  const e = Math.min(...NUTS.map(([a, b]) => Math.hypot(s - a, z - b))) // flat round the two nuts
  return arch(s, z) + end(s, z) - 3.5 * (1 - smooth(12, 18, e)) - (inPanel(s, z) ? SINK : 0)
}
const SINK = 0
/** Two nuts hold the rear edge down [photo]: place along the slope and across. */
const NUTS: V2[] = [[89, 140], [85, -130]]
/** Point on the cover's face with the direction square to it, for things that sit on it. */
const onCover = (s: number, z: number) => { const a = at(s), o = lift(s, z); return { x: a.x + a.nx * o, y: a.y + a.ny * o, z: z + SIDE, tilt: Math.atan2(-a.nx, a.ny) } }
export const nutPlaces = () => NUTS.map(([s, z]) => onCover(s, z))
export function coverGeo(NS = 150, NZ = 300): THREE.BufferGeometry {
  const p: number[] = [], uv: number[] = [], ix: number[] = [], SK = 14, AR = 16
  for (let i = 0; i <= NS + 1; i++) {
    const s = Math.min(1, i / NS) * LEN, a = at(s), hi = zHi(s), lo = zLo(s), H = sideOf(s), L = { edge: 11, deep: 26, lean: 0, lobe: 0 }
    for (let j = 0; j <= NZ; j++) {
      // walk across: up the skirt, round the edge, over the top, and down again
      const up = j <= SK + AR, down = j >= NZ - SK - AR, side = down ? 1 : -1, e = down ? H : L, m = up ? j : down ? NZ - j : -1, rim = down ? hi : lo
      let Z: number, o: number, k = 1, drop = 0 // drop: how far down the wall; k: how much of the arches' rise reaches this place
      if (m < 0) { Z = lo + L.edge + ((hi - H.edge - lo - L.edge) * (j - SK - AR)) / (NZ - 2 * (SK + AR)); o = 0 }
      else if (m < SK) { const d = 1 - m / SK; Z = rim + side * e.lean * d; o = -e.edge - e.deep * d * (1 - e.lobe); k = 0; drop = d * e.lobe }
      else { const q = ((m - SK) / AR) * (Math.PI / 2); Z = rim - side * e.edge * (1 - Math.cos(q)); o = -e.edge * (1 - Math.sin(q)); k = smooth(0, 1, (m - SK) / AR) }
      const whole = lift(s, Z), sunk = end(s, Math.min(Z, hi)); o += sunk + (whole - sunk) * k
      const back = 8 * (Math.max(0, arch(s, Z)) / ARCH.h) * smooth(LEN - 40, LEN, s); if (i > NS) o -= 2.4 // the arches' edge leans back; last row: the wall's thickness
      const X = a.x + a.nx * o - a.ny * back, Y = a.y + a.ny * o + a.nx * back
      p.push((X + drop * Math.max(0, -X)) / 1000, (Y - drop * Math.max(2, Y - footY(X))) / 1000, (Z + SIDE) / 1000); uv.push((Z1 - Z) / (Z1 - Z0), 1 - s / LEN)
      if (i <= NS && j < NZ) { const b = i * (NZ + 1) + j; ix.push(b, b + 1, b + NZ + 1, b + 1, b + NZ + 2, b + NZ + 1) }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g
}
/** White sticker on the leaning side wall ahead of the lobe [photo of a right-hand drive car; another engine has none]. */
export function labelGeo(): THREE.BufferGeometry {
  const n = 24, p: number[] = [], uv: number[] = [], ix: number[] = []
  for (let i = 0; i <= n; i++) { const s = 188 + (44 * i) / n, a = at(s), H = sideOf(s); for (const d of [0.12, 0.9]) { const o = -H.edge - H.deep * d; p.push((a.x + a.nx * o) / 1000, (a.y + a.ny * o) / 1000, (zHi(s) + H.lean * d + 0.5 + SIDE) / 1000); uv.push(i / n, d > 0.4 ? 0 : 1) } if (i < n) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g
}
/** Bar code and small print, not meant to be read. */
export function labelMaterial() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d')!; x.fillStyle = '#e9e9e6'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#2b2b2b'
  for (let i = 0, q = 40; q < 400; i++) { const w = 2 + ((i * 7) % 5); x.fillRect(q, 18, w, 58); q += w + 3 + ((i * 11) % 4) } for (let q = 40; q < 400; q += 13) x.fillRect(q, 90, 8, 14)
  x.fillStyle = '#c23a34'; x.fillRect(448, 74, 26, 26); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, side: THREE.DoubleSide })
}
const BADGE = { s: 201.6, z: -6.5, w: 148, h: 18.1 }, WORD = { s: 180, w: 96, h: 10.7 } // [photo]
/** Charcoal plastic, about a sixth as bright as its badge [measured in two clean photos; a third, faded car is lighter], with the dimpled panel and raised lettering drawn into a height map. */
export function coverMaterial(half = false) {
  const W = half ? 1024 : 2048, H = half ? 600 : 1200, c = document.createElement('canvas'); c.width = W; c.height = H
  const x = c.getContext('2d')!, mz = W / (Z1 - Z0), ms = H / LEN
  x.fillStyle = '#808080'; x.fillRect(0, 0, W, H)
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 // repeatable, and free of the streaks a plain stride leaves
  for (let i = 0; i < (half ? 6500 : 26000); i++) { const v = 123 + Math.floor(rnd() * 10); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(rnd() * W, rnd() * H, 3, 3) } // leather-like grain
  const X = (z: number) => (Z1 - z) * mz, { s0, s1 } = PANEL
  const pimple = (x: CanvasRenderingContext2D, u: number, v: number, by: number) => { for (const [k, c] of [[1.1, '#8f8f8f'], [0.8, '#ababab'], [0.45, '#c6c6c6']] as const) { x.fillStyle = c; x.beginPath(); x.ellipse(u, v, k * mz * by, k * 0.85 * ms * by, 0, 0, 7); x.fill() } }
  const dot = half ? document.createElement('canvas') : null // on phones one is drawn four times as large, then stamped
  if (dot) { dot.width = dot.height = Math.ceil(10 * mz); pimple(dot.getContext('2d')!, dot.width / 2, dot.height / 2, 4) }
  for (let r = 0, s = s0 + 1.5; s < s1; s += 2.5, r++) for (let z = Z0; z < Z1; z += 3.1) {
    const zz = z + (r % 2) * 1.55; if (!inPanel(s, zz, 1.2) || (Math.abs(s - WORD.s) < WORD.h / 2 + 1 && Math.abs(zz - BADGE.z) < WORD.w / 2 + 1)) continue
    if (dot) x.drawImage(dot, X(zz) - dot.width / 8, s * ms - dot.height / 8, dot.width / 4, dot.height / 4); else pimple(x, X(zz), s * ms, 1) // small round pimples, 3.1 mm apart [photo]
  }
  // lettering reads from the front of the car; canvas x and y have different scales, so set the type in millimetres
  const cm = document.createElement('canvas'); cm.width = W; cm.height = H; const y = cm.getContext('2d')!; y.fillStyle = '#ffffff'; y.fillRect(0, 0, W, H)
  for (const [k, fill] of [[x, '#ffffff'], [y, '#bfbfbf']] as const) {
    k.save(); k.translate(X(BADGE.z), WORD.s * ms); k.scale(mz, ms); k.font = 'bold 15.4px Rockwell, "Roboto Slab", Georgia, serif'; k.textAlign = 'center'; k.textBaseline = 'middle'
    if (k === x) { k.fillStyle = '#747474'; k.fillRect(-WORD.w / 2 - 1.5, -WORD.h / 2 - 1, WORD.w + 3, WORD.h + 2) } else { k.fillStyle = '#c9c9c9'; k.fillRect(-W, -H, 2 * W, 2 * H) }
    k.fillStyle = fill; k.scale(WORD.w / k.measureText('HONDA').width, 1); k.fillText('HONDA', 0, 0); k.restore() // raised letters in the cover's own colour
  }
  const bump = new THREE.CanvasTexture(c), map = new THREE.CanvasTexture(cm); map.colorSpace = THREE.SRGBColorSpace; bump.anisotropy = map.anisotropy = 8
  return new THREE.MeshStandardMaterial({ color: '#434343', map, bumpMap: bump, bumpScale: 1.3, roughness: 0.36, metalness: 0.05, side: THREE.DoubleSide })
}
/** Bright plate with the i-DSI mark, set into the panel below the lettering. */
export function badgeGeo() {
  const a = at(BADGE.s), s = new THREE.Shape(), w = BADGE.w / 2, h = BADGE.h / 2, r = 4
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h)
  const g = new THREE.ShapeGeometry(s, 6), p = g.attributes.position, u = g.attributes.uv
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / BADGE.w + 0.5, p.getY(i) / BADGE.h + 0.5)
  // text runs towards -z, its top points back up the slope, and it faces along the surface normal
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-a.ny, a.nx, 0), new THREE.Vector3(a.nx, a.ny, 0)).setPosition(a.x + a.nx * (0.9 - SINK), a.y + a.ny * (0.9 - SINK), BADGE.z + SIDE)
  return g.applyMatrix4(m).scale(0.001, 0.001, 0.001)
}
/** Brushed silver plate with the wide i-DSI letters, drawn after a square-on photo of the cover. */
export function badgeMaterial() {
  const W = 1500, H = 270, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!
  const mr = document.createElement('canvas'); mr.width = W; mr.height = H; const q = mr.getContext('2d')!; q.fillStyle = '#005ae6'; q.fillRect(0, 0, W, H) // roughness in green, metalness in blue
  g.fillStyle = '#d3d5d6'; g.fillRect(0, 0, W, H)
  for (let i = 0; i < 1500; i++) { const v = 188 + ((i * 7919) % 58); g.fillStyle = `rgba(${v},${v},${v + 1},0.45)`; g.fillRect((i * 104729) % W - 200, (i * 15485863) % H, 160 + ((i * 31) % 420), 1) }
  g.strokeStyle = '#55585b'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6)
  for (const [k, col] of [[g, '#17191b'], [q, '#00a000']] as const) {
    k.fillStyle = k.strokeStyle = col; const T = 48, B = 222, w = 44
    k.fillRect(110, T, 92, 34); k.fillRect(110, 104, 92, 34); k.fillRect(136, 104, 66, B - 104); k.fillRect(136, B - 34, 100, 34) // i
    k.fillRect(262, 124, 88, 34) // hyphen
    k.lineWidth = w; k.lineJoin = 'round'; const m = w / 2
    k.fillRect(390, T, 74, B - T); k.beginPath(); k.moveTo(464, T + m); k.lineTo(640, T + m); k.quadraticCurveTo(704, T + m, 704, 135); k.quadraticCurveTo(704, B - m, 640, B - m); k.lineTo(464, B - m); k.stroke() // D
    k.beginPath(); k.moveTo(1130, T + m); k.lineTo(850, T + m); k.quadraticCurveTo(812, T + m, 812, 104); k.quadraticCurveTo(812, 135, 850, 135); k.lineTo(1080, 135); k.quadraticCurveTo(1118, 135, 1118, 166); k.quadraticCurveTo(1118, B - m, 1080, B - m); k.lineTo(794, B - m); k.stroke() // S
    k.fillRect(1220, T, 88, B - T) // I
  }
  const t = new THREE.CanvasTexture(c), r = new THREE.CanvasTexture(mr); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.anisotropy = 8
  return new THREE.MeshStandardMaterial({ map: t, roughnessMap: r, metalnessMap: r, roughness: 1, metalness: 1 })
}
