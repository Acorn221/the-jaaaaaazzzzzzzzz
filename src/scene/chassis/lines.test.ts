import { expect, test } from 'vitest'
import * as THREE from 'three'
import type { V3 } from './geo'
import { brakeLines, ROW } from './Pipes'
import { gunzipSync } from 'node:zlib'
import { MeshBVH } from 'three-mesh-bvh'
import { decode } from '../../perf/bake/decode'
import { encode, ready } from '../../perf/bake/encode.mjs'
import { unpack } from '../../perf/pack'
import { build, fuelLine } from './Underbody'
import { pumpCover } from './pumpCover'
import { BREATHER } from './pumpTop'
import { floorSheet } from '../frame/floor'
import { tunnelCarpet } from '../interior/tunnelCarpet'
import { buildTankWires } from '../wiring/rearShapes'
import { LEVERS } from '../interior/console/Console'
import { BOXES } from '../../ui/find/boxes'

const curve = (q: V3[], tension: number) => new THREE.CatmullRomCurve3(q.map(p => new THREE.Vector3(...p)), false, 'catmullrom', tension)
/** Points of a line every 1.5 mm or so, on the bulkhead and between tunnel and servo */
const walk = (q: V3[], tension: number) => { const c = curve(q, tension); return c.getSpacedPoints(Math.ceil(c.getLength() / 0.0015)).filter(p => p.x > 1.118 && p.z > -0.2 && p.z < 0.15 && p.y < 0.7) }
const fuel = [0, 1].map(fuelLine)
const all = brakeLines(), LINES = ([['rear right', all[0], 2.8], ['rear left', all[1], 2.8], ['front left', all[3], 2.8], ['fuel a', fuel[0], 4], ['fuel b', fuel[1], 4]] as [string, V3[], number][]).map(([n, q, r]) => ({ n, r, p: walk(q, r > 3 ? 0.5 : 0.25) }))

test('lines on the bulkhead keep clear of each other', () => {
  for (let a = 0; a < LINES.length; a++) for (let b = a + 1; b < LINES.length; b++) {
    const A = LINES[a], B = LINES[b]; let d = 9, at = new THREE.Vector3()
    for (const p of A.p) for (const q of B.p) { const l = p.distanceTo(q); if (l < d) { d = l; at = p } }
    expect(d * 1000 - A.r - B.r, `${A.n} to ${B.n} at ${at.toArray().map(v => v.toFixed(3))}`).toBeGreaterThan(1.5)
  }
})
test('and of the gear cables\' plate, the felt and the heater hoses', () => {
  for (const { n, r, p } of LINES) for (const q of p) {
    const at = `${n} at ${q.toArray().map(v => v.toFixed(3))}`
    // plate: interior/controls, z -0.117 to -0.0884, y 0.543 to 0.64; the felt's face is at x 1.133
    expect(Math.hypot(Math.max(0, -0.117 - q.z, q.z + 0.0884), Math.max(0, 0.543 - q.y, q.y - 0.64)) * 1000 - r, 'plate, ' + at).toBeGreaterThan(3)
    if (q.y > 0.5) expect((q.x - 1.133) * 1000 - r, 'felt, ' + at).toBeGreaterThan(0.5)
    // hoses of about 25 mm on the heater's 17 mm pipes (places from the heater's drawing, 00-NEXT.md); they fall 0.4 mm for each mm forward
    for (const [y, z] of [[0.621, -0.027], [0.717, 0.093]]) expect(Math.hypot(q.y - (y - 0.4 * (q.x - 1.117)), q.z - z) * 1000 - r - 12.5, 'heater hose, ' + at).toBeGreaterThan(4)
  }
})
test('fuel lines pass the harness stay on the gearbox', () => {
  const [x0, y0, z0, x1, y1, z1] = (BOXES as unknown as Record<string, number[]>).gbHarnessStay, stay = new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1))
  for (const { n, r, p } of LINES) if (n.startsWith('fuel')) for (const q of p) expect(stay.distanceToPoint(q) * 1000 - r, `${n} at ${q.toArray().map(v => v.toFixed(3))}`).toBeGreaterThan(3)
})
test('under the floor the four lines never meet, from the pump to the bulkhead', () => {
  const under = ([['rear right', all[0], 2.5, 0.25], ['rear left', all[1], 2.5, 0.25], ['feed', fuel[0], 4, 0.5], ['vapour', fuel[1], 4, 0.5]] as [string, V3[], number, number][]).map(([n, q, r, t]) => { const c = curve(q, t); return { n, r, p: c.getSpacedPoints(Math.ceil(c.getLength() / 0.0015)).filter(p => p.x > -0.14 && p.x < 1.1 && p.y < 0.47) } })
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) {
    const A = under[a], B = under[b]; let d = 9, at = new THREE.Vector3()
    for (const p of A.p) for (const q of B.p) { const l = p.distanceTo(q); if (l < d) { d = l; at = p } }
    expect(d * 1000 - A.r - B.r, `${A.n} to ${B.n} at ${at.toArray().map(v => v.toFixed(3))}`).toBeGreaterThan(1)
  }
})
test('at the clip ahead of the tank the brake pipes are on the outside (photo from below)', () => {
  const z = [all[0], all[1], fuel[0], fuel[1]].map((q, i) => { const c = curve(q, i < 2 ? 0.25 : 0.5).getSpacedPoints(3000).filter(p => p.y < 0.2 && p.x > 0.4); return c.reduce((m, p) => (Math.abs(p.x - 0.517) < Math.abs(m.x - 0.517) ? p : m)).z })
  expect(z[1]).toBeLessThan(z[0]); expect(z[0]).toBeLessThan(z[3]); expect(z[3]).toBeLessThan(z[2]); expect(ROW.length).toBe(4)
})
test('the fuel lines leave the tank beside the pump\'s lead, not through it', () => {
  const w = buildTankWires().s as unknown as THREE.BufferGeometry, a = w.attributes.position, lead = Array.from({ length: a.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(a, i)), big = lead.some(p => p.length() > 20); if (big) lead.forEach(p => p.multiplyScalar(0.001))
  for (const [i, q] of fuel.entries()) { const p = curve(q, 0.5).getSpacedPoints(2500).filter(v => v.x < 0.35), d = Math.min(...p.map(v => Math.min(...lead.map(l => l.distanceTo(v))))); expect(d * 1000 - 4, `line ${i}`).toBeGreaterThan(3); expect(d).toBeLessThan(0.1) }
})

test('over the tank the lines keep clear of tank, floor and the pump\'s cover', () => {
  const tree = (g: THREE.BufferGeometry) => { const n = new THREE.BufferGeometry(); n.setAttribute('position', g.attributes.position); n.setIndex(g.index ? g.index.clone() : [...Array(g.attributes.position.count).keys()]); return new MeshBVH(n) }
  const f = floorSheet(), sheet = new THREE.BufferGeometry(); sheet.setAttribute('position', new THREE.Float32BufferAttribute(f.p, 3)); sheet.setIndex(f.i)
  const G = build(), C = pumpCover(), near = { floor: tree(sheet), tank: tree(G.tank), ring: tree(G.ring), cover: tree(C.sheet) }, gap = (t: MeshBVH, p: THREE.Vector3) => (t.closestPointToPoint(p) as { distance: number }).distance * 1000
  for (const [n, q, r, t] of [['rear right', all[0], 2.5, 0.25], ['rear left', all[1], 2.5, 0.25], ['feed', fuel[0], 4, 0.5], ['vapour', fuel[1], 4, 0.5], ['third hose', BREATHER, 4, 0.5]] as [string, V3[], number, number][]) for (const p of curve(q, t).getSpacedPoints(3000)) if (p.x > -0.1 && p.x < 0.4 && p.y > 0.24) for (const [k, b] of Object.entries(near)) expect(gap(b, p) - r, `${n} to ${k} at ${p.toArray().map(v => v.toFixed(3))}`).toBeGreaterThan(0.9)
})
test('everything built for the underbody is drawn', async () => {
  const fs = await import('node:fs' as string), text: string = fs.readFileSync('src/scene/chassis/Underbody.tsx', 'utf8'), whole = (v: unknown) => v instanceof THREE.BufferGeometry
  for (const [k, v] of Object.entries(build())) for (const n of whole(v) ? [k] : Object.keys(v as object).filter(q => whole((v as unknown as Record<string, unknown>)[q])).map(q => `${k}.${q}`)) expect(text, n).toContain(`geometry={G.${n}}`)
})
test('pump lead, cover, clips and screws stay under the carpet at every corner, at least 1 mm for the lead, also as thinned for phones', async () => {
  await ready; const bad: string[] = []
  type G = THREE.BufferGeometry
  const phone = async (v: Record<string, G>) => { const u = gunzipSync(encode(v, { mm: 1 })); return unpack(await decode(u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength) as ArrayBuffer, new Set())) as Record<string, G> }
  const { sheet, screws, grommet, clips } = pumpCover(), full: Record<string, G> = { carpet: tunnelCarpet(), lead: buildTankWires().s, sheet, screws, grommet, clips }, up = new THREE.Vector3(0, 1, 0)
  for (const [kind, all] of [['full', full], ['phone', await phone(full)]] as const) {
    const c = new THREE.BufferGeometry(); c.setAttribute('position', all.carpet.attributes.position); if (all.carpet.index) c.setIndex(all.carpet.index.clone())
    const carpet = new MeshBVH(c); let seen = 0
    for (const n of ['lead', 'sheet', 'screws', 'grommet', 'clips']) { const a = all[n].attributes.position, p = new THREE.Vector3(); let low = 9, at = ''
      for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i); const y = p.y; p.y -= 0.06; const h = carpet.raycastFirst(new THREE.Ray(p, up), THREE.DoubleSide); if (!h) { expect(n, `${kind}: no carpet over the lead at ${p.x} ${p.z}`).not.toBe('lead'); continue } seen++; if (h.point.y - y < low) { low = h.point.y - y; at = [p.x, y, p.z].map(v => v.toFixed(3)).join(' ') } }
      if (low < 0.001) bad.push(`${kind} ${n} ${(low * 1000).toFixed(2)} at ${at}`) }
    expect(seen).toBeGreaterThan(300)
  }
  expect(bad, 'less than 1 mm under the carpet').toEqual([])
})
test('the pump lead passes between the feet of the gear lever\'s housing', () => {
  const a = buildTankWires().s.attributes.position
  for (const d of [-0.06, 0.06]) for (const z of [-0.038, 0.038]) for (let i = 0; i < a.count; i++) expect(Math.hypot(a.getX(i) - LEVERS.gear[0] - d, a.getZ(i) - z)).toBeGreaterThan(0.017 + 0.003) // feet 17 mm in radius: interior/controls/Controls.tsx
})
