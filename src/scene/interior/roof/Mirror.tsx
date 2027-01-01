import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useMoving } from '../../../perf/moving'
import { useStage } from '../../../perf/stage'
import { lean, useQuality } from '../../fx/quality'
import { M } from '../../mats'
import { Part } from '../../Part'
import { MIRROR, type buildRoof } from './build'
import { useFittings } from './fittings'
import { useLamps } from './lamps'
import { glassUV, Reflection } from './reflection'
import { clear, refresh, restore, unseen } from './sight'
import { keeper } from '../../../perf/kept'

const keep = keeper()

/** NEAR: metres, SMALL: width in pixels, beyond or below which the last picture is kept.
 * EST: the prism turns by about 3.7 degrees; at night only the bare front of the glass still shows the road, drawn at about a tenth so that something still shows on a screen. */
const TIP = 0.065, DAY = 0.82, NIGHT = 0.09, NEAR = 2.2, SMALL = 40
const plain = new THREE.MeshStandardMaterial({ color: '#8c9295', roughness: 0.03, metalness: 1, envMapIntensity: 0.4 })
/** A hook of its own keeps the glass out of the batches, so it can be left out of its own picture. */
const alone = () => {}
const at = new THREE.Vector3(), to = new THREE.Vector3(), seen = new THREE.Matrix4()
/** Whether the mirror's middle is on the screen, or so near its edge that part of the glass may be. */
const inView = (p: THREE.Vector3, c: THREE.Camera) => { to.copy(p).project(c); return to.z < 1 && Math.abs(to.x) < 1.25 && Math.abs(to.y) < 1.25 }
const watched = (r: Reflection) => { (window as unknown as { __mirror: unknown }).__mirror = r.cost; return r }
type G = Pick<ReturnType<typeof buildRoof>, 'mirror' | 'mirrorAt' | 'stay'>

/** Interior mirror with its arm and screwed foot. A click tips it between day and night. */
export function CentreMirror({ G }: { G: G }) {
  const rich = useQuality(q => !lean(q.tier)), glass = useRef<THREE.Mesh>(null!), head = useRef<THREE.Group>(null!), lever = useRef<THREE.Mesh>(null!), t = useRef(+useFittings.getState().night), tick = useRef(0), owed = useRef(4)
  const r = useMemo(() => (rich ? watched(new Reflection(MIRROR.w, MIRROR.h, 512, 144, 2, unseen)) : null), [rich]), pane = keep(G, () => glassUV(G.mirror.glass.clone(), MIRROR.w, MIRROR.h))
  const mat = useMemo(() => (r ? new THREE.MeshBasicMaterial({ map: r.target.texture, fog: false }) : plain), [r]), m = useMemo(() => new THREE.Matrix4().fromArray(G.mirrorAt), [G])
  useEffect(() => () => { r?.dispose(); if (mat !== plain) mat.dispose() }, [r, mat])
  // anything that arrives, switches or is tipped is worth two more pictures
  useEffect(() => { const again = () => { owed.current = 4 }, off = [useStage.subscribe(again), useLamps.subscribe(again), useFittings.subscribe(again)]; return () => off.forEach(f => f()) }, [])
  useFrame(({ gl, scene, camera }, dt) => {
    const want = +useFittings.getState().night, d = want - t.current; t.current = Math.abs(d) < 0.004 ? want : t.current + d * (1 - Math.exp(-dt * 16))
    head.current.rotation.x = -TIP * t.current; lever.current.rotation.x = 0.32 * t.current
    if (!r) { plain.envMapIntensity = 0.4 * (t.current > 0.5 ? 0.12 : 1); return }
    (mat as THREE.MeshBasicMaterial).color.setScalar(THREE.MathUtils.lerp(DAY, NIGHT, t.current))
    const o = glass.current; o.getWorldPosition(at); tick.current++
    if (at.distanceTo(camera.position) > NEAR || !inView(at, camera) ) return
    const wide = MIRROR.w / at.distanceTo(camera.position) * camera.projectionMatrix.elements[5] * gl.domElement.clientHeight / 2; if (wide < SMALL) return
    if (refresh(scene) || useMoving.getState().on || d || !seen.equals(camera.matrixWorld)) owed.current = 4
    if (!owed.current || tick.current % 3) return
    owed.current--; seen.copy(camera.matrixWorld)
    if (!r.aim(o, camera.position)) return
    r.fit(wide * gl.getPixelRatio()); clear(); o.visible = false; r.draw(gl, scene as THREE.Scene); o.visible = true; restore()
  })
  return (
    <Part id="centreMirror" explode={[0.25, 0.3, 0]} label={[MIRROR.at[0], MIRROR.at[1] + 0.05, 0]}>
      <mesh geometry={G.stay.arm} material={M.dark} /><mesh geometry={G.stay.screws} material={M.steel} />
      <group matrix={m} matrixAutoUpdate={false} onClick={e => { if (e.delta <= 4) useFittings.getState().dip() }}>
        <group ref={head}>
          <mesh name="centre-mirror" geometry={G.mirror.shell} material={M.dark} castShadow />
          <mesh ref={glass} geometry={pane} material={mat} onBeforeRender={alone} />
        </group>
        <group position={[0, -0.02, -0.0085]}><mesh ref={lever} position={[0, 0, 0]} geometry={G.mirror.lever} material={M.dark} /></group>
      </group>
    </Part>
  )
}
