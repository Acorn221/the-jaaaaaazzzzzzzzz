import { BoxGeometry, CylinderGeometry, LatheGeometry, Matrix4, PlaneGeometry, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { expect, test } from 'vitest'
import { closed, cutAway, lay, rest } from './plane'

test('tells solid shapes from sheets', () => {
  const ball = new SphereGeometry(0.1, 24, 16)
  for (const g of [new BoxGeometry(1, 0.02, 0.3).translate(5, 1, 2), ball, new TorusGeometry(0.3, 0.02, 12, 40), new CylinderGeometry(0.1, 0.05, 0.4, 20), mergeGeometries([ball.clone(), new SphereGeometry(0.05).translate(1, 0, 0)])]) expect(closed(g)).toBe(true)
  const door = new SphereGeometry(1, 30, 20, 0, 1, 1, 1)
  for (const g of [new PlaneGeometry(1, 1), new CylinderGeometry(0.1, 0.1, 1, 20, 1, true), door, mergeGeometries([door.clone(), door.clone().applyMatrix4(new Matrix4().makeRotationY(Math.PI))]), new LatheGeometry([new Vector2(0.1, 0), new Vector2(0.2, 0.3)], 20), new SphereGeometry(0.1).scale(-1, 1, 1)]) expect(closed(g)).toBe(false)
})
test('cuts the side that was asked for, wherever the car stands, and nothing once closed', () => {
  const car = new Matrix4().makeRotationY(Math.PI / 2).setPosition(10, 0, 0), at = (x: number, y: number, z: number) => new Vector3(x, y, z).applyMatrix4(car)
  lay({ axis: 'x', at: 1, side: -1 }, car); expect([cutAway(at(1.2, 0, 0)), cutAway(at(0.8, 0, 0))]).toEqual([true, false])
  lay({ axis: 'x', at: 1, side: 1 }, car); expect([cutAway(at(1.2, 0, 0)), cutAway(at(0.8, 0, 0))]).toEqual([false, true]); rest(); expect(cutAway(at(0.8, 0, 0))).toBe(false)
})
