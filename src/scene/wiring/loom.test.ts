import * as THREE from 'three'
import { expect, test } from 'vitest'
import { noting } from './kit'
import { buildLoom } from './loomShapes'
test('every engine lead ends inside a run, none in the air', () => {
  const R: Record<string, number> = { 'rear run': 9, 'front run': 8.5, 'low run': 8, 'cabin run': 13, 'cover run': 10.5 }, all = noting(buildLoom)
  const runs = all.filter(n => R[n.id]).map(n => ({ r: R[n.id], p: new THREE.CatmullRomCurve3(n.p.map(q => new THREE.Vector3(...q)), false, 'centripetal').getSpacedPoints(500) }))
  // the oxygen sensors' own leads end at their plugs
  const open = all.filter(n => !R[n.id] && !['C102', 'C218'].includes(n.id)).filter(n => { const e = new THREE.Vector3(...n.p[n.p.length - 1]); return !runs.some(t => t.p.some(q => q.distanceTo(e) < t.r)) }).map(n => n.id)
  expect(runs).toHaveLength(5)
  expect(open).toEqual([])
})
