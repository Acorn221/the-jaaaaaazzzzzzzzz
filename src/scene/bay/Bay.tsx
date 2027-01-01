import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { built } from '../../perf/build'
import { vehicle } from '../../sim/vehicle'
import { bevelled, cyl, latheZ, merge, rbox, tube } from '../chassis/geo'
import { M } from '../mats'
import type { PartId } from '../../data/parts'
import { Part } from '../Part'
import { AirCon } from './AirCon'
import { BAY, type V3 } from './layout'
import { buildAbs, MASTER_PORTS } from './abs'
import { AbsUnit } from './AbsUnit'
import { BRAKE_NUTS, brakeFlange, clutch, MASTER, SLAVE_PORT, studNut } from './clutch'
import { decal, lock, lockCable, railFittings } from './front'
import { Tap } from '../find/Tap'
import { Nose } from './Nose'
import { bulkhead, cowl, hingeShelf, insulation, mountPocket, wingBolts, wingEdge, wingSkin, wingTops, wingWelds } from './panels'
import { blades, FAN_X, FANS, RAD, radiator, TUBES } from './radiator'
import { frontRails } from '../frame/rail'
import { DAMPER } from '../gearbox/extras'
import { Undertray } from './Undertray'

const PI = Math.PI
/** Turned about y. Profiles may run either way; faces always point outwards. */
const latheY = (p: [number, number][], seg = 40) => new THREE.LatheGeometry((p[0][1] > p[p.length - 1][1] ? [...p].reverse() : p).map(q => new THREE.Vector2(q[0], q[1])), seg)
const bay = {
  washer: new THREE.MeshStandardMaterial({ color: '#2aa9d6', roughness: 0.5 }), // PHOTO: blue washer cap, between four cars (#016aa4 to #3acaf2). JUDGED
  milky: new THREE.MeshStandardMaterial({ color: '#dcdcd2', roughness: 0.45, transparent: true, opacity: 0.86 }),
  fluid: new THREE.MeshStandardMaterial({ color: '#b79a56', roughness: 0.3 }), cap: new THREE.MeshStandardMaterial({ color: '#141518', roughness: 0.5 }),
}
/** Printed labels, drawn once. */
function label(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.45, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })
}
const text = (c: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, col = '#111', w = 700) => { c.fillStyle = col; c.font = `${w} ${px}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y) }
/** Rows of pale strokes where the photos show print that cannot be read: no words are made up. */
const strokes = (c: CanvasRenderingContext2D, x: number, y: number, w: number, rows: number, step: number, col: string) => { c.fillStyle = col; for (let r = 0; r < rows; r++) for (let i = 0, q = x; q < x + w * (0.55 + 0.4 * ((r * 7) % 5) / 5); i++) { const l = step * (0.6 + ((i * 5 + r * 3) % 4) * 0.45); c.fillRect(q, y + r * step, l, step * 0.42); q += l + step * 0.35 } }
// Routes through the free space between the modelled parts, EST (see clutch.ts)
const CABLE: V3[] = [[1.728, 0.681, 0.03], [1.71, 0.683, 0.06], [1.708, 0.684, 0.12], [1.71, 0.688, 0.23], [1.717, 0.693, 0.295], [1.722, 0.686, 0.338], [1.7158, 0.65, 0.3638], [1.705, 0.616, 0.372], [1.682, 0.594, 0.395], [1.64, 0.58, 0.417], [1.55, 0.57, 0.42], [1.46, 0.58, 0.42], [1.38, 0.602, 0.402], [1.33, 0.642, 0.394], [1.305, 0.7, 0.376], [1.262, 0.757, 0.38], [1.238, 0.81, 0.402], [1.224, 0.848, 0.424], [1.195, 0.86, 0.452], [1.128, 0.861, 0.48]] // EST: two photos of right-hand-drive bays show no cable in the open, so it runs low, where they cannot see it, clear of the parts
const PIPE: V3[] = [[MASTER[0] + 0.105, MASTER[1], MASTER[2]], [1.243, 0.735, 0.227], [1.228, 0.757, 0.205], [1.212, 0.764, 0.175], [1.21, 0.762, 0.03], [1.202, 0.752, -0.008], [1.226, 0.75, -0.034], [1.258, 0.728, -0.06], [1.31, 0.72, -0.066]]
const HOSE: V3[] = [[1.31, 0.72, -0.066], [1.36, 0.716, -0.068], [1.426, 0.72, -0.069], [1.478, 0.721, -0.07], [1.518, 0.713, -0.071], [1.538, 0.679, DAMPER.hose[2]], [DAMPER.hose[0], DAMPER.hose[1] + 0.016, DAMPER.hose[2]], DAMPER.hose], LAST: V3[] = [DAMPER.port, [DAMPER.port[0], DAMPER.port[1], DAMPER.port[2] + 0.014], [1.56, 0.592, -0.012], [1.55, 0.574, 0.012], [1.546, 0.55, 0.021], [1.545, 0.529, 0.014], SLAVE_PORT]
/** Rubber grommets where the front brake pipes pass through the inner wings (places from chassis/Pipes.tsx, shape EST). */
const pipeGrommets = () => ([[1.205, 0.55, 0.4325], [1.176, 0.556, -0.4325]] as V3[]).flatMap(p => [cyl(0.0095, 0.0025, 28).rotateX(PI / 2).translate(p[0], p[1], p[2] - Math.sign(p[2]) * 0.0035), cyl(0.0068, 0.012, 24, 0.0058).rotateX(PI / 2).translate(...p), cyl(0.0095, 0.0025, 28).rotateX(PI / 2).translate(p[0], p[1], p[2] + Math.sign(p[2]) * 0.0035)]).concat(
  // the two washer hoses go through the inner wing (missing/front.ts)
  ([[1.602, 0.577, 0.5088], [1.589, 0.572, 0.513]] as V3[]).flatMap(p => [cyl(0.0072, 0.002, 24).rotateX(PI / 2).translate(p[0], p[1], p[2] - 0.0025), cyl(0.0058, 0.011, 24, 0.005).rotateX(PI / 2).translate(p[0], p[1], p[2] - 0.004), cyl(0.0072, 0.002, 24).rotateX(PI / 2).translate(p[0], p[1], p[2] + 0.0025)]))
/** Where the battery tray's legs stand: on the side rail, 6 mm proud for the wing's flange. */
const RAIL_TOP = BAY.rail.y1 + 0.006

/** The same sheets by side: painted towards the engine bay, dull steel towards the wheel (see wingSkin). No second skin, so nothing can flicker. */
const baySide = M.paint.clone(); baySide.side = THREE.FrontSide; baySide.shadowSide = THREE.DoubleSide
const wheelSide = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.BackSide, envMapIntensity: 0.5 })

const rails = () => { const f = railFittings(); return { stops: f.rubber, plugs: f.black, railBolts: f.steel, holes: f.holes } }
const latch = () => { const l = lock(); return { lock: merge([l.bracket, l.bolts]), hook: merge([l.hook, l.coil]), lever: l.lever } }
const cable = () => { const c = lockCable(CABLE); return { lockCable: c.cable, cableClips: c.clips } }

export function build() {
  const B = BAY, [bx, by, bz] = B.battery, [bw, bh, bd] = B.batterySize, top = by + bh / 2
  const [sx, sy, sz] = B.servo, [rx, ry, rz] = B.brakeRes, [cx, cy, cz] = B.clutchRes, [wx, wy, wz] = B.washerCap, [qx, qy, qz] = B.radCap, [mx, my, mz] = B.resonator, R = B.radiatorX
  const dish = (r: number, h: number, n: number) => merge([latheY([[0.0001, h], [r * 0.86, h], [r * 0.95, h * 0.94], [r, h * 0.78], [r, 0], [r * 0.9, 0]]), ...Array.from({ length: n }, (_, i) => rbox(0.003, h * 0.85, 0.004, 0.001, 1).translate(r, h * 0.45, 0).rotateY((i / n) * 2 * PI))])
  return {
    wings: merge([wingTops(), frontRails(1.59), wingEdge(), wingWelds(), hingeShelf(1), hingeShelf(-1)]), wingSkin: wingSkin(), wingBolts: wingBolts(),
    plate: decal(0.066, 0.186, 1.75, 1.7165), acLabel: decal(-0.142, -0.08, 1.745, 1.72), ...rails(), ...latch(), ...cable(), ...clutch(PIPE, HOSE, LAST),
    pocket: mountPocket(), cowl: cowl(), seal: merge(pipeGrommets()), bulkhead: bulkhead(), felt: insulation(),
    // battery
    battery: merge([rbox(bw, bh - 0.024, bd, 0.006).translate(bx, by - 0.012, bz), rbox(bw * 0.985, 0.024, bd * 0.985, 0.004).translate(bx, top - 0.012, bz)]),
    batteryLid: merge([rbox(bw * 0.4, 0.006, bd * 0.84, 0.002).translate(bx + 0.028, top + 0.002, bz), ...Array.from({ length: 6 }, (_, i) => cyl(0.0085, 0.003, 20).translate(bx + 0.028, top + 0.0055, bz - 0.062 + i * 0.0248))]),
    posts: merge([-0.07, 0.07].map(z => cyl(0.009, 0.018, 20, 0.0085).translate(bx - 0.035, top + 0.008, bz + z))),
    // clamp, bolts and box: missing/front.ts
    trayLeg: merge([[1.285, 1.315], [1.472, 1.5]].map(([a, b], i) => bevelled(i ? [[1.476, RAIL_TOP], [b, RAIL_TOP], [b, 0.676], [1.43, by - bh / 2 - 0.008], [1.42, by - bh / 2 - 0.012], [1.476, 0.666]] : [[a, RAIL_TOP], [b, RAIL_TOP], [1.345, by - bh / 2 - 0.007], [1.317, by - bh / 2 - 0.007]], 0.028, 0.003).translate(0, 0, -0.446))) /* outboard of the gearbox mount */,
    // servo, master cylinder and the two reservoirs
    servo: merge([latheZ(([[0.001, -0.05], [0.07, -0.05], [0.092, -0.03], [0.1, -0.004], [0.104, 0], [0.104, 0.006], [0.09, 0.012], [0.075, 0.04], [0.03, 0.052], [0.001, 0.052]] as [number, number][]).map(([r, z]) => [(r * B.servoR) / 0.104, z]), 56).rotateY(PI / 2).translate(sx, sy, sz), ...[0.7, 2.3, 3.9, 5.4].map(a => rbox(0.016, 0.012, 0.018, 0.002).translate(sx + 0.004, sy + (B.servoR - 0.003) * Math.sin(a), sz + (B.servoR - 0.003) * Math.cos(a)))]),
    master: merge([cyl(0.019, 0.068).rotateZ(PI / 2).translate(sx + 0.079, sy, sz) /* EST: short, the engine mount stands ahead of it */, cyl(0.026, 0.014).rotateZ(PI / 2).translate(sx + 0.058, sy, sz), brakeFlange(), ...[-0.02, 0.014].flatMap(d => [cyl(0.0105, ry - 0.08 - sy, 24).translate(rx + d, (ry - 0.08 + sy) / 2, sz), cyl(0.014, 0.012, 24).translate(rx + d, ry - 0.09, sz), cyl(0.0135, 0.02, 24, 0.0115).translate(rx + d, sy + 0.022, sz)]), rbox(0.03, ry - 0.11 - sy, 0.006, 0.002).translate(rx - 0.003, (ry - 0.09 + sy) / 2, sz)]),
    brakeRes: merge([latheY([[0.0001, -0.036], [0.034, -0.036], [0.041, -0.028], [0.043, 0.012], [0.046, 0.013], [0.046, 0.017], [0.04, 0.018]]).translate(rx, ry, rz), rbox(0.075, 0.026, 0.05, 0.01).translate(rx - 0.01, ry - 0.04, rz), rbox(0.056, 0.036, 0.04, 0.012).translate(rx - 0.004, ry - 0.066, rz)]) /* PHOTO (GD3): cap level with the scuttle. The tank's foot and the cast necks under it are EST */,
    brakeCap: merge([dish(0.045, 0.016, 28).translate(rx, ry + 0.017, rz), cyl(0.019, 0.01, 28).translate(rx, ry + 0.036, rz)]), brakeDot: cyl(0.0145, 0.0015, 28).translate(rx, ry + 0.0418, rz),
    clutchRes: merge([latheY([[0.0001, -0.035], [0.018, -0.035], [0.021, -0.028], [0.021, 0.014], [0.018, 0.016]]).translate(cx, cy, cz)]), clutchCap: dish(0.0235, 0.022, 20).translate(cx, cy + 0.014, cz),
    vacuum: tube([[sx + 0.045, sy + 0.05, sz - 0.04], [1.25, 0.78, 0.287], [1.276, 0.816, 0.27], [1.296, 0.843, 0.236], [1.264, 0.864, 0.185], [1.24, 0.868, 0.1], [1.27, 0.84, 0.07], [1.32, 0.805, 0.07], [1.355, 0.789, 0.07], [1.394, 0.801, 0.07]], 0.0075, 60, 12), // passes under the engine cover's rear edge to the intake chamber; route EST
    // washer filler and bottle, right front
washerCap: (() => { // PHOTO: flat blue lid, round with a pointed pull tab towards the engine and front; raised symbol
      const r = 0.026, q = 0.008, d = 0.036, a = Math.acos((r - q) / d), o = new THREE.Shape(); o.absarc(0, 0, r, a, 2 * PI - a, false); o.absarc(d, 0, q, -a, a, false); o.closePath()
      const wave = [-0.006, 0, 0.006].map(k => new THREE.TorusGeometry(0.0075, 0.0009, 6, 20, PI * 0.7).rotateZ(PI * 0.15).rotateX(-PI / 2).translate(k, 0.0088, 0.002))
      return merge([new THREE.ExtrudeGeometry(o, { depth: 0.005, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 3, curveSegments: 40 }).rotateX(-PI / 2).translate(0, 0.0015, 0), cyl(0.019, 0.012, 32).translate(0, -0.004, 0), ...wave]).rotateY(0.9).translate(wx, wy, wz)
    })(),
    masterNuts: merge(BRAKE_NUTS.map(q => studNut(q, 1, 0.012))),
    abs: buildAbs(), masterPorts: merge(MASTER_PORTS.x.map(x => cyl(0.0078, 0.02, 24).rotateX(PI / 2).translate(x, MASTER_PORTS.y, MASTER_PORTS.z - 0.01))),
    // radiator and fans (radiator.ts), with the cap on the left
    ...radiator(),
    radCap: merge([latheY([[0.0001, 0.012], [0.012, 0.012], [0.015, 0.008], [0.027, 0.007], [0.029, 0.003], [0.029, -0.004], [0.024, -0.004]]).translate(qx, qy, qz), ...[-1, 1].map(s => rbox(0.016, 0.009, 0.014, 0.003).translate(qx + s * 0.028, qy + 0.002, qz))]), radLabel: new THREE.RingGeometry(0.0125, 0.0262, 40).rotateX(-PI / 2).translate(qx, qy + 0.0086, qz),
    fan: blades(FANS[0]), fan2: blades(FANS[1]),
    // coolant reserve tank beside the radiator, bonnet cable (the A/C pipes are in aircon.ts, the heater hoses in hvac/hoses.ts)
    // VIDEO (carcarekiosk, coolant check on a 2008 American car with the same body): low behind the radiator cap, between radiator and air cleaner; tall slim neck with a
    // collar, wider body below, white cap with the overflow hose into its middle, lifted out by hand from above. PARTS DRAWING: one screw. Size JUDGED, for 0.4 l (US handbook)
    reserve: merge([latheY([[0.0001, 0.612], [0.0145, 0.612], [0.0145, 0.545], [0.0175, 0.541], [0.0175, 0.529], [0.0155, 0.525], [0.0165, 0.492], [0.025, 0.478], [0.0285, 0.462]].map(([r, y]): [number, number] => [r, y]).reverse()).translate(1.655, 0, -0.4),
      rbox(0.062, 0.12, 0.058, 0.014, 5).translate(1.655, 0.412, -0.391), rbox(0.024, 0.026, 0.004, 0.001).translate(1.632, 0.482, -0.4155)]), reserveScrew: merge([cyl(0.0052, 0.005, 6).rotateX(PI / 2).translate(1.628, 0.486, -0.411), cyl(0.0085, 0.0015, 20).rotateX(PI / 2).translate(1.628, 0.486, -0.4135)]),
    reserveCap: merge([dish(0.0215, 0.011, 20).translate(1.655, 0.606, -0.4), cyl(0.0075, 0.01, 20).translate(1.655, 0.621, -0.4)]),
    small: merge([tube([[qx - 0.002, qy - 0.016, qz - 0.02], [1.672, 0.733, -0.385], [1.67, 0.722, -0.415], [1.664, 0.698, -0.428], [1.657, 0.664, -0.42], [1.655, 0.64, -0.405], [1.655, 0.622, -0.4]], 0.0048, 48, 12)]),
    // intake: ribbed bellows on the air cleaner's inlet, then a flared pipe that ends behind the headlamp, with the resonator box behind it
    resonator: merge([rbox(0.086, 0.066, 0.1, 0.018, 5).translate(mx, my, mz), ...[-0.026, 0, 0.026].map(z => rbox(0.078, 0.006, 0.011, 0.0025).translate(mx, my + 0.034, mz + z)), rbox(0.05, 0.03, 0.036, 0.008).translate(mx + 0.05, my - 0.018, mz - 0.012)]),
    snorkel: latheZ(([[0.0305, 0.006], [0.0322, 0.006], [0.0322, -0.002], ...Array.from({ length: 6 }, (_, i): [number, number][] => [[0.0315, -0.004 - i * 0.008], [0.0315, -0.007 - i * 0.008], [0.0278, -0.009 - i * 0.008], [0.0278, -0.011 - i * 0.008]]).flat(), [0.0285, -0.053], [0.0285, -0.086], [0.031, -0.1], [0.033, -0.106], [0.031, -0.106], [0.027, -0.088], [0.0262, -0.05], [0.0262, -0.003], [0.0305, 0]] as [number, number][]).reverse(), 40).translate(...B.snorkel),
  }
}

export function Bay() {
  const g = use(built('bay')), fan = useRef<THREE.Mesh>(null!), fan2 = useRef<THREE.Mesh>(null!), speed = useRef(0)
  const L = useMemo(() => ({
    // colours and blocks as in the photos. Only 'HFC134a' can be read there, so it is the only wording
    battery: label(512, 256, c => { c.fillStyle = '#f1f1ec'; c.fillRect(0, 0, 512, 256); strokes(c, 24, 22, 440, 1, 26, '#6b6b68'); strokes(c, 24, 66, 300, 3, 16, '#8a8a86'); for (let i = 0; i < 5; i++) { c.fillStyle = ['#2fa9c9', '#d8a516', '#2fa9c9', '#c62a22', '#d8a516'][i]; c.beginPath(); c.arc(76 + i * 90, 188, 32, 0, 7); c.fill() } }),
    ac: label(256, 80, c => { c.fillStyle = '#aab4bb'; c.fillRect(0, 0, 256, 80); c.strokeStyle = '#4d5559'; c.lineWidth = 3; c.strokeRect(5, 5, 246, 70); text(c, 'HFC134a', 128, 34, 42); strokes(c, 54, 60, 170, 1, 9, '#4d5559') }),
    plate: label(512, 206, c => { c.fillStyle = '#234a95'; c.fillRect(0, 0, 512, 206); strokes(c, 24, 16, 250, 3, 16, '#aebfe0'); strokes(c, 330, 16, 170, 4, 14, '#aebfe0'); strokes(c, 150, 90, 260, 3, 18, '#aebfe0'); strokes(c, 24, 166, 420, 1, 20, '#c9d5ec'); c.fillStyle = '#d9dcdf'; for (const x of [96, 440]) { c.beginPath(); c.arc(x, 112, 11, 0, 7); c.fill() } }),
    rad: label(256, 256, c => { c.fillStyle = '#e9e9e4'; c.beginPath(); c.arc(128, 128, 128, 0, 7); c.fill(); c.fillStyle = '#c62a22'; c.beginPath(); c.arc(128, 128, 126, 3.3, 6.12); c.arc(128, 128, 66, 6.12, 3.3, true); c.fill(); strokes(c, 70, 40, 130, 2, 15, '#f3dcd9'); strokes(c, 74, 206, 120, 2, 13, '#c0625d') }),
  }), [])
  useFrame((_, dt) => { speed.current += ((vehicle.fan ? 26 : 0) - speed.current) * Math.min(1, dt * 1.5); fan.current.rotation.x += speed.current * dt; fan2.current.rotation.x = fan.current.rotation.x * 1.04 }) // MANUAL: the engine computer switches both fan relays with one wire
  const [bx, by, bz] = BAY.battery
  return (
    <>
      <mesh name="inner-wing" geometry={g.wings} material={M.paint} receiveShadow castShadow /><mesh name="inner-wing" geometry={g.wingSkin} material={baySide} receiveShadow castShadow /><mesh name="inner-wing" geometry={g.wingSkin} material={wheelSide} receiveShadow /><Nose />
      <Part id={'frPanel' as PartId}><mesh name="bay-holes" geometry={g.holes} material={M.dark} /></Part><Part id="body"><mesh name="scuttle" geometry={g.cowl} material={M.trim} receiveShadow /></Part><mesh name="wing-grommets" geometry={g.seal} material={M.rubber} />
      <mesh name="bulkhead" geometry={g.bulkhead} material={M.paint} receiveShadow /><mesh name="bulkhead-felt" geometry={g.felt} material={M.dark} receiveShadow />
      <Undertray /><mesh name="mount-pocket" geometry={g.pocket} material={M.dark} receiveShadow />
      <mesh name="bonnet-lock" geometry={g.lock} material={M.steel} castShadow /><mesh name="bonnet-lock" geometry={g.hook} material={M.steelDark} castShadow /><mesh name="bonnet-lock" geometry={g.lever} material={M.paint} castShadow />
      <mesh name="bonnet-stops" geometry={g.stops} material={M.rubber} castShadow /><Part id={'frPanel' as PartId}><mesh name="bay-plugs" geometry={g.plugs} material={M.blackPart} castShadow /><mesh name="panel-bolts" geometry={g.railBolts} material={M.steel} /></Part><mesh name="inner-wing" geometry={g.wingBolts} material={M.paint} />
      <Tap id="bonnetCable"><mesh name="bonnet-cable" geometry={g.lockCable} material={M.rubber} /><mesh name="bonnet-cable" geometry={g.cableClips} material={M.blackPart} /></Tap><mesh name="front-label" geometry={g.plate} material={L.plate} /><mesh name="ac-label" geometry={g.acLabel} material={L.ac} />
      <AbsUnit g={g.abs} />
      <Part id="washerBottle" explode={[0.16, 0, 0.42]}><mesh geometry={g.washerCap} material={bay.washer} castShadow /></Part>
      <Part id="radiator" explode={[0.25, 0, 0]}><mesh name="overflow-hose" geometry={g.small} material={M.rubber} /></Part><Part id="servo" explode={[-0.02, 0.28, 0.05]}><mesh geometry={g.vacuum} material={M.hose} castShadow /></Part>
      <AirCon />
      <Part id="airbox" explode={[0.2, 0.5, -0.3]}><mesh geometry={g.resonator} material={M.airbox} castShadow receiveShadow /><mesh geometry={g.snorkel} material={M.trim} castShadow receiveShadow /></Part>
      <Part id="radiator" explode={[0.25, 0, 0]} label={[BAY.radiatorX, 0.72, 0]}>
        <mesh geometry={g.core} material={M.aluDark} /><Fins /><mesh geometry={g.sides} material={M.alu} /><mesh geometry={g.tanks} material={M.blackPart} castShadow />
        <mesh name="fan-shroud" geometry={g.shroud} material={M.blackPart} castShadow /><mesh geometry={g.motors} material={M.trim} /><mesh geometry={g.fanBolts} material={M.steel} /><mesh geometry={g.clips} material={M.steel} /><mesh name="radiator-drain" geometry={g.drain} material={M.blackPart} />
        <mesh name="radiator-fan" ref={fan} geometry={g.fan} material={M.trim} position={[FAN_X, RAD.y, FANS[0].z]} /><mesh name="condenser-fan" ref={fan2} geometry={g.fan2} material={M.trim} position={[FAN_X, RAD.y, FANS[1].z]} />
        <mesh geometry={g.hoses} material={M.hose} castShadow /><mesh name="radiator-cap" geometry={g.radCap} material={M.steel} castShadow /><mesh name="radiator-cap" geometry={g.radLabel} material={L.rad} />
        <mesh geometry={g.reserve} material={bay.milky} /><mesh geometry={g.reserveCap} material={bay.milky} /><mesh geometry={g.reserveScrew} material={M.steel} />
      </Part>
      <Part id="battery" explode={[0, 0.3, -0.1]} label={[bx, by + 0.17, bz]}>
        <mesh geometry={g.battery} material={M.battery} castShadow /><mesh geometry={g.batteryLid} material={M.battery} /><mesh geometry={g.posts} material={M.steel} />
        <mesh geometry={g.trayLeg} material={M.steelDark} />
        <mesh material={L.battery} position={[bx + 0.0642, by + 0.01, bz]} rotation={[0, PI / 2, 0]}><planeGeometry args={[0.15, 0.075]} /></mesh>
      </Part>
      <Part id="servo" explode={[-0.02, 0.28, 0.05]} label={[BAY.servo[0], 0.99, BAY.servo[2]]}>
        <mesh geometry={g.servo} material={M.blackPart} castShadow /><mesh geometry={g.master} material={M.alu} castShadow /><mesh geometry={g.masterPorts} material={M.alu} /><mesh geometry={g.masterNuts} material={M.steel} />
        <mesh geometry={g.brakeRes} material={bay.milky} castShadow /><mesh geometry={g.brakeCap} material={bay.cap} castShadow /><mesh geometry={g.brakeDot} material={M.yellow} />
        <mesh geometry={g.clutchRes} material={bay.milky} castShadow /><mesh geometry={g.clutchCap} material={bay.milky} /><mesh geometry={g.clutchBody} material={M.alu} castShadow />
        <mesh geometry={g.clutchSteel} material={M.steel} /><mesh geometry={g.clutchPipe} material={M.steelDark} castShadow /><mesh geometry={g.clutchHose} material={M.rubber} castShadow /><mesh geometry={g.clutchBrackets} material={M.steelDark} castShadow /><mesh geometry={g.clutchClips} material={M.blackPart} />
      </Part>
    </>
  )
}

/** Radiator tubes, instanced. */
function Fins() {
  const n = TUBES, set = (m: THREE.InstancedMesh | null) => { if (!m) return; const x = new THREE.Matrix4(); for (let i = 0; i < n; i++) m.setMatrixAt(i, x.makeTranslation(0, 0, ((i + 0.5) / n - 0.5) * RAD.w)); m.instanceMatrix.needsUpdate = true }
  return <instancedMesh ref={set} args={[undefined, undefined, n]} position={[BAY.radiatorX, RAD.y, 0]}><boxGeometry args={[RAD.t, RAD.h, 0.002]} /><meshStandardMaterial color="#c2c7cb" metalness={0.9} roughness={0.4} /></instancedMesh>
}
