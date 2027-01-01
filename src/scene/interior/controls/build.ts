import * as THREE from 'three'
import { type V3 } from '../../chassis/geo'

const PI = Math.PI
export type V2 = [number, number]
export const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
const pow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e

/** Surface from a function of (u, v), with normals from the function itself so texture seams stay smooth. */
export function grid(nu: number, nv: number, f: (u: number, v: number) => V3, flip = false, uv: (u: number, v: number) => V2 = (u, v) => [u, v]) {
  const p: number[] = [], n: number[] = [], t: number[] = [], idx: number[] = [], e = 1e-3
  const a = new THREE.Vector3(), b = new THREE.Vector3()
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, q = f(u, v), v0 = Math.max(0, v - e), v1 = Math.min(1, v + e)
    const A = f(u + e, v), B = f(u - e, v), C = f(u, v1), D = f(u, v0)
    a.set(A[0] - B[0], A[1] - B[1], A[2] - B[2]); b.set(C[0] - D[0], C[1] - D[1], C[2] - D[2]); a.cross(b).normalize(); if (flip) a.negate()
    p.push(...q); n.push(a.x, a.y, a.z); t.push(...uv(u, v))
    if (i < nu && j < nv) { const k = j * (nu + 1) + i, l = k + nu + 1; if (flip) idx.push(k, l, k + 1, k + 1, l, l + 1); else idx.push(k, k + 1, l, k + 1, l + 1, l) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(idx)
  return g
}
/** Smooth curve through points, sampled evenly and looked up by 0..1. Closed curves accept values outside that range. */
export function curve(pts: V2[], closed = false, tension = 0.5) {
  const c = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(q[0], q[1], 0)), closed, 'catmullrom', tension), N = 240, s = c.getSpacedPoints(N)
  return (u: number): V2 => {
    const x = (closed ? ((u % 1) + 1) % 1 : Math.min(1, Math.max(0, u))) * N, i = Math.min(N - 1, Math.floor(x)), k = x - i
    return [mix(s[i].x, s[i + 1].x, k), mix(s[i].y, s[i + 1].y, k)]
  }
}
/** Closed outline from its right-hand half, given top to bottom. */
export const mirrored = (half: V2[]) => { const inner = half.filter(q => q[0] > 1e-4); return curve([...half.slice().reverse(), ...inner.map(([x, y]) => [-x, y] as V2)], true) }
const along = (p: V2[]) => (v: number): V2 => { const x = Math.min(1, Math.max(0, v)) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(x)), k = x - i; return [mix(p[i][0], p[i + 1][0], k), mix(p[i][1], p[i + 1][1], k)] }
/** Shell with the given outline, easing to an ellipse of size `round` in the middle; `profile` lists [share of the outline, z] from the middle outwards. Outline runs anticlockwise. */
export function dome(outline: (u: number) => V2, profile: V2[], nu = 96, back = false, at: V2 = [0, 0], tile = 1, round?: V2) {
  const pr = along(profile), f = (u: number, v: number): V3 => { const [s, z] = pr(v); let [x, y] = outline(u); if (round) { const a = (u - 0.25) * 2 * PI, k = ss(0.3, 0.99, s); x = mix(round[0] * Math.cos(a), x, k); y = mix(round[1] * Math.sin(a), y, k) } return [at[0] + x * s, at[1] + y * s, z] }
  return grid(nu, (profile.length - 1) * 2, f, !back, (u, v) => { const q = f(u, v); return [q[0] * tile, q[1] * tile] })
}
/** Turned part whose axis runs from a to b; profile is [radius, distance along]. `squash` flattens it across the axis. */
export function turn(profile: V2[], a: V3, b: V3, seg = 20, squash = 1) {
  const g = new THREE.LatheGeometry(profile.map(q => new THREE.Vector2(...q)), seg); g.scale(1, 1, squash)
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)).translate(...a)
}

/** Steering wheel rim: one skin that widens into the stubs of the three spokes, as Honda's drawing and photo show. */
export const RIM = {
  outer: 0.19, // MANUAL: 380 mm outside diameter
  inner: 0.1605, depth: 0.0135, // PHOTO radial width 29-31 mm; depth EST
  stubSide: 0.141, // PHOTO: where the dark covering stops
  /** Top of the dimpled lower spoke: it follows the arc of the airbag cover with a 0.8 mm seam. PHOTO */
  seam: (x: number) => 0.1398 - 0.0128 * Math.min(1, Math.abs(x) / 0.0303) ** 2,
}
export function rimGeo() {
  const f = (u: number, v: number): V3 => {
    const a = u * 2 * PI, c = Math.cos(a), s = Math.sin(a), x = 0.162 * c, y = 0.162 * s
    const side = ss(0.056, 0.03, Math.abs(y - 0.001)), low = y < 0 ? ss(0.062, 0.0385, Math.abs(x)) : 0
    // thumb swells just above the side spokes
    const grip = Math.exp(-(((y - 0.066) / 0.02) ** 2)) * 0.0022
    const ri = RIM.inner - grip - (RIM.inner - RIM.stubSide / Math.max(0.9, Math.abs(c))) * side - (low ? (RIM.inner - RIM.seam(0.131 * c) / Math.max(0.9, -s)) * low : 0)
    const w = (RIM.outer - ri) / 2, q = v * 2 * PI, e = mix(0.94, 0.72, Math.max(side, low)), r = (RIM.outer + ri) / 2 + w * pow(Math.cos(q), e)
    const thin = mix(1, 0.6, ss(RIM.outer - 0.026, RIM.outer - 0.048, r))
    return [r * c, r * s, (RIM.depth + grip * 0.5) * thin * pow(Math.sin(q), e)]
  }
  return grid(224, 22, f, true, (u, v) => [u * 2 * PI * 0.175, v * 0.092])
}
/** Fine cross-hatched dimples moulded into the SE's plastic rim; the leather rim was for the Sport only (brochure). */
export function gripTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64
  const g = c.getContext('2d')!; g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, 64, 64)
  for (const [x, y] of [[16, 16], [48, 48]]) { const r = g.createRadialGradient(x, y, 2, x, y, 15); r.addColorStop(0, '#000'); r.addColorStop(1, '#e8e8e8'); g.fillStyle = r; g.fillRect(x - 16, y - 16, 32, 32) }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(1 / 0.0046); t.anisotropy = 8; return t
}

/** Silver insert between the airbag cover and the rim. Traced from the brochure photo, corrected for the camera angle. */
const IN = curve([[0.0808, 0.0452], [0.0895, 0.026], [0.0932, 0.002], [0.0845, -0.024], [0.0618, -0.0545], [0.0438, -0.0797], [0.0362, -0.1], [0.0344, -0.112]])
const OUT = curve([[0.0822, 0.0462], [0.112, 0.039], [0.1375, 0.0285], [0.1472, 0.006], [0.1455, -0.0235], [0.1235, -0.0285], [0.102, -0.041], [0.0705, -0.0755], [0.0445, -0.1035], [0.037, -0.1118], [0.035, -0.1128]])
export const trimTop = (x: number) => 0.0092 + 0.0016 * ss(0.15, 0.1, Math.abs(x))
/** The same line without its short straight steps, which broke the spokes' reflections into streaks */
const flowing = (f: (u: number) => V2) => {
  const N = 48, s = Array.from({ length: N + 1 }, (_, i) => f(i / N)), beyond = (a: V2, b: V2): V2 => [2 * a[0] - b[0], 2 * a[1] - b[1]], p = [beyond(s[0], s[1]), ...s, beyond(s[N], s[N - 1])]
  return (u: number): V2 => {
    const x = Math.min(1, Math.max(0, u)) * N, i = Math.min(N - 1, Math.floor(x)), t = x - i, w = [(1 - t) ** 3, 3 * t ** 3 - 6 * t * t + 4, -3 * t ** 3 + 3 * t * t + 3 * t + 1, t ** 3]
    return [0, 1].map(k => w.reduce((q, v, n) => q + (v * p[i + n][k]) / 6, 0)) as V2
  }
}
/** One smooth skin: a gentle crown across the spoke and edges rounded over 2 mm. PHOTO for the smooth satin face; EST for the crown (1.2 mm) and the radius. */
export function insert(side: number) {
  const inner = flowing(IN), outer = flowing(OUT), R = 0.0022
  return grid(72, 30, (u, v) => {
    const a = inner(u), b = outer(u), wide = Math.hypot(b[0] - a[0], b[1] - a[1]), edge = Math.min(0.35, 0.002 / Math.max(wide, 1e-6)), h = Math.min(v, 1 - v), q = Math.min(1, Math.max(0, (h - 0.1) / 0.2)) * (PI / 2)
    const s = h < 0.3 ? edge * (1 - Math.cos(q)) : mix(edge, 0.5, (h - 0.3) / 0.2), k = v < 0.5 ? s : 1 - s
    const dz = h < 0.1 ? mix(-0.0125, -R, h / 0.1) : -R * (1 - Math.sin(q)) + 0.0012 * Math.min(1, wide / 0.03) * 4 * k * (1 - k), x = mix(a[0], b[0], k), y = mix(a[1], b[1], k)
    return [side * x, y, trimTop(x) - 0.003 * ss(-0.05, -0.12, y) + dz]
  }, side < 0)
}
/** Lower half retraced from a head-on photo of a 2008 UK 1.4 SE, scaled by the 380 mm rim: the bottom edge is an arc. */
const PAD = mirrored([[0, 0.0572], [0.03, 0.0558], [0.058, 0.0512], [0.0765, 0.0445], [0.0885, 0.0255], [0.0922, 0.002], [0.0835, -0.0235], [0.0605, -0.0545], [0.0425, -0.0795], [0.0335, -0.103], [0.0312, -0.1175], [0.0303, -0.1262], [0.018, -0.1348], [0, -0.139]])
/** Height of the airbag cover. The sideways shift of the badge in the photo puts it about 18 mm in front of the rim's centre. */
export const PAD_Z = 0.0165
export const padGeo = () => dome(PAD, [[0.004, PAD_Z], [0.3, PAD_Z - 0.0005], [0.6, PAD_Z - 0.0022], [0.85, PAD_Z - 0.0052], [0.95, PAD_Z - 0.0078], [0.985, PAD_Z - 0.0105], [0.995, PAD_Z - 0.0145], [0.995, -0.012]], 128, false, [0, 0], 1, [0.075, 0.075])
/** Rear cover from the manual's exploded view: a deep triangular shell with a round opening for the cable reel. */
export const rearGeo = () => dome(mirrored([[0, 0.052], [0.045, 0.05], [0.08, 0.043], [0.112, 0.036], [0.137, 0.026], [0.1435, 0.002], [0.14, -0.024], [0.1205, -0.0262], [0.099, -0.0385], [0.0672, -0.073], [0.042, -0.1015], [0.0325, -0.118], [0.03, -0.131], [0, -0.1375]]), [[0.3, -0.042], [0.45, -0.044], [0.62, -0.041], [0.8, -0.03], [0.93, -0.016], [0.985, -0.005], [1, 0.002], [1, 0.0065]], 112, true)

/** Badge: rounded frame, wider at the top, around the slanted H. 53 x 45 mm in the photo. */
export function badgeGeo() {
  const frame = (k: number) => { const a = 0.0268 - k, b = 0.0225 - k, s = new THREE.Shape(); s.moveTo(-a * 0.72, b); s.quadraticCurveTo(0, b * 1.06, a * 0.72, b); s.quadraticCurveTo(a, b * 0.95, a, b * 0.62); s.quadraticCurveTo(a * 0.96, -b * 0.3, a * 0.86, -b * 0.7); s.quadraticCurveTo(a * 0.8, -b, a * 0.52, -b); s.quadraticCurveTo(0, -b * 1.05, -a * 0.52, -b); s.quadraticCurveTo(-a * 0.8, -b, -a * 0.86, -b * 0.7); s.quadraticCurveTo(-a * 0.96, -b * 0.3, -a, b * 0.62); s.quadraticCurveTo(-a, b * 0.95, -a * 0.72, b); return s }
  const ring = frame(0); ring.holes.push(new THREE.Path(frame(0.0024).getPoints(8)))
  const half: V2[] = [[0.0205, 0.0202], [0.0168, 0.002], [0.0138, -0.0202], [0.0068, -0.0202], [0.0058, -0.0125], [0.003, -0.009]], up: V2[] = [[0.0045, -0.0022], [0.0074, 0.001], [0.0105, 0.0202]]
  const r = [...half, ...half.slice().reverse().map(([x, y]) => [-x, y] as V2)], u = up.slice().reverse().map(([x, y]) => [-x, y] as V2)
  const h = new THREE.Shape([...r, ...u, ...up].map(q => new THREE.Vector2(...q)))
  const o = { depth: 0.0016, bevelSize: 0.0005, bevelThickness: 0.0009, bevelSegments: 2, curveSegments: 8 }
  return { chrome: [new THREE.ExtrudeGeometry(ring, o), new THREE.ExtrudeGeometry(h, o)], back: new THREE.ExtrudeGeometry(frame(0.0012), { depth: 0.0008, bevelEnabled: false }) }
}

/** Column covers. Outline, 12 mm-high parting line and screw holes from the manual's end-on drawing, scaled to about 160 mm wide by the brochure photo. */
export function shroud(upper: boolean) {
  const half: V2[] = upper ? [[0.08, 0.0128], [0.0795, 0.021], [0.068, 0.0335], [0.032, 0.0395], [0, 0.0405]] : [[0.08, 0.0116], [0.08, -0.008], [0.0735, -0.038], [0.061, -0.067], [0.04, -0.082], [0, -0.0855]]
  const o = curve([...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y] as V2)]), pr = along([[0.5, -0.0575], [0.8, -0.0545], [0.93, -0.0545], [0.985, -0.058], [1, -0.066], [0.985, -0.13], [0.93, -0.2], [0.84, -0.27]])
  return grid(44, 14, (u, v) => { const [s, z] = pr(v), [x, y] = o(u); return [x * s, 0.012 + (y - 0.012) * s, z] }, upper)
}

/** Printed legends share one texture, in 256 px cells. */
export function legends() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512
  const g = c.getContext('2d')!; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = 'round'; g.lineJoin = 'round'
  const cell = (i: number, col: string, d: () => void) => { g.save(); g.translate((i % 4) * 256 + 128, Math.floor(i / 4) * 256 + 128); g.fillStyle = g.strokeStyle = col; d(); g.restore() }
  const line = (...p: number[]) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke() }
  const tri = (x: number, y: number, s: number) => { g.beginPath(); g.moveTo(x - 16, y + 12 * s); g.lineTo(x + 16, y + 12 * s); g.lineTo(x, y - 14 * s); g.fill() }
  // embossed in the cover's own colour: a dark lower edge, a faint upper one, then the face
  const emboss = (d: () => void) => { for (const [col, o] of [['#161616', 3], ['#505050', -2.5], ['#303030', 0]] as const) { g.save(); g.translate(0, o); g.fillStyle = g.strokeStyle = col; d(); g.restore() } }
  cell(0, '#303030', () => emboss(() => { g.font = '700 62px Arial'; g.fillText('SRS', 0, -28, 205); g.font = '700 46px Arial'; g.fillText('AIRBAG', 0, 30, 215) }))
  cell(1, '#303030', () => emboss(() => { // horn: a coiled tube opening into a bell
    g.lineWidth = 12; line(-96, -8, 30, -8); g.beginPath(); g.ellipse(-22, 14, 42, 22, 0, 0, 7); g.stroke()
    g.beginPath(); g.moveTo(20, -15); g.quadraticCurveTo(70, -18, 100, -46); g.lineTo(100, 32); g.quadraticCurveTo(70, 2, 20, -1); g.fill() }))
  cell(2, '#e4e7ea', () => { tri(0, -96, 1); tri(0, 96, -1); g.font = '700 23px Arial'; g.fillText('VOL', 0, 0) })
  cell(3, '#e4e7ea', () => { g.font = '700 60px Arial'; g.fillText('MODE', 0, 4) })
  cell(4, '#e4e7ea', () => { g.font = '700 40px Arial'; g.fillText('+', 0, -92); g.fillText('–', 0, 92); g.font = '700 30px Arial'; g.fillText('CH', 0, 0) })
  cell(5, '#202020', () => { g.lineWidth = 9; line(-56, -44, -56, 44); line(0, -44, 0, 44); line(56, -44, 56, 44); line(-56, 0, 56, 0); g.font = '700 38px Arial'; [['1', -56, -76], ['2', -56, 78], ['3', 0, -76], ['4', 0, 78], ['5', 56, -76], ['R', 56, 78]].forEach(([t, x, y]) => g.fillText(t as string, x as number, y as number)) })
  cell(6, '#eceff1', () => { // lights: side lamps, headlamps, main beam
    g.lineWidth = 6; g.font = '700 26px Arial'; g.fillText('OFF', -92, 0); g.beginPath(); g.arc(-30, 0, 9, 0, 7); g.stroke(); for (const a of [0.6, 0, -0.6]) line(-30 + 15 * Math.cos(a), 15 * Math.sin(a), -30 + 26 * Math.cos(a), 26 * Math.sin(a))
    g.beginPath(); g.arc(34, 0, 17, -PI / 2, PI / 2); g.closePath(); g.stroke(); for (const y of [-14, 0, 14]) line(24, y, 6, y + 5); line(78, -22, 78, 22); line(92, -12, 112, -12); line(92, 6, 112, 6) })
  cell(7, '#eceff1', () => { // PHOTO: windscreen wiper with its five settings round the lever, then the rear one on either side of the joint
    const screen = (x: number, y: number) => { g.lineWidth = 2.5; line(x - 12, y + 7, x - 8, y - 6, x + 8, y - 6, x + 12, y + 7, x - 12, y + 7); g.setLineDash([2, 3]); line(x, y - 12, x, y + 3); g.setLineDash([]) }
    g.font = '700 15px Arial'; g.textAlign = 'left'; screen(-108, -28); ['MIST', 'OFF', 'INT', 'LO', 'HI'].forEach((t, i) => { g.fillText(t, -72, -34 + i * 18); g.lineWidth = 2; line(-96, -8 + i * 5, -78, -34 + i * 18) })
    screen(-10, -38); g.fillText('REAR', -28, -18); screen(34, -38); g.fillText('OFF', 20, -18); g.fillText('ON', 20, 2); screen(34, 24) })
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
/** A rectangle showing the middle of one legend cell, cropped to its own proportions. */
export function legend(i: number, w: number, h: number) {
  const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv, m = Math.max(w, h), a = w / m, b = h / m
  for (let k = 0; k < 4; k++) uv.setXY(k, ((i % 4) + 0.5 + (uv.getX(k) - 0.5) * a) / 4, 1 - (Math.floor(i / 4) + 0.5 - (uv.getY(k) - 0.5) * b) / 2)
  return g
}
