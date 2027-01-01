import * as THREE from 'three'
import { CAR } from '../../data/spec'
import { M } from '../mats'

const D = THREE.DoubleSide
const std = (color: string, roughness: number, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra })
function tex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t
}
/** Air inlet mesh in the cowl: round holes 9 mm apart in staggered rows (spacing measured on a photo). Meshes that use it carry uv = metres. */
const slots = tex(64, 111, g => { g.fillStyle = '#2b2d30'; g.fillRect(0, 0, 64, 111); g.fillStyle = '#030303'; for (const [x, y] of [[32, 27.75], [0, 83.25], [64, 83.25]]) { g.beginPath(); g.arc(x, y, 25, 0, 7); g.fill() } }); slots.repeat.set(1 / 0.009, 1 / 0.01559)
/** Air-conditioning condenser: flat dark tubes 10 mm apart with fins between them, dulled brown by road dirt as on every used car (PHOTO). */
const fins = tex(8, 64, g => { g.fillStyle = '#0c0d0e'; g.fillRect(0, 0, 8, 64); g.fillStyle = '#78716b'; g.fillRect(0, 0, 8, 13); g.fillStyle = '#47423e'; g.fillRect(0, 13, 3, 51) }); fins.repeat.set(1 / 0.004, 1 / 0.01)
const holes = tex(64, 64, g => { g.fillStyle = '#2b2e32'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#060606'; g.beginPath(); g.arc(32, 32, 15, 0, 7); g.fill() }); holes.repeat.set(1 / 0.006, 1 / 0.006)
const prism = tex(64, 64, g => { const l = g.createLinearGradient(0, 0, 64, 64); l.addColorStop(0, '#000'); l.addColorStop(0.5, '#fff'); l.addColorStop(1, '#000'); g.fillStyle = l; g.fillRect(0, 0, 64, 64); g.fillStyle = '#0006'; g.fillRect(0, 0, 64, 4); g.fillRect(0, 0, 4, 64) }, false); prism.repeat.set(1 / 0.0045, 1 / 0.0045)

export const B = {
  /** Folded edge of a painted panel. It only ever sees the inside of a shut line, so it takes little sky light. */
  edge: std('#' + new THREE.Color(CAR.paint).multiplyScalar(0.55).getHexString(), 0.75, 0, { side: D, envMapIntensity: 0.35 }),
  gap: std('#050607', 1, 0, { side: D, envMapIntensity: 0.1 }),
  gloss: std('#0b0d10', 0.22, 0.1, { side: D }),
  smoke: std('#1a1e23', 0.3, 0.45, { side: D }),
  grille: std('#15171a', 0.42, 0, { side: D }),
  slots: std('#ffffff', 0.8, 0, { map: slots, side: D }),
  fins: std('#ffffff', 0.7, 0.2, { map: fins }),
  speaker: std('#ffffff', 0.8, 0, { map: holes }),
  mirror: std('#f4f7f9', 0.015, 1),
  reflector: std('#e9edf0', 0.1, 1, { side: D }),
  satin: std('#aeb4b9', 0.34, 0.95, { side: D }),
  /** Tail lamp plastic: thin enough to see the reflector through */
  red: new THREE.MeshPhysicalMaterial({ color: '#c00310', roughness: 0.05, transparent: true, opacity: 0.66, side: D, emissive: '#ff0a10', emissiveIntensity: 0.05, clearcoat: 1, clearcoatRoughness: 0.03 }),
  redBack: std('#ff5a50', 0.24, 0.9, { side: D }),
  hot: std('#ff3020', 0.5, 0, { emissive: '#ff2010', emissiveIntensity: 0 }),
  reverse: std('#ffffff', 0.3, 0, { emissive: '#ffffff', emissiveIntensity: 0 }),
  dot: std('#c8102e', 0.25, 0.1),
  insulator: std('#303236', 1, 0, { side: D }),
  turnLens: { color: '#f3ede0', roughness: 0.08, transparent: true, opacity: 0.62, side: D, bumpMap: prism, bumpScale: 1.2, emissive: '#ff8a00' } as THREE.MeshPhysicalMaterialParameters,
}
/** One per side, because the indicators blink independently. */
const turn = (s: string) => ({
  bulb: std('#f08a1c', 0.25, 0, { emissive: '#ff8400', emissiveIntensity: 0, name: s }),
  strip: new THREE.MeshPhysicalMaterial(B.turnLens),
})
export const TURN = { L: turn('L'), R: turn('R') }
export const paint = M.paint
export const xray = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: D, uniforms: { c: { value: new THREE.Color('#3d6fc4') } },
  vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);n=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
  fragmentShader: 'uniform vec3 c;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),v));gl_FragColor=vec4(c,.045+.6*pow(f,2.6));\n#include <colorspace_fragment>\n}',
})
