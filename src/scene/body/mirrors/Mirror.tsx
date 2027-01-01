import { useFrame } from '@react-three/fiber'
import { use, useEffect, useMemo, useRef } from 'react'
import { built } from '../../../perf/build'
import * as THREE from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { useUI } from '../../../store'
import { lean, useQuality } from '../../fx/quality'
import { M } from '../../mats'
import { lensMaps } from './pattern'
import { flashing } from '../../../sim/blink'
import { MirrorWires } from '../../wiring/view/DoorWires'
import { keeper } from '../../../perf/kept'

const keep = keeper()

const lensMat = (s: number, maps: ReturnType<typeof lensMaps>) => new THREE.MeshPhysicalMaterial({ ...maps, name: s > 0 ? 'right' : 'left', roughness: 0.2, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.03, emissive: '#ff7400', emissiveIntensity: 0 })
const silver = new THREE.MeshStandardMaterial({ color: '#c3ccd2', metalness: 1, roughness: 0.015, side: THREE.DoubleSide })
const NEAR = 1.6, at = new THREE.Vector3()

/** One door mirror. s: 1 = right (driver), -1 = left. Sits in the front door's hinge group. */
export function Mirror({ s }: { s: number }) {
  const g = use(built('doorMirror')), high = useQuality(q => q.tier === 'high'), size = useQuality(q => (lean(q.tier) ? 768 : 1536))
  const maps = keep(size, () => lensMaps(size)) as ReturnType<typeof lensMaps>, lens = keep(`${s} ${size}`, () => lensMat(s, maps)), still = useRef<THREE.Mesh>(null!), tick = useRef(0), drawn = useRef(-1)
  // a true reflection up close on fast machines, environment reflection otherwise
  const live = useMemo(() => {
    if (!high) return null
    const r = new Reflector(g.glass, { textureWidth: 512, textureHeight: 384, color: 0x7f7f7f, multisample: 4 })
    r.visible = false; r.raycast = () => {}
    // the reflection is a second render of the whole scene: draw it once every other frame, however many passes ask for it
    const draw = r.onBeforeRender
    r.onBeforeRender = (...a) => { if (tick.current % 2 || drawn.current === tick.current) return; drawn.current = tick.current; draw.apply(r, a) }
    return r
  }, [high])
  useEffect(() => () => live?.dispose(), [live])
  useFrame(({ clock, camera }) => {
    const on = flashing(useUI.getState(), s, clock.elapsedTime)
    lens.emissiveIntensity = on ? 0.85 : 0; lens.color.set(on ? '#c8741a' : '#ffffff') // as deep an amber as the front indicators (lamps/index.tsx)
    tick.current++
    const near = !!live && still.current.getWorldPosition(at).distanceTo(camera.position) < NEAR
    if (live) live.visible = near
    still.current.visible = !near
  })
  return (
    <group name="mirror" scale={[1, 1, s]}>
      <mesh geometry={g.paint} material={M.paint} castShadow receiveShadow />
      <mesh geometry={g.black} material={M.dark} />
      <mesh geometry={g.lens} material={lens} /><MirrorWires />
      <group position={g.glassAt} rotation={[0, -Math.PI / 2 - g.yaw, 0]}>
        <mesh ref={still} geometry={g.glass} material={silver} />
        {live && <primitive object={live} />}
      </group>
    </group>
  )
}
