import * as THREE from 'three'
import { expect, it } from 'vitest'
import { find } from './live'
import { TARGETS } from '../../ui/find/targets'

it('leaves a painted shadow out of the part it belongs to', () => {
  const t = [...TARGETS.values()].find(x => x.id === 'wheel')!, root = new THREE.Group(), part = new THREE.Group(); part.userData.part = t.part; root.add(part)
  const tyre = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.2)), shade = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); shade.userData.shade = true; part.add(tyre, shade); root.updateMatrixWorld(true)
  const f = find(t, root)!
  expect(f.meshes).toEqual([tyre]); expect(f.box[3] - f.box[0]).toBeCloseTo(0.5)
})
