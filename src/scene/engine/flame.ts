/** Gas and flame inside one cylinder, drawn as a volume between the piston crown and the chamber roof. */
import * as THREE from 'three'
import { ENGINE } from '../../data/spec'
import { GASKET, GLSL, ROOF, VALVES, crownAt, roofAt } from './chamber'
import { DK, PLUG } from './dims'

export const GAP = 3.5
/** Spark gap of each plug from the bore axis: [intake, exhaust], millimetres, y above the deck */
export const GAPS = ([1, -1] as const).map(s => new THREE.Vector3(s * (PLUG.x - GAP * Math.sin(PLUG.tilt)), PLUG.y - GAP * Math.cos(PLUG.tilt), s * PLUG.z))
const BORE = ENGINE.bore * 500 - 0.25, TOP = Math.max(ROOF.peak, ...VALVES.map(v => roofAt(v.x - v.s * v.r * 0.9, v.z))) + GASKET, LOW = crownAt(0)

export const gasGeometry = () => new THREE.CylinderGeometry(BORE * 0.001, BORE * 0.001, 1, 48).translate(0, 0.5, 0)
export function gasMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: {
      uCrown: { value: 0 }, uDeck: { value: DK * 0.001 }, uFront: { value: new THREE.Vector2(-99, -99) }, uGaps: { value: GAPS },
      uGas: { value: new THREE.Color() }, uDense: { value: 0 }, uHeat: { value: 0 }, uFlame: { value: 0 }, uSeed: { value: 0 },
    },
    vertexShader: /* glsl */`
      uniform float uCrown, uDeck; varying vec3 vAt, vEye;
      void main() {
        vec3 p = vec3(position.x, mix(uCrown + ${(LOW * 0.001).toFixed(5)}, uDeck + ${(TOP * 0.001).toFixed(5)}, position.y), position.z);
        vAt = (p - vec3(0., uDeck, 0.)) * 1000.;
        vEye = ((inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz - vec3(0., uDeck, 0.)) * 1000.;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: /* glsl */`
      uniform float uCrown, uDeck, uDense, uHeat, uFlame, uSeed; uniform vec2 uFront; uniform vec3 uGas, uGaps[2]; varying vec3 vAt, vEye;
      float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float noise(vec3 x) {
        vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
      }
      ${GLSL}
      void main() {
        vec3 d = normalize(vAt - vEye); float base = (uCrown - uDeck) * 1000. + .15, low = base + ${LOW.toFixed(3)}, B = ${BORE.toFixed(2)};
        // leave the cylinder through its wall, its top or its floor
        float a = dot(d.xz, d.xz), b = dot(vAt.xz, d.xz), c = dot(vAt.xz, vAt.xz) - B * B, t = 200.;
        if (a > 1e-6) t = (-b + sqrt(max(b * b - a * c, 0.))) / a;
        if (d.y > 1e-5) t = min(t, (${TOP.toFixed(2)} - vAt.y) / d.y); else if (d.y < -1e-5) t = min(t, (low - vAt.y) / d.y);
        const int N = 36; float s = max(t, 0.) / float(N), j = hash(vec3(gl_FragCoord.xy, 1.)); vec3 col = vec3(0.); float see = 1.;
        for (int i = 0; i < N; i++) {
          vec3 p = vAt + d * s * (float(i) + j); if (p.y < base + crown(length(p.xz)) || p.y > roof(p.xz) + ${GASKET.toFixed(2)}) continue;
          float lit = 0., edge = 0.;
          if (uFlame > 0. || uHeat > 0.) {
            float w = (noise(p * .22 + uSeed) - .5) * 7. + (noise(p * .6 - uSeed) - .5) * 2.6;
            float in1 = uFront.x + w * min(1., uFront.x / 12.) - distance(p, uGaps[0]), in2 = uFront.y + w * min(1., uFront.y / 12.) - distance(p, uGaps[1]);
            float deep = max(in1, in2); lit = smoothstep(-.4, 1.2, deep); edge = lit * exp(-max(deep, 0.) / 2.6);
          }
          // thin blue front; behind it the burnt gas glows yellow, then orange as it cools
          // each part has its own opacity, so its colour holds against a light background as well as a dark one
          float kf = edge * uFlame * .2, kb = lit * uHeat * .075, kg = uDense * (1. - .4 * lit), k = kf + kb + kg;
          vec3 glow = kf * vec3(.16, .62, 1.75) + kb * mix(vec3(.75, .16, .03), vec3(1.7, .72, .2), uHeat) + kg * uGas;
          col += see * glow * s; see *= exp(-k * s);
        }
        gl_FragColor = vec4(col, 1. - see);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}
