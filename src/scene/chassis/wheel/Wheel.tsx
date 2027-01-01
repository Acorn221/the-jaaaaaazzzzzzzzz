import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { built } from '../../../perf/build'
import { SurfaceStandard } from '../../fx/surface'
import { M } from '../../mats'
import { CAR } from '../../../data/spec'
import { alloyGeo, capGeo, GROUND_Y, letterGeo, logoGeo, nutGeo, pocketGeo, RIM, treadGeo, tyreGeo, valveGeo } from './geo'

/** Flattens the bottom of the tyre on the ground and bulges the sidewall above it, whatever the wheel's rotation. */
const SQUISH = /* glsl */`#include <project_vertex>
{
  vec4 sqW = modelMatrix * vec4( transformed, 1.0 );
  vec3 sqH = ( modelMatrix * vec4( 0.0, 0.0, position.z, 1.0 ) ).xyz;
  float sqR = length( position.xy );
  // how far the tread at this angle would sink into the road; the sidewall takes it up between rim and tread
  float sqC = ( sqH.y - sqW.y ) / max( sqR, 1e-3 );
  float sqX = GROUND - ( sqH.y - TYRE_R * sqC ), sqPen = 0.5 * ( sqX + sqrt( sqX * sqX + 0.00006 ) ) * smoothstep( 0.0, 0.5, sqC );
  float sqT = clamp( ( sqR - RIM_R ) / ( TYRE_R - RIM_R ), 0.0, 1.0 );
  vec3 sqA = normalize( mat3( modelMatrix ) * vec3( 0.0, 0.0, 1.0 ) );
  sqW.y += sqPen * sqT; sqW.xyz += sqA * sign( position.z ) * sqPen * 0.55 * sin( 3.1416 * sqT );
  mvPosition = viewMatrix * sqW; gl_Position = projectionMatrix * mvPosition;
}`.replace('GROUND', GROUND_Y.toFixed(4)).replaceAll('TYRE_R', CAR.tyreR.toFixed(4)).replaceAll('RIM_R', RIM.flangeR.toFixed(4))
class TyreMaterial extends SurfaceStandard {
  override onBeforeCompile(s: THREE.WebGLProgramParametersWithUniforms) { super.onBeforeCompile(s); s.vertexShader = s.vertexShader.replace('#include <project_vertex>', SQUISH) }
  override customProgramCacheKey() { return super.customProgramCacheKey() + '-tyre' }
}
const rubber = new TyreMaterial({ color: '#2a2a29', roughness: 0.82 }, M.rubber instanceof SurfaceStandard ? M.rubber.fx : {})
const tread = new TyreMaterial({ color: '#3b3b3a', roughness: 0.95 }, M.rubber instanceof SurfaceStandard ? M.rubber.fx : {})
/** Silver paint under lacquer, as the brochure wheel shows no bare machined faces. */
/** Patch of deep shade where the rubber meets the ground; stays put while the wheel turns. */
const contact = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64
  const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,0.9)'); r.addColorStop(0.45, 'rgba(0,0,0,0.6)'); r.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = r; g.fillRect(0, 0, 64, 64)
  return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })
})()
const patchGeo = new THREE.PlaneGeometry(0.44, 0.26).rotateX(-Math.PI / 2)
const at = new THREE.Vector3(), turn = new THREE.Quaternion(), axle = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), inv = new THREE.Matrix4()
const UP = new THREE.Vector3(0, 1, 0)
const silver = new THREE.MeshPhysicalMaterial({ color: '#b9bdc1', metalness: 0.8, roughness: 0.27, vertexColors: true, clearcoat: 0.8, clearcoatRoughness: 0.06, side: THREE.DoubleSide })
const pocketMat = new THREE.MeshStandardMaterial({ color: '#26282b', metalness: 0.5, roughness: 0.55, side: THREE.DoubleSide })
const nutMat = new THREE.MeshStandardMaterial({ color: '#9da3a9', metalness: 1, roughness: 0.25 })
const capMat = new THREE.MeshPhysicalMaterial({ color: '#a4abb2', metalness: 0.7, roughness: 0.36, clearcoat: 0.8, clearcoatRoughness: 0.15 })

/** Raised lettering: size marking and an invented maker's name, repeated on opposite sides. */
function lettering() {
  const c = document.createElement('canvas'); c.width = 4096; c.height = 96
  const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center'
  const put = (s: string, u: number, size: number, y = 48, sx = 1) => { g.save(); g.translate(u * 4096, y); g.scale(sx, 1); g.font = `700 ${size}px Arial, Helvetica, sans-serif`; g.fillText(s, 0, 0); g.restore() }
  for (const o of [0, 0.5]) { put('TOURLINE', 0.13 + o, 72, 50, 1.35); put('185/55 R15 82V', 0.35 + o, 46, 50, 1.1); put('RADIAL  TUBELESS', 0.47 + o, 18, 36); put('MAX LOAD 475 kg', 0.47 + o, 18, 62) }
  for (let i = 0; i < 512; i++) { g.globalAlpha = 0.35; g.fillRect(i * 8, 0, 3, 6) } // fine ribbing at the inner edge
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t
}
class LetterMaterial extends THREE.MeshStandardMaterial {
  override onBeforeCompile = (s: THREE.WebGLProgramParametersWithUniforms) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', SQUISH) }
  override customProgramCacheKey() { return 'tyre-letters' }
}
let shared: LetterMaterial | undefined
/** Every shape of the wheel. Made by src/perf/pageBuilders.ts. */
export function wheelShapes() {
  return {
    alloy: alloyGeo(), nuts: nutGeo(), pockets: pocketGeo(), cap: capGeo(), ...(({ logo, edge }) => ({ logo, logoEdge: edge }))(logoGeo()), ...(({ stem, cap: valveCap, weights }) => ({ stem, valveCap, weights }))(valveGeo()),
    tyre: tyreGeo(), tread: treadGeo(), letters: letterGeo(),
  }
}
const letterInk = () => new LetterMaterial({ color: '#2c2e31', roughness: 0.6, map: lettering(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })

/** One wheel and tyre; side is +1 on the car's right and -1 on its left. */
export function Wheel({ side }: { side: number }) {
  const S = use(built('wheel')), G = useMemo(() => ({ ...S, ink: (shared ??= letterInk()) }), [S])
  const root = useRef<THREE.Group>(null!), shade = useRef<THREE.Mesh>(null!)
  useFrame(() => {
    const m = root.current.matrixWorld
    at.setFromMatrixPosition(m); axle.setFromMatrixColumn(m, 2); turn.setFromAxisAngle(UP, Math.atan2(axle.x, axle.z))
    shade.current.visible = at.y < 0.32; at.y = GROUND_Y + 0.007
    shade.current.matrix.compose(at, turn, one).premultiply(inv.copy(m).invert()); shade.current.matrixWorldNeedsUpdate = true
  })
  return (
    <group ref={root} rotation={[0, side > 0 ? 0 : Math.PI, 0]}>
      <mesh ref={shade} geometry={patchGeo} material={contact} matrixAutoUpdate={false} renderOrder={1} raycast={() => null} userData={{ shade: true }} />
      <mesh geometry={G.tyre} material={rubber} castShadow receiveShadow /><mesh geometry={G.tread} material={tread} receiveShadow />
      <mesh geometry={G.letters} material={G.ink} />
      <mesh geometry={G.alloy} material={silver} castShadow receiveShadow /><mesh geometry={G.pockets} material={pocketMat} /><mesh geometry={G.nuts} material={nutMat} />
      <mesh geometry={G.cap} material={capMat} /><mesh geometry={G.logo} material={M.chrome} /><mesh geometry={G.logoEdge} material={pocketMat} />
      <mesh geometry={G.stem} material={M.rubber} /><mesh geometry={G.valveCap} material={M.blackPart} /><mesh geometry={G.weights} material={M.alu} />
    </group>
  )
}
