import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { grainTex } from './textures'

export const SUN: [number, number, number] = [4, 9, 5]
export const HORIZON = { day: '#c4d2dd', night: '#141b28' }

/** A British sky: pale at the horizon, broken cloud, and a soft glow round the sun. Night adds a little town light. */
export function SkyDome({ night, radius = 300, follow = false }: { night: boolean; radius?: number; follow?: boolean }) {
  const mesh = useRef<THREE.Mesh>(null!)
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      tex: { value: grainTex }, night: { value: night ? 1 : 0 }, sun: { value: new THREE.Vector3(...SUN).normalize() },
      rim: { value: new THREE.Color(night ? HORIZON.night : HORIZON.day) }, top: { value: new THREE.Color(night ? '#070c18' : '#2f6cb0') },
      cloud: { value: new THREE.Color(night ? '#1a202c' : '#ffffff') }, shade: { value: new THREE.Color(night ? '#0b0f18' : '#aab6c2') },
    },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: /* glsl */`
      uniform sampler2D tex; uniform float night; uniform vec3 sun, rim, top, cloud, shade; varying vec3 d;
      float field( vec2 p ) { return texture2D( tex, p * 0.05 ).a * 0.62 + texture2D( tex, p * 0.13 + 0.3 ).a * 0.27 + texture2D( tex, p * 0.09 + 0.6 ).b * 0.18; }
      void main() {
        vec3 v = normalize( d ); float h = max( v.y, 0.0 );
        vec3 c = mix( rim, top, pow( h, 0.55 ) );
        vec2 p = v.xz / ( h + 0.16 );
        float f = field( p ), lit = field( p + sun.xz * 0.35 );
        float cover = smoothstep( 0.52, 0.68, f ) * smoothstep( 0.02, 0.22, h );
        c = mix( c, mix( cloud, shade, smoothstep( 0.40, 0.78, lit ) ), cover * 0.9 );
        float s = max( dot( v, sun ), 0.0 );
        c += ( 1.0 - night ) * vec3( 1.0, 0.93, 0.8 ) * ( pow( s, 12.0 ) * 0.22 + pow( s, 220.0 ) * 1.6 );
        c += night * vec3( 0.055, 0.040, 0.026 ) * pow( 1.0 - h, 7.0 );
        gl_FragColor = vec4( min( c, 1.4 ), 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }), [night])
  useFrame(({ camera }) => { if (follow) mesh.current.position.copy(camera.position) })
  return <mesh ref={mesh} material={mat} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[radius, 48, 24]} /></mesh>
}
