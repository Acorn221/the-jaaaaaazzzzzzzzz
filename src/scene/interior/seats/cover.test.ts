import * as THREE from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { expect, it } from 'vitest'
import { buildBoot } from '../boot/geo'
import { buildSeats } from './build'
import { buildCover } from './cover'
import { still } from './motion'
import { rearParts } from './pose'

/* The boot cover stays in place while one rear seat folds or its cushion lifts, so neither may touch it. The hooks are moulded to the side trim. */
const { hooks: _, ...cover } = buildCover(), B = buildSeats() as unknown as Record<string, Record<string, THREE.BufferGeometry> & { m: never }>
const trees = Object.entries(cover).map(([n, g]) => ({ n, t: new MeshBVH(g as THREE.BufferGeometry) }))
const flat = (o: unknown, n = 'boot'): [string, THREE.BufferGeometry][] => (o instanceof THREE.BufferGeometry ? [[n, o]] : o && typeof o === 'object' ? Object.entries(o).flatMap(([k, x]) => flat(x, `${n}.${k}`)) : [])
it.each(['L', 'R'] as const)('%s seat moves clear of the boot cover', k => {
  const bad = new Set<string>()
  for (let i = 0; i <= 40; i++) for (const s of [{ ...still(), dive: i / 40, up: 0 }, { ...still(), tip: i / 40 }, { ...still(), up: 1 }]) for (const [p, m] of Object.entries(rearParts(k, B[k].m, s))) if (B[k][p]) for (const c of trees) if (c.t.intersectsGeometry(B[k][p], m)) bad.add(`${p} / ${c.n}`)
  expect([...bad]).toEqual([])
}, 120000)
it('hangs clear of the boot lining', () => {
  const at = new THREE.Matrix4(), bad: string[] = []
  for (const [n, g] of flat(buildBoot())) {
    g.computeBoundingBox(); const near = trees.filter(c => c.t.getBoundingBox(new THREE.Box3()).intersectsBox(g.boundingBox!)); if (!near.length) continue
    ;(g as unknown as { boundsTree: MeshBVH }).boundsTree = new MeshBVH(g); for (const c of near) if (c.t.intersectsGeometry(g, at)) bad.push(`${n} / ${c.n}`)
  }
  expect(bad).toEqual([])
}, 60000)
it('hangs no lower than 40 mm below its catches', () => { (cover.sheet as THREE.BufferGeometry).computeBoundingBox(); expect(cover.sheet.boundingBox!.min.y).toBeGreaterThan(1.0) })
