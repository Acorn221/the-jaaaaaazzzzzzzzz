/** The four jacking points on the sills, and the marks that show from below where a jack goes. Positions and sources: data/jacking.ts. */
import * as THREE from 'three'
import { SILL_POINTS as P, TROLLEY_POINTS as T } from '../../data/jacking'

const merge = (list: [THREE.Shape, (g: THREE.BufferGeometry) => THREE.BufferGeometry, number][]) => {
  const p: number[] = [], n: number[] = []
  for (const [s, put, depth] of list) {
    const raw = depth ? new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }) : new THREE.ShapeGeometry(s, 24), g = put(raw.index ? raw.toNonIndexed() : raw)
    p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2).map((_, i) => p[Math.floor(i / 2) * 3 + (i % 2)]), 2))
  g.computeBoundingBox(); g.computeBoundingSphere(); return g
}
/** Outline of one tab seen from the right: lower corners eased, two notches. */
function outline() {
  const s = new THREE.Shape(), { half: h, low, top, notch: q } = P, c = 0.003
  s.moveTo(-h, top); s.lineTo(-h, low + c); s.lineTo(-h + c, low)
  for (const x of [-q.at, q.at]) { s.lineTo(x - q.half, low); s.lineTo(x - q.half + 0.003, low + q.deep); s.lineTo(x + q.half - 0.003, low + q.deep); s.lineTo(x + q.half, low) }
  s.lineTo(h - c, low); s.lineTo(h, low + c); s.lineTo(h, top); return s
}
const SIDES = [1, -1], ENDS = [P.front, P.rear]
/** All four tabs, one piece of steel each round the sill's welded edge. */
export const jackTabs = () => merge(SIDES.flatMap(s => ENDS.map((x): [THREE.Shape, (g: THREE.BufferGeometry) => THREE.BufferGeometry, number] => [outline(), g => g.translate(x, 0, s * P.z - P.thick / 2), P.thick])))
const flat = (g: THREE.BufferGeometry) => g.rotateX(Math.PI / 2) // drawn in x and z, seen from below
/** Arrows that point outwards at the tabs. */
export const jackMarks = () => merge(SIDES.flatMap(s => ENDS.map((x): [THREE.Shape, (g: THREE.BufferGeometry) => THREE.BufferGeometry, number] => {
  const a = new THREE.Shape(), z = (v: number) => s * v; a.moveTo(x, z(0.697)); a.lineTo(x - 0.06, z(0.63)); a.lineTo(x - 0.022, z(0.63)); a.lineTo(x - 0.022, z(0.56)); a.lineTo(x + 0.022, z(0.56)); a.lineTo(x + 0.022, z(0.63)); a.lineTo(x + 0.06, z(0.63))
  return [a, g => flat(g).translate(0, 0.15, 0), 0]
})))
/** Rings under the two places for a trolley jack. */
export const trolleyMarks = () => merge(([[T.front, 0.158], [T.rear, 0.268]] as const).map(([[x, , z], y]) => { const r = new THREE.Shape().absarc(x, z, 0.062, 0, Math.PI * 2, false) as THREE.Shape; r.holes.push(new THREE.Path().absarc(x, z, 0.042, 0, Math.PI * 2, true) as THREE.Path); return [r, g => flat(g).translate(0, y, 0), 0] }))
