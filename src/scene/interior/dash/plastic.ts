/**
 * The cabin plastics, shared by the dash, console, doors and centre stack.
 * PHOTO: a 2008 1.4 SE. The stack and instrument surround are a smooth, slightly metallic mid grey; everything around them is a
 * much darker graphite covered in fine hexagonal dimples. Keep the greys neutral: the tone mapping turns a bluish dark grey navy.
 */
import * as THREE from 'three'
import { SurfaceStandard } from '../../fx/surface'

/** Distance between dimples, metres. PHOTO: 21.5 px, scaled from the mirror button, taken as 24 mm wide (EST). */
const PITCH = 0.0016, COLS = 16, ROWS = 18, N = 256
/** Rows of round hollows, each row offset by half a pitch. Same packing as the other relief textures: slope in RG, height in B, a second pattern in A. */
const dimpleTex = (() => {
  const h = new Float32Array(N * N), d = new Uint8Array(N * N * 4), g = (N / COLS) * 1.0
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let r = 9
    const v = (y / N) * ROWS, u = (x / N) * COLS
    for (let j = Math.floor(v) - 1; j <= Math.floor(v) + 1; j++) { const o = (((j % 2) + 2) % 2) * 0.5, du = u - o - Math.floor(u - o) - 0.5; r = Math.min(r, Math.hypot(du, (v - j - 0.5) * 0.866)) }
    h[y * N + x] = Math.min(1, (r / 0.52) ** 2)
  }
  const at = (x: number, y: number) => h[((y + N) % N) * N + ((x + N) % N)], b = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)))
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4
    d[i] = b(0.5 + ((at(x + 1, y) - at(x - 1, y)) / 4) * g * 0.1); d[i + 1] = b(0.5 + ((at(x, y + 1) - at(x, y - 1)) / 4) * g * 0.1); d[i + 2] = b(h[y * N + x]); d[i + 3] = 128
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t
})()
/** With vertex colours, the shade also dims what the surface reflects; otherwise dark plastic in shadow still shows the sky.
    At the edge of a very thin triangle the colour can come out far below nought, and twice negative would be a bright dot: hence the lower limit. */
export class FormPlastic extends SurfaceStandard {
  override onBeforeCompile(s: THREE.WebGLProgramParametersWithUniforms) { super.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight *= clamp(vColor.r, 0.0, 1.0);\n#include <opaque_fragment>') }
  override customProgramCacheKey() { return super.customProgramCacheKey() + '-form' }
}
const dimpled = (color: string, roughness: number, vertexColors = false) => new (vertexColors ? FormPlastic : SurfaceStandard)({ color, roughness, side: THREE.DoubleSide, vertexColors }, { map: dimpleTex, tile: PITCH * COLS, bump: 0.9, rough: 0.08, tint: 0.12 })

/** Dimpled graphite: glove box, end housings, console, armrests. */
export const GRAIN = dimpled('#303132', 0.6)
/** The console is the same plastic with a glossier skin. PHOTO: it carries the windows as clear highlights from the rear seat. EST: roughness. */
export const GRAIN_GLOSS = dimpled('#303132', 0.46)
/** The same moulding in the slightly darker shade used low down: shelf, knee panel, footwell covers. */
export const GRAIN_LOW = dimpled('#292929', 0.7)
/** Smooth metallic grey: centre stack, instrument surround, vent cheeks. */
export const PANEL = new SurfaceStandard({ color: '#565655', roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide }, { tile: 0.02, bump: 0.03, rough: 0.04, tint: 0.02 })
/** Smooth black for switch plates and vent slats. */
export const SMOOTH = new SurfaceStandard({ color: '#1c1c1c', roughness: 0.5, side: THREE.DoubleSide }, { tile: 0.02, bump: 0.05, rough: 0.05 })

/** Vent slats: smooth black with little shine, so that they stay darker than the moulding round them. PHOTO */
export const SLAT = new SurfaceStandard({ color: '#1b1b1b', roughness: 0.72, envMapIntensity: 0.6, side: THREE.DoubleSide }, { tile: 0.02, bump: 0.05, rough: 0.05 })
/** The dark inside a vent or a finger recess: too deep for any light in the photos, so it takes none. */
export const DEEP = new THREE.MeshBasicMaterial({ color: '#050505', side: THREE.DoubleSide })
/** The slats' small pale tab. PHOTO */
export const TAB = new THREE.MeshStandardMaterial({ color: '#4b4c4d', roughness: 0.7 })

/** The same two for the dash front, whose geometry carries the light and shade of its own shape as vertex colours (see shade in form.ts). */
export const GRAIN_FORM = dimpled('#303132', 0.6, true)
export const PANEL_FORM = new FormPlastic({ color: '#565655', roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide, vertexColors: true }, { tile: 0.02, bump: 0.03, rough: 0.04, tint: 0.02 })
/** The hood over the dials: the pad's plastic, black underneath. */
export const HOOD = new FormPlastic({ color: '#484848', roughness: 0.8, side: THREE.DoubleSide, vertexColors: true }, { tile: 0.02, bump: 0.03, rough: 0.04, tint: 0.02 })
/** The shelf lip's plastic (SHINE in Moulding.tsx), for its two ends, whose geometry carries the pod's shadow. */
export const SHINE_FORM = new FormPlastic({ color: '#383838', roughness: 0.22, envMapIntensity: 1.8, side: THREE.DoubleSide, vertexColors: true }, { tile: 0.02, bump: 0, rough: 0 })
/** The end vents' slats catch more light than the switch plate. PHOTO */
export const SLAT_END = new SurfaceStandard({ color: '#4a4b4d', roughness: 0.6, side: THREE.DoubleSide }, { tile: 0.02, bump: 0.05, rough: 0.05 })
/** The centre vents' slats, whose geometry carries the housing's shadow: light at the front edge, dark within. */
export const SLAT_FORM = new FormPlastic({ color: '#3a3b3c', roughness: 0.65, side: THREE.DoubleSide, vertexColors: true }, { tile: 0.02, bump: 0.05, rough: 0.05 })
/** The shelf's floor and back, darker towards the back. */
export const TRAY_FORM = new FormPlastic({ color: '#1d1d1d', roughness: 0.42, side: THREE.DoubleSide, vertexColors: true }, { tile: 0.02, bump: 0, rough: 0 })
