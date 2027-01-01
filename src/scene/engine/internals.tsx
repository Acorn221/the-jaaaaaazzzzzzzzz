/**
 * Internal parts that come from Honda's workshop manual drawings: oil pump, piston rings, bearing shells, head gasket, honed bores.
 *  [M] stated, counted or drawn in the manual   [E] estimated size
 */
import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { built } from '../../perf/build'
import { TDC } from '../../sim/kinematics'
import { vehicle } from '../../sim/vehicle'
import { M } from '../mats'
import { Part } from '../Part'
import { Casting, HALF } from './casting'
import { LOBES, OFF } from './internalShapes'

export function Gaskets() {
  const g = use(built('engineInternals')).gaskets
  return (
    <>
      <Part id="headGasket" explode={[0, 0.41, 0]} label={[0.05, 0.215, 0]}>
        <Casting geometry={g.layers} material={M.steelDark} plane={HALF} shadow={false} /><Casting geometry={g.core} material={M.dark} plane={HALF} shadow={false} /><Casting geometry={g.bead} material={M.steel} plane={HALF} shadow={false} />
      </Part>
      <Part id="valveCover" explode={[0, 0.9, 0]}><Casting geometry={g.cover} material={M.rubber} plane={HALF} /></Part>
    </>
  )
}

function honeTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512
  const x = c.getContext('2d')!; x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 520; i++) { // two sets of strokes at about 30 degrees to the horizontal
    const s = i % 2 ? 1 : -1, y = ((i * 197) % 1024) - 256, v = 90 + ((i * 53) % 90)
    x.strokeStyle = `rgba(${v},${v},${v},.5)`; x.lineWidth = i % 5 ? 0.8 : 1.6
    x.beginPath(); x.moveTo(-10, y); x.lineTo(522, y + s * 300); x.stroke()
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 3); t.anisotropy = 8; return t
}
/** Shells, thrust washers and the honed surface of each bore. */
export function Bearings() {
  const g = use(built('engineInternals')).bearings
  const hone = useMemo(() => { const t = honeTexture(); return new THREE.MeshStandardMaterial({ color: '#a4a8ac', metalness: 0.9, roughness: 0.34, bumpMap: t, bumpScale: 0.5, roughnessMap: t }) }, [])
  return (
    <>
      <Part id="block" explode={[0, 0.18, 0]}>
        <Casting geometry={g.bores} material={hone} plane={HALF} /><Casting geometry={g.upper} material={M.brass} plane={HALF} /><Casting geometry={g.thrust} material={M.brass} plane={HALF} /><Casting geometry={g.holes} material={M.dark} plane={HALF} />
      </Part>
      <Part id="bearingBridge" explode={[0, -0.075, 0]}><Casting geometry={g.lower} material={M.brass} plane={HALF} /></Part>
    </>
  )
}

export function OilPump() {
  const g = use(built('engineInternals')).pump, inner = useRef<THREE.Group>(null!), outer = useRef<THREE.Group>(null!)
  useFrame(() => { const a = -(vehicle.vCrank + TDC); inner.current.rotation.z = a; outer.current.rotation.z = (a * LOBES) / (LOBES + 1) })
  return (
    <Part id="oilPump" explode={[0, 0, 0.075]} label={[0.05, -0.02, 0.18]}>
      <Casting geometry={g.plate} material={M.aluDark} plane={HALF} /><Casting geometry={g.body} material={M.aluDark} plane={HALF} /><Casting geometry={g.bolts} material={M.steelDark} plane={HALF} /><Casting geometry={g.gasket} material={M.dark} plane={HALF} />
      <group ref={inner}><mesh geometry={g.inner} material={M.steel} /></group>
      <group position-x={-OFF / 1000}><group ref={outer}><mesh geometry={g.outer} material={M.cap} /></group></group>
    </Part>
  )
}
