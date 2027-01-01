import * as THREE from 'three'
import { SIZE, TAIL, type Pixels } from './maps'

/**
 * Red part of the tail lamp. PHOTO: the outer lens is smooth and polished, with a plain border, and everything else lies well
 * behind it. So the lens is one surface, and each pixel looks through it to the reflector drawn in `tailMaps`: the point it sees
 * shifts with the view by that part's own depth, and mirrors the surroundings from its own angle.
 */
export class Ruby extends THREE.MeshPhysicalMaterial {
  /** x: tail and brake lamp, y: rear fog lamp. */
  readonly glow = { value: new THREE.Vector2() }
  readonly facets = { value: null as THREE.Texture | null }
  readonly parts = { value: null as THREE.Texture | null }
  constructor() { super({ color: '#1c0003', roughness: 0.035, ior: 1.55 }) }
  override onBeforeCompile = (s: THREE.WebGLProgramParametersWithUniforms) => {
    Object.assign(s.uniforms, { uGlow: this.glow, uFacets: this.facets, uParts: this.parts })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float edge; varying vec3 vTail;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTail = vec3(uv, edge);')
    s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_pars_fragment>', `#include <clipping_planes_pars_fragment>
varying vec3 vTail; uniform vec2 uGlow; uniform sampler2D uFacets, uParts;
vec2 tailAt(vec2 m) { return (m - vec2(${TAIL.u0.toFixed(4)}, ${TAIL.v0.toFixed(4)})) / vec2(${TAIL.w.toFixed(4)}, ${TAIL.h.toFixed(4)}); }`).replace('#include <opaque_fragment>', `{
  vec3 N = normalize(vNormal), V = normalize(vViewPosition), px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
  vec2 ux = dFdx(vTail.xy), uy = dFdy(vTail.xy); vec3 a = cross(py, N), b = cross(N, px);
  vec3 T = normalize(a * ux.x + b * uy.x), B = normalize(a * ux.y + b * uy.y);
  vec2 slip = vec2(dot(V, T), dot(V, B)) / max(dot(V, N), 0.3); slip *= min(1.0, 1.5 / max(length(slip), 1e-4));
  vec4 f = texture2D(uFacets, tailAt(vTail.xy - slip * 0.014)); f = texture2D(uFacets, tailAt(vTail.xy - slip * f.a * ${SIZE.deep.toFixed(3)}));
  vec2 deep = tailAt(vTail.xy - slip * f.a * ${SIZE.deep.toFixed(3)}); f = texture2D(uFacets, deep); vec4 q = texture2D(uParts, deep);
  float fine = texture2D(uParts, tailAt(vTail.xy - slip * 0.0025)).a, optic = smoothstep(0.0055, 0.0085, vTail.z), rim = smoothstep(0.0, 0.004, vTail.z);
  vec3 sheen = vec3(0.5), plain = vec3(0.5), ruby = vec3(0.80, 0.010, 0.024);
  #if defined(USE_ENVMAP) && defined(STANDARD)
    vec2 k = (f.xy - 0.5) * 4.0; sheen = getIBLRadiance(V, normalize(N + T * k.x + B * k.y), 0.34); plain = getIBLRadiance(V, N, 0.85);
  #endif
  float lum = dot(sheen, vec3(0.3, 0.5, 0.2)); lum /= 1.0 + 0.45 * max(lum - 0.7, 0.0); float soft = dot(plain, vec3(0.3, 0.5, 0.2));
  vec3 seen = ruby * (lum * f.b * fine * 1.55 + soft * 0.10) + vec3(0.62, 0.10, 0.012) * min(max(lum * f.b - 0.40, 0.0), 0.8) / (1.0 + uGlow.x);
  seen = mix(seen, ruby * soft * (0.16 + 0.34 * q.b), step(0.02, q.b));
  float lit = (uGlow.x * q.r + uGlow.y * q.g) * mix(0.55, 1.0, fine);
  seen += vec3(1.0, 0.012, 0.018) * lit + vec3(0.30, 0.10, 0.035) * max(lit - 0.9, 0.0);
  vec3 band = ruby * soft * 0.13 + vec3(1.0, 0.012, 0.018) * (uGlow.x * 0.10 + uGlow.y * 0.03);
  // the lower edge of the lens turns up a little and would mirror the bright backdrop as a pale strip; in all three photos it stays dark, so the mirroring fades out there
  outgoingLight *= mix(0.12, 1.0, smoothstep(-0.15, -0.09, vTail.y));
  outgoingLight += mix(band, seen, optic) * mix(0.35, 1.0, rim);
}
#include <opaque_fragment>`)
  }
  override customProgramCacheKey = () => 'ruby'
  dress(facets: THREE.Texture, parts: THREE.Texture) { this.facets.value = facets; this.parts.value = parts }
}
export type RubyMaps = { facets: Pixels; parts: Pixels }
