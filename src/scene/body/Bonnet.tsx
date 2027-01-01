import { useFrame } from '@react-three/fiber'
import { use, useRef } from 'react'
import { built } from '../../perf/build'
import * as THREE from 'three'
import { sideZ, type Mesh, type Panels } from '../../geo/body'
import { unpack } from '../../perf/pack'
import { Stage } from '../../perf/stage'
import { useUI } from '../../store'
import { M } from '../mats'
import type { bonnetUnder } from './bonnetShapes'
import { merge, rbox } from './geom'
import { SWING } from './hinges'
import { B } from './mats'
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
export const bonnetHinge = () => { const x = 0.96, y = 0.9; return merge([-1, 1].map(s => rbox(0.09, 0.03, 0.006, 0.002).rotateZ(0.5).translate(x, y, s * (sideZ(x, y) - 0.09)))) }
