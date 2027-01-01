import { expect, test } from 'vitest'
import { CatmullRomCurve3, Vector3 } from 'three'
import { useUI } from '../../store'
import D from '../../data/circuits.json'
import { CARDS } from '../../ui/wiring/cards'
import { sideOn, useSide } from '../body/lamps/side'
import { buildBodyElectrics } from './bodyShapes'
import { noting } from './kit'
import { rearSeen } from './view/RearWires'

const notes = noting(buildBodyElectrics), run = (id: string) => new CatmullRomCurve3(notes.find(n => n.id === id)!.p.map(p => new Vector3(...p)), false, 'centripetal')
test.each(['front indicator right', 'front indicator left', 'sidelight right', 'sidelight left'])('%s: two wires, on its own side, and its lead ends inside the front harness', id => {
  const n = notes.find(x => x.id === id)!, end = new Vector3(...n.p[n.p.length - 1]), s = id.endsWith('right') ? 1 : -1
  expect(n.wires).toHaveLength(2); for (const p of n.p) expect(p[2] * s).toBeGreaterThan(450)
  expect(Math.min(...run('front run bay').getSpacedPoints(3000).map(p => p.distanceTo(end)))).toBeLessThan(5)
  expect(CARDS[id]).toBeDefined()
})
test('the plugs of both lamps mirror each other', () => { for (const k of ['front indicator', 'sidelight']) { const [x, y, z] = notes.find(n => n.id === k + ' right')!.at!; expect(notes.find(n => n.id === k + ' left')!.at).toEqual([x, y, -z]) } })
test('every indicator circuit names all three lamps of its side', () => {
  for (const s of ['left', 'right']) expect(D.circuits.find(c => c.id === 'indicator-' + s)!.route.runs).toEqual(expect.arrayContaining(['front indicator ' + s, 'door repeater ' + s, 'rear lamp ' + s]))
})
test('sidelights light with the headlamps, or alone', () => {
  expect(sideOn({ lights: false })).toBe(false); expect(sideOn({ lights: true })).toBe(true)
  useSide.getState().flip(); expect(sideOn({ lights: false })).toBe(true); useSide.getState().flip()
})
test('the rear harness is fetched only once something that covers it is gone', () => {
  const u = { ...useUI.getState() }; expect(rearSeen(u)).toBe(false); expect(rearSeen({ ...u, hidden: ['bootTrim'] })).toBe(true); expect(rearSeen({ ...u, body: 'xray' })).toBe(true); expect(rearSeen({ ...u, selected: 'tailLamps' })).toBe(true)
})
test('the compressor lead is on the engine bay harness and passes outside the radiator', () => {
  const n = notes.find(x => x.id === 'compressor clutch')!, end = new Vector3(...n.p[n.p.length - 1]); expect(Math.min(...run('front run bay').getSpacedPoints(3000).map(p => p.distanceTo(end)))).toBeLessThan(5)
  expect(Math.max(...n.p.filter(p => p[1] > 450 && p[1] < 580).map(p => p[0]))).toBeLessThan(1710); expect(Math.min(...n.p.filter(p => p[1] > 450).map(p => p[2]))).toBeGreaterThan(360)
})
