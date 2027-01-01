/** Bolt-on parts: induction, exhaust, belt drive, starter and oil filter. */
import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { built } from '../../perf/build'
import { mod } from '../../sim/kinematics'
import { vehicle } from '../../sim/vehicle'
import { useUI } from '../../store'
import { M } from '../mats'
import { Part } from '../Part'
import { Alternator, Compressor, drive, EgrValve, idOr, Injectors, Mounts, OilFilter, Starter, Thermostat, ThrottleBody, WaterPump } from './bolton'
import { thinned } from '../fx/quality'
import { badgeMaterial, coverMaterial, labelMaterial } from './intakeCover'
import { PZ, ring5, SGN } from './ancillaryShapes'
import { BELT } from './dims'
import { fillerMat, orange, shieldMat, stainless } from './hot'

/** Yellow plastic of the PCV valve [photo]. */
const pcvMat = new THREE.MeshStandardMaterial({ color: '#c9a02c', roughness: 0.55 })

const ghost = new THREE.MeshStandardMaterial({ color: '#7c93aa', transparent: true, opacity: 0.1, depthWrite: false, roughness: 0.5 })
const runnerMat = new THREE.MeshStandardMaterial({ color: '#171617', roughness: 0.27, metalness: 0 })
/** Parts on the front of the engine turn to ghosts in the cutaway so they do not hide it. */
function A({ g, m, front = false, name }: { g: THREE.BufferGeometry; m: THREE.Material; front?: boolean; name?: string }) {
  const cut = useUI(s => s.casing === 'cutaway' && s.explode < 0.02) && front
  return <mesh name={name} geometry={g} material={cut ? ghost : m} castShadow={!cut} receiveShadow={!cut} raycast={cut ? NONE : THREE.Mesh.prototype.raycast} />
}
const NONE = () => null

function beltMat() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 32; const x = c.getContext('2d')!
  x.fillStyle = '#2a2b2e'; x.fillRect(0, 0, 64, 32); x.fillStyle = '#3d3f44'; x.fillRect(0, 0, 20, 32)
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, side: THREE.DoubleSide })
}
export function Ancillaries() {
  const g = use(built('ancillaries')), bm = useMemo(beltMat, []), bd = useMemo(badgeMaterial, []), cm = useMemo(() => coverMaterial(thinned), []), lm = useMemo(labelMaterial, [])
  const spin = useRef<(THREE.Group | null)[]>([]), last = useRef(0), total = useRef(0)
  useFrame(() => {
    total.current += mod(vehicle.vCrank - last.current + 2 * Math.PI, 4 * Math.PI) - 2 * Math.PI; last.current = vehicle.vCrank
    const t = total.current; drive.turn = t
    for (let i = 0; i < 5; i++) { const s = spin.current[i]; if (s) s.rotation.z = (-t * BELT.crank[2] * SGN[i]) / ring5[i][2] }
    bm.map!.offset.x = -mod((t / (4 * Math.PI)) * 40, 1)
  })
  const P = (i: number, m: THREE.Material, front = true, extra?: THREE.BufferGeometry) => (
    <group position={[ring5[i][0] * 0.001, ring5[i][1] * 0.001, PZ * 0.001]} ref={r => { spin.current[i] = r }}><A g={g.pulleys[i]} m={m} front={front} />{extra && <group position={[-ring5[i][0] * 0.001, -ring5[i][1] * 0.001, -PZ * 0.001]}><A g={extra} m={M.steelDark} front={front} /></group>}</group>
  )
  const solid = useUI(s => s.casing !== 'cutaway' || s.explode > 0.02)
  return (
    <>
      <Part id="intake" explode={[0.42, 0.42, 0]} label={[0.16, 0.36, 0]}><A front g={g.manifold} m={runnerMat} /><A front g={g.fillers} m={fillerMat} /><A front g={g.breather} m={M.rubber} /><A front name="pcv-grommet" g={g.pcvGrommet} m={M.rubber} /><A front name="pcv-hose" g={g.pcvHose} m={M.rubber} /><A front name="pcv-valve" g={g.pcvValve} m={pcvMat} /></Part>
      <Part id="intake" explode={[0.42, 0.56, 0]}><A front g={g.cover} m={cm} /><A front g={g.coverCaps} m={M.steel} />
        {solid && <><mesh geometry={g.badge} material={bd} /><mesh geometry={g.label} material={lm} /></>}
      </Part>
      <Part id="throttle" explode={[0.42, 0.42, -0.14]} label={[0.01, 0.5, -0.21]}><ThrottleBody /></Part>
      <Part id="airbox" explode={[0.2, 0.5, -0.3]} label={[0.06, 0.45, -0.34]}><A front g={g.airbox} m={M.airbox} /><A front g={g.clips} m={M.cap} /><A front g={g.ducts} m={M.rubber} /><A front g={g.neck} m={M.rubber} /></Part>
      <Part id="injectors" explode={[0.24, 0.52, 0]} label={[0.12, 0.34, 0]}><Injectors /></Part>
      <Part id="exhaustManifold" explode={[-0.34, 0.1, 0]} label={[-0.18, 0.18, 0.04]}><A g={g.exMan} m={stainless} /></Part>
      <Part id="exhaustManifold" explode={[-0.5, 0.14, 0]}><A g={g.shield} m={shieldMat} /><A g={g.shieldBits} m={M.steel} /></Part>
      <Part id="alternator" explode={[0.45, 0.12, 0.28]} label={[0.15, 0.26, 0.15]}><Alternator />{P(2, M.steelDark)}</Part>
      <Part id="waterPump" explode={[0.22, 0.02, 0.42]} label={[0.14, 0.06, 0.25]}><WaterPump />{P(3, M.steelDark, true, g.pumpBolts)}</Part>
      <Part id="egr" explode={[0.18, 0.5, 0.2]} label={[0.1, 0.42, 0.2]}><EgrValve /></Part>
      <Part id="radiator" explode={[0.3, 0, -0.1]} label={[0.25, 0.27, -0.2]}><A front g={g.hoses} m={M.hose} /><A front g={g.clamps} m={M.steel} /></Part>
      <Part id="waterPump" explode={[0.34, 0, 0.02]}><A front g={g.pipe} m={M.steelDark} /><A front g={g.dip.stay} m={M.steelDark} /><A front g={g.pipeClamps} m={M.steel} /></Part>
      <Part id="compressor" explode={[0.45, -0.02, 0.28]} label={[0.16, -0.03, 0.15]}><Compressor />{P(4, M.blackPart)}</Part>
      <Part id="belt" explode={[0.12, 0, 0.66]} label={[0.1, 0.05, 0.25]}><A front g={g.belt} m={bm} />{P(1, M.aluDark)}</Part>
      <Part id="pulley" explode={[0, 0, 0.52]} label={[0, 0, 0.25]}>{P(0, M.steelDark, false)}</Part>
      <Part id="oilFilter" explode={[0.12, -0.1, -0.2]} label={[0.08, -0.13, -0.09]}><OilFilter /></Part>
      <Part id={idOr('thermostat', 'waterPump')} explode={[0.06, 0.56, -0.2]} label={[0.05, 0.27, -0.2]}><Thermostat /></Part>
      <Mounts />
      <Part id="starter" explode={[0.3, 0.02, 0.05]} label={[0.12, 0.12, -0.1]}><Starter /></Part>
      <Part id="dipstick" explode={[0.2, -0.05, 0]} label={[0.215, 0.36, 0]}><A front g={g.dip.tube} m={M.steelDark} /><A front g={g.dip.bolt} m={M.steel} /><A front g={g.dip.ring} m={M.rubber} /><A front g={g.dip.blade} m={M.steel} /><A front g={g.dip.handle} m={orange} /></Part>
    </>
  )
}
