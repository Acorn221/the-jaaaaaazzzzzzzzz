/** Oil filler cap: a part of its own, so that it can be found, picked and unscrewed with everything else in place. */
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useUI } from '../../store'
import { M } from '../mats'
import { Part } from '../Part'
import { useOilCap } from './oilCap'
import { CAP, oilCap, PITCH } from './oilCapShape'

/** EST: no source gives the thread's length. One and a half turns on a 4 mm thread. */
const TURNS = 1.5
const plastic = new THREE.MeshStandardMaterial({ color: '#1b1b1c', roughness: 0.5 })
const s = (a: number, b: number, t: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k) }
export function OilCap() {
  const g = useMemo(oilCap, []), casing = useUI(u => u.casing), at = useRef<THREE.Group>(null!), t = useRef(useOilCap.getState().off ? 1 : 0), first = useRef(true)
  // the loose cap would be in the bonnet's way, so it goes back on as the bonnet comes down
  useEffect(() => useUI.subscribe((u, was) => { if (was.open.bonnet && !u.open.bonnet) useOilCap.setState({ off: false }) }), [])
  useFrame((_, dt) => {
    const to = useOilCap.getState().off ? 1 : 0; if (t.current === to && !first.current) return
    first.current = false; t.current = to > t.current ? Math.min(1, t.current + dt / 1.8) : Math.max(0, t.current - dt / 1.8)
    const turn = s(0, 0.5, t.current), up = s(0.48, 0.85, t.current), aside = s(0.68, 1, t.current), o = at.current
    // straight up past the engine cover, then out over the wing so that the open neck shows
    o.position.set(CAP[0] / 1000 - 0.01 * aside, CAP[1] / 1000 + (PITCH * TURNS * turn) / 1000 + 0.14 * up, CAP[2] / 1000 + 0.06 * aside)
    o.rotation.set(-0.75 * aside, turn * TURNS * Math.PI * 2 + 0.55, 0, 'XYZ')
  })
  if (casing === 'off') return null
  return (
    <Part id="oilCap" explode={[0, 1.08, 0]} label={[CAP[0] / 1000, CAP[1] / 1000 + 0.03, CAP[2] / 1000]}>
      <group ref={at} onClick={e => { if (e.delta <= 4) useOilCap.getState().flip() }}>
        <mesh geometry={g.cap} material={plastic} castShadow receiveShadow /><mesh geometry={g.packing} material={M.rubber} />
      </group>
    </Part>
  )
}
