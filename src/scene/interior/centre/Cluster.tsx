import { useFrame } from '@react-three/fiber'
import { use, useRef } from 'react'
import { built } from '../../../perf/build'
import * as THREE from 'three'
import { vehicle } from '../../../sim/vehicle'
import { sideOn } from '../../body/lamps/side'
import { useUI } from '../../../store'
import { bevelled, merge } from '../../chassis/geo'
import { cluster, useDrag } from './controls'
import { canvas, dialNumber, ICON, icon, segText, turned } from './draw'
import { plateOutline } from '../dash/anchors'
import { flashing } from '../../../sim/blink'
import { keeper } from '../../../perf/kept'

const keep = keeper()

/**
 * Instrument cluster of the UK facelift 1.4 SE.
 * PHOTO = measured on the front-on cluster photo and dial close-ups in Honda UK's 2005 and 2006 brochures.
 * DERIVED = scaled with the CD slot (a 120 mm disc has to pass through it). MANUAL = workshop manual gauge drawings and circuit. EST = judged.
 */
/** PHOTO08: round and above the dials it is black under the hood; the grey starts outside it, on the dash panel. */
const PLATE = new THREE.MeshStandardMaterial({ color: '#161616', roughness: 0.75, envMapIntensity: 0.5 })
const PI = Math.PI, rad = (d: number) => (d * PI) / 180
const mm = 0.0001524 // DERIVED: one pixel of the front-on photo
const RS = 420 * mm, RT = 329 * mm // PHOTO: outside radii of the chrome rings
const DEEP = 0.026 // DERIVED from the parallax between ring and dial centres in the photo
export const DIALS = { tacho: [-745 * mm, -133 * mm, RT], speed: [0, 0, RS], fuel: [745 * mm, -133 * mm, RT] } as const
const PIVOT = -0.05 // EST: needle axis below the ring centre, as a share of the radius (0.07-0.15 in the photos)
/** PHOTO: needle angle for every 20 mph; the first step is shorter than the rest */
const MPH = [202, 175, 140, 106, 72.4, 38, 3.4, -30]
const RPM0 = 214, RPM_STEP = -19.75 // PHOTO, degrees and degrees per 1000 rpm
const RED = 6 // PHOTO: red band starts at 6
const FUEL0 = 137, FUEL1 = 43 // PHOTO
/** PHOTO: centres of the speedometer numerals, in 1/420 of the ring radius from the needle axis */
const MPH_AT = [[-218, -115], [-240, 20], [-195, 153], [-80, 238], [70, 238], [170, 153], [220, 18], [195, -120]]
const TANK = 42, FILL = 0.75, OUTSIDE = 15 // [S] 42 l tank; fill level is a choice; 15 deg C is what the brochure display shows
// The needle reads 3.5% high, as measured by Automobil Revue (2002). Owners report about 8 l left when the low-fuel lamp lights and the cold lamp going out at 54 to 56 deg C.
const mphAngle = (v: number) => { const i = Math.min(6.999, Math.max(0, v / 20)), k = Math.floor(i); return MPH[k] + (MPH[k + 1] - MPH[k]) * (i - k) }
const AMBER = '#e8860f', WHITE = '#e9edf0', REDINK = '#c80d1c'

const PX = 5200, BW = 0.345, BH = 0.142, BY = -0.0065 // canvas pixels per metre and the area it covers
const LCD = { x: DIALS.fuel[0] - 0.02 * RT, y: DIALS.fuel[1] - 0.52 * RT, w: 0.65 * RT, h: 0.264 * RT } // PHOTO

function face() {
  const W = Math.round(BW * PX), H = Math.round(BH * PX)
  return canvas(W, H, g => {
    g.fillStyle = '#040405'; g.fillRect(0, 0, W, H)
    const at = (d: readonly [number, number, number], f: (R: number) => void) => { g.save(); g.translate(W / 2 + d[0] * PX, H / 2 - (d[1] - BY + PIVOT * d[2]) * PX); f(d[2] * PX); g.restore() }
    const P = (a: number, r: number): [number, number] => [Math.cos(rad(a)) * r, -Math.sin(rad(a)) * r]
    const band = (a0: number, a1: number, r: number, w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r - w / 2, -rad(a0), -rad(a1)); g.stroke() }
    const tick = (a: number, r0: number, r1: number, w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...P(a, r0)); g.lineTo(...P(a, r1)); g.stroke() }
    // speedometer
    at(DIALS.speed, R => {
      const r = 0.8 * R, w = 0.058 * R
      band(218, -41, r, w, AMBER)
      for (let v = 0; v <= 140; v += 5) if (v % 10) tick(mphAngle(v), r - w - 2, r - w * 0.28, 3.4, '#040405'); else if (v % 20) tick(mphAngle(v), r - w * 1.3, r - w * 0.35, 4, WHITE)
      for (let i = 0; i < 8; i++) { const a = MPH[i]; tick(a, r - w * 1.75, r - w * 0.25, 6.5, '#040405'); tick(a, r - w * 1.75, r - w * 0.3, 4, WHITE); const [x, y] = MPH_AT[i]; g.strokeStyle = WHITE; dialNumber(g, String(i * 20), (x * 1.04 * R) / 420, (-y * 1.04 * R) / 420, 0.098 * R) }
      g.fillStyle = WHITE; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic 700 ${0.062 * R}px Arial`; g.fillText('mph', 0, -0.475 * R)
      g.strokeStyle = g.fillStyle = '#b06f10'
      for (let k = 0; k <= 220; k += 20) { const a = mphAngle(k / 1.609344), [x, y] = P(a, 0.325 * R); dialNumber(g, String(k), x, y, 0.042 * R, 0.17); tick(a, 0.385 * R, 0.405 * R, 2.5, '#a8690f') }
      g.font = `italic 700 ${0.048 * R}px Arial`; g.fillText('km/h', 0, -0.2 * R)
    })
    // rev counter
    at(DIALS.tacho, R => {
      const r = 0.765 * R, w = 0.095 * R, A = (t: number) => RPM0 + RPM_STEP * t
      band(223, A(RED), r, w, AMBER); band(A(RED), 54, r, w, REDINK)
      for (let t = 0; t <= 16; t++) { const a = A(t / 2); if (t % 2) tick(a, r - w * 1.05, r - w * 0.4, 3.6, WHITE); else { tick(a, r - w * 1.25, r - w * 0.22, 7.5, '#040405'); tick(a, r - w * 1.25, r - w * 0.3, 4, t >= 12 ? '#ff4a50' : WHITE); const [x, y] = P(a, r * 0.725); g.strokeStyle = WHITE; dialNumber(g, String(t / 2), x, y, 0.115 * R) } }
      g.fillStyle = WHITE; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic 700 ${0.072 * R}px Arial`; g.fillText('x1000r/min', 0.04 * R, -0.375 * R)
      g.save(); g.translate(0.03 * R, 0.475 * R); g.transform(1.5, 0, -0.35, 1, 0, 0); g.font = `italic 900 ${0.1 * R}px Arial`; g.fillText('jazz', 0, 0); g.restore()
    })
    // fuel gauge (PHOTO: brochure p.10 shows it full size)
    at(DIALS.fuel, R => {
      const k = 1.045, r = 0.717 * k * R, w = 0.068 * k * R, n = 24
      band(FUEL0 + 1.6, FUEL1 - 1.6, r, w, '#b8700f'); band(FUEL0 + 1.6, FUEL1 - 1.6, r, w * 0.3, AMBER)
      for (let i = 0; i <= n; i++) if (i % 12) tick(FUEL0 + ((FUEL1 - FUEL0) * i) / n, r - w - 2, r - w * 0.4, 4, '#040405')
      for (const [a, c] of [[FUEL0, REDINK], [90, WHITE], [FUEL1, WHITE]] as const) { tick(a, r - w * 1.5, r - w * 0.25, 11, '#040405'); tick(a, r - w * 1.5, r - w * 0.42, 5.5, c) }
      g.strokeStyle = WHITE; dialNumber(g, '0', -0.378 * k * R, -0.375 * k * R, 0.077 * k * R); dialNumber(g, '1', 0.378 * k * R, -0.375 * k * R, 0.077 * k * R)
      icon(g, 'pump', 0.01 * R, -0.388 * k * R, 0.14 * R, WHITE)
    })
  })
}

/** Lamps fitted to the gauge assembly (MANUAL: gauge circuit diagram). PHOTO08: brake, belt and sidelight lamps, one above the other right of the middle. The others are EST; unlit ones are invisible in the photos. */
const LAMPS: [string, string, number, number, number][] = (() => {
  const rim = (a: number): [number, number] => [Math.cos(rad(a)) * 0.85 * RS, PIVOT * RS + Math.sin(rad(a)) * 0.85 * RS] // PHOTO: faint lamps at these six angles
  const low = (i: number, row: number): [number, number] => [[0.185, -0.185, -0.35, 0.35][i] * RS, (PIVOT - 0.346 - row * 0.156) * RS]
  const L = (n: string, c: string, [x, y]: [number, number], s = 0.0082): [string, string, number, number, number] => [n, c, x, y, s]
  return [L('left', '#19e35a', rim(141), 0.0062), L('right', '#19e35a', rim(38), 0.0062), L('high', '#2f7bff', rim(108), 0.0062), L('key', '#19e35a', rim(67), 0.0062), L('door', '#ff2a1e', rim(176), 0.0062), L('temp', '#ff2a1e', rim(2), 0.0062),
    L('brake', '#ff2a1e', low(0, 0)), L('belt', '#ff2a1e', low(0, 1)), L('side', '#19e35a', low(0, 2)), L('oil', '#ff2a1e', low(1, 0)), L('battery', '#ff2a1e', low(1, 1)), L('engine', '#ffa11e', low(1, 2)),
    L('ABS', '#ffa11e', low(2, 1)), L('EPS', '#ffa11e', low(2, 2)), L('SRS', '#ff2a1e', low(3, 2)), L('fuel', '#ffa11e', [DIALS.fuel[0], DIALS.fuel[1] - 0.24 * RT])]
})()
const N = LAMPS.length, LAMP = Object.fromEntries(LAMPS.map((l, i) => [l[0], 1 << i])) as Record<string, number>, ALL = (1 << N) - 1
const LIT = LAMPS.map(l => new THREE.Color(l[1])), COLD = new THREE.Color('#2a7dff')

function lamps() {
  const map = canvas(1024, 256, g => {
    LAMPS.forEach(([n], i) => {
      const x = (i % 8) * 128 + 64, y = Math.floor(i / 8) * 128 + 64
      if (n === 'right') { g.save(); g.translate(2 * x, 0); g.scale(-1, 1); icon(g, 'arrow', x, y, 104); g.restore() }
      else if (n === 'left') icon(g, 'arrow', x, y, 104)
      else if (n === 'high') icon(g, 'beam', x, y, 104)
      else if (n === 'fuel') icon(g, 'pump', x, y, 104)
      else if (ICON[n]) icon(g, n, x, y, 104)
      else { g.fillStyle = '#fff'; g.font = '700 46px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x, y); if (n === 'ABS') { g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 52, 0, 7); g.stroke() } }
    })
  })
  const geo = merge(LAMPS.map(([, , x, y, s], i) => {
    const p = new THREE.PlaneGeometry(s, s).translate(x, y, 0), uv = p.attributes.uv
    for (let k = 0; k < 4; k++) uv.setXY(k, ((i % 8) + uv.getX(k)) / 8, 1 - (Math.floor(i / 8) + 1 - uv.getY(k)) / 2)
    return p
  }))
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 6 * 3), 3))
  return { geo, mat: new THREE.MeshBasicMaterial({ map, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }) }
}

/** Amber trip computer. The knob beside the speedometer steps through economy, trip and total distance. */
function tripDisplay() {
  const map = canvas(384, 156, () => {}), g = (map.image as HTMLCanvasElement).getContext('2d')!
  let last = ''
  return {
    map,
    draw(mode: number) {
      const miles = vehicle.distance / 1609.344, gal = vehicle.fuelUsed / 4.54609
      const value = mode === 0 ? (miles < 0.05 || gal <= 0 ? '--.-' : Math.min(99.9, miles / gal).toFixed(1)) : mode === 1 ? miles.toFixed(1) : String(Math.floor(miles)).padStart(6, '0')
      const key = mode + value; if (key === last) return; last = key
      g.fillStyle = '#e8780f'; g.fillRect(0, 0, 384, 156); g.fillStyle = g.strokeStyle = '#160b02'
      segText(g, String(OUTSIDE), 78, 20, 26, 50, 36, 7); g.font = '700 34px Arial'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillText('°C', 146, 70)
      g.font = '32px Arial'; g.textAlign = 'right'; g.fillText(mode === 0 ? 'mpg' : 'miles', 370, 48)
      if (mode < 2) { g.font = '700 27px Arial Narrow, Arial'; g.textAlign = 'left'; g.fillText('TRIP', 16, 102) }
      const digits = value.replace('.', '').length; segText(g, value, 368 - digits * 46, 82, 32, 58, 46, 8)
      map.needsUpdate = true
    },
  }
}

const KNOB = [0.0747, 0.0285] as const
/** PHOTO08: the knob is black with a pale face; drawn along with the dial tubes to save a draw call. */
function tintedKnob(tubes: THREE.BufferGeometry, knob: THREE.BufferGeometry) {
  const n = merge([tubes]).attributes.position.count, g = merge([tubes, knob]), p = g.attributes.position, c = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) c.fill(i >= n && p.getZ(i) > 0.0092 ? 0.4 : 0.02, i * 3, i * 3 + 3)
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g
}
/** Shapes, for perf/pageBuilders.ts */
export function build() {
  const all = Object.values(DIALS)
  const ring = (d: readonly [number, number, number]) => turned([[d[2] * 0.9, -0.005], [d[2] * 0.903, -0.0034], [d[2] * 0.95, 0.0004], [d[2] * 0.975, 0.0018], [d[2] * 0.992, 0.0014], [d[2], -0.0004], [d[2], -0.004]], 72).translate(d[0], d[1], 0)
  const tube = (d: readonly [number, number, number]) => turned([[d[2] * 0.9, -DEEP + 0.001], [d[2] * 0.903, -DEEP + 0.003], [d[2] * 0.91, -0.0042]], 72).translate(d[0], d[1], 0)
  const disc = (d: readonly [number, number, number], z: number, r: number) => new THREE.CircleGeometry(d[2] * r, 56).translate(d[0], d[1], z)
  const faces = merge(all.map(d => disc(d, 0, 0.93))), p = faces.attributes.position, uv = faces.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / BW + 0.5, (p.getY(i) - BY) / BH + 0.5)
  // binnacle front, sitting under the dashboard's visor: outline follows the visor above and the two outer dials below (PHOTO), with a hole for each dial
  const s = new THREE.Shape()
  plateOutline(s)
  const holes = all.map(d => { const h = new THREE.Path(); h.absarc(d[0], d[1], d[2] - 0.0026, 0, 2 * PI, true); return h })
  s.holes.push(...holes)
  const plate = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, -0.031)
  const needle = (len: number) => bevelled([[0, -0.0007], [len, -0.00045], [len, 0.00045], [0, 0.0007]], 0.0012, 0.0002)
  return {
    faces, plate, rings: merge(all.map(ring)), tubes: tintedKnob(merge(all.map(tube)), turned([[0, 0.009], [0.0028, 0.0088], [0.0034, 0.0078], [0.0034, 0], [0.0062, -0.0005]], 28).translate(KNOB[0], KNOB[1], 0.0005)), lens: merge(all.map(d => disc(d, -0.0045, 0.9))),
    needles: [needle(0.64 * RT), needle(0.735 * RS), needle(0.69 * RT)],
  }
}
function finishes() {
  const lamp = lamps(), trip = tripDisplay(), map = face()
  return {
    lamp, trip,
    faceM: new THREE.MeshStandardMaterial({ map, color: '#8a8a8a', emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.6, roughness: 0.95, envMapIntensity: 0.25 }),
    lcdM: new THREE.MeshStandardMaterial({ map: trip.map, color: '#777777', emissive: '#ffffff', emissiveMap: trip.map, emissiveIntensity: 0.6, roughness: 0.3 }),
    needleM: new THREE.MeshStandardMaterial({ color: '#8f0a18', emissive: '#d80a20', emissiveIntensity: 0.6, roughness: 0.5 }),
    ringM: new THREE.MeshStandardMaterial({ color: '#a19e98', metalness: 0.7, roughness: 0.4 }),
    tubeM: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide }),
    lensM: new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.05, roughness: 0.04, depthWrite: false }),
  }
}

/** Local axes: x to the right, y up, z towards the driver, origin at the middle of the speedometer ring. */
export function Cluster({ panel }: { panel?: THREE.Material; shell?: THREE.Material }) {
  const made = use(built('cluster')), G = keep(made, () => ({ ...made, ...finishes() })), needles = useRef<THREE.Mesh[]>([])
  const st = useRef({ on: 0, bits: -1, cold: false, next: 0 })
  // press for economy, trip or total distance; turn to dim the dials
  const turn = useDrag(10, n => { cluster.bright = Math.min(1, Math.max(0.3, cluster.bright + n * 0.1)) }, () => { cluster.page = (cluster.page + 1) % 3; st.current.next = 0 })
  useFrame(({ clock }, dt) => {
    const v = vehicle, u = useUI.getState(), s = st.current, k = 1 - Math.exp(-dt * 14), live = v.ignition || v.running
    s.on = live ? s.on + dt : 0
    const aim = (i: number, a: number) => { const n = needles.current[i]; n.rotation.z += (rad(a) - n.rotation.z) * k }
    const fuel = Math.max(0, FILL - v.fuelUsed / TANK)
    aim(0, RPM0 + RPM_STEP * Math.min(8, v.rpm / 1000)); aim(1, mphAngle(Math.abs(v.mph) * 1.035)); aim(2, live ? FUEL0 + (FUEL1 - FUEL0) * fuel : FUEL0)
    // back light: bright with the ignition, turned down with the lamps on; the print stays readable when parked
    const glow = (!live ? 0.45 : sideOn(u) ? 0.6 : 0.85) * cluster.bright
    G.faceM.emissiveIntensity += (glow - G.faceM.emissiveIntensity) * k; G.lcdM.emissiveIntensity = G.faceM.emissiveIntensity * 0.8; G.needleM.emissiveIntensity = G.faceM.emissiveIntensity
    let b = 0
    if (live) {
      if (s.on < 2.2) b |= ALL & ~LAMP.left & ~LAMP.right & ~LAMP.high & ~LAMP.door & ~LAMP.side
      if (!v.running) b |= LAMP.oil | LAMP.battery | LAMP.engine
      if (v.temp < 55 || v.temp > 110) b |= LAMP.temp
      if (fuel < 0.19) b |= LAMP.fuel
    }
    if (sideOn(u)) b |= LAMP.side
    if (live && v.handbrake) b |= LAMP.brake
    if (u.open.FL || u.open.FR || u.open.RL || u.open.RR || u.open.boot) b |= LAMP.door
    if (flashing(u, -1, clock.elapsedTime)) b |= LAMP.left
    if (flashing(u, 1, clock.elapsedTime)) b |= LAMP.right
    const cold = v.temp < 55
    if (b !== s.bits || cold !== s.cold) {
      s.bits = b; s.cold = cold; const c = G.lamp.geo.attributes.color as THREE.BufferAttribute
      for (let i = 0; i < N; i++) { const q = i === 5 && cold ? COLD : LIT[i], a = b & (1 << i) ? 1.6 : 0; for (let j = 0; j < 6; j++) c.setXYZ(i * 6 + j, q.r * a, q.g * a, q.b * a) }
      c.needsUpdate = true
    }
    if ((s.next -= dt) < 0) { s.next = 0.5; G.trip.draw(cluster.page) }
  })
  return (
    <>
      <mesh geometry={G.plate} material={panel ?? PLATE} receiveShadow />
      <mesh geometry={G.rings} material={G.ringM} /><mesh geometry={G.tubes} material={G.tubeM} />
      <group position={[0, 0, -DEEP]}>
        <mesh geometry={G.faces} material={G.faceM} />
        <mesh material={G.lcdM} position={[LCD.x, LCD.y, 0.0004]}><planeGeometry args={[LCD.w, LCD.h]} /></mesh>
        <mesh geometry={G.lamp.geo} material={G.lamp.mat} position={[0, 0, 0.0006]} />
        {[DIALS.tacho, DIALS.speed, DIALS.fuel].map((d, i) => <mesh key={i} ref={m => { if (m) needles.current[i] = m }} geometry={G.needles[i]} material={G.needleM} position={[d[0], d[1] + PIVOT * d[2], 0.003]} rotation={[0, 0, rad([RPM0, MPH[0], FUEL0][i])]} />)}
      </group>
      <mesh geometry={G.lens} material={G.lensM} />
      <mesh visible={false} userData={{ felt: true }} position={[KNOB[0], KNOB[1], 0.0105]} {...turn}><circleGeometry args={[0.0125, 20]} /></mesh>
    </>
  )
}
