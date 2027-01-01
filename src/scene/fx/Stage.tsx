import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useUI } from '../../store'
import { useWiring } from '../../ui/wiring/state'
import { LOOK as L } from './studio'
import { useQuality, type Tier } from './quality'
import { Mirror } from './Mirror'
import { calm } from './surface'
import { workLightOn } from './worklight'

/** Three's neutral tone curve swallows the darkest tones and leaves them too blue: this puts back what it takes. */
const lift = (c: string) => { const k = new THREE.Color(c), lo = Math.min(k.r, k.g, k.b), up = (lo < 0.04 ? Math.sqrt(lo / 6.25) : lo + 0.04) - lo; k.r += up; k.g += up; k.b += up; return k.multiplyScalar(1 / L.exposure) }
const GROUND = lift(L.ground), TOP = lift(L.top), CALM = lift(L.calm), CALM_TOP = lift(L.calmTop), WHITE = new THREE.Color('#ffffff'), DIM = new THREE.Color(0.3, 0.3, 0.3)
// `calm` is shared by the room, the fog, the floor and the paint, so they always change together
const edge = { value: GROUND.clone() }

const v3 = (a: readonly number[]) => `vec3( ${a.map(n => n.toFixed(4)).join(', ')} )`
/** `blunt` is the least softness of a lamp's edge: the hollows over the arches magnify what they mirror so much that a sharp edge shows
    the steps of a small reflection picture.
    What paint, glass and chrome mirror: every lamp is a card in space, worked out in the shader, so its edges stay clean at any size. */
function surround(blunt: number) {
  const cards = L.cards.map(c => {
    const n = new THREE.Vector3(0, 0.7, 0).sub(new THREE.Vector3(...c.at)).normalize(), a = new THREE.Vector3(...c.along), b = n.clone().cross(a).normalize(), at = [c.at[0], c.at[1] - 0.7, c.at[2]]
    return `c += ${v3(c.color)} * card( v, ${v3(at)}, ${v3(n.toArray())}, ${v3(a.toArray())}, ${v3(b.toArray())}, vec2( ${c.size[0].toFixed(3)}, ${c.size[1].toFixed(3)} ), ${Math.max(c.soft, blunt).toFixed(3)} );`
  }).join('\n')
  return new THREE.ShaderMaterial({ side: THREE.BackSide, toneMapped: false, depthWrite: false,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: /* glsl */`varying vec3 d;
    float card( vec3 v, vec3 at, vec3 n, vec3 a, vec3 b, vec2 size, float soft ) {
      float k = dot( v, n ); if ( k > -1e-3 ) return 0.0; // behind it, or edge on
      vec3 p = v * ( dot( at, n ) / k ) - at; vec2 q = abs( vec2( dot( p, a ), dot( p, b ) ) ), e = 1.0 - smoothstep( size - soft, size + soft, q ); return e.x * e.y; }
    void main() {
      vec3 v = normalize( d ); float h = v.y;
      vec3 c = mix( ${v3(L.wall)}, ${v3(L.ceiling)}, smoothstep( 0.0, 0.34, h ) );
      // a dark low skyline, whose edge draws the turn-under of the doors
      c *= mix( ${L.band.toFixed(3)}, 1.0, smoothstep( 0.035, 0.075, h ) );
      if ( h < 0.0 ) { float r = length( v.xz ) / max( - h, 0.004 ) * 0.7; c = vec3( mix( ${(L.near * 0.4).toFixed(3)}, ${L.near.toFixed(3)}, smoothstep( 0.8, 1.6, r ) ) ); c = mix( c, vec3( ${L.far.toFixed(3)} ), smoothstep( 1.4, 3.6, r ) * ( 1.0 - smoothstep( 5.0, 12.0, r ) ) ); c = mix( c, ${v3(L.wall)} * ${(L.band * 0.8).toFixed(3)}, smoothstep( 7.0, 20.0, r ) ); }
      else { ${cards} }
      gl_FragColor = vec4( c, 1.0 );
    }` })
}
const SIZE: Record<Tier, number> = { phone: 512, low: 512, medium: 1024, high: 1024 }
/** Bakes the reflections in one go and swaps them in whole: a change of quality keeps the old ones until the new ones are there, so no frame is without light. */
function Reflections({ size }: { size: number }) {
  const { gl, scene } = useThree(), last = useRef<THREE.WebGLRenderTarget | null>(null)
  useLayoutEffect(() => {
    const m = surround(size < 1024 ? 0.4 : 0), g = new THREE.SphereGeometry(30, 32, 24), room = new THREE.Scene(); room.add(new THREE.Mesh(g, m))
    const p = new THREE.PMREMGenerator(gl), t = p.fromScene(room, 0, 0.1, 100, { size }) as THREE.WebGLRenderTarget
    scene.environment = t.texture; last.current?.dispose(); last.current = t; p.dispose(); m.dispose(); g.dispose()
  }, [gl, scene, size])
  // only what is ours: on the road the sky has its own by then
  useLayoutEffect(() => () => { const t = last.current; last.current = null; if (t && scene.environment === t.texture) scene.environment = null; t?.dispose() }, [scene])
  return null
}
/** The room: the floor's far tone carries on up the wall and dies away evenly, so no line shows where they meet. */
function Room() {
  const m = useMemo(() => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ground: edge, top: { value: TOP }, calmTop: { value: CALM_TOP }, calm },
    vertexShader: 'varying vec3 d; void main(){ d = ( modelMatrix * vec4( position, 1.0 ) ).xyz - cameraPosition; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: /* glsl */`varying vec3 d; uniform vec3 ground, top, calmTop; uniform float calm;
      void main() {
        float h = d.y / max( length( d ), 1e-4 );
        vec3 c = mix( ground, mix( top, calmTop, calm ), 1.0 - exp( - max( h, 0.0 ) * max( h, 0.0 ) / ( 0.012 + 0.10 * max( h, 0.0 ) ) ) );
        // a trace of noise, or the dark gradient shows steps
        c += ( fract( sin( dot( gl_FragCoord.xy, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - 0.5 ) / 300.0;
        gl_FragColor = vec4( max( c, 0.0 ), 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }), [])
  useEffect(() => () => m.dispose(), [m])
  return <mesh material={m} renderOrder={-10} frustumCulled={false} raycast={() => null}><sphereGeometry args={[60, 48, 32]} /></mesh>
}
/** A pool of light on the floor. With the distance from the car the floor itself fades out and leaves the room's own tone, so there is
    no edge and no line at the wall, from any distance. Fog would do that by the distance from the eye, and veil the car on an upright phone. */
const SPAN = 40, FADE = [4.5, 17]
function pool() {
  const n = 512, d = new Uint8Array(n * n * 4), a = new THREE.Color(L.pool), b = new THREE.Color(L.floor), c = new THREE.Color()
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const r = Math.hypot((x + 0.5) / n - 0.5, (y + 0.5) / n - 0.5) * SPAN / L.poolR, i = (y * n + x) * 4; c.copy(b).lerp(a, 1 / (1 + r * r * r * r * 0.35 + r * r * 0.5)).convertLinearToSRGB()
    const j = (((x * 73856093) ^ (y * 19349663)) >>> 0) % 100 / 100 - 0.5; d[i] = c.r * 255 + j; d[i + 1] = c.g * 255 + j; d[i + 2] = c.b * 255 + j
    const q = Math.min(1, Math.max(0, (r * L.poolR - FADE[0]) / (FADE[1] - FADE[0]))); d[i + 3] = 255 * (1 - q) * (1 - q) * (1 + 2 * q)
  }
  const t = new THREE.DataTexture(d, n, n); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t
}
/** The mirrored floor of the high level comes out darker than a plain one: this brings the plain one down to it, so that a change of level
    does not show. From the brightness of both in pictures of the same view. */
const PLAIN = 0.79
const MIRROR = { resolution: 1024, blur: L.blur as [number, number], mixBlur: 1.2, mixStrength: L.mirror, mixContrast: 1, mirror: 0.35, depthScale: 1.1, minDepthThreshold: 0.4, maxDepthThreshold: 1.25 }
export function StageFloor({ mirror }: { mirror: boolean }) {
  const map = useMemo(pool, []), mesh = useRef<THREE.Mesh>(null!); useEffect(() => () => map.dispose(), [map])
  useFrame(() => { const m = mesh.current.material as THREE.MeshStandardMaterial; m.color.lerpColors(WHITE, DIM, calm.value).multiplyScalar(mirror ? 1 : PLAIN); m.emissive.copy(CALM).multiplyScalar(calm.value * 0.88) })
  return (
    <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-5} receiveShadow><planeGeometry args={[SPAN, SPAN]} />
      {mirror ? <Mirror floor={mesh} look={MIRROR} map={map} roughness={L.rough} />
        : <meshStandardMaterial map={map} transparent roughness={L.rough} />}
    </mesh>
  )
}
/** For people who ask their device for less movement: the light changes, but does not fade. */
const STILL = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
/** The kinds of view in which parts, dark cables and marks need an even, lighter room. Picking a part is not one: a tap must not change the picture.
    By the camera's place, going in and coming out have different limits, so that the light does not waver at one of them. */
function working(eye: THREE.Vector3, was: boolean) {
  const u = useUI.getState(), m = was ? 0.12 : 0
  return workLightOn() || u.view !== 'car' || u.open.bonnet || u.open.boot || u.body !== 'solid' || u.casing !== 'solid' || u.explode > 0 || useWiring.getState().on
    || eye.y < 0.1 + m || (Math.abs(eye.x) < 1.85 + m && Math.abs(eye.z) < 0.82 + m && eye.y < 1.5 + m)
}
/** The whole studio. The calm working light fades in and out over about a second and a half; nothing here switches at once. */
export function Stage() {
  const tier = useQuality(s => s.tier), hemi = useRef<THREE.HemisphereLight>(null!), fog = useRef<THREE.Fog>(null!), { gl, scene, camera } = useThree(), first = useRef(true), t = useRef(0), want = useRef(0)
  useFrame((_, dt) => {
    want.current = working(camera.position, want.current === 1) ? 1 : 0 // the fade always starts from where it is
    t.current = first.current || STILL ? want.current : t.current + Math.sign(want.current - t.current) * Math.min(Math.abs(want.current - t.current), Math.min(dt, 0.05) / 1.5); first.current = false
    const k = t.current * t.current * (3 - 2 * t.current); calm.value = k; edge.value.lerpColors(GROUND, CALM, k)
    fog.current.color.copy(edge.value); hemi.current.intensity = L.hemi + (L.calmHemi - L.hemi) * k; scene.environmentIntensity = L.env * (1 + 0.15 * k)
  })
  useLayoutEffect(() => { gl.toneMappingExposure = L.exposure; return () => { gl.toneMappingExposure = 1; scene.environmentIntensity = 1 } }, [gl, scene])
  return <><color attach="background" args={[GROUND]} /><fog ref={fog} attach="fog" args={[GROUND, 60, 120]} />{/* out of reach: only there because the road has fog, and without any every shader would be built anew on the way there */}<Room /><Reflections size={SIZE[tier]} /><hemisphereLight ref={hemi} args={['#ffffff', '#5b6168', L.hemi]} /></>
}
