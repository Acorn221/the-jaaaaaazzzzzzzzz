import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { coverGeo } from '../controls/AirbagCover'
import { bagGeometry, DRIVER_FROM, driverBag, passengerBag, sideBag, stage, type Bag } from './bags'

const ease = (v: number) => 1 - (1 - Math.min(1, Math.max(0, v))) ** 2.2
const shape = (g: THREE.BufferGeometry, e: number, sag = 0) => {
  const w = stage(e, sag), base = g.attributes.position.array, m = g.morphAttributes.position!, o = new Float32Array(base.length)
  for (let i = 0; i < o.length; i++) { let v = base[i]; w.forEach((k, j) => { v += k * (m[j].array[i] - base[i]) }); o[i] = v }
  return o
}
/** Share of triangles turned against the averaged normal of their corners by more than 90 degrees, and the sharpest crease. */
const folds = (g: THREE.BufferGeometry, p: Float32Array) => {
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(p, 3)); q.setIndex(g.index); q.computeVertexNormals()
  const n = q.attributes.normal, ix = g.index!.array, v = (i: number) => new THREE.Vector3().fromArray(p, i * 3); let bad = 0
  for (let t = 0; t < ix.length; t += 3) { const a = v(ix[t]), f = v(ix[t + 1]).sub(a).cross(v(ix[t + 2]).sub(a)).normalize(); for (let k = 0; k < 3; k++) if (f.dot(new THREE.Vector3().fromBufferAttribute(n, ix[t + k])) < 0.2) { bad++; break } }
  return bad / (ix.length / 3)
}
const STEPS = [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.85, 1]
describe('airbag inflation', () => {
  for (const [name, bag] of Object.entries({ driver: driverBag, passenger: passengerBag, side: sideBag }) as [string, Bag][]) it(name + ' bag never folds through itself', () => {
    const g = bagGeometry(bag), r = [...STEPS.map(e => folds(g, shape(g, e))), folds(g, shape(g, 1, 1))]
    console.log(name, r.map(v => (v * 100).toFixed(1)).join(' ')); expect(Math.max(...r)).toBeLessThan(0.004)
  })
  it('driver bag stays clear of the opening cover', () => {
    const g = bagGeometry(driverBag), C = coverGeo(), out: string[] = []
    let worst = 0
    for (const t of [0.056, 0.065, 0.075, 0.09, 0.11, 0.14, 0.2, 0.3, 0.4, 0.6, 1]) {
      const p = shape(g, ease((t - DRIVER_FROM) / (1 - DRIVER_FROM))), q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(p, 3)); q.setIndex(g.index); q.computeBoundingSphere()
      const mesh = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), k = Math.min(1, Math.max(0, (t - 0.02) / 0.1)), a = k * (2 - k) * 2.3, ray = new THREE.Raycaster()
      let inside = 0, n = 0
      for (const [f, s, at] of [[C.top, -1, [0.055, 0.002]], [C.bottom, 1, [-0.1365, 0.002]]] as const) { const m = new THREE.Matrix4().makeRotationX(s * a).setPosition(0, at[0], at[1]), v = f.attributes.position
        for (let i = 0; i < v.count; i += 9) { const c = new THREE.Vector3().fromBufferAttribute(v, i).applyMatrix4(m); ray.set(c, new THREE.Vector3(0.013, 0.021, 1).normalize()); n++; if (ray.intersectObject(mesh).length % 2) inside++ } }
      out.push(`${t}: ${inside}/${n}`); worst = Math.max(worst, inside / n)
    }
    console.log(out.join('  ')); expect(worst).toBeLessThan(0.02)
  }, 60000)
})
