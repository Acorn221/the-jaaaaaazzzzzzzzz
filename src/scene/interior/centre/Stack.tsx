import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { use, useRef } from 'react'
import { built } from '../../../perf/build'
import * as THREE from 'three'
import { sideOn } from '../../body/lamps/side'
import { useUI } from '../../../store'
import { bevelled, merge, rbox } from '../../chassis/geo'
import { M } from '../../mats'
import { heat, press, radio, reading, runScan, turnVolume, useDrag, type Key } from './controls'
import { grid } from '../dash/build'
import { PANEL, SLAT_FORM, DEEP } from '../dash/plastic'
import { canvas, crown, icon, patch, segText, turned } from './draw'

/**
 * Centre stack of the UK 1.4 SE facelift: vents, hazard switch, integrated CD radio and manual heater controls.
 * PHOTO = Honda UK 2006 catalogue p.41 radio close-up, straightened to a front view by fitting its level lines and round dial (residuals under 1 mm).
 * Legends come from that photo and an owner's photos of the same unit. DERIVED = overall scale, from the CD slot having to pass a 120 mm disc.
 * PHOTO08 = owner's photos of a 2008 UK 1.4 SE: legends, olive display with the lights off, satin finish, heater symbols and grips.
 * Group axes: x right, y up, z out of the panel; the panel surface is z = FACE_Z.
 */
const PI = Math.PI
export const FACE_Z = 0.037
const U = 0.00108, Y0 = 0.098 // DERIVED: one unit of the straightened photo, and where its CD slot sits
const X = (u: number) => u * U, Y = (v: number) => Y0 - v * U
const DU = 71.5, DV = 54, DK = 1.06 // PHOTO08: dial centre, and its size against the first (blurred) measurement
const DIAL = { x: X(DU), y: Y(DV), r: 41.5 * DK * U }, P0 = -89.1, PV = 56.4 // PHOTO08: first preset key and the row's centre line
const BOX: [number, number, number, number] = [-0.125, -0.0145, 0.125, 0.1105], PXM = 8192 // radio print, px per metre
const HBOX: [number, number, number, number] = [-0.125, -0.142, 0.125, -0.017], HPX = 6144
export const HEAT_Y = -0.0345, KNOB_Y = -0.0985, KNOB_X = 0.0695 // PHOTO: straightened 2005 brochure p.9 photo; pitch and radius from the front-on p.18 photo
/** PHOTO08 (camera solved from the radio): the rings stand about 45 mm behind the panel's face; 35-65 mm fits, depending on their true spacing. */
const SET_BACK = 0.0165, KS = 1 /* PHOTO08: dial faces on the anchor, measured from two photos */, KR = 0.032, VENT_Y = 0.155
const INK = '#262626'

const path = (pts: THREE.Vector2[]) => new THREE.Shape(pts)
function rr(x0: number, y0: number, x1: number, y1: number, r: number, into: THREE.Path = new THREE.Shape()) {
  into.moveTo(x0 + r, y0); into.lineTo(x1 - r, y0); into.absarc(x1 - r, y0 + r, r, -PI / 2, 0, false); into.lineTo(x1, y1 - r); into.absarc(x1 - r, y1 - r, r, 0, PI / 2, false)
  into.lineTo(x0 + r, y1); into.absarc(x0 + r, y1 - r, r, PI / 2, PI, false); into.lineTo(x0, y0 + r); into.absarc(x0 + r, y0 + r, r, PI, 1.5 * PI, false); return into
}
const ext = (s: THREE.Shape, z0: number, z1: number, b: number, seg = 3) => new THREE.ExtrudeGeometry(s, { depth: z1 - z0 - b, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: seg, curveSegments: 20 }).translate(0, 0, z0)

/** `glow` prints only the lettering, as the mask for the night illumination. */
function radioPrint(glow = false) {
  const w = glow ? 1024 : 2048, h = w / 2
  return canvas(w, h, g => {
    const INK = glow ? '#ffffff' : '#2e2d2d', S = glow ? PXM / 2 : PXM, px = (u: number) => (X(u) - BOX[0]) * S, py = (v: number) => (BOX[3] - Y(v)) * S, un = U * S
    if (glow) { g.fillStyle = '#000'; g.fillRect(0, 0, w, h) }
    g.fillStyle = g.strokeStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'
    const txt = (t: string, u: number, v: number, size: number, weight = 500, font = 'Arial') => { g.font = `${weight} ${size * un}px ${font}`; g.fillText(t, px(u), py(v)) }
    const tri = (u: number, v: number, s: number, up: number) => { g.beginPath(); g.moveTo(px(u), py(v - up * s * 0.55)); g.lineTo(px(u - s * 0.62), py(v + up * s * 0.5)); g.lineTo(px(u + s * 0.62), py(v + up * s * 0.5)); g.fill() }
    const cut = (x0: number, y0: number, x1: number, y1: number) => { if (glow) return; g.lineWidth = un * 0.55; g.strokeStyle = '#404040'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.lineWidth = un * 0.28; g.strokeStyle = '#eef1f2'; const n = Math.hypot(x1 - x0, y1 - y0), a = ((y1 - y0) / n) * un * 0.45, b = (-(x1 - x0) / n) * un * 0.45; g.beginPath(); g.moveTo(x0 + a, y0 + b); g.lineTo(x1 + a, y1 + b); g.stroke() }
    // CD bar: eject and load on the left, SCAN/RPT and A.SEL/RDM on the right
    for (const u of [-87, 62, 84]) cut(px(u), py(-6), px(u), py(6))
    tri(-96.5, -1.6, 3.6, 1); g.fillRect(px(-98.7), py(1), 4.4 * un, 0.9 * un)
    if (!glow) { g.beginPath(); g.roundRect(px(-81.4), py(1.9), 3.8 * un, 2 * un, un); g.fill(); g.fillStyle = '#8d8d8b'; txt('disc', -79.5, -2.2, 4.2, 700); txt('DIGITAL AUDIO', -79.5, 0.5, 1.2) }
    g.fillStyle = INK
    txt('SCAN', 73, -2.1, 4.3); txt('RPT', 73, 2, 4.3); txt('A.SEL', 95, -2.1, 4.3); txt('RDM', 95, 2, 4.3)
    // logo between the display and the dial, and the clock-setting legends moulded into the panel
    if (!glow) { g.fillStyle = '#75828d'; txt('cd R·D·S', 30, 14.5, 3.7, 700, 'Arial'); g.fillStyle = '#1b1b1b'; txt('H', -30, 69.4, 2.4); txt('M', -10.4, 69.4, 2.4); txt('R', 9.6, 69.4, 2.4); txt('CLOCK', 109.4, 89, 3) }
    g.fillStyle = INK
    // presets
    // the preset keys turn under halfway down
    if (!glow) for (let i = 0; i < 6; i++) { const f = g.createLinearGradient(0, py(PV + 0.2), 0, py(PV + 2.6)); f.addColorStop(0, 'rgba(40,48,52,0)'); f.addColorStop(1, 'rgba(40,48,52,0.42)'); g.fillStyle = f; g.fillRect(px(P0 + i * 19.5 - 9.3), py(PV + 0.2), 18.6 * un, 5.2 * un) }
    g.fillStyle = INK
    const names = ['', 'NR', '', '', 'DISC−', 'DISC+']
    for (let i = 0; i < 6; i++) { const u = P0 + i * 19.5; txt(String(i + 1), u, PV - 2.6, 4.7); txt(names[i], u, PV + 2.7, 3.7) }
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(px(P0 + s * 2.6), py(PV + 2.9)); g.lineTo(px(P0 + s * 0.5), py(PV + 1.6)); g.lineTo(px(P0 + s * 0.5), py(PV + 4.2)); g.fill() }
    // rocker pods
    tri(-54, 76.9, 2.6, 1); txt('TUNE', -54, 82.5, 4.6); tri(-54, 88, 2.6, -1)
    tri(13.2, 75.6, 2.6, 1); txt('SEEK', 13.2, 80.4, 4.3); txt('SKIP', 13.2, 84.7, 4.3); tri(13.2, 89.2, 2.6, -1)
    // shade under the knob and in the two grooves of the dial
    if (!glow) {
    const sh = g.createRadialGradient(px(DU - 1.4), py(DV + 1.9), 15 * un, px(DU - 1.4), py(DV + 1.9), 25 * un); sh.addColorStop(0, 'rgba(18,24,26,0.75)'); sh.addColorStop(1, 'rgba(18,24,26,0)'); g.fillStyle = sh; g.beginPath(); g.arc(px(DU), py(DV), 24.6 * DK * un, 0, 7); g.fill()
    for (const [r, lw, c] of [[25.4, 0.7, '#393939'], [26.2, 0.35, '#e6e9ea'], [36.9, 0.5, '#383838']] as const) { g.strokeStyle = c; g.lineWidth = lw * un; g.beginPath(); g.arc(px(DU), py(DV), r * DK * un, 0, 7); g.stroke() }
    }
    g.fillStyle = INK
    // source dial: five keys split at 94 degrees + 72 n
    const cx = px(DU), cy = py(DV), P = (a: number, r: number): [number, number] => [cx + Math.cos((a * PI) / 180) * r * DK * un, cy - Math.sin((a * PI) / 180) * r * DK * un]
    for (let i = 0; i < 5; i++) for (const d of [-1.6, 1.6]) cut(...P(94 + i * 72 + (d * 26) / 25, 25.6), ...P(94 + i * 72 + (d * 26) / 37, 37.2))
    g.fillStyle = INK
    const at = (t: string, a: number, r: number, dx: number, dy: number, s = 3.8) => { const [x, y] = P(a, r); g.font = `500 ${s * un}px Arial`; g.fillText(t, x + dx * un, y + dy * un) }
    // PHOTO08: UK cars carry FM/AM and TA on the display side, a mirror image of the left-hand-drive unit
    at('FM', 130, 31, 3.2, -1.9, 4.6); at('AM', 130, 31, -3, 1.9, 4.6); at('CD', 58, 31, -2.8, -1.9, 4.6); at('AUX', 58, 31, 2.6, 1.9, 4.6)
    at('TA', 192, 31.2, 0, 0, 4.4); at('PTY', 274, 31, 0, -2.3, 5); at('NEWS', 274, 31, 0, 2.3, 5)
    { // sound key: note, stroke, loudspeaker
      const [x, y] = P(-14, 30.4), q = (dx: number, dy: number): [number, number] => [x + dx * 0.86 * un, y + dy * 0.86 * un]
      g.strokeStyle = INK; g.lineWidth = 0.42 * un; g.beginPath(); g.moveTo(...q(-3.6, 1.6)); g.lineTo(...q(-3.6, -1.9)); g.lineTo(...q(-1.7, -0.4)); g.lineTo(...q(-3.6, 0.2)); g.moveTo(...q(-1, 2)); g.lineTo(...q(0.4, -2)); g.moveTo(...q(1.2, -0.8)); g.lineTo(...q(2.2, -0.8)); g.lineTo(...q(4, -2)); g.lineTo(...q(4, 2)); g.lineTo(...q(2.2, 0.8)); g.lineTo(...q(1.2, 0.8)); g.closePath(); g.moveTo(...q(2.2, -0.8)); g.lineTo(...q(2.2, 0.8)); g.stroke()
      g.beginPath(); g.ellipse(...q(-4.1, 1.6), 0.7 * un, 0.5 * un, 0, 0, 7); g.fill()
    }
    if (!glow) for (let i = 0; i < 5; i++) { const a = 130 - i * 72; g.lineWidth = 0.4 * un; g.beginPath(); g.arc(cx, cy, 35.2 * DK * un, (-(a + 24) * PI) / 180, (-(a - 24) * PI) / 180); g.stroke() }
    at('VOL', 94, 21.6, 1.6, 0, 3); { const [x, y] = P(94, 21.6); g.lineWidth = 0.5 * un; g.strokeStyle = INK; g.beginPath(); g.arc(x - 3.6 * un, y, 1.1 * un, -1.1, 4.2); g.moveTo(x - 3.6 * un, y - 1.7 * un); g.lineTo(x - 3.6 * un, y - 0.2 * un); g.stroke() }
  })
}

/** Radio display: clock box and station name. PHOTO08: olive behind black segments with the lights off; Honda's brochures show it orange, taken here as lit. */
function radioLcd() {
  const map = canvas(1024, 246, () => {}), g = (map.image as HTMLCanvasElement).getContext('2d')!
  let last = ''
  return {
    map,
    draw(lit: boolean) {
      const d = new Date(), t = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`.padStart(5, ' ')
      const text = radio.on ? reading() : '', key = `${t}|${lit}|${text}|${radio.ta}|${radio.news}|${radio.scan}|${radio.on}`
      if (key === last) return; last = key
      const k = 1024 / 116.5, x = (u: number) => (u + 98) * k, y = (v: number) => (v - 19.7) * k
      const f = lit ? g.createLinearGradient(0, 0, 1024, 0) : g.createLinearGradient(0, 0, 0, 246)
      for (const [at, c] of lit ? [[0, '#e0701a'], [0.3, '#d8842e'], [1, '#c88a40']] as const : [[0, '#5d5a3c'], [0.22, '#929364'], [1, '#a3a576']] as const) f.addColorStop(at, c)
      g.fillStyle = f; g.fillRect(0, 0, 1024, 246); g.strokeStyle = g.fillStyle = lit ? '#2a1204' : '#17170f'; g.textAlign = 'left'
      g.font = `500 ${2.6 * k}px Arial`; g.fillText('CLOCK', x(-94), y(23.6))
      g.lineWidth = 3.2; g.beginPath(); g.moveTo(x(-84), y(22.4)); g.lineTo(x(-51.6), y(22.4)); g.quadraticCurveTo(x(-50.5), y(22.4), x(-50.5), y(23.5)); g.lineTo(x(-50.5), y(31.2)); g.quadraticCurveTo(x(-50.5), y(32.3), x(-51.6), y(32.3)); g.lineTo(x(-86.9), y(32.3)); g.quadraticCurveTo(x(-88), y(32.3), x(-88), y(31.2)); g.lineTo(x(-88), y(25)); g.stroke()
      segText(g, t, x(-83), y(23.8), 4.1 * k, 7 * k, 7 * k, 7); segText(g, text, x(text.length > 6 ? -80 : -66.5), y(35), 7.2 * k, 9 * k, 10.7 * k, 9.5)
      g.font = `600 ${3.6 * k}px Arial`; if (radio.on) { g.fillText('TP', x(3), y(31)); if (radio.ta) g.fillText('TA', x(10), y(31)); g.font = `600 ${3 * k}px Arial`; if (radio.news) g.fillText('NEWS', x(-24), y(31)); if (radio.scan) g.fillText('SCAN', x(-42), y(31)) } map.needsUpdate = true
    },
  }
}

/** Heater legends, white on dark panel and dark on the silver rings. */
function heaterPrint() {
  return canvas(1536, 768, g => {
    const px = (x: number) => (x - HBOX[0]) * HPX, py = (y: number) => (HBOX[3] - y) * HPX, m = HPX
    const pale = '#d9dcde', fine = '#7d8082'
    icon(g, 'mirrorDemist', px(-0.0998), py(HEAT_Y), 0.0135 * m, pale); icon(g, 'carLoop', px(-0.0632), py(HEAT_Y), 0.0125 * m, pale); icon(g, 'carFresh', px(0.0525), py(HEAT_Y), 0.0125 * m, pale)
    // fine D-shaped outlines round the two cars
    g.strokeStyle = fine; g.lineWidth = 2; for (const [x, d] of [[-0.0632, -1], [0.0525, 1]] as const) { const a = px(x - d * 0.0078), b = px(x), t = py(HEAT_Y + 0.0078), q = py(HEAT_Y - 0.0078); g.beginPath(); g.moveTo(a, t); g.lineTo(b, t); g.arc(b, (t + q) / 2, (q - t) / 2, -PI / 2, PI / 2, d < 0); g.lineTo(a, q); g.closePath(); g.stroke() }
    g.fillStyle = pale; g.font = `italic 700 ${0.0064 * m}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('A/C', px(0.0895), py(HEAT_Y))
    const at = (i: number, a: number, r = 0.0262): [number, number] => [px((i - 1) * KNOB_X) + Math.cos((a * PI) / 180) * r * m, py(KNOB_Y) - Math.sin((a * PI) / 180) * r * m]
    MODES.forEach(([n, a]) => icon(g, n, ...at(0, a), (n === 'blowScreen' ? 0.0092 : 0.0082) * m, INK))
    { const [x, y] = at(0, 0, 0.0257); g.fillStyle = INK; g.font = `600 ${0.0021 * m}px Arial`; g.fillText('USE', x, y - 0.003 * m); g.fillText('WITH', x, y - 0.0009 * m); icon(g, 'carFresh', x, y + 0.0021 * m, 0.0062 * m, INK); g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.arc(px(-KNOB_X), py(KNOB_Y), 0.0296 * m, -0.38, 0.38); g.stroke() }
    icon(g, 'fan', ...at(1, 178), 0.0078 * m, INK); g.fillStyle = INK
    FAN.forEach(([t, a]) => { g.font = `500 ${(t === 'OFF' ? 0.0046 : 0.0068) * m}px Arial`; g.fillText(t, ...at(1, a)) })
    // cold and hot bands (PHOTO08): full width at the ends, two tapering lanes between
    const [cx, cy] = [px(KNOB_X), py(KNOB_Y)], arc = (a: number, r0: number, r1: number, c: string) => { g.strokeStyle = c; g.lineWidth = (r1 - r0) * m; g.beginPath(); g.arc(cx, cy, ((r0 + r1) / 2) * m, (-a * PI) / 180, (-(a - 1.5) * PI) / 180); g.stroke() }
    for (let a = 208; a > -33; a -= 1) {
      if (a > 181) arc(a, 0.0246, 0.0283, '#1d86cf'); else if (a < -1) arc(a, 0.0246, 0.0283, '#d5213f')
      else { const split = 0.0253 + (0.0024 * (181 - a)) / 182; arc(a, split + 0.0002, 0.0283, '#1d86cf'); arc(a, 0.0246, split - 0.0002, '#d5213f') }
    }
  })
}
const MODES: [string, number][] = [['blowFace', 210], ['blowBoth', 151], ['blowFoot', 92], ['blowScreen', 32], ['screen', -35]] // PHOTO08
const FAN: [string, number][] = [['OFF', 148], ['1', 118], ['2', 88], ['3', 58], ['4', 27]] // PHOTO08

const tint = (g: THREE.BufferGeometry, c: string) => { const q = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([q.r, q.g, q.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g }
/** Several colours of one plastic in a single geometry, so they cost one draw call. */
function tinted(raw: [THREE.BufferGeometry, string][]) {
  const list = raw.map(([p, c]) => [merge([p]), c] as const) // merging may split shared corners, so count them afterwards
  const g = merge(list.map(l => l[0])), c = new Float32Array(g.attributes.position.count * 3), q = new THREE.Color(); let i = 0
  for (const [p, h] of list) { q.set(h); for (let k = 0; k < p.attributes.position.count; k++) c.set([q.r, q.g, q.b], 3 * i++) }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g
}
/** Shapes, for perf/pageBuilders.ts */
export function build() {
  const z = FACE_Z
  // ---- radio, silver parts
  const bar = rr(X(-107.5), Y(6), X(107.5), Y(-6), 5.7 * U) as THREE.Shape; bar.holes.push(rr(X(-72), Y(4.6), X(51), Y(-4.6), 0.6 * U, new THREE.Path()))
  const cr = DIAL.r / U, bodyPts: THREE.Vector2[] = [], V = (u: number, v: number) => bodyPts.push(new THREE.Vector2(X(u), Y(v)))
  const corner = (u: number, v: number, r: number, a0: number) => { for (let i = 0; i <= 6; i++) { const a = a0 + (i / 6) * (PI / 2); V(u + Math.cos(a) * r, v - Math.sin(a) * r) } }
  corner(-107 + 2.5, 10.3 + 2.5, 2.5, PI / 2); corner(-107 + 3.5, 66.5 - 3.5, 3.5, PI)
  const a0 = Math.asin((DV - 66.5) / cr); V(DU + Math.cos(PI - a0) * cr - 4, 66.5) // run into the dial underneath
  for (let i = 0; i <= 60; i++) { const a = PI - a0 + (i / 60) * (PI * 1.5 + a0 * 1 + 0.02); V(DU + Math.cos(a) * (cr - 0.6), DV - Math.sin(a) * (cr - 0.6)) }
  V(63, 10.3)
  const body = path(bodyPts); body.holes.push(rr(X(-100), Y(48), X(20.6), Y(14.4), 1.6 * U, new THREE.Path())); body.holes.push(rr(X(-99.9), Y(62.6), X(18.7), Y(50.1), 0.8 * U, new THREE.Path()))
  const lz = 0.0046 // PHOTO/EST: how far the source dial stands out
  const dial = turned([[0.001, lz - 0.0016], [23.6 * DK * U, lz - 0.0012], [24.8 * DK * U, lz - 0.0006], [25.2 * DK * U, lz - 0.0016], [25.8 * DK * U, lz - 0.0016], [26.3 * DK * U, lz - 0.0006], [27 * DK * U, lz - 0.0003], [32 * DK * U, lz + 0.0004], [36.6 * DK * U, lz + 0.0014], [37.2 * DK * U, lz + 0.0006], [37.4 * DK * U, lz - 0.0006], [38 * DK * U, lz - 0.0006], [38.3 * DK * U, lz + 0.0012], [39.2 * DK * U, lz + 0.0021], [40.3 * DK * U, lz + 0.0018], [41.2 * DK * U, lz + 0.0004], [41.5 * DK * U, -0.001]], 96).translate(DIAL.x, DIAL.y, z)
  const keys = Array.from({ length: 6 }, (_, i) => rbox(19.1 * U, 12 * U, 0.005, 0.0011).translate(X(P0 + i * 19.5), Y(PV), z + 0.0008))
  const pod = (u: number, w: number) => { const s = rr(X(u - w / 2), Y(92.3), X(u + w / 2), Y(72.8), 9.7 * U) as THREE.Shape, k = u < -30 ? -79.8 : -9.6, kw = 33; s.holes.push(rr(X(k - kw / 2), Y(88.4), X(k + kw / 2), Y(76.6), 5.85 * U, new THREE.Path())); return ext(s, z - 0.001, z + 0.0032, 0.0014) }
  const key = (u: number) => { const s = rr(X(u - 15), Y(87.3), X(u + 15), Y(77.7), 4.75 * U) as THREE.Shape; s.holes.push(rr(X(u - 10), Y(83.4), X(u + 10), Y(81.9), 0.7 * U, new THREE.Path())); return ext(s, z - 0.001, z + 0.0052, 0.0022, 4) }
  const silver = crown(merge([ext(bar, z - 0.001, z + 0.0026, 0.0009), ext(body, z - 0.001, z + 0.0032, 0.0009), dial, ...keys, pod(-71.6, 59), pod(-3.9, 58.6)]), 0, Y(45), 3.2), rockers = merge([key(-79.8), key(-9.6)])
  const KT = 0.0225, cap = turned([[0, KT - 0.0008], [10 * U, KT - 0.0008], [10.9 * U, KT], [14.6 * U, KT - 0.0001], [16 * U, KT - 0.0012], [16.5 * U, KT - 0.003]], 72) // PHOTO08: shallow dish in the cap; height EST
  // PHOTO08: fine diamond knurling all round the dark side
  const teeth = Array.from({ length: 6 * 80 }, (_, i) => { const row = Math.floor(i / 80); return new THREE.ConeGeometry(0.00092, 0.0008, 4, 1, true).rotateZ(-PI / 2).translate((17.15 + row * 0.26) * U, 0, KT - 0.0045 - row * 0.0022).rotateZ((((i % 80) + (row % 2) / 2) / 80) * 2 * PI) })
  const side = merge([turned([[16.5 * U, KT - 0.0029], [16.9 * U, KT - 0.0033], [18.4 * U, 0.003]], 72), ...teeth])
  const dots = merge(Array.from({ length: 12 }, (_, i) => new THREE.CircleGeometry(0.85 * U, 12).translate(0, 13 * U, KT + 0.0001).rotateZ((i / 12) * 2 * PI)))
  const black = merge([
    new THREE.CircleGeometry(1.7 * U, 3).rotateZ(PI / 2).translate(X(-10.5), Y(2.2), z + 0.0011), new THREE.PlaneGeometry(125 * U, 9 * U).translate(X(-10.5), Y(0), z + 0.0003), new THREE.PlaneGeometry(120 * U, 14 * U).translate(X(-40.6), Y(PV), z + 0.0003), new THREE.PlaneGeometry(36 * U, 13 * U).translate(X(-79.8), Y(82.5), z + 0.0003), new THREE.PlaneGeometry(36 * U, 13 * U).translate(X(-9.6), Y(82.5), z + 0.0003)])
  const lip = merge([new THREE.PlaneGeometry(122 * U, 34 * U).translate(X(-39.7), Y(31.2), z + 0.0003), new THREE.PlaneGeometry(122.4 * U, 6.8 * U).rotateX(0.3).translate(X(-10.5), Y(-1.1), z + 0.0014)]) // sloped upper lip of the CD slot
  const radioDecal = merge([patch(X(-107.5), Y(6), X(-72.2), Y(-6), z + 0.00266, BOX), patch(X(51.2), Y(6), X(107.5), Y(-6), z + 0.00266, BOX), patch(X(21.4), Y(18), X(38.6), Y(11.2), z + 0.00326, BOX), patch(X(-99.5), Y(62.2), X(18.3), Y(50.8), z + 0.00336, BOX),
    patch(X(-34), Y(71), X(14), Y(67.6), z + 0.0004, BOX), patch(X(102.8), Y(91), X(115.6), Y(87), z + 0.0004, BOX),
    patch(X(-63), Y(92), X(-42), Y(73), z + 0.00326, BOX), patch(X(7), Y(92), X(25), Y(73), z + 0.00326, BOX),
    (() => { const g = new THREE.RingGeometry(18.4 * U, 37.2 * DK * U, 96, 1).translate(DIAL.x, DIAL.y, z + lz + 0.0016), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - BOX[0]) / 0.25, (p.getY(i) - BOX[1]) / 0.125); return g })()])
  const knob = tinted([[cap, '#c2c2bf'], [side, '#575757'], [dots, '#0c0c0c']])
  // ---- vents: five curved slats each (PHOTO; barrel shape from the MANUAL vent drawing)
  const VW = 0.078, VH = 0.047 /* PHOTO08 */, bulge = (y: number) => 0.008 * (1 - (y / (VH / 2 + 0.006)) ** 2)
  /** A strip following the barrel, `w` wide. */
  const strip = (cx: number, w: number, h: number, back: number, set = 0) => {
    const p: [number, number][] = [[-h / 2, back]]; for (let i = 16; i >= 0; i--) { const y = (0.5 - i / 16) * h; p.push([y, bulge(y) + set]) } p.push([h / 2, back])
    const g = bevelled(p.reverse(), w, 0.0009); return g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0))).translate(cx - w / 2, 0, 0)
  }
  /** End cap beyond the slats: its outer edge bows out like a D and rolls back into the panel. PHOTO */
  const endCap = (x0: number, s: number) => { const H = VH + 0.005, rows = Array.from({ length: 17 }, (_, i) => { const y = (0.5 - i / 16) * H, w = 0.0035 + 0.0105 * Math.sqrt(Math.max(0, 1 - (2.02 * y / H) ** 2 * 0.98)); return [0, 0.35, 0.62, 0.82, 0.95, 1].map((t, k) => [x0 + s * w * t, y, bulge(y) - 0.013 * (k === 5 ? 1 : 1 - Math.sqrt(1 - (t * 0.97) ** 2))] as [number, number, number]) }); return grid(rows, s > 0) }
  const vent = (cx: number) => merge([
    // a front edge and the blade behind it, so that the shade below can fall between them
    ...Array.from({ length: 12 }, (_, k) => { const y = VH / 2 - 0.0052 - (k >> 1) * 0.0073, front = k % 2; return rbox(VW - 0.004, front ? 0.0022 : 0.002, front ? 0.0034 : 0.0136, front ? 0.0008 : 0.0004, front ? undefined : 1).translate(0, 0, front ? 0.0068 : -0.0017).rotateX(0.32 + y * 6).translate(cx, y, bulge(y) - 0.0075) }),
    ...[-1, 1].map(s => strip(cx + (s * VW) / 2, 0.0034, VH, -0.018)), ...[-1, 1].map(s => rbox(VW + 0.003, 0.003, 0.02, 0.0012).translate(cx, (s * VH) / 2, -0.0082)),
  ])
  const vents = merge([vent(-0.0575), vent(0.0225)]), cheeks = merge([...[-0.0575, 0.0225].map(x => rbox(0.03, 0.0088, 0.007, 0.002).translate(x, 0, 0.0065)), endCap(-0.0965, -1), endCap(0.0885, 1)])
  // the housing shades the slats: only their front 5 mm catch the light. PHOTO for the look, black gaps between pale edges
  { const p = vents.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.max(0, (p.getZ(i) - bulge(p.getY(i)) + 0.0055) / 0.0055)); c.fill(0.05 + 0.95 * t * t, i * 3, i * 3 + 3) } vents.setAttribute('color', new THREE.BufferAttribute(c, 3)) }
  const vanes = merge([-0.0575, 0.0225].flatMap(cx => [new THREE.PlaneGeometry(VW, VH).translate(cx, 0, -0.015)]))
  const haz = rbox(0.0245, 0.043, 0.012, 0.0022), hp = haz.attributes.position; for (let i = 0; i < hp.count; i++) if (hp.getZ(i) > 0) hp.setZ(i, hp.getZ(i) + bulge(hp.getY(i)) - 0.004); haz.computeVertexNormals()
  // PHOTO08: three short rows of raised dots above and below the triangle
  const bumps = merge([-1, 1].flatMap(s => Array.from({ length: 18 }, (_, i) => { const y = s * 0.0135 + (Math.floor(i / 6) - 1) * 0.0021; return new THREE.SphereGeometry(0.00052, 6, 4).translate(((i % 6) - 2.5) * 0.0021, y, 0.0061 + bulge(y) - 0.004) })))
  const tri = (r: number, t: number) => new THREE.TorusGeometry(r, t, 6, 3).rotateZ(PI / 2)
  // ---- heater
  const frame = rr(-0.119, HEAT_Y - 0.0142, 0.109, HEAT_Y + 0.0142, 0.0065) as THREE.Shape; frame.holes.push(rr(-0.1168, HEAT_Y - 0.012, 0.1068, HEAT_Y + 0.012, 0.0048, new THREE.Path()))
  const btn = (x: number, w: number) => rbox(w, 0.0205, 0.006, 0.0018).translate(x, HEAT_Y, z + 0.0008)
  const slotS = rr(-0.049, HEAT_Y - 0.0102, 0.0415, HEAT_Y + 0.0102, 0.003) as THREE.Shape; slotS.holes.push(rr(-0.047, HEAT_Y - 0.0084, 0.0395, HEAT_Y + 0.0084, 0.002, new THREE.Path()))
  const pods = [-1, 0, 1].map(i => turned([[KR + 0.0005, 0.017], [KR + 0.002, 0.0185], [KR + 0.0032, 0.0175], [KR + 0.0042, 0.012], [KR + 0.005, -0.03]], 64).translate(i * KNOB_X, KNOB_Y, z))
  const heatDark = new THREE.PlaneGeometry(0.225, 0.026).translate(-0.005, HEAT_Y, z + 0.0004), knobDark = merge([...[-1, 0, 1].map(i => turned([[0, 0.0095], [0.0198, 0.0095], [0.0204, 0.0165]], 48).translate(i * KNOB_X, KNOB_Y, z))])
  const heatPanel = tinted([[heatDark, '#0c0c0c'], [merge([ext(frame, z - 0.009, z + 0.0016, 0.0008), btn(-0.0965, 0.036), btn(0.0865, 0.036), ext(slotS, z, z + 0.0018, 0.0006)]), '#232323']])
  const rings = merge([-1, 0, 1].map(i => crown(turned([[0.0204, 0.0166], [0.0209, 0.0174], [KR - 0.0016, 0.0174], [KR - 0.0003, 0.0166], [KR, 0.014]], 80), 0, 0, 9).translate(i * KNOB_X, KNOB_Y, z)))
  const heatDecal = merge([patch(-0.112, HEAT_Y - 0.01, -0.082, HEAT_Y + 0.01, z + 0.00385, HBOX), patch(-0.072, HEAT_Y - 0.01, -0.054, HEAT_Y + 0.01, z + 0.0006, HBOX), patch(0.044, HEAT_Y - 0.01, 0.061, HEAT_Y + 0.01, z + 0.0006, HBOX), patch(0.075, HEAT_Y - 0.01, 0.103, HEAT_Y + 0.01, z + 0.00385, HBOX)])
  const knobDecal = merge([
    ...[-1, 0, 1].map(i => { const g = new THREE.RingGeometry(0.021, KR - 0.0017, 80, 1).translate(i * KNOB_X, KNOB_Y, z + 0.01755), p = g.attributes.position, uv = g.attributes.uv; for (let k = 0; k < p.count; k++) uv.setXY(k, (p.getX(k) - HBOX[0]) / 0.25, (p.getY(k) - HBOX[1]) / 0.125); return g })])
  // bar grip along +x with a light pointer at its tip
  const gripG = merge([turned([[0, 0.0148], [0.0125, 0.0152], [0.0185, 0.016], [0.0196, 0.0165], [0.0201, 0.0155]], 48), crown(bevelled([[-0.0168, -0.0038], [-0.012, -0.0043], [0, -0.0037], [0.012, -0.0041], [0.0168, -0.0034], [0.0178, 0], [0.0168, 0.0034], [0.012, 0.0041], [0, 0.0037], [-0.012, 0.0043], [-0.0168, 0.0038], [-0.0178, 0]], 0.0118, 0.0018).translate(0, 0, 0.0115), 0, 0, 14, 110)]), mark = new THREE.PlaneGeometry(0.0072, 0.0022).translate(0.0118, 0, 0.02345)
  const grip = (() => { const n1 = gripG.attributes.position.count, g = merge([gripG, mark]); tint(g, '#5a5a5a'); const c = g.attributes.color; for (let i = n1; i < c.count; i++) c.setXYZ(i, 0.62, 0.62, 0.64); return g })()
  return {
    silver, rockers: merge([rockers, lip]), knob, black, radioDecal, vents, vanes, cheeks, haz: tinted([[haz, '#c8102e'], [merge([tri(0.0066, 0.00042), tri(0.0044, 0.00034)]).translate(0, -0.0008, 0.0102), '#ffffff'], [bumps, '#e0405a']]), knobDecal, heatPanel, rings, heatDecal, grip, pods: merge([...pods, knobDark]), slider: rbox(0.0145, 0.0158, 0.014, 0.0032),
    dots: merge([-0.0888, 0.0795].map(x => new THREE.CircleGeometry(0.0011, 12).translate(x, HEAT_Y, z + 0.0039))),
  }
}
function finishes() {
  const lcd = radioLcd(), rp = radioPrint(), hpMap = heaterPrint()
  const decal = (map: THREE.Texture, glow: THREE.Texture, glowC: string) => new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, emissive: glowC, emissiveMap: glow, emissiveIntensity: 0 })
  return {
    lcd,
    rockM: new THREE.MeshStandardMaterial({ color: '#b0b0ad', metalness: 0.7, roughness: 0.34 }), darkM: new THREE.MeshStandardMaterial({ color: '#232323', roughness: 0.58 }), silverM: new THREE.MeshStandardMaterial({ color: '#b8b8b5', metalness: 0.68, roughness: 0.38 }), capM: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.65, roughness: 0.38 }), ringM: new THREE.MeshStandardMaterial({ color: '#a3a29e', metalness: 0.7, roughness: 0.4 }),
    blackM: new THREE.MeshStandardMaterial({ color: '#0c0c0c', roughness: 0.6, side: THREE.DoubleSide }), gripM: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }),
    hazM: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.28, clearcoat: 0.6, emissive: '#ff1a2e', emissiveIntensity: 0.06 }), radioM: decal(rp, radioPrint(true), '#ff5200'), heatM: decal(hpMap, hpMap, '#ffb765'),
    lcdM: new THREE.MeshStandardMaterial({ map: lcd.map, color: '#777777', emissive: '#ffffff', emissiveMap: lcd.map, emissiveIntensity: 0.55, roughness: 0.25 }), lampM: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, vertexColors: true }),
  }
}

type Built = ReturnType<typeof build> & ReturnType<typeof finishes>
let shared: Built | null = null
const useParts = () => { const g = use(built('stack')); return (shared ??= { ...g, ...finishes() }) }

/** Both centre vents and the hazard switch. Origin at the middle of the group. */
export function Vents() {
  const G = useParts()
  useFrame(() => { G.hazM.emissiveIntensity = sideOn(useUI.getState()) ? 0.25 : 0.06 })
  return (
    <>
      <mesh geometry={G.vents} material={SLAT_FORM} castShadow /><mesh geometry={G.vanes} material={DEEP} /><mesh geometry={G.cheeks} material={PANEL} />
      <mesh name="hazard-switch" geometry={G.haz} material={G.hazM} position={[0.0755, 0, 0]} onClick={e => { if (!tapped(e)) return; e.stopPropagation(); const u = useUI.getState(); u.set({ hazard: !u.hazard }) }} />
    </>
  )
}
/** Which key lies at a point of the straightened photo. */
function keyAt(u: number, v: number): Key | null {
  if (Math.abs(v) < 7) return u < -87 && u > -110 ? 'eject' : u > 62 && u < 84 ? 'scan' : u >= 84 && u < 110 ? 'asel' : null
  const r = Math.hypot(u - DU, v - DV)
  if (r > 19 && r < 45) { const a = (Math.atan2(DV - v, u - DU) * 180) / PI; return (['fmam', 'ta', 'pty', 'sound', 'cdaux'] as const)[Math.floor((((a - 94) % 360) + 360) % 360 / 72)] }
  if (Math.abs(v - PV) < 7 && u > -99.5 && u < 19) return `p${Math.min(6, Math.floor((u - P0 + 9.75) / 19.5) + 1)}`
  if (v > 72 && v < 93) { const d = v < 82.5 ? '+' : '-'; if (u > -102 && u < -41) return `tune${d}`; if (u > -34 && u < 26) return `seek${d}` }
  return null
}
const LOCAL = new THREE.Vector3()
const tapped = (e: ThreeEvent<MouseEvent>) => e.delta <= ((e.nativeEvent as PointerEvent).pointerType === 'touch' ? 10 : 4)
/** Never drawn, only felt by the pointer */
const FELT = { felt: true }
/** Round targets a little larger than the knobs. */
const discs = new Map<number, THREE.BufferGeometry>()
const disc = (r: number) => { let g = discs.get(r); if (!g) discs.set(r, g = new THREE.CircleGeometry(r, 24)); return g }

/** Integrated CD radio. Origin at the middle of the CD slot, on the panel surface. Keys follow their legends; drag the knob for volume, press it for off and on. */
export function Radio() {
  const G = useParts(), next = useRef(0), knob = useRef<THREE.Mesh>(null!), group = useRef<THREE.Group>(null!), angle = useRef(0)
  const turn = useDrag(9, n => { angle.current -= n * 0.21; turnVolume(n) }, () => { radio.on = !radio.on; next.current = 0 })
  useFrame((_, dt) => {
    const night = sideOn(useUI.getState())
    G.radioM.emissiveIntensity = night ? 0.55 : 0; G.lcdM.emissiveIntensity = !radio.on ? 0.05 : night ? 0.75 : 0.2
    knob.current.rotation.z += (angle.current - knob.current.rotation.z) * (1 - Math.exp(-dt * 20))
    if ((next.current -= dt) < 0) { next.current = 0.1; runScan(); G.lcd.draw(night && radio.on) }
  })
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (!tapped(e)) return
    const p = group.current.worldToLocal(LOCAL.copy(e.point)), k = keyAt(p.x / U, (Y0 - p.y) / U); if (k) { e.stopPropagation(); press(k); next.current = 0 }
  }
  return (
    <group ref={group} position={[0, -Y0, -FACE_Z]} onClick={click}>
      <mesh geometry={G.silver} material={G.silverM} castShadow receiveShadow /><mesh geometry={G.rockers} material={G.rockM} /><mesh geometry={G.black} material={G.blackM} />
      <mesh ref={knob} geometry={G.knob} material={G.capM} position={[DIAL.x, DIAL.y, FACE_Z]} castShadow /><mesh geometry={G.radioDecal} material={G.radioM} renderOrder={1} />
      <mesh material={G.lcdM} position={[X(-39.6), Y(32.5), FACE_Z + 0.0006]}><planeGeometry args={[113 * U, 26.6 * U]} /></mesh>
      <mesh visible={false} userData={FELT} geometry={disc(19 * U)} position={[DIAL.x, DIAL.y, FACE_Z + 0.0228]} {...turn} />
    </group>
  )
}
/** Rear demister and A/C buttons with the fresh/recirculated air slider. Origin at the panel centre. Press the buttons; press or drag the slider. */
export function HeaterPanel() {
  const G = useParts(), group = useRef<THREE.Group>(null!), slider = useRef<THREE.Mesh>(null!), shown = useRef(-1)
  const slide = useDrag(12, n => { heat.fresh = n > 0 }, () => { heat.fresh = !heat.fresh })
  // PHOTO (this car's panel and an American 2007 one): fresh air stops short of the slot's end, at the end of a paler track lying in the middle of the slot. EST: the other stop is taken to be that track's other end; no photo shows the slider there
  useFrame((_, dt) => {
    G.heatM.emissiveIntensity = sideOn(useUI.getState()) ? 0.55 : 0
    const p = slider.current.position; p.x += ((heat.fresh ? 0.0155 : -0.023) - p.x) * (1 - Math.exp(-dt * 20))
    const now = +heat.demist + 2 * +heat.ac; if (now === shown.current) return; shown.current = now
    const n = G.dots.attributes.position.count, c = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) c.set(i < n / 2 ? (heat.demist ? [1.6, 0.75, 0.25] : [0.05, 0.05, 0.05]) : heat.ac ? [0.2, 1.7, 0.25] : [0.05, 0.05, 0.05], i * 3)
    G.dots.setAttribute('color', new THREE.BufferAttribute(c, 3))
  })
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (!tapped(e)) return
    const x = group.current.worldToLocal(LOCAL.copy(e.point)).x
    if (x < -0.078) { e.stopPropagation(); heat.demist = !heat.demist } else if (x > 0.068) { e.stopPropagation(); heat.ac = !heat.ac }
  }
  return (
    <group ref={group} position={[0.0058, -HEAT_Y, -FACE_Z]} scale={[0.956, 1, 1]} onClick={click}>{/* PHOTO08: a little narrower than first measured, and further right */}
      <mesh geometry={G.heatPanel} material={G.gripM} /><mesh geometry={G.heatDecal} material={G.heatM} renderOrder={1} /><mesh geometry={G.dots} material={G.lampM} />
      <mesh ref={slider} geometry={G.slider} material={G.darkM} position={[0.0155, HEAT_Y, FACE_Z + 0.004]} />
      <mesh visible={false} userData={FELT} position={[-0.004, HEAT_Y, FACE_Z + 0.0112]} {...slide}><planeGeometry args={[0.09, 0.024]} /></mesh>
    </group>
  )
}
const TEMP = [208, 180, 145, 110, 75, 40, 5, -32], STOPS = [MODES.map(m => m[1]), FAN.map(f => f[1]), TEMP]
/** Air direction, fan speed and temperature. Origin at the middle knob. Drag a knob to turn it; a press moves it on by one detent. */
export function HeaterKnobs() {
  const G = useParts()
  return (
    <group position={[0, -KNOB_Y * KS, -FACE_Z - SET_BACK]} scale={KS}>
      <mesh geometry={G.pods} material={PANEL} castShadow /><mesh geometry={G.rings} material={G.ringM} /><mesh geometry={G.knobDecal} material={G.heatM} renderOrder={1} />
      {[0, 1, 2].map(i => <HeaterKnob key={i} i={i} G={G} />)}
    </group>
  )
}
function HeaterKnob({ i, G }: { i: number; G: Built }) {
  const grip = useRef<THREE.Mesh>(null!), last = STOPS[i].length - 1
  const turn = useDrag(24, n => { heat.stops[i] = Math.min(last, Math.max(0, heat.stops[i] + n)) }, () => { heat.stops[i] = (heat.stops[i] + 1) % (last + 1) })
  useFrame((_, dt) => { const g = grip.current; g.rotation.z += ((STOPS[i][heat.stops[i]] * PI) / 180 - g.rotation.z) * (1 - Math.exp(-dt * 18)) })
  return (
    <group position={[(i - 1) * KNOB_X, KNOB_Y, FACE_Z]}>
      <mesh ref={grip} geometry={G.grip} material={G.gripM} castShadow /><mesh visible={false} userData={FELT} geometry={disc(KR)} position={[0, 0, 0.0245]} {...turn} />
    </group>
  )
}
