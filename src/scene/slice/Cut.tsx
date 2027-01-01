import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useUI } from '../../store'
import { carRoot } from '../find/live'
import { closed, lay, plane, rest } from './plane'
import { useCut } from './state'

/** Has the shaders with a cut built before they are needed, a few in each picture, by the driver in the background. Put on all at once they stopped the page for seconds.
    Three keeps them beside the plain ones, so the change itself costs nothing. */
class Warm {
  private todo: THREE.Mesh[] = []; private asked = new Set<string>(); private mats = new Set<THREE.Material>(); private born = performance.now()
  constructor(private gl: THREE.WebGLRenderer, private scene: THREE.Scene) {}
  add(m: THREE.Mesh) {
    const k = [m.material].flat().map(q => q.uuid).join() + +m.receiveShadow + +!!(m as THREE.InstancedMesh).isInstancedMesh + +!!(m as unknown as THREE.BatchedMesh).isBatchedMesh
    if (!this.asked.has(k)) { this.asked.add(k); this.todo.push(m) }
  }
  /** Within the drawing of the main picture, whose kind of target the shaders depend on. */
  some(camera: THREE.Camera) {
    const t = performance.now(), gl = this.gl, was = gl.clippingPlanes
    while (this.todo.length && performance.now() - t < 9) {
      const list = this.todo.splice(0, 4); list.forEach(m => [m.material].flat().forEach(q => this.mats.add(q)))
      gl.clippingPlanes = [plane]
      try { gl.compile({ traverse: (f: (o: THREE.Object3D) => void) => list.forEach(f), traverseVisible: () => {} } as unknown as THREE.Object3D, camera, this.scene) } finally { gl.clippingPlanes = was }
    }
  }
  get done() {
    if (performance.now() - this.born > 12e3) return true
    return !this.todo.length && [...this.mats].every(m => { const p = (this.gl.properties.get(m) as { programs?: Map<string, { isReady(): boolean }> }).programs; return !p || [...p.values()].every(x => x.isReady()) })
  }
}
const AX = { x: [[0, 0, 1], [0, 1, 0]], y: [[1, 0, 0], [0, 0, 1]], z: [[1, 0, 0], [0, 1, 0]] } as const
const shared = { uCutP: { value: new THREE.Vector4() }, uCutU: { value: new THREE.Vector3() }, uCutV: { value: new THREE.Vector3() } }
const RED = new THREE.Color('#b5442f')
/** The cut face of a solid part: the inside of its far wall, drawn flat in the part's colour turned towards red, with lines laid on the plane of the cut. */
function face(color: THREE.Color, planes: THREE.Plane[]) {
  const m = new THREE.MeshBasicMaterial({ color: color.clone().lerp(RED, 0.5), side: THREE.BackSide, clippingPlanes: planes })
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCut;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 cutW = vec4( transformed, 1.0 );
      #ifdef USE_INSTANCING
        cutW = instanceMatrix * cutW;
      #endif
      vCut = ( modelMatrix * cutW ).xyz;`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCut; uniform vec4 uCutP; uniform vec3 uCutU, uCutV;').replace('#include <color_fragment>', `#include <color_fragment>
      vec3 ray = vCut - cameraPosition; vec3 on = cameraPosition - ray * ( dot( uCutP.xyz, cameraPosition ) + uCutP.w ) / dot( uCutP.xyz, ray );
      float line = ( dot( on, uCutU ) + dot( on, uCutV ) ) / 0.007, w = fwidth( line );
      diffuseColor.rgb *= 1.0 - 0.3 * ( 1.0 - smoothstep( 0.5, 1.0, w ) ) * smoothstep( 0.28 + w, 0.28 - w, abs( fract( line ) - 0.5 ) );`)
  }
  m.customProgramCacheKey = () => 'cut-face'
  return m
}

export function Cut() {
  const { scene, gl, camera } = useThree(), W = useMemo(() => new Warm(gl, scene), [gl, scene])
  const S = useMemo(() => ({ had: new Set<THREE.Material>(), caps: new Map<THREE.Mesh, THREE.Mesh>(), group: new THREE.Group(), faces: new Map<string, THREE.MeshBasicMaterial>(), n: 0, key: '', list: [] as THREE.Mesh[], at: 0 }), [])
  useEffect(() => {
    S.group.name = 'cut-faces'; S.group.matrixAutoUpdate = false; scene.add(S.group)
    const lots = () => { const b = (window as any).__batches; if (b) b.moved = Infinity }
    return () => {
      rest(); lots(); scene.remove(S.group); S.group.clear(); S.caps.clear(); S.faces.forEach(m => m.dispose()); S.faces.clear()
      for (const m of S.had) { const l = (m.clippingPlanes as THREE.Plane[] | null)?.filter(p => p !== plane); m.clippingPlanes = l?.length ? l : null } S.had.clear()
    }
  }, [S, scene])
  useEffect(() => {
    // every second picture of this scene is a reflection or a shadow: only the main one counts
    const was = scene.onBeforeRender, mine: typeof was = (...a) => { was.apply(scene, a); if (a[2] === camera && !useCut.getState().ready) W.some(camera) }
    scene.onBeforeRender = mine; return () => { if (scene.onBeforeRender === mine) scene.onBeforeRender = was; useCut.setState({ ready: false }) }
  }, [W, scene, camera])
  const own = new THREE.Sphere(), colour = new THREE.Color('#8a8f94')
  useFrame(() => {
    const s = useUI.getState().slice, car = carRootOnce(S, scene); if (!s || !car) return
    const ready = useCut.getState().ready
    if (!ready) {
      if (S.n++ % 20 === 0) { const all = (o: THREE.Object3D) => { if (!o.visible) return; if ((o as THREE.Mesh).isMesh) W.add(o as THREE.Mesh); o.children.forEach(all) }; all(car); const lots = scene.getObjectByName('batches'); if (lots) all(lots) }
      if (S.n > 3 && W.done) { S.n = 0; useCut.setState({ ready: true }) }
      return
    }
    lay(s, car.matrixWorld)
    shared.uCutP.value.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const [u, v] = AX[s.axis]
    shared.uCutU.value.set(u[0], u[1], u[2]).transformDirection(car.matrixWorld); shared.uCutV.value.set(v[0], v[1], v[2]).transformDirection(car.matrixWorld)
    // parts come and go, and a highlighted one is given another material, so all of them are looked through again and again
    if (S.n++ % 6 === 0) {
      S.list = []
      const walk = (o: THREE.Object3D) => {
        if (!o.visible) return; const m = o as THREE.Mesh
        if (m.material) for (const q of [m.material].flat()) if (!q.clippingPlanes?.includes(plane)) { q.clippingPlanes = [...(q.clippingPlanes ?? []), plane]; S.had.add(q) }
        if (m.isMesh && m.geometry?.attributes.position && !Array.isArray(m.material) && !m.material.transparent && m.material.colorWrite && m.material.visible && m.material.side !== THREE.BackSide && !(m as THREE.SkinnedMesh).isSkinnedMesh && !m.userData.batch && !m.userData.cap && !m.userData.solo) S.list.push(m)
        o.children.forEach(walk)
      }
      walk(car) // what is drawn in batches shares these materials; the floor is in a batch as well, and stays whole
    }
    const t = performance.now(), live = new Set<THREE.Mesh>()
    for (const m of S.list) {
      const many = (m as THREE.InstancedMesh).isInstancedMesh ? m as THREE.InstancedMesh : null
      if (!many) { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); own.copy(m.geometry.boundingSphere!).applyMatrix4(m.matrixWorld); if (Math.abs(plane.distanceToPoint(own.center)) > own.radius) continue }
      let cap = S.caps.get(m)
      if (!cap || cap.geometry !== m.geometry) {
        if (performance.now() - t > 6) continue // the rest in the next pictures
        if (!closed(m.geometry)) continue
        if (cap) S.group.remove(cap)
        const col = (m.material as THREE.MeshStandardMaterial).color ?? colour, mine = ((m.material as THREE.Material).clippingPlanes as THREE.Plane[] | null) ?? [plane], key = col.getHexString() + mine.map(p => (p === plane ? '' : p.normal.toArray().join() + p.constant)).join('|')
        let f = S.faces.get(key); if (!f) S.faces.set(key, f = face(col, mine))
        cap = many ? new THREE.InstancedMesh(m.geometry, f, many.count) : new THREE.Mesh(m.geometry, f)
        if (many) { (cap as THREE.InstancedMesh).instanceMatrix = many.instanceMatrix; cap.frustumCulled = false }
        cap.matrixAutoUpdate = false; cap.raycast = () => {}; cap.userData.solo = cap.userData.cut = true; S.caps.set(m, cap); S.group.add(cap)
      }
      live.add(m); cap.matrix.copy(m.matrixWorld); cap.matrixWorldNeedsUpdate = true
    }
    for (const [m, cap] of S.caps) cap.visible = live.has(m)
  }, -5)
  return null
}
const roots = new WeakMap<object, THREE.Object3D>()
function carRootOnce(key: object, scene: THREE.Scene) { let r = roots.get(key); if (!r || r.parent !== scene) { const f = carRoot(scene); if (!f) return null; roots.set(key, r = f) } return r }
