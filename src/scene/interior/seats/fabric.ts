import * as THREE from 'three'
import { grainTex, SurfacePhysical, weaveTex, type Surface } from '../../fx/surface'

/**
 * Seat cloth of a 2008 UK 1.4 SE: grey.
 * PHOTO: three 2008 UK SEs in dealer photos. In linear light the plain cloth shows red/green 0.89 to 0.99 and blue/green
 * 1.08 to 1.21; the insert is a little bluer, blue/green 1.11 to 1.20 (six pairs in A9, A14 and dl2/17). How bright it is beside the plain cloth depends on the light, 0.8 to 1.4 times, so it is not made darker. The colours here are bluer or redder by
 * what the cabin light adds, so that the picture matches. EST: the brightness, about 2 times the door plastic's, set between A9 and dl2/23, whose exposures differ.
 * Honda's 2005 and 2006 brochures list blue fabric for every SE, whatever the paint, so the trim changed after March 2006.
 * For one of those earlier cars use #2a384c, which is the brochure photo with its blue cast divided out.
 */
export const CLOTH_COLOR = '#5a5f68', INSERT_COLOR = '#5a5f6a'
/** Any seat cloth: same colour, sheen and roughness, with its own surface pattern. */
export function makeCloth(fx: Surface, shade = 1, tone = CLOTH_COLOR) {
  // full surface reflection on purpose: the renderer's Neutral tone mapping takes 4 % off, and without it dark blues turn teal
  const color = new THREE.Color(tone).multiplyScalar(shade)
  return new SurfacePhysical({ color, roughness: 0.96, sheen: 0.15, sheenRoughness: 0.7, sheenColor: new THREE.Color('#9a9ca2') }, fx)
}
/** Smooth knitted cloth on the bolsters, sides and headrests */
export const plainCloth = makeCloth({ map: grainTex, tile: 0.028, bump: 0.4, tint: 0.16, macro: [0.35, 0.07] }, 0.93)
/** Seat centres. PHOTO: a diamond lattice of raised pips, about 4.4 mm apart, with dark gaps between */
export const insertCloth = makeCloth({ map: weaveTex, tile: 0.074, bump: 1.2, tint: 0.75, macro: [0.4, 0.05] }, 0.86, INSERT_COLOR)
