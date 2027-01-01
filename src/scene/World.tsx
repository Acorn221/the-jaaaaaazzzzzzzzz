import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { vehicle } from '../sim/vehicle'
import { useMoving } from '../perf/moving'
import { useUI } from '../store'
import { GROUND_Y } from './chassis/wheel/geo'
import { CarPark } from './fx/CarPark'
import { lean, thinned, useQuality } from './fx/quality'
import { GroundShadow } from './fx/GroundShadow'
import { HORIZON, SkyDome, SUN } from './fx/Sky'
import { LOOK } from './fx/studio'
import { Stage, StageFloor } from './fx/Stage'
import { useSeats } from './interior/seats/state'
import { M } from './mats'
import { boot, cabin, curve, pose, WINDOW, windowLight } from './fx/surface'

/** Pages with the thinned phone shapes keep the bright studio: the sharp lamps of the dark one show the facets of those shapes. Settled once per page, so
    the look never changes with the frame rate; a phone set to a higher level by hand loads the page anew, and gets the dark one with the full shapes. */
const DARK = !thinned
const STUDIO = '#c0c8cf'

/** A lamp with a soft edge, so its reflection fades out across the paint like a real diffuser. */
const feather = (edge: number, edgeY = edge) => {
  const n = 64, d = new Uint8Array(n * n * 4), e = (t: number, edge: number) => { const x = Math.min(1, Math.min(t, 1 - t) / edge); return x * x * (3 - 2 * x) }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = 255 * e((x + 0.5) / n, edge) * e((y + 0.5) / n, edgeY) }
  const t = new THREE.DataTexture(d, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t
}
const CRISP = feather(0.1), BROAD = feather(0.5), LONG = feather(0.4, 0.5)
function Soft({ at, size, power, tint = '#ffffff', map = CRISP }: { map?: THREE.Texture; at: [number, number, number]; size: [number, number]; power: number; tint?: string }) {
  const color = useMemo(() => new THREE.Color(tint).multiplyScalar(power), [tint, power])
  return <Lightformer position={at} target={[0, 0.6, 0]} scale={[size[0], size[1], 1]}><meshBasicMaterial color={color} alphaMap={null} map={map} transparent toneMapped={false} side={THREE.DoubleSide} depthWrite={false} /></Lightformer>
}
/** The ground as polished parts mirror it, never seen directly: the shadow under the car with its edge, sunlit and worn patches
    further out, and a pale kerb. All shapes are broad, since thin ones look like scratches on the bumpers. Its brightness averages
    the plain grey it replaced, so the paint is lit as before. `v` points down. */
const GROUND = /* glsl */`
float ground( vec3 v ) {
  vec2 p = v.xz / max( - v.y, 0.004 ); float r = length( p ), a = atan( p.y, p.x );
  float sunlit = smoothstep( -0.25, 0.25, sin( a * 4.0 + 1.1 * sin( r * 1.3 ) + 0.7 ) );
  float g = mix( 0.035, mix( 0.17, 0.62, sunlit ), smoothstep( 0.60, 0.76, r + 0.10 * sin( a * 3.0 ) ) );
  g = mix( g, 0.26, smoothstep( 3.0, 7.0, r ) );
  return mix( g, 0.60, smoothstep( 11.0, 11.6, r ) * smoothstep( 14.0, 13.0, r ) );
}`
const surround = (fragment: string) => new THREE.ShaderMaterial({ side: THREE.BackSide, toneMapped: false,
  vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', fragmentShader: 'varying vec3 d;' + GROUND + fragment })
function Walls() {
  const mat = useMemo(() => surround(/* glsl */`
    void main() {
      vec3 v = normalize( d ); float h = v.y, a = atan( v.z, v.x );
      vec3 sky = mix( vec3( 1.18, 1.20, 1.23 ), vec3( 0.09, 0.10, 0.12 ), smoothstep( 0.05, 0.40, h ) );
      float top = 0.045 + 0.03 * sin( a * 3.0 + 0.6 );
      float block = smoothstep( -0.35, 0.85, sin( a * 3.0 + 1.0 ) ); // some of the shapes are pale buildings; no hard corners, which the hollow above the wheel arch would magnify into torn edges
      top = mix( top, 0.075, block );
      vec3 shape = mix( vec3( 0.05, 0.06, 0.06 ), vec3( 0.22, 0.22, 0.21 ), block );
      vec3 c = mix( shape, sky, smoothstep( top - 0.012, top + 0.012, h ) );
      gl_FragColor = vec4( mix( vec3( ground( v ) ), c, smoothstep( -0.004, 0.004, h ) ), 1.0 );
    }`), [])
  return <mesh material={mat}><sphereGeometry args={[30, 64, 48]} /></mesh>
}
/** The same ground in daylight colours, for the car park's reflections. */
function Tarmac() {
  const mat = useMemo(() => surround('void main(){ vec3 v = normalize( d ); if ( v.y > 0.0 ) discard; gl_FragColor = vec4( vec3( 0.102, 0.098, 0.089 ) * ground( v ) / 0.24, 1.0 ); }'), [])
  return <mesh material={mat}><sphereGeometry args={[38, 64, 48]} /></mesh>
}

const pan = (() => {
  const x = 1.86, z = 0.76, r = 0.5, s = new THREE.Shape()
  s.moveTo(-x + r, -z).lineTo(x - r, -z).quadraticCurveTo(x, -z, x, 0).quadraticCurveTo(x, z, x - r, z).lineTo(-x + r, z).quadraticCurveTo(-x, z, -x, 0).quadraticCurveTo(-x, -z, -x + r, -z)
  return s
})()

function Studio({ size }: { size: number }) {
  return (
    <Environment resolution={size} environmentIntensity={1.08} key={size}>
      <Walls />
      {/* an overhead diffuser that fades out like cloud: the raked windscreen mirrors whatever is up there, so it has no edges to show. The dim ceiling round it is what lets the bonnet and wings show their shape */}
      <Soft at={[-0.5, 7, 0]} size={[16, 9]} power={2.5} map={BROAD} />
      {/* a long low light on each side draws one line along the shoulder. Soft edges, as the far one lies along the bonnet beside the windscreen */}
      {[-1, 1].map(z => <Soft key={z} at={[-0.5, 2.9, z * 7.5]} size={[13, 2.6]} power={2.4} map={LONG} />)}
    </Environment>
  )
}

function PolishedFloor({ mirror }: { mirror: boolean }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[45, 64]} />
      {mirror
        ? <MeshReflectorMaterial color="#b3bbc1" roughness={0.8} metalness={0} resolution={1024} blur={[420, 260]} mixBlur={1.6} mixStrength={0.6} mixContrast={1} mirror={0.5} depthScale={1} minDepthThreshold={0.85} maxDepthThreshold={1} />
        : <meshStandardMaterial color="#8a9298" roughness={0.8} />}
    </mesh>
  )
}

/** Workshop light from the floor, for looking at the underside: fades up in the chassis view, or when the camera drops below
 * the sills, and stays off on the road. The lamps are always mounted, since changing their number rebuilds every shader.
 * Bare metal needs a direction to glint from, which costs one shadowless lamp; the low tier makes do with the sky light. */
const SILL = 0.3
function UnderLight({ glint, off }: { glint: boolean; off: boolean }) {
  const fill = useRef<THREE.HemisphereLight>(null!), lamp = useRef<THREE.DirectionalLight>(null!), on = useRef(0)
  useFrame(({ camera }, dt) => {
    const want = !off && (useUI.getState().view === 'chassis' || camera.position.y < SILL) ? 1 : 0
    on.current += (want - on.current) * (1 - Math.exp(-dt * 6)); if (Math.abs(want - on.current) < 0.002) on.current = want
    fill.current.intensity = on.current * (glint ? 0.9 : 1.5); if (lamp.current) lamp.current.intensity = on.current * 1.8
  })
  return <><hemisphereLight ref={fill} args={['#000000', '#f3f5f7', 0]} />{glint && <directionalLight ref={lamp} position={[0.4, -4, 0.6]} intensity={0} color="#fff8ee" />}</>
}

/** A fixed soft shadow under the car for phones, where the contact shadow would draw the whole car once more every frame.
    Its outline is the car's plan, 3.83 by 1.68 m, and its edge fades over 0.35 m. */
function SoftPatch() {
  const mat = useMemo(() => new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `varying vec2 p; void main(){ vec2 d = abs( p ) - vec2( 1.45, 0.4 ); float e = length( max( d, 0.0 ) ) + min( max( d.x, d.y ), 0.0 ) - 0.44;
      vec2 w = ( abs( p - vec2( 0.0, 0.0 ) ) - vec2( 1.225, 0.72 ) ) / vec2( 0.26, 0.17 );
      gl_FragColor = vec4( 0.0, 0.0, 0.0, max( 0.68 * smoothstep( 0.12, -0.34, e ), 0.85 * smoothstep( 1.0, 0.15, length( w ) ) ) ); }` }), [])
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} material={mat}><planeGeometry args={[4.6, 2.5]} /></mesh>
}

/** The soft shadow where the car meets the floor. It draws the car once more from below, so it rests while nothing moves. It
    counts its pictures from the last React render: two more are drawn when the car stops, on mounting and after a change of
    resolution. A count of 0 would leave the new, empty picture blank until something moved.
    `near` is below the floor because it blurs with a plane at height 0, and the road is 7 mm higher: at 0 the picture stays empty. */
function Contact({ resolution }: { resolution: number }) {
  const moving = useMoving(s => s.on)
  return <GroundShadow y={0.005} size={5.2} blur={1.3} near={-0.02} far={0.7} resolution={resolution} frames={moving ? Infinity : 2} />
}

export function World() {
  const drive = useUI(s => s.mode === 'drive'), night = useUI(s => s.lights && s.mode === 'drive'), tier = useQuality(s => s.tier)
  const sun = useRef<THREE.DirectionalLight>(null!), target = useMemo(() => new THREE.Object3D(), []), gl = useThree(s => s.gl)
  const under = useRef<THREE.Mesh>(null!), whole = useUI(s => s.body !== 'off')
  useFrame(({ camera, gl }, dt) => {
    pose.set(vehicle.x, vehicle.z, Math.cos(vehicle.yaw), Math.sin(vehicle.yaw)); curve.x = gl.toneMappingExposure
    const dx = camera.position.x - vehicle.x, dz = camera.position.z - vehicle.z, c = Math.cos(vehicle.yaw), s = Math.sin(vehicle.yaw), x = dx * c - dz * s, y = camera.position.y
    cabin.value = x > -1.6 && x < 1 - Math.max(0, y - 0.95) * 1.6 && Math.abs(dx * s + dz * c) < 0.68 && y > 0.3 && y < 1.48 ? 1 : 0
    // the cabin keeps its own light from outside too, seen through clear glass; it is off while the parts are spread out. At night most light falls from lamps the roof hides
    const o = useUI.getState().open, on = !useUI.getState().explode || cabin.value || o.FL || o.FR || o.RL || o.RR || o.boot ? 1 : 0
    curve.y += (on - curve.y) * (1 - Math.exp(-dt * 8)); if (Math.abs(on - curve.y) < 0.004) curve.y = on
    curve.z = night ? 0.3 : 1; curve.w = drive || !DARK ? 0 : 1; const w = WINDOW[night ? 'night' : drive ? 'day' : 'studio']; windowLight.set(w[0], w[1], w[2], w[3] * (!drive && DARK ? LOOK.cabin : 1))
    // shut, the boot gets only what passes over the seats (EST); with the cover taken out for long loads it is lit from above too (EST)
    const st = useSeats.getState(), bare = st.L === 'flat' && st.R === 'flat', ease = 1 - Math.exp(-dt * 6)
    boot.x += ((o.boot ? 1 : 0.35) - boot.x) * ease; boot.y += ((bare ? 0.45 : 1) - boot.y) * ease; boot.z = drive ? 1 : 0
  })
  useFrame(() => { under.current.position.set(vehicle.x, 0.26, vehicle.z); under.current.rotation.set(-Math.PI / 2, 0, vehicle.yaw); target.position.set(vehicle.x, 0, vehicle.z); const a = drive || !DARK ? SUN : LOOK.keyAt; sun.current.position.set(vehicle.x + a[0], a[1], vehicle.z + a[2]) })
  // at the same value the rear panes come out nearly black on phones (seen in pictures), so there they let more through
  useEffect(() => { M.paint.clearcoatRoughness = drive || !DARK ? 0.065 : 0.045 }, [drive])
  useEffect(() => { M.glass.opacity = tier === 'phone' ? (DARK ? 0.54 : 0.58) : drive || !DARK ? 0.76 : 0.64 }, [tier, drive])
  useEffect(() => { if (drive) gl.toneMappingExposure = night ? 1.35 : 0.95; else if (!DARK) gl.toneMappingExposure = 1 }, [gl, drive, night])
  const back = drive ? HORIZON[night ? 'night' : 'day'] : STUDIO
  return (
    <>
      {!drive && DARK ? <Stage /> : <><color attach="background" args={[back]} /><fog attach="fog" args={[back, drive ? 45 : 11, drive ? 210 : 34]} /></>}
      {drive ? (
        <>
          <SkyDome night={night} follow />
          <Environment resolution={lean(tier) ? 128 : 256} environmentIntensity={night ? 2.4 : 1.35} key={night ? 'n' : 'd'}>
            <SkyDome night={night} radius={40} />
            {night ? <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]}><circleGeometry args={[39, 48]} /><meshBasicMaterial color="#0c0e12" /></mesh> : <Tarmac />}
            <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[36, 36, 3.4, 48, 1, true]} /><meshBasicMaterial color={night ? '#07090d' : '#46513f'} side={THREE.BackSide} /></mesh>
            {night && [[9, 6, 5], [-9, 6, 5], [9, 6, -7], [-9, 6, -7]].map((p, i) => <Soft key={i} at={p as [number, number, number]} size={[2.2, 1]} power={9} tint="#ffd9a0" />)}
          </Environment>
        </>
      ) : !DARK && <Studio size={tier === 'phone' ? 128 : tier === 'low' ? 256 : 1024} />}
      <directionalLight key={lean(tier) ? 'coarse' : 'fine'} ref={sun} target={target} intensity={drive ? (night ? 0.35 : 4.2) : DARK ? LOOK.key : 2.1} color={night ? '#a9c0ff' : drive ? '#fff4e2' : DARK ? LOOK.keyColor : '#fffcf8'} castShadow shadow-mapSize={lean(tier) ? [1024, 1024] : [2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={drive ? 2.5 : 7}
        shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-camera-far={24} />
      <primitive object={target} />
      {/* stands in for the floorpan in the shadow map, so sun through the windows does not reach the ground */}
      <mesh ref={under} castShadow visible={whole}><shapeGeometry args={[pan]} /><meshBasicMaterial colorWrite={false} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      {(drive || !DARK) && <hemisphereLight args={[night ? '#8ea3c8' : '#ffffff', '#7d8186', night ? 0.7 : drive ? 0.9 : 1.1]} />}
      <UnderLight glint={!lean(tier)} off={drive} />
      {/* the road, at the height where the loaded tyres meet it */}
      <group position={[0, GROUND_Y, 0]}>{drive ? <CarPark night={night} /> : (
        <>
          {DARK ? <StageFloor mirror={tier === 'high'} /> : <PolishedFloor mirror={tier === 'high'} />}
          {tier === 'phone' ? whole && <SoftPatch /> : <Contact resolution={tier === 'low' ? 256 : 512} />}
        </>
      )}</group>
    </>
  )
}
