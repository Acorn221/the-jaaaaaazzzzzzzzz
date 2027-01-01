import { search } from '../../ui/find/search'
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { buildHvac } from './build'
import { FAN, FILTER } from './blower'
import { DRUM, SIDE } from './casing'
import { type Cable, ENDS, freshAngle, MIX, mixAngle, modeAngle, pin } from './flaps'
import { HVAC_ITEMS } from './items'
import { CORE, STUBS } from './matrix'
import { HOSE, INLET, OUTLET } from './hoses'
import { FIXINGS } from '../../data/fixings'

const all = buildHvac(), list: [string, THREE.BufferGeometry][] = []
for (const [k, v] of Object.entries(all)) if (v instanceof THREE.BufferGeometry) list.push([k, v]); else for (const [n, g] of Object.entries(v)) if (g) list.push([k + '.' + n, g as THREE.BufferGeometry])
const tris = (g: THREE.BufferGeometry) => (g.index ? g.index.count : g.attributes.position.count) / 3
const box = (g: THREE.BufferGeometry) => { g.computeBoundingBox(); return g.boundingBox! }

describe('cabin air system', () => {
  it('has sound shapes', () => {
    for (const [n, g] of list) { expect(g.attributes.position.count, n).toBeGreaterThan(0); expect(Array.from(g.attributes.position.array).every(Number.isFinite), n).toBe(true); if (g.index) expect(Array.from(g.index.array).reduce((a, b) => Math.max(a, b), 0), n).toBeLessThan(g.attributes.position.count) }
  })
  it('stays within its share of triangles', () => { const n = list.reduce((a, [, g]) => a + tris(g), 0); console.log(list.map(([k, g]) => `${k} ${tris(g)}`).join(', '), 'TOTAL', n); expect(n).toBeLessThan(100000) })
  it('keeps the measured sizes', () => {
    expect([CORE.w, CORE.l, CORE.d]).toEqual([0.138, 0.1795, 0.026]); expect([FILTER.l, FILTER.w, FILTER.h]).toEqual([0.177, 0.184, 0.03])
    const s = box(all.element.frame).getSize(new THREE.Vector3()); expect(s.x).toBeCloseTo(0.177, 3); expect(s.z).toBeCloseTo(0.184, 3); expect(s.y).toBeCloseTo(0.03, 3)
  })
  it('leaves the clutch pedal its room', () => {
    for (const g of [all.casing, all.cover.cover, all.feet.right]) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getX(i) > 0.74 && p.getX(i) < 1.03) expect(p.getZ(i)).toBeLessThan(p.getY(i) < 0.56 ? 0.1185 : 0.1505) }
  })
  it('lets the fan turn freely, with an open way out to the heater', () => {
    const g = all.blower.casing.index ? all.blower.casing.toNonIndexed() : all.blower.casing, m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), y = (FAN.y0 + FAN.y1) / 2
    const reach = (a: number) => new THREE.Raycaster(new THREE.Vector3(FAN.x, y, FAN.z), new THREE.Vector3(Math.cos(a), 0, Math.sin(a))).intersectObject(m)[0]?.distance ?? 9
    for (let i = 0; i < 90; i++) expect(reach((i / 90) * 2 * Math.PI)).toBeGreaterThan(FAN.r + 0.0012 + 0.002)
    for (const x of [0.98, 1, 1.02]) expect(reach(Math.atan2(-0.24 - FAN.z, x - FAN.x))).toBeGreaterThan(0.1)
  })
  it('keeps the matrix inside the casing', () => { expect(box(all.matrix.metal).min.z).toBeGreaterThan(SIDE.l + 0.0024) })
  it('names a source or a doubt on every card', () => { for (const c of Object.values(HVAC_ITEMS)) { expect(c.evidence!.note.length).toBeGreaterThan(20); if (c.evidence!.level === 'estimated') expect(c.evidence!.note).toMatch(/estimated|not known|not modelled/) } })
  it('opens the part itself, not its tray, for the everyday names', () => {
    for (const [q, id] of [['pollen filter', 'hvFilter'], ['cabin filter', 'hvFilter'], ['cabin air filter', 'hvFilter'], ['heater matrix', 'hvMatrix'], ['blower motor', 'hvFan'], ['evaporator', 'hvEvaporator'], ['blower resistor', 'hvResistor']]) expect([q, search(q)[0]?.id]).toEqual([q, id])
  })
  it('turns both heater flaps without touching each other or the walls', () => {
    const tip = (a: number) => [MIX.x + MIX.len * Math.cos(a), MIX.y + MIX.len * Math.sin(a)]
    for (let t = 0; t <= 7; t += 0.25) { const [x, y] = tip(mixAngle(t)); expect(x, `x at ${t}`).toBeLessThan(0.972); expect(x, `x at ${t}`).toBeGreaterThan(0.827); expect(Math.hypot(x - DRUM.x, y - DRUM.y) - 0.0035, `spindle at ${t}`).toBeGreaterThan(0.001) }
    for (let m = 0; m < 5; m++) { const a = modeAngle(m), S = (42 * Math.PI) / 180, R = DRUM.r - 0.008; for (const e of [a - S, a + S]) expect(DRUM.y + R * Math.sin(e)).toBeGreaterThan(MIX.y + MIX.len * 0.9) }
  })
  it('keeps every cable end short of its pin all the way', () => {
    const turns: Record<Cable, number[]> = { mix: [0, 1, 2, 3, 4, 5, 6, 7].map(mixAngle), mode: [0, 1, 2, 3, 4].map(modeAngle), fresh: [freshAngle(true), freshAngle(false)] }
    for (const k of Object.keys(turns) as Cable[]) for (const a of turns[k]) { const [x, y] = pin(k, a); expect(Math.hypot(x - ENDS[k][0], y - ENDS[k][1]), `${k} at ${a.toFixed(2)}`).toBeGreaterThan(0.008) }
  })
  it('pushes both hoses on to the matrix pipes and straight on past the brake lines', () => {
    for (const [h, s] of [[OUTLET, STUBS.outlet], [INLET, STUBS.inlet]] as const) { const d = Math.min(...h.map(p => Math.hypot(p[0] - s.at[0], p[1] - s.at[1], p[2] - s.at[2]))); expect(d).toBeLessThan(1e-6); expect(h[0][0]).toBeLessThan(s.at[0] - 0.02) }
    expect(HOSE).toBeGreaterThan(0.0085)
  })
  it('puts every recorded fixing on the part it holds', () => {
    const of: Record<string, unknown[]> = { hvCase: [all.casing], hvBlower: [all.blower.screws], hvFan: [all.motor.screws], hvResistor: [all.resistor.screws], hvMatrixCover: [all.cover.screws], hvEvapDuct: [all.evapDuct.screws], hvValveCover: [all.valveCover.screws], hvHoses: [all.hoses.clamps, all.hoses.clip], hvCables: [all.cables.clamps], hvRear: [all.rear.clips] }
    for (const f of FIXINGS.filter(f => f.id.startsWith('hv-'))) { let d = 9; for (const g of of[f.holds] as THREE.BufferGeometry[]) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) d = Math.min(d, Math.hypot(p.getX(i) - f.at[0], p.getY(i) - f.at[1], p.getZ(i) - f.at[2])) } expect(d, f.id).toBeLessThan(0.007) }
  })
})
