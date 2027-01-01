import { useFrame } from '@react-three/fiber'
import { use, useRef } from 'react'
import * as THREE from 'three'
import { built } from '../../../perf/build'
import { M } from '../../mats'
import { Part } from '../../Part'
import { glove, part, stepGlove, useGlove } from './glove'
import { BOX_REST, HINGE, LID_SWING } from './gloveAt'
import { DEEP, GRAIN_FORM, GRAIN_LOW } from './plastic'
import { PAD, PADDLE } from './paint'

/** Inside of the lid and the box: the same black plastic, unpainted and dull. EST */
const INSIDE = new THREE.MeshStandardMaterial({ color: '#232323', roughness: 0.78, side: THREE.DoubleSide })
/** The same with the shade of glovebox.ts */
const SHADED = Object.assign(INSIDE.clone(), { vertexColors: true }), DARK = new THREE.MeshStandardMaterial({ color: '#0c0c0c', roughness: 0.95, envMapIntensity: 0.4, side: THREE.DoubleSide })
const back = HINGE.at.clone().negate(), AXIS = HINGE.axis, ss = THREE.MathUtils.smoothstep
/** The glovebox: a click on the lid opens it, a click on the box behind it takes that out. Its moves are in glove.ts. */
export function Glovebox() {
  const G = use(built('glovebox')), lid = useRef<THREE.Group>(null!), tub = useRef<THREE.Group>(null!), inside = useRef<THREE.Group>(null!), paddle = useRef<THREE.Group>(null!), was = useRef(-1)
  useFrame((_, dt) => {
    stepGlove(dt); if (glove.t === was.current) return; was.current = glove.t
    lid.current.quaternion.setFromAxisAngle(AXIS, -LID_SWING * part(1)); inside.current.visible = glove.t > 0
    paddle.current.position.x = 0.004 * ss(glove.t, 0, 0.12) * (1 - ss(glove.t, 0.2, 0.4))
    // out of its clips and clear of the dash first, then over the open lid and down on the passenger's seat
    const b = part(2), out = ss(b, 0, 0.45), over = ss(b, 0.4, 0.8), down = ss(b, 0.7, 1), [x, up, y] = BOX_REST
    tub.current.position.set(-0.225 * out + (x + 0.225) * over, up * over + (y - up) * down, 0)
  })
  const flip = (a: 1 | 2) => (e: { delta: number }) => { if (e.delta <= 4) { const s = useGlove.getState().step; useGlove.getState().go(s >= a ? ((a - 1) as 0 | 1) : a) } }
  return (
    <>
      <mesh geometry={G.frame.body} material={SHADED} receiveShadow /><mesh geometry={G.frame.foot} material={GRAIN_FORM} receiveShadow /><mesh geometry={G.frame.under} material={DARK} /><mesh geometry={G.frame.metal} material={M.steelDark} />
      <Part id="glovebox"><group onClick={flip(1)}><group ref={lid} position={HINGE.at}><group position={back}>
        <mesh geometry={G.lid.outer} material={GRAIN_FORM} castShadow receiveShadow /><mesh geometry={G.lid.inner} material={INSIDE} receiveShadow /><mesh geometry={G.lid.stays} material={GRAIN_LOW} /><mesh geometry={G.lid.stops} material={M.rubber} />
        <mesh geometry={G.lid.latch.hole} material={DEEP} /><mesh geometry={G.lid.latch.rim} material={PAD} />
        <mesh geometry={G.lid.latch.bridge} material={GRAIN_FORM} castShadow receiveShadow /><group ref={paddle}><mesh geometry={G.lid.latch.lever} material={PADDLE} /></group>
      </group></group></group></Part>
      <group ref={inside} visible={false}><Part id="gloveInner"><group ref={tub} onClick={flip(2)}><mesh geometry={G.box.tub} material={SHADED} receiveShadow castShadow /><mesh geometry={G.box.rib} material={INSIDE} /><mesh geometry={G.box.clips} material={M.steel} /></group></Part></group>
    </>
  )
}
