import * as THREE from 'three'
import { CAR } from '../data/spec'
import { flakeTex, SurfacePhysical, SurfaceStandard, weaveTex, type Surface } from './fx/surface'

type P = THREE.MeshStandardMaterialParameters
const D = THREE.DoubleSide
const std = (color: string, roughness: number, metalness = 0, extra: P = {}, fx: Surface = {}) => new SurfaceStandard({ color, roughness, metalness, ...extra }, fx)

// surface finishes: tile width in metres, then depth of relief and how far roughness and colour wander
const CAST: Surface = { tile: 0.009, bump: 0.08, rough: 0.05, tint: 0.025, macro: [0.35, 0.06] }
const MACHINED: Surface = { tile: 0.012, bump: 0.02, rough: 0.04, tint: 0.015, macro: [0.25, 0.03] }
const MOULDED: Surface = { tile: 0.03, bump: 0.16, rough: 0.06, tint: 0.05 }
const PAINTED: Surface = { tile: 0.06, bump: 0.05, rough: 0.05, macro: [0.4, 0.06] }
const LEATHERGRAIN: Surface = { tile: 0.045, bump: 0.4, rough: 0.08, tint: 0.1 }
const PILE: Surface = { tile: 0.05, bump: 0.75, tint: 0.4, macro: [0.5, 0.1] }
const CLOTH: Surface = { map: weaveTex, tile: 0.05, bump: 0.55, rough: 0.05, tint: 0.35, macro: [0.4, 0.06] }
/** Turned or ground metal, with highlights stretched across the tool marks. */
const turned = (color: string, roughness: number, metalness: number, anisotropy = 0.55) => new SurfacePhysical({ color, roughness, metalness, anisotropy }, MACHINED)
const cloth = (color: string) => new SurfacePhysical({ color, roughness: 0.95, sheen: 0.5, sheenRoughness: 0.55, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35) }, CLOTH)

export const M = {
  // Sirius Blue Metallic B-528M, fitted to white-balanced photos of facelift cars; B-506M Ice Blue is the pre-facelift violet blue
  paint: new SurfacePhysical({ color: CAR.paint, metalness: 0.5, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.045, side: D }, { kind: 'paint', map: flakeTex, tile: 0.15, bump: 0.035, tint: 0.16 }),
  liner: std('#b9b9b4', 0.95, 0, { side: D }, MOULDED),
  dark: std('#191919', 0.75, 0, { side: D }, MOULDED),
  trim: std('#272727', 0.66, 0, { side: D }, MOULDED),
  mesh: std('#1c1f23', 0.45, 0.4),
  glass: new SurfacePhysical({ color: '#08120f', roughness: 0.02, metalness: 0, transparent: true, opacity: 0.76, ior: 1.75, side: D, depthWrite: false, envMapIntensity: 1 }, { kind: 'glass' }),
  lens: new SurfacePhysical({ color: '#dfeaf2', roughness: 0.02, transparent: true, opacity: 0.04, side: D, depthWrite: false, envMapIntensity: 0.9 }, { kind: 'glass' }),
  redLens: new SurfacePhysical({ color: '#a8040c', roughness: 0.06, transparent: true, opacity: 0.88, side: D, emissive: '#ff1010', emissiveIntensity: 0.05 }, { kind: 'glass', map: weaveTex, tile: 0.12, bump: 0.1, tint: 0.45 }),
  clearLens: new SurfacePhysical({ color: '#d5d8da', roughness: 0.06, transparent: true, opacity: 0.45, side: D, emissive: '#ffffff', emissiveIntensity: 0 }, { kind: 'glass' }),
  chrome: std('#dfe3e6', 0.07, 1, { side: D }),
  bulb: std('#ffffff', 0.3, 0, { emissive: '#fff3d6', emissiveIntensity: 0 }),
  amber: std('#e8881a', 0.25, 0, { emissive: '#ff8a00', emissiveIntensity: 0 }, { map: weaveTex, tile: 0.08, bump: 0.1, tint: 0.3 }),
  rubber: std('#171717', 0.86, 0, {}, { tile: 0.03, bump: 0.14, rough: 0.08, tint: 0.12, macro: [0.3, 0.12] }),
  cap: std('#b4babf', 0.33, 0.8, {}, { tile: 0.02, bump: 0.03, rough: 0.05 }),
  // mechanical
  alu: std('#aeaeac', 0.52, 0.85, {}, CAST), aluDark: std('#8a8a88', 0.58, 0.85, {}, CAST),
  steel: turned('#b3b3b1', 0.27, 1), steelDark: std('#6e6f70', 0.42, 0.95, {}, MACHINED), iron: std('#5a5a5b', 0.6, 0.75, {}, { ...CAST, tile: 0.014, bump: 0.2 }),
  brass: turned('#c79a3e', 0.32, 0.95, 0.4), copper: turned('#b8693a', 0.35, 0.95, 0.3),
  blackPart: std('#242424', 0.55, 0.1, {}, MOULDED), rust: std('#7d6a5c', 0.8, 0.5, {}, { tile: 0.05, bump: 0.4, rough: 0.12, tint: 0.2, macro: [0.12, 0.45] }),
  // PHOTO (bay of a GD3): the battery case is satin, the air box dull and grained, the hoses have a soft rubber sheen
  battery: std('#1a1a1b', 0.26, 0, {}, { tile: 0.03, bump: 0.05, rough: 0.05 }), airbox: std('#303030', 0.72, 0, {}, { tile: 0.02, bump: 0.26, rough: 0.06, tint: 0.06 }), hose: std('#1b1b1c', 0.42, 0, {}, { tile: 0.03, bump: 0.05, rough: 0.1, tint: 0.06, macro: [0.2, 0.1] }),
  belt: std('#1a1b1d', 0.8, 0, {}, { tile: 0.02, bump: 0.2, tint: 0.15 }), plug: std('#f3f1ea', 0.22),
  green: std('#3f8f5b', 0.55, 0.2, {}, PAINTED), red: std('#b3251e', 0.5, 0.1, {}, PAINTED), blue: std('#2f6da8', 0.5, 0.2, {}, PAINTED), yellow: std('#d9b429', 0.5, 0.1, {}, PAINTED),
  seat: cloth('#3b4048'), seat2: cloth('#555c67'), dash: std('#2e2e2e', 0.78, 0, {}, LEATHERGRAIN), carpet: std('#282828', 1, 0, { side: D }, { ...PILE, inside: true }),
  floor: std('#83888c', 0.6, 0.35, { side: D }, { ...PAINTED, outside: true }), tank: std('#2c2f33', 0.55, 0.1, {}, MOULDED),
  shaftMain: turned('#d8b36a', 0.28, 0.9), shaftCounter: turned('#9fb6cf', 0.28, 0.9), final: turned('#b9866b', 0.3, 0.9), sync: turned('#d6a02c', 0.3, 0.9),
}
export type MatName = keyof typeof M
