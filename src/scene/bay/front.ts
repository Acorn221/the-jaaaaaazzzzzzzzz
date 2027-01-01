import * as THREE from 'three'
import { topY } from '../../geo/body'
import { frontX, ledgeY, onPanel, onStrap, panelY, TOP } from './nose'
export { frontX, panelY }
import { cyl, merge, rbox, tube } from '../chassis/geo'
import { BAY, type V3 } from './layout'
import { sheet, soften } from './sheet'

/**
 * The bonnet lock and what is fixed to the panel over the radiator. The steel itself is in nose.ts.
 * PHOTO P1  = Wikimedia Commons "Honda Jazz 1-2 i-DSI -1.jpg", a left-hand-drive 1.2. Used for the lock's form.
 * SOLVED    = places read from a 2006 1.4 and an Australian i-DSI with solved cameras (see nose.ts): stops, clips, holes, plate, label and lock.
 * MANUAL    = hood latch page (SAA2E00J18533231801KBAD01/02): bracket with three 6 mm bolts, slotted for the striker, hook, coil spring, safety lever.
 * Depths are EST, held to the bonnet.
 */
const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Striker on the bonnet, as body/bonnetShapes.ts places it. */
export const STRIKER_X = 1.735
const bolt = ([x, y, z]: V3, r = 0.005) => merge([cyl(r * 1.75, 0.0014, 24).translate(x, y + 0.0007, z), cyl(r, 0.0045, 6).translate(x, y + 0.0036, z)])
const SIDES = [-1, 1] as const
/** Rubber bump stops at the corners, black clips and plugs. The lamp's own arm and bolt are drawn with the lamp. */
export function railFittings() {
  const gap = (p: V3) => topY(p[0], p[2]) - 0.024 - 0.0135 - p[1] /* clear of the rubber strip under the bonnet's front */
  const rubber: THREE.BufferGeometry[] = [], black: THREE.BufferGeometry[] = [], steel: THREE.BufferGeometry[] = [], holes: THREE.BufferGeometry[] = []
  const hole = (p: V3, r = 0.0062) => holes.push(cyl(r, 0.0008, 24).translate(p[0], p[1] + 0.0004, p[2]))
  for (const s of SIDES) {
    const q: V3 = [1.711, TOP(1.711), s * 0.4335], h = Math.min(0.02, gap(q))
    rubber.push(cyl(0.0135, 0.003, 28).translate(q[0], q[1] + 0.0015, q[2]), cyl(0.0105, h, 28, 0.0088).translate(q[0], q[1] + h / 2, q[2]), ...[0.35, 0.65].map(k => new THREE.TorusGeometry(0.0102, 0.0013, 8, 28).rotateX(Math.PI / 2).translate(q[0], q[1] + h * k, q[2])))
    hole([1.703, TOP(1.703), s * 0.4], 0.0035); hole([1.728, TOP(1.728), s * 0.2975], 0.0095); hole([1.73, TOP(1.73), s * 0.22], 0.0045) // SOLVED: the large one
    for (const [x, r] of [[1.532, 0.0065], [1.455, 0.0048]]) holes.push(cyl(r, 0.0008, 24).rotateZ(-0.36).translate(...onStrap(x, 0.5, s, 0.0006)))
    for (const [x, z] of [[1.736, 0.338], [1.735, 0.212]]) black.push(cyl(0.0045, 0.005, 16).translate(x, TOP(x) + 0.0025, s * z))
  }
  // tab from the radiator's filler neck, held to the panel by one bolt
  const c: V3 = [1.713, TOP(1.713), BAY.radCap[2] + 0.001]
  black.push(rbox(0.05, 0.004, 0.032, 0.0015).translate(c[0] - 0.013, c[1] + 0.0035, c[2])); steel.push(bolt([c[0], c[1] + 0.0055, c[2]], 0.005))
  return { rubber: merge(rubber), black: merge([...black, ...bumperClips()]), steel: merge(steel), holes: merge(holes) }
}

/** Bonnet lock, looking from the front: slotted bracket on three bolts, hook behind it, spring across, and the lever of the safety catch. */
export function lock() {
  const x = STRIKER_X, y = TOP(STRIKER_X), P = (p: [number, number][], t: number, at: number) => {
    const s = new THREE.Shape(p.map(([z, h]) => new THREE.Vector2(-z, h)))
    return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).rotateY(Math.PI / 2).translate(at, y, 0)
  }
  const plate = P([[-0.035, 0.003], [-0.0095, 0.009], [-0.0085, -0.018], [0, -0.0265], [0.0085, -0.018], [0.0095, 0.009], [0.035, 0.003], [0.035, -0.034], [0.026, -0.05], [-0.026, -0.05], [-0.035, -0.034]], 0.0026, x + 0.004)
  const sides = [-1, 1].map(s => rbox(0.03, 0.036, 0.0024, 0.0008).translate(x - 0.0095, y - 0.026, s * 0.028))
  // hook with its nose over the striker's bar, and the taller finger of the safety catch beside it
  const hook = P([[0.021, -0.04], [0.027, -0.028], [0.02, -0.004], [0.004, 0.006], [-0.006, 0.0035], [-0.002, -0.001], [0.009, -0.007], [0.011, -0.02], [0.006, -0.03]], 0.004, x - 0.003)
  const finger = P([[-0.012, -0.036], [-0.021, -0.034], [-0.0225, 0.004], [-0.014, 0.0185], [0.006, 0.0205], [0.0065, 0.0165], [-0.01, 0.0125], [-0.0145, 0.002]], 0.003, x - 0.0085)
  const pivots = [[0.019, -0.032], [-0.0165, -0.03]].map(([z, h]) => cyl(0.0052, 0.013, 20).rotateZ(Math.PI / 2).translate(x + 0.001, y + h, z))
  const turns = 9, coil = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: turns * 12 + 1 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return new THREE.Vector3(x - 0.016 + 0.0052 * Math.cos(a), y - 0.038 + 0.0052 * Math.sin(a), -0.021 + (0.042 * i) / (turns * 12)) })), turns * 12, 0.0011, 6)
  // PHOTO P1: painted strap lever. It rises out of the lock beside the plate and reaches forward over the panel, with a turned-down finger tab
  const path: V3[] = [[x - 0.009, y - 0.008, -0.03], [x - 0.009, y + 0.0045, -0.034], [x - 0.004, y + 0.009, -0.046], [x + 0.01, y + 0.0095, -0.06], [x + 0.024, y + 0.007, -0.068], [x + 0.038, y - 0.006, -0.073], [x + 0.053, y - 0.017, -0.0755], [x + 0.066, y - 0.0195, -0.076], [x + 0.07, y - 0.0235, -0.076]]
  const c = new THREE.CatmullRomCurve3(path.map(p => new THREE.Vector3(...p)), false, 'centripetal')
  const lever = sheet(range(0, 1, 40).map(t => {
    const p = c.getPoint(t), d = c.getTangent(t), n = new THREE.Vector3(d.z, 0, -d.x), w = 0.0062 + 0.0022 * ss(0.8, 0.95, t)
    if (n.lengthSq() < 0.05) n.set(-1, 0, 0.2)
    n.normalize()
    return [[-1, -0.0022], [-0.86, 0], [0.86, 0], [1, -0.0022], [0.86, -0.0032], [-0.86, -0.0032], [-1, -0.0022]].map(([a, h]): V3 => [p.x + n.x * w * a, p.y + h, p.z + n.z * w * a])
  }))
  const bolts = merge([[-0.027, -0.01], [0.027, -0.01], [0.025, -0.038]].map(([z, h]) => merge([cyl(0.0082, 0.0014, 24), cyl(0.005, 0.0045, 6).translate(0, 0.0028, 0)]).rotateZ(-Math.PI / 2).translate(x + 0.0072, y + h, z)))
  return { bracket: merge([plate, ...sides]), hook: merge([hook, finger, ...pivots]), coil, lever, bolts }
}
/** Release cable: along the rear of the crossmember to the driver's side, up beside the air conditioning pipes, and out through the inner wing (MANUAL, RHD). */
export function lockCable(path: V3[]) {
  const c = new THREE.CatmullRomCurve3(path.map(p => new THREE.Vector3(...p)), false, 'centripetal'), clip = (t: number) => { const p = c.getPointAt(t); return merge([rbox(0.012, 0.009, 0.012, 0.002).translate(p.x, p.y, p.z)]) }
  return { cable: tube(path, 0.0032, 120, 10, 0.3), clips: merge([0.2, 0.45, 0.66].map(clip)) }
}
/** Label that lies on the panel, reading from in front of the car. */
export const decal = (z0: number, z1: number, x0: number, x1: number) => sheet(range(z1, z0, 10).map(z => range(x0, x1, 3).map((x): V3 => [x, TOP(x) + 0.0008, z])))
/** Four push clips that hold the bumper's top edge. PHOTO P1 and a 2006 1.4 (left-hand drive), same places and size; a UK owner counts four as well. */
const bumperClips = () => [-0.43, -0.145, 0.145, 0.43].map(z => { const p = onPanel(0, z), x = p[0] - 0.018, y = ledgeY(z) + 0.0015; return merge([cyl(0.0082, 0.0022, 28, 0.0074).translate(x, y + 0.0011, z), cyl(0.0042, 0.0012, 20, 0.0038).translate(x, y + 0.0026, z)]) })
