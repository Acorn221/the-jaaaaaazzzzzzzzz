import * as THREE from 'three'
import { cabin, curve } from './surface'
import { FullScreenQuad, Pass } from 'three/examples/jsm/postprocessing/Pass.js'

const vertexShader = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }'
const DEPTH = /* glsl */`
#include <packing>
varying vec2 vUv; uniform sampler2D tDepth; uniform float near, far; uniform mat4 invProj;
float viewZ( vec2 uv ) { return perspectiveDepthToViewZ( texture2D( tDepth, uv ).x, near, far ); }`

/** Renders the scene in linear HDR, then darkens creases with scalable ambient obscurance (McGuire 2012) worked out from
    the depth buffer at half resolution. Only depth is needed, so every material and clipping plane is covered. */
export class ScenePass extends Pass {
  private rt: THREE.WebGLRenderTarget; private ao: THREE.WebGLRenderTarget; private tmp: THREE.WebGLRenderTarget
  private quad = new FullScreenQuad()
  private u = { tDepth: { value: null as THREE.Texture | null }, near: { value: 0.1 }, far: { value: 100 }, invProj: { value: new THREE.Matrix4() } }
  private aoMat: THREE.ShaderMaterial; private blur: THREE.ShaderMaterial; private mix: THREE.ShaderMaterial
  constructor(private scene: THREE.Scene, private camera: THREE.PerspectiveCamera, msaa: number, samples: number) {
    super()
    this.rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: msaa, depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType) })
    this.u.tDepth.value = this.rt.depthTexture
    const o = { type: THREE.HalfFloatType, format: THREE.RGFormat, depthBuffer: false } as const
    this.ao = new THREE.WebGLRenderTarget(1, 1, o); this.tmp = new THREE.WebGLRenderTarget(1, 1, o)
    const flat = { vertexShader, depthTest: false, depthWrite: false }
    this.aoMat = new THREE.ShaderMaterial({ ...flat, defines: { SAMPLES: samples }, uniforms: { ...this.u, px: { value: new THREE.Vector2() }, scale: { value: 1 } }, fragmentShader: DEPTH + /* glsl */`
      uniform vec2 px; uniform float scale;
      const float R = 0.32;
      vec3 at( vec2 uv ) { float z = viewZ( uv ); vec4 p = invProj * vec4( uv * 2.0 - 1.0, 0.5, 1.0 ); vec3 r = p.xyz / p.w; return r * ( z / r.z ); }
      void main() {
        // of the four pixels this one stands for, the nearest: a shut line thinner than that would hit only here and there, and be blurred out into grey dashes on the paint
        vec2 me = vUv; float d = 1.0; for ( int i = 0; i < 4; i ++ ) { vec2 o = vUv + ( vec2( i % 2, i / 2 ) - 0.5 ) * 0.5 * px; float e = texture2D( tDepth, o ).x; if ( e < d ) { d = e; me = o; } }
        vec3 P = at( me );
        if ( d >= 1.0 || P.z < -60.0 ) { gl_FragColor = vec4( 1.0, 100.0, 0.0, 1.0 ); return; }
        // take the flatter side in each direction, so silhouettes keep a clean normal
        vec3 l = P - at( me - vec2( px.x, 0. ) ), r = at( me + vec2( px.x, 0. ) ) - P, b = P - at( me - vec2( 0., px.y ) ), t = at( me + vec2( 0., px.y ) ) - P;
        vec3 n = normalize( cross( abs( l.z ) < abs( r.z ) ? l : r, abs( b.z ) < abs( t.z ) ? b : t ) );
        float reach = min( R * scale / -P.z, 0.22 ), sum = 0.0;
        float spin = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
        for ( int i = 0; i < SAMPLES; i ++ ) {
          float a = ( float( i ) + 0.5 ) / float( SAMPLES ), w = a * 6.2831853 * 5.0 + spin;
          vec2 uv = me + vec2( cos( w ) * px.x / px.y, sin( w ) ) * a * reach;
          vec3 v = at( clamp( uv, 0.0, 1.0 ) ) - P; float vv = dot( v, v ), f = max( R * R - vv, 0.0 );
          sum += f * f * f * max( ( dot( v, n ) - 0.004 - 0.0015 * -P.z ) / ( vv + 0.0008 ), 0.0 );
        }
        float ao = max( 0.0, 1.0 - sum * 1.5 * R / ( pow( R, 6.0 ) * float( SAMPLES ) ) );
        gl_FragColor = vec4( mix( ao, 1.0, smoothstep( 30.0, 60.0, -P.z ) ), -P.z, 0.0, 1.0 );
      }` })
    this.blur = new THREE.ShaderMaterial({ ...flat, uniforms: { t: { value: null }, dir: { value: new THREE.Vector2() } }, vertexShader, fragmentShader: /* glsl */`
      varying vec2 vUv; uniform sampler2D t; uniform vec2 dir;
      void main() {
        vec2 c = texture2D( t, vUv ).rg; float s = c.r, w = 1.0;
        for ( int i = -3; i <= 3; i ++ ) { if ( i == 0 ) continue; vec2 q = texture2D( t, vUv + dir * float( i ) ).rg; float k = exp( -float( i * i ) * 0.12 ) * max( 0.0, 1.0 - abs( q.g - c.g ) * 14.0 / ( 0.4 + c.g * 0.4 ) ); s += q.r * k; w += k; }
        gl_FragColor = vec4( s / w, c.g, 0.0, 1.0 );
      }` })
    this.mix = new THREE.ShaderMaterial({ ...flat, uniforms: { ...this.u, tColor: { value: this.rt.texture }, tAo: { value: this.ao.texture }, inside: cabin, curve: { value: curve }, px: { value: new THREE.Vector2() } }, fragmentShader: DEPTH + /* glsl */`
      uniform sampler2D tColor, tAo; uniform vec2 px; uniform float inside; uniform vec4 curve;
      // infinite or not a number, read from the bits because compilers may drop isnan: the bloom would spread one such pixel over half the picture
      bool bad( vec3 v ) { uvec3 b = floatBitsToUint( v ) & 0x7f800000u; return b.r == 0x7f800000u || b.g == 0x7f800000u || b.b == 0x7f800000u; }
      void main() {
        vec4 c = texture2D( tColor, vUv );
        if ( bad( c.rgb ) ) { // the nearest good one, further and further out: never black, which would show as a hole
          ivec2 q = ivec2( gl_FragCoord.xy ), top = textureSize( tColor, 0 ) - 1; bool found = false;
          for ( int r = 2; r <= 256 && ! found; r *= 2 ) for ( int i = 0; i < 4 && ! found; i ++ ) { vec4 n = texelFetch( tColor, clamp( q + ( i < 2 ? ivec2( i * 2 - 1, 0 ) : ivec2( 0, i * 2 - 5 ) ) * r, ivec2( 0 ), top ), 0 ); if ( ! bad( n.rgb ) ) { c.rgb = n.rgb; found = true; } }
          if ( ! found ) c.rgb = vec3( 0.45 ); } float z = -viewZ( vUv ), s = 0.0, w = 1e-4;
        for ( int i = 0; i < 4; i ++ ) { vec2 o = vec2( i % 2, i / 2 ) - 0.5; vec2 q = texture2D( tAo, vUv + o * px ).rg; float k = 1.0 / ( 0.001 + abs( q.g - z ) ); s += q.r * k; w += k; }
        float ao = s / w; if ( bad( vec3( ao ) ) ) ao = 1.0; float l = max( c.r, max( c.g, c.b ) );
        ao = pow( ao, 1.0 + 0.25 * inside ); // light from a few windows leaves deeper creases than an open sky
        // lamps and hard highlights are not dimmed; what is dimmed keeps a little of its own colour
        ao = mix( ao, 1.0, smoothstep( 0.9, 2.0, l ) );
        // the cabin's colours carry the tone curve's toe added back (fxUntoe): take it off, shade, and put it back, or shaded cloth turns navy
        float m = max( min( c.r, min( c.g, c.b ) ) * curve.x, 0.0 ), k = inside * ( m < 0.08 ? m - 6.25 * m * m : 0.04 ) / curve.x;
        c.rgb -= k;
        c.rgb *= mix( vec3( ao ), vec3( 1.0 ), c.rgb / ( l + 0.02 ) * ( 1.0 - ao ) * 0.25 );
        m = max( min( c.r, min( c.g, c.b ) ) * curve.x, 0.0 );
        c.rgb += inside * ( m < 0.04 ? sqrt( m / 6.25 ) - m : 0.04 ) / curve.x;
        gl_FragColor = vec4( min( c.rgb, vec3( 60.0 ) ), 1.0 );
      }` })
  }
  override setSize(w: number, h: number) {
    this.rt.setSize(w, h); const a = Math.ceil(w / 2), b = Math.ceil(h / 2)
    this.ao.setSize(a, b); this.tmp.setSize(a, b)
    this.aoMat.uniforms.px.value.set(1 / a, 1 / b); this.mix.uniforms.px.value.set(1 / a, 1 / b)
  }
  private draw(gl: THREE.WebGLRenderer, m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget) { this.quad.material = m; gl.setRenderTarget(to); this.quad.render(gl) }
  override render(gl: THREE.WebGLRenderer, write: THREE.WebGLRenderTarget) {
    const c = this.camera
    gl.setRenderTarget(this.rt); gl.render(this.scene, c)
    this.u.near.value = c.near; this.u.far.value = c.far; this.u.invProj.value.copy(c.projectionMatrixInverse)
    this.aoMat.uniforms.scale.value = c.projectionMatrix.elements[5] / 2
    this.draw(gl, this.aoMat, this.ao)
    const d = this.blur.uniforms.dir.value as THREE.Vector2
    this.blur.uniforms.t.value = this.ao.texture; d.set(1 / this.ao.width, 0); this.draw(gl, this.blur, this.tmp)
    this.blur.uniforms.t.value = this.tmp.texture; d.set(0, 1 / this.ao.height); this.draw(gl, this.blur, this.ao)
    this.draw(gl, this.mix, write)
  }
  override dispose() { this.rt.depthTexture?.dispose(); for (const x of [this.rt, this.ao, this.tmp, this.aoMat, this.blur, this.mix, this.quad]) x.dispose() }
}
