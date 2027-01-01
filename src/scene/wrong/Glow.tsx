import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Line2 } from 'three/examples/jsm/lines/Line2.js'
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { useUI } from '../../store'
import { choose } from '../../ui/find/actions'
import { TARGETS } from '../../ui/find/targets'
import { beltEnd, boxOfLit, useMarks, type Lit } from '../../ui/wrong/marks'
import { SPOTS, type Ring } from '../../ui/wrong/spots'
import { openSmall, useWrong } from '../../ui/wrong/state'
import { FaultScene } from '../fault/Scene'
import { carRoot, find, seen, type Found } from '../find/live'
import { workLight } from '../fx/worklight'
import { spread } from './spread'

/* Lights the parts of an answer page together, each with its number in the list. Nothing of the car is changed: a lit card is a second mesh over the first,
   a small part without a shape of its own gets rings and lines at its place (ui/wrong/spots.ts). */
const base = { color: '#ff5a1f', transparent: true, depthWrite: false, toneMapped: false }
const NEAR = new THREE.MeshBasicMaterial({ ...base, opacity: 0.6, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })
const THROUGH = new THREE.MeshBasicMaterial({ ...base, opacity: 0.34, depthFunc: THREE.GreaterDepth })
const MARK = new THREE.MeshBasicMaterial({ ...base, color: '#ff4a0a', depthTest: false, side: THREE.DoubleSide }), EDGE = new THREE.MeshBasicMaterial({ ...base, color: '#ffffff', opacity: 0.85, depthTest: false, side: THREE.DoubleSide })
const RING = new THREE.RingGeometry(0.84, 1, 40), RIM = new THREE.RingGeometry(0.76, 1.08, 40), DOT = new THREE.CircleGeometry(1, 20), DOTRIM = new THREE.CircleGeometry(1.35, 20)
/** Dashes for a place that is only estimated */
const DASHED = (() => { const g = Array.from({ length: 10 }, (_, i) => new THREE.RingGeometry(0.84, 1, 4, 1, (i * Math.PI) / 5, 0.4)), p = g.flatMap(q => [...q.toNonIndexed().attributes.position.array]), out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return out })()
/** The bare shell in orange would help nobody. */
const PLAIN = new Set(['body', 'frWelds', 'frFloor'])
/** Lines keep their width in pixels, however far away the car is. */
const LINE = new LineMaterial({ color: '#ff4a0a', linewidth: 4, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }), THIN = new LineMaterial({ color: '#ff4a0a', linewidth: 2, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }), HALO = new LineMaterial({ color: '#ffffff', linewidth: 7, opacity: 0.8, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })
const lines = new Map<string, LineGeometry[]>()
const linesOf = (id: string) => { let t = lines.get(id); if (!t) lines.set(id, t = SPOTS[id].lines.map(l => new LineGeometry().setPositions(l.flat()))); return t }
const drawn = (g: LineGeometry, m: LineMaterial, order: number, z: number) => { const l = new Line2(g, m); l.renderOrder = order; l.raycast = () => {}; l.frustumCulled = false; l.userData = { solo: true, z }; return l }
/** Side of a mark that has a twin on the other side of the car, else 0 */
const twin = (all: number[], z: number) => (Math.abs(z) > 0.15 && all.some(q => Math.abs(q + z) < 0.002) ? Math.sign(z) : 0)

export function Glow() {
  const fault = useMarks(s => s.panel === 'fault'), open = useWrong(s => s.open), small = useWrong(s => s.small), lit = useMarks(s => s.lit), picked = useUI(u => !!u.selected)
  const own = useMemo((): Lit[] => (small ? (small in SPOTS ? [{ id: small, small: true, n: 0, est: SPOTS[small].est }] : []) : picked ? [] : lit), [small, picked, lit])
  useEffect(() => { workLight('wrong', true); return () => workLight('wrong', false) }, [])
  return <>{fault && open && !small && <FaultScene />}{(small || !fault) && <Marks lit={own} />}</>
}
function Marks({ lit }: { lit: Lit[] }) {
  const { scene, gl, camera } = useThree(), group = useRef<THREE.Group>(null!), wrap = useRef<THREE.Group>(null!), few = lit.length <= 12
  const S = useMemo(() => ({ root: null as THREE.Object3D | null, found: new Map<string, Found>(), at: 0, n: 0, dirty: true, pins: null as ReturnType<typeof spread<Lit>> | null }), []), cards = useMemo(() => (few ? lit.flatMap(l => (!l.small ? l.id : ((!l.n || beltEnd(lit)) && SPOTS[l.id].host) || [])) : []), [lit, few])
  useEffect(() => { S.dirty = true; S.at = 0 }, [S, lit])
  const strokes = useMemo(() => lit.filter(l => l.small).flatMap(l => { const all = SPOTS[l.id].lines, side = all.map(q => (all.length > 1 && all.length % 2 === 0 && q.every(p => Math.abs(p[2]) > 0.04) ? Math.sign(q[0][2]) : 0)); return linesOf(l.id).flatMap((g, i) => (few ? [drawn(g, HALO, 6, side[i]), drawn(g, LINE, 7, side[i])] : [drawn(g, THIN, 6, side[i])])) }), [lit, few])
  useEffect(() => {
    const show = few ? lit.filter(l => l.n) : [], pins = S.pins = spread<Lit>(gl.domElement.parentElement!, show.map(l => ({ n: l.n, name: l.small ? l.id : TARGETS.get(l.id)!.name, tap: () => (l.small ? openSmall(l.id) : choose(l.id)) })), show)
    return () => { pins.end(); S.pins = null }
  }, [S, lit, few, gl])
  const build = () => {
    const g = group.current; g.clear()
    for (const id of cards) {
      const f = S.found.get(id); if (!f || PLAIN.has(id)) continue
      for (const m of (f.bits ?? f.meshes).slice(0, 60)) for (const mat of [NEAR, THROUGH]) {
        const i = m as unknown as THREE.InstancedMesh; let o: THREE.Mesh
        if (i.isInstancedMesh) { const c = new THREE.InstancedMesh(m.geometry, mat, 0); c.instanceMatrix = i.instanceMatrix; c.count = i.count; c.frustumCulled = false; o = c } else o = new THREE.Mesh(m.geometry, mat)
        o.matrixAutoUpdate = false; o.raycast = () => {}; o.renderOrder = 5; o.userData.solo = true; o.userData.of = m.userData.of ?? m
        o.morphTargetInfluences = m.morphTargetInfluences; o.morphTargetDictionary = m.morphTargetDictionary
        g.add(o)
      }
    }
  }
  const at = new THREE.Vector3(), turn = new THREE.Quaternion(), rings = useRef<THREE.Group>(null!)
  useFrame(() => {
    S.n++; if (!S.root?.parent) S.root = carRoot(scene)
    const root = S.root; if (!root) return
    wrap.current.matrix.copy(root.matrixWorld); wrap.current.matrixWorldNeedsUpdate = true
    // a few parts per frame, then now and then again for what arrives late
    if (S.at < cards.length || S.n % 40 === 0) {
      if (S.at >= cards.length) S.at = 0
      for (let k = 0; k < 3 && S.at < cards.length; k++) { const id = cards[S.at++], t = TARGETS.get(id), was = S.found.get(id), f = t && find(t, root); if (f && (f.bits ?? f.meshes).length !== (was?.bits ?? was?.meshes ?? []).length) { S.found.set(id, f); S.dirty = true } }
    }
    if (S.dirty) { S.dirty = false; build() }
    for (const o of group.current.children) { const of = o.userData.of as THREE.Mesh; o.matrix.copy(of.matrixWorld); o.matrixWorldNeedsUpdate = true; o.visible = seen(of) }
    // rings face the viewer and never get too small to see; of a pair, only the near side is drawn
    root.getWorldQuaternion(turn).invert().multiply(camera.quaternion); root.worldToLocal(at.copy(camera.position)); const eye = Math.abs(at.z) > 0.9 ? Math.sign(at.z) : 0
    for (const r of rings.current.children) { r.quaternion.copy(turn); r.scale.setScalar(few ? Math.max(r.userData.r, at.distanceTo(r.position) * 0.011) : at.distanceTo(r.position) * 0.0036); r.visible = !eye || !r.userData.z || r.userData.z === eye }
    for (const l of strokes) l.visible = !eye || !l.userData.z || l.userData.z === eye
    const el = gl.domElement
    S.pins?.place(l => { const b = l.small ? boxOfLit(l) : S.found.get(l.id)?.box ?? boxOfLit(l); at.set((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2)
      if (l.small) { const s = SPOTS[l.id], r = s.rings[0], q = s.lines[0], p = r ?? q[Math.floor(q.length / 3)], paired = r ? twin(s.rings.map(v => v[2]), r[2]) : strokes.some(k => k.userData.z && k.geometry === linesOf(l.id)[0]) ? 1 : 0; at.set(p[0], p[1], paired && eye ? Math.abs(p[2]) * eye : p[2]) }
      at.applyMatrix4(root.matrixWorld).project(camera); return at.z < 1 ? [((at.x + 1) / 2) * el.clientWidth, ((1 - at.y) / 2) * el.clientHeight] : null }, el.clientWidth, el.clientHeight)
  })
  /** Rings of one mark. In a long list a part with a shape of its own gets a dot too: a dozen painted panels would hide the car. */
  const ringsOf = (l: Lit): Ring[] => { if (l.small) return SPOTS[l.id].rings; if (few) return []; const b = boxOfLit(l), c: Ring = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2, 0.03]; return b[6] ? [c, [c[0], c[1], -c[2], c[3]]] : [c] }
  return (
    <>
      <group ref={group} />
      <group ref={wrap} matrixAutoUpdate={false}>
        <group ref={rings}>{lit.flatMap(l => ringsOf(l).map((r, i, all) => <group key={`${l.small}${l.id}${i}`} position={[r[0], r[1], r[2]]} scale={r[3]} userData={{ r: r[3], z: twin(all.map(q => q[2]), r[2]) }}><mesh geometry={few ? RIM : DOTRIM} material={EDGE} renderOrder={6} raycast={() => {}} userData={{ solo: true }} /><mesh geometry={!few ? DOT : l.est ? DASHED : RING} material={MARK} renderOrder={7} raycast={() => {}} userData={{ solo: true }} /></group>))}</group>
        {strokes.map(l => <primitive key={l.uuid} object={l} />)}
      </group>
    </>
  )
}
