import * as THREE from 'three'
import { grainTex, SurfaceStandard } from '../../fx/surface'
import { GRAIN } from '../../interior/dash/plastic'
import { M } from '../../mats'
import { makeCloth } from '../../interior/seats/fabric'

/** PHOTO 2008: plain short-napped cloth with no ribs. */
const cloth = makeCloth({ map: grainTex, tile: 0.024, bump: 0.32, tint: 0.12, macro: [0.35, 0.05] }, 0.66, '#605f63'); cloth.side = THREE.DoubleSide
/** What a lever on the door mirrors: dark seats and floor, the far windows as a bright band cut by pillars, a grey headlining. The studio's own surround is white all round, which turned the chrome flat white. EST: a sketch of the cabin, not a photo. */
const cabinMap = (() => {
  const W = 128, H = 64, d = new Float32Array(W * H * 4), step = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const el = (j + 0.5) / H * 180 - 90, az = (i / W) * 360, k = (j * W + i) * 4, pillar = Math.min(...[20, 75, 160, 200, 285, 340].map(a => Math.abs(((az - a + 540) % 360) - 180)))
    const glass = step(2, 7, el) * step(30, 24, el) * step(4, 8, pillar), roof = step(26, 34, el), seat = 0.05 + 0.07 * step(-50, -8, el) * (0.5 + 0.5 * Math.cos((az * Math.PI) / 60)) + 0.55 * step(-44, -34, el) * step(-16, -24, el), v = seat * (1 - roof) + 0.32 * roof + 1.25 * glass
    d[k] = v; d[k + 1] = v * 1.01; d[k + 2] = v * 1.03; d[k + 3] = 1
  }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; return t
})()
const chrome = M.chrome.clone() as THREE.MeshStandardMaterial; chrome.envMap = cabinMap; chrome.envMapIntensity = 1
/** PHOTO 2008 (A13): the lever's broad face is dark chrome; only its upper edge is bright. */
const dark = chrome.clone(); dark.color.set('#a4a9ae'); dark.roughness = 0.08

export const D = {
  /** PHOTO: 2008 SE close-up, in linear light red/green 0.92 to 0.98 and blue/green 1.09 to 1.27: a dark grey, faintly violet. The colour here is redder by what the studio light takes away. Brightness about twice the plastic's in the same photos (1.3 to 3). */
  cloth,
  /** PHOTO 2008: dimpled plastic on the card, armrest face and speaker disc, shared with the dash */
  card: GRAIN,
  /** PHOTO 2008: smoother plastic on the raised pads and handle surround */
  arm: new SurfaceStandard({ color: GRAIN.color, roughness: 0.62, side: THREE.DoubleSide }, { tile: 0.03, bump: 0.22, rough: 0.06, tint: 0.06 }),
  /** PHOTO 2008: dark plastic */
  bowl: new THREE.MeshStandardMaterial({ color: GRAIN.color.clone().multiplyScalar(0.8), roughness: 0.6, side: THREE.DoubleSide }),
  red: new THREE.MeshStandardMaterial({ color: '#8e1b1b', roughness: 0.5 }),
  void: new THREE.MeshStandardMaterial({ color: '#090a0c', roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.3 }),
  gloss: new THREE.MeshStandardMaterial({ color: '#101216', roughness: 0.3, side: THREE.DoubleSide }),
  /** Inner pressing, in body colour like the outside (PHOTO 2008) */ steel: M.paint.clone(),
  liner: new THREE.MeshStandardMaterial({ color: '#c9c5b8', roughness: 0.6, side: THREE.DoubleSide }),
  /** Clear-milky polythene moisture sheet. EST: how cloudy it is */ film: new THREE.MeshStandardMaterial({ color: '#dfe4e6', roughness: 0.35, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide }),
  /** Door seals in daylight. PHOTO 2008: black with a soft sheen */ weather: new SurfaceStandard({ color: '#1c1c1d', roughness: 0.58 }, { tile: 0.03, bump: 0.08, rough: 0.05, outside: true }),
  mark: new THREE.MeshStandardMaterial({ color: '#cfd6db', roughness: 0.6 }),
  silver: dark, edge: chrome,
  /** Bright zinc plate, as in the photos of the open doors */ striker: new SurfaceStandard({ color: '#c3c8cb', roughness: 0.34, metalness: 0.45, side: THREE.DoubleSide }, { outside: true }),
  zinc: new THREE.MeshStandardMaterial({ color: '#9ca3a9', roughness: 0.42, metalness: 0.85, side: THREE.DoubleSide }),
  cone: new THREE.MeshStandardMaterial({ color: '#1d1e20', roughness: 0.9, side: THREE.DoubleSide }),
}
D.steel.side = THREE.DoubleSide
