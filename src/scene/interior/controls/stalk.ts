/**
 * The two levers on the steering column, in the wheel's axes: -z runs down the shaft, +x is the car's right.
 * PHOTO: where the light switch leaves the cover and where it ends come from two photos of a 2008 1.4 SE with solved cameras (passenger's door, back seat), within about 5 mm: some
 * 155 mm long, nearly level, leaning 33 degrees back towards the driver. So do its shape (slim root in a framed opening, a ring, a ribbed turning collar, a dished end) and thickness
 * (collar 23 mm, end 19 mm, within 2 mm). The wiper switch from the driver's seat of both cars: a plain thick lever, the joint of its turning end, a scoop for the thumb, its legends.
 * EST: that the wiper switch mirrors the other one's place and lean, and the lengths of the parts along both.
 */
import * as THREE from 'three'
import { merge, rbox } from '../../chassis/geo'
import { turn, type V2 } from './build'

type V3 = [number, number, number]
const from = (s: number): V3 => [s * 0.0595, 0.0283, -0.1348], dir = (s: number) => new THREE.Vector3(s * 0.831, 0.092, 0.549).normalize(), OPENING = { x: 0.0835, y: 0.0245, z: -0.121 }
/** Puts something made along +x, facing +z, on the lever; `s` -1 keeps writing readable from left to right. */
const place = (g: THREE.BufferGeometry, s: number, l: number) => {
  const out = dir(s), ex = out.clone().multiplyScalar(s), ez = new THREE.Vector3(0, 0, 1).addScaledVector(ex, -ex.z).normalize(), a = from(s)
  return g.applyMatrix4(new THREE.Matrix4().makeBasis(ex, new THREE.Vector3().crossVectors(ez, ex), ez)).translate(a[0] + out.x * l, a[1] + out.y * l, a[2] + out.z * l)
}
const LIGHTS: V2[] = [[0, 0], [0.0068, 0], [0.0067, 0.035], [0.0078, 0.07], [0.0095, 0.088], [0.0108, 0.093], [0.0108, 0.097], [0.0098, 0.0978], [0.0098, 0.1005], [0.011, 0.1015], [0.0112, 0.144], [0.0119, 0.1455], [0.0119, 0.149], [0.0108, 0.1555], [0.0098, 0.163], [0.0088, 0.1652], [0.008, 0.164], [0, 0.1615]]
const WIPERS: V2[] = [[0, 0], [0.0075, 0], [0.0075, 0.035], [0.0095, 0.06], [0.0113, 0.078], [0.0118, 0.1112], [0.0111, 0.1116], [0.0111, 0.1124], [0.0118, 0.1128], [0.0118, 0.14], [0.0112, 0.158], [0.0098, 0.1635], [0, 0.1645]]
const round4 = (w: number, h: number, r: number, p: THREE.Path) => { p.moveTo(-w + r, -h); p.lineTo(w - r, -h); p.quadraticCurveTo(w, -h, w, -h + r); p.lineTo(w, h - r); p.quadraticCurveTo(w, h, w - r, h); p.lineTo(-w + r, h); p.quadraticCurveTo(-w, h, -w, h - r); p.lineTo(-w, -h + r); p.quadraticCurveTo(-w, -h, -w + r, -h); return p }
export function stalks() {
  const ribs = Array.from({ length: 22 }, (_, i) => new THREE.BoxGeometry(0.0415, 0.0013, 0.0014).translate(0, 0, 0.0113).rotateX((i / 22) * Math.PI * 2)), end = (s: number): V3 => { const d = dir(s), a = from(s); return [a[0] + d.x, a[1] + d.y, a[2] + d.z] }
  const frame = (s: number) => { const o = round4(0.0122, 0.0155, 0.006, new THREE.Shape()) as THREE.Shape; o.holes.push(round4(0.0098, 0.0128, 0.0042, new THREE.Path())); return merge([new THREE.ExtrudeGeometry(o, { depth: 0.002, bevelSize: 0.0006, bevelThickness: 0.0006, bevelSegments: 1, curveSegments: 3 }), new THREE.PlaneGeometry(0.021, 0.027).translate(0, 0, 0.0008)]).rotateY((s * Math.PI) / 2).translate(s * (OPENING.x - 0.0011), OPENING.y, OPENING.z) }
  return merge([turn(LIGHTS, from(-1), end(-1), 24), place(merge(ribs), -1, 0.1228), turn(WIPERS, from(1), end(1), 24, 0.94), frame(1), frame(-1)])
}
/** The raised surround of each opening, part of the column's cover. PHOTO for its outline; it stands out 4 mm, EST. */
export const surrounds = () => merge([-1, 1].map(s => rbox(0.022, 0.038, 0.032, 0.0095, 3).translate(s * (OPENING.x - 0.011), OPENING.y - 0.0025, OPENING.z)))
/** The thumb's scoop near the end of the wiper lever: a shallow dark oval. PHOTO */
export const scoop = () => { const g = new THREE.CircleGeometry(1, 28), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 0.012, y = p.getY(i) * 0.006; p.setXYZ(i, x, y, Math.sqrt(0.0118 ** 2 - y * y) + 0.0001) } g.computeVertexNormals(); return place(g, 1, 0.143) }
/** A legend laid round the lever: middle `l` along it, `w` long and `h` round it, from cell `i` of the shared texture. */
export function round(i: number, s: number, l: number, w: number, h: number, r: number) {
  const g = new THREE.PlaneGeometry(w, h, 1, 10), uv = g.attributes.uv, p = g.attributes.position, m = Math.max(w, h)
  for (let k = 0; k < uv.count; k++) { uv.setXY(k, ((i % 4) + 0.5 + ((uv.getX(k) - 0.5) * w) / m) / 4, 1 - (Math.floor(i / 4) + 0.5 - ((uv.getY(k) - 0.5) * h) / m) / 2); const a = p.getY(k) / r; p.setXYZ(k, p.getX(k), Math.sin(a) * r, Math.cos(a) * r) }
  g.computeVertexNormals(); return place(g, s, l)
}
