/** The two open fuse boxes on the page. Shapes and sources are in fuseShapes.ts, made on the building thread and fetched once something that hides the boxes is open. */
import { useFrame } from '@react-three/fiber'
import { use, useRef } from 'react'
import * as THREE from 'three'
import type { PartId } from '../../data/parts'
import { built, whole } from '../../perf/build'
import { keeper } from '../../perf/kept'
import { useNeed } from '../../perf/needs'
import { Stage } from '../../perf/stage'
import { useUI } from '../../store'
import { useFault } from '../../ui/fault/state'
import { SurfaceStandard, type Surface } from '../fx/surface'
import { useFuse } from '../interior/dash/fuse'
import { Part } from '../Part'
import { DASHBOX, FUSEBOX } from './anchors'
import { ACROSS, cellOf, WORDS } from './fuseMarks'
import { metal } from './kit'

const keep = keeper()
whole.add('fuseBoxes') // on phones too: thinned, the flat deck between the wells got streaks, and the file was no smaller
/** How bright the torch on the box under the dash is, 0 to 1: only while that box is looked at. It is dark down there, and nobody reads a fuse without one. */
const torch = { value: 0 }, OFF = { value: 0 }, FULL = 1
/** A surface that a torch held by the eye can light. Its strength is a number handed to the shader, so switching it builds nothing, and no other part of the cabin gets any of it. */
class Lit extends SurfaceStandard {
  by = OFF
  constructor(p: THREE.MeshStandardMaterialParameters = {}, fx: Surface = {}, by = OFF) { super(p, fx); this.by = by }
  override copy(m: this) { super.copy(m); this.by = m.by; return this }
  override onBeforeCompile(s: THREE.WebGLProgramParametersWithUniforms) {
    super.onBeforeCompile(s); s.uniforms.uTorch = this.by
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uTorch;\nvoid main() {').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
float fxFront = max( dot( normal, normalize( vViewPosition ) ), 0.0 ); totalEmissiveRadiance += uTorch * ( diffuseColor.rgb * ( 0.1 + 0.6 * fxFront ) + 0.012 * fxFront * fxFront );`)
  }
  override customProgramCacheKey() { return 'torch' }
}
const mould = (by = OFF) => new Lit({ vertexColors: true, roughness: 0.43 }, { tile: 0.012, bump: 0.05, rough: 0.08 }, by), glass = (by = OFF) => new Lit({ vertexColors: true, roughness: 0.2, transparent: true, opacity: 0.84 }, {}, by)
/** Black box plastic with a fine grain. */
export const MOULD = mould()
const HOOD = { mould: MOULD, glass: glass(), metal: metal as THREE.Material, by: OFF }, DASH = { mould: mould(torch), glass: glass(torch), metal: new Lit({ vertexColors: true, roughness: 0.42, metalness: 0.85 }, {}, torch) as THREE.Material, by: torch }
const CLEAR = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, transparent: true, opacity: 0.3, depthWrite: false })
/** All numbers, white on nothing; each takes its colour from its own corners. */
const atlas = () => keep('atlas', () => {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 62px Arial, Helvetica, sans-serif'
  for (const t of WORDS) { const [u0, v0, u1, v1] = cellOf(t); g.fillText(t, (u0 + u1) / 2 * W, (1 - (v0 + v1) / 2) * H + 3, W / ACROSS - 10) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
})
const numbers = (by: typeof OFF) => keep(by, () => new Lit({ map: atlas(), vertexColors: true, roughness: 0.6, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }, {}, by))
/** Metres within which numbers, screw slots and moulded lines are drawn. */
const CLOSE = 1.9, EYE = new THREE.Vector3()
type Box = { tray: THREE.BufferGeometry; body: THREE.BufferGeometry; metal: THREE.BufferGeometry; glass: THREE.BufferGeometry; clear: THREE.BufferGeometry | null; fine: THREE.BufferGeometry; marks: THREE.BufferGeometry }
function Shapes({ b, m }: { b: Box; m: typeof HOOD }) {
  const near = useRef<THREE.Group>(null!)
  useFrame(({ camera }) => { const g = near.current; if (b.fine.boundingSphere) g.visible = EYE.copy(b.fine.boundingSphere.center).applyMatrix4(g.matrixWorld).distanceToSquared(camera.position) < CLOSE * CLOSE })
  return <>
    <mesh name="fuse-tray" geometry={b.tray} material={m.mould} castShadow receiveShadow /><mesh name="fuse-parts" geometry={b.body} material={m.mould} castShadow receiveShadow /><mesh name="fuse-metal" geometry={b.metal} material={m.metal} />
    <mesh name="fuse-glass" geometry={b.glass} material={m.glass} renderOrder={1} />{b.clear && <mesh name="fuse-clear" geometry={b.clear} material={CLEAR} renderOrder={2} />}
    <group ref={near}><mesh name="fuse-fine" geometry={b.fine} material={m.mould} /><mesh name="fuse-marks" geometry={b.marks} material={numbers(m.by)} renderOrder={3} /></group>
  </>
}
function Both() {
  const g = use(built('fuseBoxes')), f = FUSEBOX.at, d = DASHBOX.at, bare = useUI(s => s.body === 'frame') // nothing in the frame view holds the box under the dashboard
  useFrame((_, dt) => {
    const want = useFuse.getState().off || useUI.getState().focus === 'fuseBoxCabin' || useFault.getState().box === 'cabin' ? FULL : 0; if (torch.value === want) return
    const v = torch.value + (want - torch.value) * (1 - Math.exp(-dt * 7)); torch.value = Math.abs(v - want) < 0.01 ? want : v
  })
  return <>
    <Part id={'fuseBox' as PartId} explode={[0.05, 0.3, 0.3]} label={[f[0], f[1] + 0.1, f[2]]}><Shapes b={g.hood} m={HOOD} /></Part>
    <group visible={!bare}><Part id={'fuseBox' as PartId} explode={[-0.3, 0, 0]} label={[d[0] - 0.03, d[1] + 0.08, d[2]]}><Shapes b={g.dash} m={DASH} /></Part></group>
  </>
}
export function FuseBoxes() { const bay = useNeed('powertrain'), cabin = useNeed('cabin'); return <Stage step={Infinity} need={bay || cabin} shapes={['fuseBoxes']}><Both /></Stage> }
