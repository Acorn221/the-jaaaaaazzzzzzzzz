import * as THREE from 'three'

/**
 * Front flexible brake hose. DRAWING (SAA2E00D143...KBAD01 to 08 and SAA2E06D106...KBAD01, seen from behind the axle): it hangs straight down from a metal block on the wheel
 * well's inner wall behind the strut, then swings outwards to a tab behind the strut's two knuckle bolts. LISTING (ABS SL 5972): 547 mm in all, 250 to 290 of it here.
 * The block's exact place and the tab's angle are EST: found by search for a wide bend and clearance over full lock and 70 mm of travel either way.
 */
export const UNION = new THREE.Vector3(1.088, 0.527, 0.51)
/** Direction in which the hose leaves the block (body axes) */
export const UNION_OUT = new THREE.Vector3(0, -1, 0)
/** Where the brake pipe screws into the block's front face, and the direction in which the pipe leaves it (body axes; DRAWING KBAD07) */
export const PIPE_IN = new THREE.Vector3(UNION.x + 0.0155, UNION.y + 0.0135, UNION.z - 0.002), PIPE_IN_OUT = new THREE.Vector3(1, 0, 0)
/** Direction in which the hose leaves the tab on the strut (knuckle axes): down, inwards and back */
export const HOSE_OUT = new THREE.Vector3(-0.6, -1.329, -1).normalize()
export const HOSE_L = 0.288
/** Stiffness of the block end's bend against the tab end's */
export const HOSE_RATIO = 1.197
/**
 * Free loop of the front wheel sensor's lead, between a sleeve on the strut (knuckle axes) and one on the wheel well's wall (body axes). DRAWING (SAA2E06D106...KBAD01) for the layout: the lead leaves
 * both sleeves upwards. Places and length EST, found by search over full lock and 70 mm of travel either way: 12 mm or more to the tyre, 6 mm or more to everything else.
 */
export const LEAD = { start: new THREE.Vector3(-0.0516, 0.1304, -0.1066), out: new THREE.Vector3(-0.0473, 0.9797, 0.1948).normalize(), end: new THREE.Vector3(1.1445, 0.5101, 0.495), back: new THREE.Vector3(-0.2238, 0.9659, 0.1305).normalize(), length: 0.2395, ratio: 0.8046, radius: 0.0028 }
/** The same for the rear one: from the arm (arm axes, chassis/corner/kin.ts PIVOT) to the floor above it (body axes); both sleeves point forwards (KBAD02). EST as above */
export const LEAD_R = { start: new THREE.Vector3(-0.105, 0.069, 0.0255), out: new THREE.Vector3(1, -0.1, 0).normalize(), end: new THREE.Vector3(-0.93, 0.4145, 0.607), back: new THREE.Vector3(1, 0, 0), length: 0.13, ratio: 0.7, radius: 0.0028 }
const RINGS = 28, SIDES = 9, R = 0.0052
export const HOSE_R = R
const p = new THREE.Vector3(), t = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3(), last = new THREE.Vector3()
const COS = Array.from({ length: SIDES + 1 }, (_, i) => Math.cos((i / SIDES) * 2 * Math.PI)), SIN = COS.map((_, i) => Math.sin((i / SIDES) * 2 * Math.PI))

function point(out: THREE.Vector3, a: THREE.Vector3, c1: THREE.Vector3, c2: THREE.Vector3, z: THREE.Vector3, u: number) {
  const v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u
  return out.set(A * a.x + B * c1.x + C * c2.x + D * z.x, A * a.y + B * c1.y + C * c2.y + D * z.y, A * a.z + B * c1.z + C * c2.z + D * z.z)
}
/** Hose of fixed length between two moving ends. `h`, the reach of the curve's end tangents, is solved so that the length stays the same. */
export class Hose {
  /** the curve's two inner control points, as last solved */
  private c1 = new THREE.Vector3(); private c2 = new THREE.Vector3()
  length = 0; geometry = new THREE.BufferGeometry()
  private pos = new Float32Array((RINGS + 1) * (SIDES + 1) * 3); private nor = new Float32Array(this.pos.length)
  /** `free` length and `radius` in metres; `h` is the first guess for the reach, `ratio` the second end's reach against the first's */
  constructor(readonly free = HOSE_L, readonly radius = R, public h = 0.12, readonly ratio = 1) {
    const idx: number[] = [], w = SIDES + 1
    for (let i = 0; i < RINGS; i++) for (let j = 0; j < SIDES; j++) { const a = i * w + j; idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w) }
    this.geometry.setIndex(idx); this.geometry.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.geometry.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3))
  }
  private measure(a: THREE.Vector3, da: THREE.Vector3, z: THREE.Vector3, dz: THREE.Vector3, h: number) {
    this.c1.copy(a).addScaledVector(da, h); this.c2.copy(z).addScaledVector(dz, h * this.ratio); last.copy(a); let l = 0
    for (let i = 1; i <= 16; i++) { point(p, a, this.c1, this.c2, z, i / 16); l += p.distanceTo(last); last.copy(p) }
    return l
  }
  /** Ends `a` and `z`, with unit directions pointing from each end into the hose. */
  solve(a: THREE.Vector3, da: THREE.Vector3, z: THREE.Vector3, dz: THREE.Vector3) {
    for (let i = 0; i < 4; i++) {
      const l = this.measure(a, da, z, dz, this.h), g = (this.measure(a, da, z, dz, this.h + 0.002) - l) / 0.002
      this.h = THREE.MathUtils.clamp(this.h - THREE.MathUtils.clamp((l - this.free) / Math.max(g, 0.2), -0.04, 0.04), 0.01, 0.3)
    }
    this.length = this.measure(a, da, z, dz, this.h)
  }
  at(out: THREE.Vector3, a: THREE.Vector3, z: THREE.Vector3, u: number) { return point(out, a, this.c1, this.c2, z, u) }
  update(a: THREE.Vector3, da: THREE.Vector3, z: THREE.Vector3, dz: THREE.Vector3) {
    this.solve(a, da, z, dz); n.set(1, 0, 0); let k = 0
    for (let i = 0; i <= RINGS; i++) {
      const u = i / RINGS; point(p, a, this.c1, this.c2, z, u); point(t, a, this.c1, this.c2, z, Math.min(1, u + 0.01)); point(last, a, this.c1, this.c2, z, Math.max(0, u - 0.01)); t.sub(last).normalize()
      n.addScaledVector(t, -n.dot(t)).normalize(); b.crossVectors(t, n)
      for (let j = 0; j <= SIDES; j++, k += 3) for (let c = 0; c < 3; c++) { const q = COS[j] * n.getComponent(c) + SIN[j] * b.getComponent(c); this.nor[k + c] = q; this.pos[k + c] = p.getComponent(c) + this.radius * q }
    }
    this.geometry.attributes.position.needsUpdate = true; this.geometry.attributes.normal.needsUpdate = true
  }
}
