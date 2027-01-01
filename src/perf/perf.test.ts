import * as THREE from 'three'
import { expect, test } from 'vitest'
import { Batcher, BATCHED } from './batcher'
import { useUI } from '../store'
import { covered, sealed } from './hidden'
import { needed } from './needs'
import { compact } from './lod'
import { pack, unpack } from './pack'
import { Veil } from './veil'

const gl = { shadowMap: { needsUpdate: true }, getCurrentViewport: (v: THREE.Vector4) => v.set(0, 0, 800, 600) } as unknown as THREE.WebGLRenderer
function setup() {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(), mat = new THREE.MeshStandardMaterial(), box = new THREE.BoxGeometry()
  const cover = new THREE.Group(), a = new THREE.Mesh(box, mat), b = new THREE.Mesh(box, mat); cover.add(a); scene.add(cover, b)
  const x = new Batcher(scene); x.camera = cam
  const draw = () => { x.after(); scene.updateMatrixWorld(); x.sync(true); x.before(gl, cam); const during = cover.visible; x.after(); return during }
  return { scene, x, cover, a, b, draw }
}

test('a group React hides between renders stays hidden, and comes back when shown', () => {
  const { cover, a, x, draw } = setup()
  expect(draw()).toBe(false) // nothing of its own to draw, so three skips it
  expect(cover.visible).toBe(true); expect(a.layers.mask).toBe(1 << BATCHED)
  cover.visible = false; draw(); draw(); expect(cover.visible).toBe(false); expect(x.shown(a)).toBe(false)
  cover.visible = true; draw(); expect(cover.visible).toBe(true); expect(x.shown(a)).toBe(true)
})
test('a group hidden just before the next render is not brought back by it', () => {
  const { cover, x, draw } = setup()
  draw(); cover.visible = false; x.after(); expect(cover.visible).toBe(false)
})
test('the veil leaves alone what was hidden already', () => {
  const v = new Veil(), o = new THREE.Group(), p = new THREE.Group(); p.visible = false
  v.drop([o, p]); expect(o.visible).toBe(false); v.lift(); expect([o.visible, p.visible]).toEqual([true, false])
  o.visible = false; v.lift(); expect(o.visible).toBe(false)
})
test('a swapped material sends a mesh back to drawing itself, and back again', () => {
  const { a, draw, x } = setup(); draw()
  const was = a.material; a.material = was.clone(); draw(); expect(a.layers.mask).toBe(1); expect(x.shown(a)).toBe(false)
  a.material = was; draw(); expect(a.layers.mask).toBe(1 << BATCHED); expect(x.shown(a)).toBe(true)
})
test('a batch that every part has left is taken away, and the parts are drawn as before when they come back', () => {
  const { a, b, draw, x } = setup(), was = a.material; x.loaded = true
  const run = (n: number) => { for (let k = 0; k < n; k++) draw() }
  run(60); const usual = x.stats.batches; for (const m of [a, b]) m.receiveShadow = false
  for (let k = 0; k < 4; k++) { const other = was.clone(); a.material = b.material = other; run(120); a.material = b.material = was; run(120) }
  expect(x.stats.batches).toBe(usual); expect(x.shown(a) && x.shown(b)).toBe(true); expect(a.layers.mask).toBe(1 << BATCHED)
})
test('compacting keeps every triangle on its own vertices', () => {
  const i = new Uint32Array([7, 2, 9, 9, 2, 4]), c = compact(i, 12)
  expect([...c.i].map(k => c.from[k])).toEqual([...i]); expect(c.from.length).toBe(4)
})
test('nothing is hidden under a bonnet that is open, or on a body that is see-through or off', () => {
  const shut = { FL: false, FR: false, RL: false, RR: false, bonnet: false, boot: false, flap: false }, u = { ...useUI.getState(), body: 'solid' as const, casing: 'solid' as const, explode: 0, selected: null, open: shut }
  expect(covered(u)).toBe(true); expect(sealed(u)).toBe(true)
  for (const k of Object.keys(shut)) expect(covered({ ...u, open: { ...shut, [k]: true } })).toBe(false)
  for (const body of ['xray', 'off'] as const) expect(covered({ ...u, body })).toBe(false)
  for (const casing of ['cutaway', 'glass', 'off'] as const) expect(sealed({ ...u, casing })).toBe(false)
  expect(covered({ ...u, explode: 0.1 }) || sealed({ ...u, explode: 0.1 })).toBe(false); expect(sealed({ ...u, selected: 'piston' })).toBe(false)
})
test('geometry survives the trip from the building thread', () => {
  const g = new THREE.BoxGeometry(1, 2, 3); g.userData.at = [1, 2]; g.morphAttributes.position = [g.attributes.position.clone() as THREE.BufferAttribute]
  const move = new Set<ArrayBuffer>(), back = unpack(structuredClone(pack({ a: [g], n: 4 }, move))) as { a: THREE.BufferGeometry[]; n: number }
  expect(back.n).toBe(4); expect([...back.a[0].attributes.position.array]).toEqual([...g.attributes.position.array]); expect([...back.a[0].index!.array]).toEqual([...g.index!.array])
  expect(back.a[0].boundingSphere!.radius).toBeCloseTo(g.boundingSphere!.radius); expect(back.a[0].groups).toEqual(g.groups); expect(back.a[0].userData).toEqual({ at: [1, 2] }); expect(back.a[0].morphAttributes.position![0].count).toBe(24); expect(move.size).toBe(5); expect(() => pack({ v: new THREE.Vector3() }, move)).toThrow()
})
test('hidden groups are asked for only when something can show them', () => {
  const u = { ...useUI.getState() }
  expect(needed('powertrain', u)).toBe(false); expect(needed('powertrain', u, true)).toBe(true); expect(needed('powertrain', { ...u, casing: 'cutaway' })).toBe(true); expect(needed('powertrain', { ...u, open: { ...u.open, bonnet: true } })).toBe(true)
  // the ABS sensors: not on the first view, nor for a part elsewhere
  expect(needed('wheelSensors', u)).toBe(false); expect(needed('wheelSensors', { ...u, selected: 'battery' })).toBe(false); expect(needed('wheelSensors', u, true)).toBe(true); expect(needed('wheelSensors', { ...u, open: { ...u.open, bonnet: true } })).toBe(true)
  for (const more of [{ selected: 'brakeF' as const }, { focus: 'absFrontLead' }, { hidden: ['wheel' as const] }, { body: 'xray' as const }]) expect(needed('wheelSensors', { ...u, ...more })).toBe(true)
  expect(needed('cabin', u)).toBe(false); expect(needed('cabin', { ...u, view: 'cabin' })).toBe(true); expect(needed('doors', { ...u, view: 'cabin' })).toBe(false); expect(needed('doors', { ...u, body: 'xray' })).toBe(true)
})
test('parts that cast a shadow share a batch with parts that do not, and only they reach the shadow map', () => {
  const { scene, a, x, draw } = setup(); a.castShadow = true; draw()
  let m!: THREE.BatchedMesh; scene.traverse(o => { if ((o as THREE.BatchedMesh).isBatchedMesh) m = o as THREE.BatchedMesh })
  const sun = new THREE.OrthographicCamera(-9, 9, 9, -9, -9, 9); sun.updateMatrixWorld()
  expect(x.stats.batches).toBe(1); expect(m.castShadow).toBe(true)
  ;(m.onBeforeShadow as (...a: unknown[]) => void)(gl, m, sun, sun)
  expect([...(m as unknown as { _multiDrawCounts: Int32Array })._multiDrawCounts].filter(n => n > 0).length).toBe(1)
})
test('meshes with an object-space normal map stay out of batches', () => {
  const { a, x, draw } = setup(); a.material = new THREE.MeshStandardMaterial({ normalMap: new THREE.Texture(), normalMapType: THREE.ObjectSpaceNormalMap })
  draw(); expect(a.layers.mask).toBe(1); expect(x.stats.meshes).toBe(1)
})
test('a car at rest writes nothing and counts as still, even with a value creeping to rest', () => {
  const { a, b, x, scene, draw } = setup(); a.castShadow = b.castShadow = true; a.position.set(0.1, 0.7, 1 / 3); b.position.set(0.3, 0, 0); draw(); x.shadowDue(); draw(); x.shadowDue()
  let m!: THREE.BatchedMesh; scene.traverse(o => { if ((o as THREE.BatchedMesh).isBatchedMesh) m = o as THREE.BatchedMesh })
  const v = (m as unknown as { _matricesTexture: THREE.Texture })._matricesTexture, was = v.version
  for (let k = 0; k < 5; k++) { b.position.x += 1e-9; draw(); x.shadowDue(); expect(x.stirred).toBe(false) }
  expect(v.version).toBe(was)
  b.position.x += 0.01; draw(); x.shadowDue(); expect(x.stirred).toBe(true); expect(v.version).toBeGreaterThan(was)
})
test('copies sent again without having moved do not count as movement', () => {
  const { x, scene, draw } = setup(), n = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial(), 2), at = new THREE.Matrix4(); n.castShadow = true; scene.add(n)
  const put = (y: number) => { n.setMatrixAt(0, at.makeTranslation(0, y, 0)); n.setMatrixAt(1, at.makeTranslation(1, y, 0)); n.instanceMatrix.needsUpdate = true; draw(); x.shadowDue(); return x.stirred }
  put(0.1); expect(put(0.1)).toBe(false); expect(put(0.1)).toBe(false); expect(put(0.12)).toBe(true); expect(put(0.12)).toBe(false)
})
