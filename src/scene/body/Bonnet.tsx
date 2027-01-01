import { useFrame } from '@react-three/fiber'
import { use, useRef } from 'react'
import { built } from '../../perf/build'
import * as THREE from 'three'
import { type Mesh, type Panels } from '../../geo/body'
import { unpack } from '../../perf/pack'
import { Stage } from '../../perf/stage'
import { useUI } from '../../store'
import { M } from '../mats'
import type { bonnetUnder } from './bonnetShapes'
import { merge, plate, shape, type P2 } from './geom'
import { AXIS, SWING } from './hinges'
import { B } from './mats'
import { flipZ, hexBolt, HINGE_BOLTS, HINGE_WALL, shelfY, SLOPE } from './bonnetArm'
import { FOOT, TURN, turnAt } from './stay'
import { keeper } from '../../perf/kept'

const keep = keeper()

type Under = ReturnType<typeof bonnetUnder>
let made: Promise<Under> | null = null
/** Shapes on the underside, worked out on another thread from the panel the page already has. The shared builder would have to make every body panel again. */
const under = (p: Mesh) => made ??= new Promise<Under>((done, fail) => {
  const here = () => { import('./bonnetShapes').then(m => done(m.bonnetUnder(p)), fail) }
  try {
    const w = new Worker(new URL('./bonnet.worker.ts', import.meta.url), { type: 'module' })
    w.onerror = () => { w.terminate(); here() }; w.onmessage = e => { w.terminate(); done(unpack(e.data) as Under) }; w.postMessage({ p: p.p, n: p.n, i: p.i })
  } catch { here() }
})

/** Cannot be seen with the bonnet shut, so it is made once the outside is up, or when the bonnet opens. */
export function BonnetUnder({ p }: { p: Pick<Panels, 'bonnet'> }) { return <Stage step={1} need={useUI(s => s.open.bonnet)}><Underside p={p} /></Stage> }
function Underside({ p }: { p: Pick<Panels, 'bonnet'> }) {
  const g = use(under(p.bonnet))
  return (
    <>
      <mesh geometry={g.inner} material={M.paint} /><mesh geometry={g.rim} material={B.edge} /><mesh geometry={g.pad} material={B.insulator} /><mesh geometry={g.padRim} material={B.insulator} />
      <mesh geometry={g.seal} material={M.rubber} /><mesh geometry={g.clips} material={M.dark} /><mesh geometry={g.striker} material={M.steel} />
    </>
  )
}

/** Prop rod: turns down round its foot in the left inner wing and lies along it when the bonnet is shut. See stay.ts. */
export function BonnetStay() {
  const rod = useRef<THREE.Group>(null!), g = use(built('front')).stay
  useFrame(() => { rod.current.quaternion.setFromAxisAngle(TURN, turnAt(g.table, SWING.bonnet)) })
  return <><group ref={rod} position={FOOT}><mesh name="bonnet-stay" geometry={g.rod} material={M.steelDark} /><mesh name="bonnet-stay" geometry={g.grip} material={M.rubber} /></group><mesh name="bonnet-stay" geometry={g.holder} material={M.plug} /></>
}
/**
 * Body half of each hinge: a plate on the inner wing with two bolts, and the tab that carries the pin. DRAWING: Honda's "Hood Adjustment": two bolts, 6 x 1.0 mm. PHOTO: front bolt, from two solved cameras,
 * 1.208, 0.903, 0.624, about 15 mm either way; it is put on the wing's wall, 15 mm further out. EST: rear bolt, outline and thickness.
 */
export const bonnetHinge = () => {
  const [x, y] = AXIS.bonnet, up = Math.atan(SLOPE), t = 0.0026, lay = (g: THREE.BufferGeometry) => g.rotateZ(-up) // stands on the shelf
  // foot plate, drawn from above: x forward, second number across the car; a lobe at the back carries the inner bolt
  const [[ax, , az], [bx, , bz]] = HINGE_BOLTS, foot = plate(shape([[1.128, 0.64], [1.128, 0.594], [1.134, 0.588], [bx + 0.009, 0.588], [bx + 0.0145, 0.595], [bx + 0.0175, 0.609], [1.172, 0.6155], [1.206, 0.6155], [1.21, 0.62], [1.21, 0.64]].map(([a, b]): P2 => [a - 1.193, b]).reverse()), t, 0.0006).rotateX(Math.PI / 2)
  const wall = plate(shape([[1.13, shelfY(1.13)], [1.21, shelfY(1.21)], [1.21, shelfY(1.21) + 0.012], [1.19, 0.922], [1.168, 0.945], [1.1585, 0.982], [1.148, 0.9885], [1.1375, 0.982], [1.13, 0.945]].reverse() as P2[]), t, 0.0006).translate(0, 0, HINGE_WALL - t)
  const one = merge([lay(foot).translate(1.193, shelfY(1.193) + t, 0), wall, new THREE.CylinderGeometry(0.0045, 0.0045, 0.034, 20).rotateX(Math.PI / 2).translate(x, y, HINGE_WALL - 0.016), new THREE.CylinderGeometry(0.0075, 0.0075, 0.0025, 24).rotateX(Math.PI / 2).translate(x, y, HINGE_WALL - 0.0335),
    ...[[ax, az], [bx, bz]].map(([a, c]) => lay(hexBolt()).translate(a, shelfY(a) + t, c))])
  return merge([one, flipZ(one)])
}
