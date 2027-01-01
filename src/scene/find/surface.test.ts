import { BoxGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Raycaster, Scene, Vector3 } from 'three'
import { expect, test } from 'vitest'
import { drawn, looseHits, surface } from './pick'

const plate = (z: number, m: object) => { const o = new Mesh(new PlaneGeometry(2, 2), new MeshBasicMaterial(m)); o.position.z = z; return o }
const ray = () => new Raycaster(new Vector3(0, 0, 5), new Vector3(0, 0, -1))
test('what is under the pointer is found inside parts too, through glass and through what is never drawn', () => {
  const s = new Scene(), car = new Group(), part = new Group(); part.userData.part = 'body'; car.raycast = looseHits as never; s.add(car); car.add(part)
  const door = plate(1, {}), off = plate(1.5, {}); off.visible = false
  part.add(door, plate(2, { transparent: true }), plate(3, { colorWrite: false }), off); car.add(plate(0, {})); s.updateMatrixWorld()
  expect(surface(s, ray())?.object).toBe(door); part.visible = false; expect(surface(s, ray())?.point.z).toBe(0)
})
test('the larger targets round the knobs are felt though they are not shown, unless the whole radio is hidden', () => {
  const g = new Group(), felt = new Mesh(new BoxGeometry(), new MeshBasicMaterial()); felt.visible = false; g.add(felt); g.updateMatrixWorld(); const hits = () => drawn(ray().intersectObject(felt))
  expect(hits().length).toBe(0); felt.userData.felt = true; expect(hits().length).toBeGreaterThan(0); g.visible = false; expect(hits().length).toBe(0)
})
