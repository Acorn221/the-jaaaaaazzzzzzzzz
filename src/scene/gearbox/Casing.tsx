import { useFrame } from '@react-three/fiber'
import { use, useRef } from 'react'
import * as THREE from 'three'
import { COUNTER } from '../../data/layout'
import { built } from '../../perf/build'
import { useUI } from '../../store'
import { M } from '../mats'
import { Part } from '../Part'
import { Bit, Pull, type Off } from './Bit'
import type { ItemId } from './items'
import { APART } from './stack'
import { SHIFT_N } from './trace'

// everything in front of and above a line through the countershaft is cut away
const LOCAL = (() => { const n = new THREE.Vector3(0.88, 0.475, 0).normalize(); return new THREE.Plane(n.clone().negate(), n.x * COUNTER[0] + n.y * COUNTER[1] + 0.004) })()
const world = new THREE.Plane()
/** PHOTO: pale, blotchy casting; levers and studs with yellow zinc plating */
const cast = () => { const m = M.aluDark.clone(); m.vertexColors = true; m.color.set('#9a9b9e'); m.roughness = 0.6; m.metalness = 0.72; return m }
/** Cast aluminium with corner darkening from a `color` attribute (see shade() in housing.ts); the grain is the engine castings' own. */
export const CASTING = cast(), ZINC = M.steel.clone()
ZINC.color.set('#b7a04e'); ZINC.roughness = 0.48
const cutAlu = cast(), cutBolt = M.steelDark.clone()
const face = new THREE.MeshBasicMaterial({ color: '#b8472f', side: THREE.BackSide, clippingPlanes: [world] })
cutAlu.clippingPlanes = cutBolt.clippingPlanes = [world]
const glass = new THREE.MeshPhysicalMaterial({ color: '#a9bccb', roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false })
const none = () => null
const hits: THREE.Intersection[] = []
/** Only the metal that is still there can be clicked. */
function clippedRaycast(this: THREE.Mesh, r: THREE.Raycaster, out: THREE.Intersection[]) {
  hits.length = 0; THREE.Mesh.prototype.raycast.call(this, r, hits)
  for (const h of hits) if (world.distanceToPoint(h.point) > 0) out.push(h)
}

/** Pieces that leave with the transmission housing, and how much further each one goes. */
const ON_REAR: [ItemId, Off][] = [['gbJointBolt', [0, 0, -0.22]], ['gbHanger', [0, 0, -0.17]], ['gbPipeClip', [0, 0.03, -0.17]], ['gbSealingScrew', [0, 0, -0.06]], ['gbWasher14', [0, 0, -0.04]], ['gbDrain', [0, 0, -0.08]], ['gbWasher20', [0, 0, -0.04]], ['gbFiller', [0, 0, -0.08]], ['gbWasher18', [0, 0.05, 0]], ['gbMountStud', [0, 0.03, 0]]]
/** Pieces on the outside of the clutch housing, and how far each one lifts off. */
const ON_FRONT: [ItemId, Off][] = [['gbDowel14', [0, 0, -0.05]], ['gbCableBracket', [0, 0.05, 0]], ['gbHarnessStay', [0, 0.075, 0]], ['gbCableBracketBolt', [0, 0.11, 0]], ['gbBreatherBracket', [0.02, 0.035, 0]], ['gbBreatherBracketBolt', [0.035, 0.06, 0]], ['gbBreatherClip', [0.03, 0.05, 0]]]
const WHITE = M.rubber.clone(); WHITE.color.set('#e4e0d0'); WHITE.roughness = 0.5 // PHOTO: pale plastic clip
const lift = (k: number): Off => [APART.rods[0] + SHIFT_N[0] * k, APART.rods[1] + SHIFT_N[1] * k, APART.rods[2]]

export function Casing() {
  const { front, rear, shiftCover, kit } = use(built('casing')), mode = useUI(s => s.casing), g = useRef<THREE.Group>(null!)
  useFrame(() => { if (g.current) { g.current.updateWorldMatrix(true, false); world.copy(LOCAL).applyMatrix4(g.current.matrixWorld) } })
  if (mode === 'off') return null
  const cutaway = mode === 'cutaway', see = mode === 'glass', ray = see ? none : cutaway ? clippedRaycast : THREE.Mesh.prototype.raycast
  const cast = (x: THREE.BufferGeometry) => (
    <>
      <mesh key={mode} geometry={x} material={see ? glass : cutaway ? cutAlu : CASTING} raycast={ray} castShadow={!see} receiveShadow={!see} />
      {cutaway && <mesh geometry={x} material={face} raycast={none} userData={{ cap: true }} />}
    </>
  )
  const bit = (id: ItemId, off: Off) => {
    const x = kit[id as keyof typeof kit]; x.computeBoundingSphere(); const c = x.boundingSphere!.center, soft = id === 'gbDustCover' || id === 'gbBreather'
    return <Bit key={id} id={id} off={off} label={[c.x, c.y, c.z]}><mesh key={mode} geometry={x} material={soft ? M.rubber : id === 'gbBreatherClip' || id === 'gbBreatherClamp' ? WHITE : id === 'gbCableBracket' ? CASTING : id === 'gbMountStud' ? ZINC : id.startsWith('gbWasher') ? M.alu : cutaway && id !== 'gbShiftCoverBolt' ? cutBolt : M.steelDark} raycast={ray} castShadow /></Bit>
  }
  return (
    <Part id="gearCase" label={[-0.05, 0.12, -0.38]}>
      <group ref={g}>
        <Pull off={APART.bell}>{cast(front)}{ON_FRONT.map(([id, off]) => bit(id, off))}</Pull>
        <Pull off={APART.rear}>{cast(rear)}{ON_REAR.map(([id, off]) => bit(id, off))}</Pull>
        <Bit id="gbShiftCover" off={lift(0.17)} label={[shiftCover.boundingSphere?.center.x ?? 0, shiftCover.boundingSphere?.center.y ?? 0, -0.357]}>{cast(shiftCover)}</Bit>
        {bit('gbShiftCoverBolt', lift(0.22))}{bit('gbDustCover', lift(0.235))}{bit('gbBreather', [lift(0.2)[0], lift(0.2)[1], lift(0.2)[2] - 0.05])}{bit('gbBreatherPlug', [lift(0.2)[0] + 0.02, lift(0.2)[1], lift(0.2)[2] - 0.02])}{bit('gbBreatherClamp', [lift(0.23)[0], lift(0.23)[1], lift(0.23)[2] - 0.05])}
      </group>
    </Part>
  )
}
