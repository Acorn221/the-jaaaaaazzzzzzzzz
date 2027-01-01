/** Cast roof of one combustion chamber, with its valve and plug openings. Millimetres, built on another thread. */
import * as THREE from 'three'
import { lathe, type V2 } from '../../geo/mech'
import { GASKET, ROOF, VALVES, roofAt } from './chamber'
import { DK, OX, PLUG } from './dims'

const WALL = 3.5
export function roofShell(z0: number): THREE.BufferGeometry[] {
  const holes = [...VALVES.map(v => ({ x: v.x, z: v.z, a: (v.r + 1) * 0.966, b: v.r + 1 })), ...[1, -1].map(s => ({ x: s * PLUG.x, z: s * PLUG.z, a: 7.4, b: 7.1 }))]
  const NR = 34, NA = 120, V: V2[] = [[0, 0]], tris: number[][] = []
  for (let i = 1; i <= NR; i++) for (let j = 0; j < NA; j++) { const a = (j / NA) * Math.PI * 2, r = (ROOF.bore * i) / NR; V.push([r * Math.cos(a), r * Math.sin(a)]) }
  const id = (i: number, j: number) => (i ? 1 + (i - 1) * NA + (j % NA) : 0)
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { if (i) tris.push([id(i, j), id(i, j + 1), id(i + 1, j)]); tris.push([id(i, j + (i ? 1 : 0)), id(i + 1, j + 1), id(i + 1, j)]) }
  // points inside an opening go out to its edge; triangles that lie wholly inside go
  const inside = V.map(([x, z]) => holes.findIndex(h => ((x - h.x) / h.a) ** 2 + ((z - h.z) / h.b) ** 2 < 1)), keep = tris.filter(t => t.some(k => inside[k] < 0))
  V.forEach((p, k) => { const h = holes[inside[k]]; if (h) { const e = Math.hypot((p[0] - h.x) / h.a, (p[1] - h.z) / h.b) || 1; p[0] = h.x + (p[0] - h.x) / e; p[1] = h.z + (p[1] - h.z) / e } })
  const pos = (up: number) => V.flatMap(([x, z]) => [OX + x, DK + GASKET + roofAt(x, z) + up, z0 + z])
  const make = (p: number[], ix: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g }
  const n = V.length, edge = new Map<string, [number, number]>()
  for (const t of keep) for (let e = 0; e < 3; e++) { const a = t[e], b = t[(e + 1) % 3], back = `${b},${a}`; if (edge.has(back)) edge.delete(back); else edge.set(`${a},${b}`, [a, b]) }
  return [
    make(pos(0), keep.flatMap(t => [t[0], t[2], t[1]])), make(pos(WALL), keep.flat()), make([...pos(0), ...pos(WALL)], [...edge.values()].flatMap(([a, b]) => [a, b, b + n, a, b + n, a + n])),
    lathe([[ROOF.bore, GASKET], [ROOF.bore, GASKET + WALL], [42, GASKET + WALL], [42, GASKET], [ROOF.bore, GASKET]], 'y', [OX, DK, z0]),
  ]
}
