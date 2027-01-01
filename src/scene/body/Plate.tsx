import * as THREE from 'three'
import { merge, plate, rrect } from './geom'

/* UK plate, 520 x 111 mm. Characters are drawn as strokes to the sizes the 2001 regulations set for the plate typeface:
   79 mm high, 50 mm wide, 14 mm stroke, 11 mm between characters, 33 mm between the two groups. */
const S = 4, HI = 79, WI = 50, T = 14
type G = CanvasRenderingContext2D
const L = 7, R = 43, U = 7, D = 72 // centre lines of the strokes
const loop = (g: G, x0: number, y0: number, x1: number, y1: number, r: number) => { g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, r); g.stroke() }
const GLYPH: Record<string, { w?: number; draw: (g: G) => void }> = {
  J: { draw: g => { g.beginPath(); g.moveTo(R, 0); g.lineTo(R, 56); g.arcTo(R, D, 27, D, 16); g.lineTo(23, D); g.arcTo(L, D, L, 56, 16); g.lineTo(L, 50); g.stroke() } },
  Z: { draw: g => { g.beginPath(); for (const [x, y] of [[0, 0], [50, 0], [50, 14], [17, 65], [50, 65], [50, 79], [0, 79], [0, 65], [33, 14], [0, 14]]) g.lineTo(x, y); g.closePath(); g.fill() } },
  0: { draw: g => loop(g, L, U, R, D, 15) },
  8: { draw: g => { loop(g, 8.5, U, 41.5, 37.5, 12); loop(g, L, 37.5, R, D, 13) } },
  G: { draw: g => { g.beginPath(); g.moveTo(R, 26); g.lineTo(R, 23); g.arcTo(R, U, 27, U, 16); g.lineTo(23, U); g.arcTo(L, U, L, 23, 16); g.lineTo(L, 56); g.arcTo(L, D, 23, D, 16); g.lineTo(27, D); g.arcTo(R, D, R, 56, 16); g.lineTo(R, 43); g.lineTo(26, 43); g.stroke() } },
  D: { draw: g => { g.beginPath(); g.moveTo(L, U); g.lineTo(27, U); g.arcTo(R, U, R, 23, 16); g.lineTo(R, 56); g.arcTo(R, D, 27, D, 16); g.lineTo(L, D); g.closePath(); g.stroke() } },
  I: { w: T, draw: g => g.fillRect(0, 0, T, HI) },
}
function face(text: string, bg: string) {
  const c = document.createElement('canvas'); c.width = 520 * S; c.height = 111 * S; const g = c.getContext('2d')!
  g.scale(S, S); g.fillStyle = bg; g.fillRect(0, 0, 520, 111); g.fillStyle = g.strokeStyle = '#0c0d10'; g.lineWidth = T; g.lineJoin = 'miter'
  const w = [...text].reduce((a, ch, i) => a + (ch === ' ' ? 33 - 11 : (GLYPH[ch].w ?? WI) + (i ? 11 : 0)), 0); let x = (520 - w) / 2
  for (const ch of text) { if (ch === ' ') { x += 22; continue } g.save(); g.translate(x, 16); GLYPH[ch].draw(g); g.restore(); x += (GLYPH[ch].w ?? WI) + 11 }
  // small print along the foot, as every UK plate has: maker and postcode (left generic, no real firm) and the standard it is made to
  g.textBaseline = 'alphabetic'; g.font = '600 3.4px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.fillText('PLATE MAKER  \u00b7  POSTCODE', 260, 106.6); g.textAlign = 'right'; g.fillText('BS AU 145d', 505, 106.6)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t
}
const outline = rrect(0.52, 0.111, 0.006), slab = plate(outline, 0.003, 0.0004), front = new THREE.ShapeGeometry(outline, 8).translate(0, 0, 0.0031)
{ const p = front.attributes.position, uv = front.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.52 + 0.5, p.getY(i) / 0.111 + 0.5) }
/** Two mounting blocks, so that the plate does not float where the bumper curves away behind it. */
const blocks = merge([-0.13, 0.13].map(z => new THREE.BoxGeometry(0.09, 0.05, 0.02).translate(z, 0, -0.01)))
/** Screw caps in the plate's own colour. PHOTO (UK 2008 car): 18 mm in from each end, 38 mm below the top, 13 mm across. */
const caps = merge([-0.242, 0.242].map(x => new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(0.0065, 0.0065, 0.0026).translate(x, 0.0175, 0.003)))
const mat = (rear: boolean) => new THREE.MeshPhysicalMaterial({ map: face('JZ08 GDI', rear ? '#f2c500' : '#f1f2ee'), roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.1 })
const edge = [new THREE.MeshStandardMaterial({ color: '#d9dad5', roughness: 0.4 }), new THREE.MeshStandardMaterial({ color: '#c9a400', roughness: 0.4 })], black = new THREE.MeshStandardMaterial({ color: '#0d0f11', roughness: 0.8 })
let mats: THREE.Material[] | null = null
/** Back of the plate at the origin, facing +z. */
export function NumberPlate({ rear = false, ...p }: { rear?: boolean; position: [number, number, number]; quaternion: THREE.QuaternionTuple }) {
  mats ??= [mat(false), mat(true)]
  return <group {...p}><mesh geometry={slab} material={edge[+rear]} castShadow /><mesh geometry={front} material={mats[+rear]} /><mesh geometry={caps} material={edge[+rear]} /><mesh geometry={blocks} material={black} /></group>
}
