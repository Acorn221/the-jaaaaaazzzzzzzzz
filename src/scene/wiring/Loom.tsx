/** Engine harness on the page. Its shapes, routes and sources are in loomShapes.ts, made on the building thread. */
import { Suspense, use } from 'react'
import * as THREE from 'three'
import { built } from '../../perf/build'
import { useUI } from '../../store'
import { Part } from '../Part'
import { ghost, metal, plastic } from './kit'

const NONE = () => null, HIT = THREE.Mesh.prototype.raycast
/** The finder picks single sensors out of these meshes by the name "wiring" (ui/find/spots.ts). The harness lifts off as one piece in the exploded view; each socket stays with its own component. */
function Loom() {
  const g = use(built('engineLoom')), cut = useUI(s => s.casing === 'cutaway' && s.explode < 0.02), bare = useUI(s => s.body === 'frame') // the console that covers the cabin plug is off there
  const mesh = (geo: THREE.BufferGeometry, m: THREE.Material, front: boolean) => <mesh name="wiring" geometry={geo} material={front && cut ? ghost : m} castShadow={!(front && cut)} raycast={front && cut ? NONE : HIT} />
  return (
    <>
      <Part id="loom" explode={[0, 1.42, 0]} label={[-0.08, 0.46, 0]}>{mesh(g.fixed, plastic, false)}{mesh(g.front, plastic, true)}{mesh(g.brass, metal, true)}</Part>
      <group visible={!bare}><Part id="loom" explode={[0, 0.13, 0]}>{mesh(g.cabin.plug, plastic, false)}</Part><Part id="exhaust" explode={[0, -0.13, 0]}>{mesh(g.cabin.socket, plastic, false)}</Part></group>
      {g.sockets.map((s, i) => <Part key={i} id={s.on} explode={s.ex}>{mesh(s.p, plastic, s.front)}{s.m && mesh(s.m, metal, s.front)}</Part>)}
    </>
  )
}
/** Has its own Suspense so that waiting for the shapes neither holds back nor rebuilds the rest of the engine. */
export const EngineLoom = () => <Suspense fallback={null}><Loom /></Suspense>
