import * as THREE from 'three'
import type { V3 } from './layout'

/** Smooth sheet through a grid of points. */
export function sheet(rows: V3[][], flip = false) {
  const nv = rows[0].length, p = rows.flat(2), uv: number[] = [], ix: number[] = []
  rows.forEach((r, i) => r.forEach((_, j) => uv.push(i / (rows.length - 1), j / (nv - 1))))
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < nv - 1; j++) {
    const a = i * nv + j, b = a + nv
    flip ? ix.push(a, a + 1, b, b, a + 1, b + 1) : ix.push(a, b, a + 1, b, b + 1, a + 1)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g
}
/** Round the corners of a section by Chaikin cutting, so the pressings have soft folds. */
export function soften(s: V3[], n = 2): V3[] {
  for (let k = 0; k < n; k++) s = [s[0], ...s.slice(0, -1).flatMap((a, i): V3[] => { const b = s[i + 1]; return [a.map((v, q) => v * 0.75 + b[q] * 0.25) as V3, a.map((v, q) => v * 0.25 + b[q] * 0.75) as V3] }), s[s.length - 1]]
  return s
}
