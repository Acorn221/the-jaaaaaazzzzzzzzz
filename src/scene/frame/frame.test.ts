import type { BufferGeometry } from 'three'
import { beforeAll, describe, expect, it } from 'vitest'
import { noseX, sideZ, tailX, topY } from '../../geo/body'
import { BAY } from '../bay/layout'
import { build } from './geo'
import { CHART, chartAt, PADS } from './layout'
import { FRAME_ITEMS } from './items'

type G = BufferGeometry
let B: ReturnType<typeof build>, parts: [string, G][]
beforeAll(() => {
  B = build()
  parts = [...Object.entries(B.outer).map(([k, g]): [string, G] => ['outer ' + k, g]), ...Object.entries(B.inner).map(([k, g]): [string, G] => ['inner ' + k, g]),
    ...(['header', 'bowB', 'bows', 'rearHeader', 'gate', 'rear', 'rails'] as const).map((k): [string, G] => [k, B[k]])]
}, 60000)
describe('bare steel body', () => {
  it('lies inside the outer skin', () => {
    const bad: Record<string, string> = {}
    for (const [name, g] of parts) {
      const p = g.attributes.position; let worst = 0, at = ''
      for (let i = 0; i < p.count; i += 3) {
        const x = p.getX(i), y = p.getY(i), z = Math.abs(p.getZ(i)); if (y < 0.24) continue
        let o = -1
        try { o = Math.min(z - sideZ(x, y), y - topY(x, z)) > 0 ? 1 : Math.max(x > 1 ? x - noseX(y, z) : -1, x < -1 ? tailX(y, z) - x : -1, y > 1 ? y - topY(x, z) : -1, y < 1.3 ? z - sideZ(x, y) : -1) } catch { o = 1 }
        if (o > worst) { worst = o; at = [x, y, z].map(v => v.toFixed(3)).join(' ') }
      }
      if (worst > 0.0015) bad[name] = `${worst.toFixed(4)} at ${at}`
    }
    expect(bad).toEqual({})
  })
  it('has a flat where each hinge, check strap and striker bolts on', () => {
    for (const [name, { at, size }] of Object.entries(PADS)) {
      const zs: number[] = []
      for (const g of Object.values(B.outer)) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) - at[0]) < size[0] / 2 - 0.004 && Math.abs(p.getY(i) - at[1]) < size[1] / 2 - 0.004 && p.getZ(i) > 0) zs.push(p.getZ(i)) }
      expect(zs.length, name).toBeGreaterThan(1); expect(Math.max(...zs.map(z => Math.abs(z - at[2]))), name).toBeLessThan(0.0008)
    }
  })
  it('has a centre pillar and sill as wide and deep as in Honda\'s body-in-white picture', () => {
    const slice = (g: G, a: (x: number, y: number) => boolean) => { const p = g.attributes.position, o: number[][] = []; for (let k = 0; k < p.count; k++) if (p.getZ(k) > 0 && a(p.getX(k), p.getY(k))) o.push([p.getX(k), p.getY(k), p.getZ(k)]); return o }
    for (const [y, wide, deep] of [[1.3, 0.125, 0.015], [1.2, 0.13, 0.02], [0.98, 0.15, 0.033], [0.6, 0.175, 0.033]]) {
      const q = slice(B.outer.bPillar, (_, v) => Math.abs(v - y) < 0.02), x = q.map(v => v[0]), z = q.map(v => v[2])
      expect(Math.abs(Math.max(...x) - Math.min(...x) - wide), `width at ${y}`).toBeLessThan(0.022); expect(Math.max(...z) - Math.min(...z), `depth at ${y}`).toBeGreaterThan(deep)
    }
    const s = slice(B.outer.sill, x => Math.abs(x - 0.4) < 0.03), y = s.map(v => v[1]), z = s.map(v => v[2]); expect(Math.max(...y) - Math.min(...y)).toBeGreaterThan(0.12); expect(Math.max(...z) - Math.min(...z)).toBeGreaterThan(0.035)
  })
  it('puts the strut towers and mounts at the chart\'s points', () => { const b = chartAt('b'); BAY.tower.forEach((v, i) => expect(v).toBeCloseTo(b[i], 3)); expect(CHART.d.h).toBe(340); expect(CHART.d1.h).toBe(351) })
  it('has an owner for every point of the frame repair chart', () => {
    const rails = ['a', 'c4', 'g', 'k', 'l'], bay = ['b', 'd', 'd1'], lower = ['i', 'j', 'm', 'n', 'o', 'p', 'q', 's', 't', 'u', 'v', 'v1', 'w'] // rings tested in rail.test.ts and lower.test.ts, mounts above
    expect([...rails, ...bay, ...lower].sort()).toEqual(Object.keys(CHART).sort())
  })
  it('keeps to its triangle budget', () => { const n = parts.reduce((a, [, g]) => a + g.index!.count / 3, 0); if (n > 185000) console.log('TRIS', n, parts.map(([k, g]) => k + ' ' + g.index!.count / 3).join(', '), 'welds', B.welds.length / 16); expect(n).toBeLessThan(190000); expect(parts.filter(([k]) => k.includes(" ")).reduce((a, [, g]) => a + g.index!.count / 6, 0)).toBeLessThan(66000) })
  it('has a card for every part', () => { for (const [k, v] of Object.entries(FRAME_ITEMS)) { expect(k.startsWith('fr')).toBe(true); expect(v.evidence).toBeTruthy() } })
})
