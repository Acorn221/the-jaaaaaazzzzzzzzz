import * as THREE from 'three'
import { useStage } from '../../../perf/stage'
import { vehicle } from '../../../sim/vehicle'
import { useUI } from '../../../store'
import { M } from '../../mats'
import { useSeats } from '../seats/state'
import { useFittings } from './fittings'

/* What the interior mirror can never show, so that its picture need not draw it: whatever lies below the seat backs, ahead of the
   mirror, or on the outside of the car, and the clear panes themselves (their heater lines are drawn). One survey of the car sorts
   this out while everything is at rest; `unseen` only looks the answer up. While something moves, nothing is left out for its place. */
const LOW = 0.8, AHEAD = 0.36
/** Longest any seat, door, lid, visor or exploded part takes to come to rest after it was set going, ms. */
const REST = 6000
let always = new WeakSet<THREE.Mesh>(), placed = new WeakSet<THREE.Mesh>()
let alone: THREE.Mesh[] = [], low: THREE.Mesh[] = [], boots: THREE.Mesh[] = [], due = 0
const box = new THREE.Box3(), car = new THREE.Matrix4(), m4 = new THREE.Matrix4()
/** Left out wherever it stands: paint, panes, the inner skin behind the roof lining, and what lies in the shut lines. */
function outside(m: THREE.Mesh, part: string) {
  const mat = m.material as THREE.Material & { fx?: { kind?: string } }
  return mat.fx?.kind === 'paint' || (part === 'body' && (mat.fx?.kind === 'glass' || mat === M.liner || /^door-(gap|jamb)/.test(m.name)))
}
function hiddenHere(m: THREE.Mesh) {
  const g = m.geometry
  if (!g.boundingBox) { if (!g.attributes.position?.array.length) return false /* arrays already given up: draw it */; g.computeBoundingBox() }
  box.copy(g.boundingBox!).applyMatrix4(m4.multiplyMatrices(car, m.matrixWorld))
  const near = box.min.x > -2.5 && box.max.x < 2.5 && Math.abs(box.min.z) < 1.5 && Math.abs(box.max.z) < 1.5 // part of the car, not of the scenery
  return near && (box.max.y < LOW || box.min.x > AHEAD)
}
function survey(scene: THREE.Object3D) {
  always = new WeakSet(); placed = new WeakSet(); alone = []; low = []; boots = []
  car.makeRotationY(vehicle.yaw).setPosition(vehicle.x, 0, vehicle.z).invert()
  const walk = (o: THREE.Object3D, part: string) => {
    part = o.userData.part ?? part; const m = o as THREE.Mesh & { isBatchedMesh?: boolean; isInstancedMesh?: boolean }
    if (m.isMesh && !m.isBatchedMesh && !m.isInstancedMesh && !Array.isArray(m.material)) {
      if (outside(m, part)) { always.add(m); alone.push(m) } else if (hiddenHere(m)) { placed.add(m); low.push(m) }
      else if (part === 'bootTrim' && m.geometry.attributes.position.count > 20000) boots.push(m)
    }
    for (const c of o.children) walk(c, part)
  }
  walk(scene, '')
}
const stir = () => { due = performance.now() + REST; placed = new WeakSet(); low = [] }
useSeats.subscribe(stir); useFittings.subscribe(stir); useStage.subscribe(stir)
useUI.subscribe((u, was) => { if (u.open !== was.open || u.explode !== was.explode || u.body !== was.body || u.mode !== was.mode) stir() })
stir()
/** Surveys the car again once all is at rest. True while the mirror's picture may still change. */
export function refresh(scene: THREE.Object3D, now = performance.now()) { if (!due) return false; if (now > due) { due = 0; survey(scene) } return true }
/** Asked for every part in every picture: a lookup and nothing else. */
export const unseen = (m: THREE.Mesh) => always.has(m) || placed.has(m)
const off: THREE.Mesh[] = [], hide = (m: THREE.Mesh) => { if (m.layers.isEnabled(0)) { m.layers.disable(0); off.push(m) } }
/** Leaves out the meshes drawn one by one that the mirror cannot show. The dark boot trims hide behind the rear seat backs while both are up. */
export function clear() { alone.forEach(hide); low.forEach(hide); const s = useSeats.getState(); if (!due && s.L !== 'flat' && s.R !== 'flat') boots.forEach(hide) }
export function restore() { for (const m of off) m.layers.enable(0); off.length = 0 }
