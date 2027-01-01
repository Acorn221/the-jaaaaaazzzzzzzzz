import { expect, it } from 'vitest'
import * as THREE from 'three'
import { BOARD } from '../../chassis/rack/layout'
import { COVER_R, jointCover, SKIRT_R } from './cover'
import { buildRack } from '../../chassis/rack/geo'
import { armBend, BRAKE_FACE, BRAKE_PAD_Z, BRAKE_TURN, CLUTCH_FACE, CLUTCH_PAD_Z, CLUTCH_TURN, JOINT_LOW, PEDAL_Z, PIVOT, SHAFT_TOP } from './rods'

/** Clutch and brake pads, from released to fully pressed, against the steering shaft, its lower joint and the rubber boot and the joint's cover. Sizes repeat Controls.tsx. */
const V = THREE.Vector3, Z = new V(0, 0, 1), J = new V(...JOINT_LOW), down = BOARD.dir.clone().negate()
const top = new V(...SHAFT_TOP), up = top.clone().sub(J).normalize()
/** [from, to, radius] along either shaft from the joint: cross, collar, clamp bolt as it turns, shaft */
const STEEL = (l: number) => [[-0.0045, 0.018, 0.0175], [0.012, 0.034, 0.0135], [0.0215, 0.0305, 0.0237], [0, l * 0.615, 0.0095], [l * 0.615, l, 0.0128]]
const toSteel = (p: THREE.Vector3) => Math.min(...([[down, 0.12], [up, J.distanceTo(top)]] as const).flatMap(([d, l]) => {
  const v = p.clone().sub(J), s = v.dot(d), r = Math.sqrt(Math.max(0, v.lengthSq() - s * s)); return STEEL(l).map(([a, b, q]) => Math.hypot(Math.max(0, a - s, s - b), Math.max(0, r - q)))
}))
/** Points over the rubber pad, front and back, and over the arm behind it, with the pedal turned by `a` */
function pad(f: readonly [number, number], w: number, z: number, a: number, armZ: number) {
  const out: THREE.Vector3[] = [], half = [[0.36, 0.025], [0.5, 0.018], [0.5, 0], [0.46, -0.019], [0.32, -0.025]]
  for (const [u, v] of half) for (const s of [-1, 0, 1]) for (const x of [-0.005, 0.012]) out.push(new V(x, v, u * w * s).applyAxisAngle(Z, -0.45).add(new V(f[0], f[1], 0)).applyAxisAngle(Z, a).add(new V(PIVOT[0], PIVOT[1], z)))
  const line = [[0, 0.012], [-0.006, -0.12], [f[0] + 0.029, f[1] + 0.055], [f[0] + 0.025, f[1] + 0.004]]
  for (let k = 0; k < 3; k++) for (let t = 0; t <= 1; t += 0.125) for (const x of [-0.013, 0.013]) for (const s of [-0.004, 0.004]) out.push(new V(line[k][0] + (line[k + 1][0] - line[k][0]) * t + x, line[k][1] + (line[k + 1][1] - line[k][1]) * t, 0).applyAxisAngle(Z, a).add(new V(PIVOT[0], PIVOT[1], armZ + s + (z - armZ) * armBend(line[k][1] + (line[k + 1][1] - line[k][1]) * t))))
  return out
}
const boot = (() => { const q = (buildRack().grommet as THREE.BufferGeometry).attributes.position; return Array.from({ length: q.count }, (_, i) => new V().fromBufferAttribute(q, i)).filter(p => p.clone().sub(BOARD.at).dot(BOARD.n) < 0) })()
const cover = Object.values(jointCover()).flatMap(g => { const q = g.attributes.position; return Array.from({ length: q.count }, (_, i) => new V().fromBufferAttribute(q, i)) })
const gaps = (f: readonly [number, number], w: number, z: number, turn: number, armZ: number) => {
  let steel = 1, rubber = 1, plastic = 1
  for (let i = 0; i <= 20; i++) for (const p of pad(f, w, z, (turn * i) / 20, armZ)) { steel = Math.min(steel, toSteel(p)); for (const b of boot) rubber = Math.min(rubber, b.distanceTo(p)); for (const b of cover) plastic = Math.min(plastic, b.distanceTo(p)) }
  return { steel, rubber, plastic }
}
it('uses the same column joint as the steering gearbox', () => { // the shaft must run from the pinion through the joint
  const v = J.clone().sub(BOARD.at); expect(v.clone().cross(BOARD.dir).length()).toBeLessThan(0.0005); expect(boot.length).toBeGreaterThan(100)
})
for (const [name, f, w, z, turn, armZ] of [['clutch', CLUTCH_FACE, 0.058, PEDAL_Z[0] + CLUTCH_PAD_Z, CLUTCH_TURN, PEDAL_Z[0]], ['brake', BRAKE_FACE, 0.064, PEDAL_Z[1] + BRAKE_PAD_Z, BRAKE_TURN, PEDAL_Z[1]]] as const)
  it(`${name} pad clears the shaft and joint by 12 mm, and the boot and cover by 10 mm, through its whole stroke`, () => {
    const g = gaps(f, w, z, turn, armZ), mm = Object.fromEntries(Object.entries(g).map(([k, v]) => [k, Math.round(v * 1e4) / 10]))
    for (const [k, v] of Object.entries(mm)) expect(v, JSON.stringify(mm)).toBeGreaterThanOrEqual(k === 'steel' ? 12 : 10)
  })
/** A shoe 100 mm wide with its ball on the pad: sole from 120 mm below the pad's centre to 80 mm above it, 45 to 75 mm thick. It turns with the pad. */
function shoe(f: readonly [number, number], z: number, a: number) {
  const out: THREE.Vector3[] = []
  for (let s = -0.12; s <= 0.081; s += 0.02) { const t = s < -0.05 ? 0.075 : 0.07 - ((s + 0.05) / 0.13) * 0.025
    for (const h of [0.004, t / 2, t]) for (const w of [-0.05, -0.025, 0, 0.025, 0.05]) out.push(new V(-h, s, w).applyAxisAngle(Z, -0.45).add(new V(f[0], f[1], 0)).applyAxisAngle(Z, a).add(new V(PIVOT[0], PIVOT[1], z))) }
  return out
}
for (const [name, f, z, turn] of [['clutch', CLUTCH_FACE, PEDAL_Z[0] + CLUTCH_PAD_Z, CLUTCH_TURN], ['brake', BRAKE_FACE, PEDAL_Z[1] + BRAKE_PAD_Z, BRAKE_TURN]] as const)
  it(`leaves room for a shoe on the ${name} pad beside the shaft and the joint's cover`, () => {
    let steel = 1, plastic = 1
    for (let i = 0; i <= 10; i++) for (const p of shoe(f, z, (turn * i) / 10)) { steel = Math.min(steel, toSteel(p)); for (const b of cover) plastic = Math.min(plastic, b.distanceTo(p)) }
    const mm = [steel, plastic].map(v => Math.round(v * 1e4) / 10)
    for (const v of mm) expect(v, `${mm}`).toBeGreaterThanOrEqual(10)
  })
it('takes the shaft past the pedal arms well above the pads', () => {
  const y = (x: number) => J.y + ((top.y - J.y) * (x - J.x)) / (top.x - J.x)
  for (const f of [CLUTCH_FACE, BRAKE_FACE]) expect(y(PIVOT[0] + f[0]) - (PIVOT[1] + f[1])).toBeGreaterThan(0.12)
  expect(J.x - (PIVOT[0] + BRAKE_FACE[0])).toBeGreaterThan(0.1)
})
it('keeps the turning lower yoke off the carpet and out of the boot', () => {
  const side = new V(0, 0, 1).addScaledVector(down, -down.z).normalize(), other = new V().crossVectors(down, side), pts: THREE.Vector3[] = []
  for (const [a, b, r] of [[-0.0045, 0.018, 0.0175], [0.012, 0.034, 0.0135], [0.0215, 0.0305, 0.0237]]) for (const s of [a, b]) for (let i = 0; i < 48; i++) { const w = (i / 24) * Math.PI; pts.push(J.clone().addScaledVector(down, s).addScaledVector(side, Math.cos(w) * r).addScaledVector(other, Math.sin(w) * r)) }
  expect(Math.min(...pts.map(p => -p.clone().sub(BOARD.at).dot(BOARD.n)))).toBeGreaterThan(0.0069 + 0.004)
  expect(pts.reduce((m, p) => boot.reduce((k, b) => Math.min(k, b.distanceTo(p)), m), 1)).toBeGreaterThan(0.004)
})
it('leaves room inside the cover for the turning joint, and keeps the cover on the carpet', () => {
  expect(COVER_R - 0.0237).toBeGreaterThan(0.003)
  const shell = cover.filter(p => p.clone().sub(J).dot(up) < 0.03), off = (p: THREE.Vector3) => Math.abs(p.clone().sub(BOARD.at).dot(BOARD.n))
  expect(Math.min(...shell.map(toSteel))).toBeGreaterThan(0.002); expect(Math.min(...cover.map(off))).toBeGreaterThan(0.0065) // the carpet's face is 6.9 mm from the steel
})
it("hides the boot's lip and the square hole in the toe board under the cover's skirt", () => {
  const lip = Math.max(...boot.map(p => { const v = p.clone().sub(BOARD.at); return v.addScaledVector(BOARD.dir, -v.dot(BOARD.n) / BOARD.dir.dot(BOARD.n)).length() })) // from the shaft, along the board
  expect(SKIRT_R).toBeGreaterThan(lip); expect(SKIRT_R).toBeGreaterThan(0.0444) // corner of the carpet's opening, measured by the rack's owner
})
