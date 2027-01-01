import * as THREE from 'three'

/* Finding what is under the pointer, without trying every triangle of the car. Three tests all the triangles of each mesh whose box the ray
   crosses: over a million, a tenth of a second on a fast computer, at every press. Here a mesh is cut into runs of triangles with a ball
   round each, and only the runs whose ball the ray touches are tried. Our shapes are built strip by strip, so the runs are compact. The
   answers are exactly three's own. */
const RUN = 192 * 3 // corners per run
interface Runs { balls: Float32Array; key: string }
const made = new WeakMap<THREE.BufferGeometry, Runs>()
const keyOf = (g: THREE.BufferGeometry) => { const p = g.attributes.position as THREE.BufferAttribute; return `${p.version}:${p.count}:${g.index?.version ?? -1}:${g.index?.count ?? 0}` }

function runs(g: THREE.BufferGeometry, n: number): Float32Array {
  const key = keyOf(g), was = made.get(g); if (was?.key === key) return was.balls
  const p = g.attributes.position, ix = g.index, balls = new Float32Array(Math.ceil(n / RUN) * 4)
  for (let r = 0, o = 0; r < n; r += RUN, o += 4) {
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity
    for (let i = r, e = Math.min(n, r + RUN); i < e; i++) { const v = ix ? ix.getX(i) : i, x = p.getX(v), y = p.getY(v), z = p.getZ(v); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z }
    balls[o] = (x0 + x1) / 2; balls[o + 1] = (y0 + y1) / 2; balls[o + 2] = (z0 + z1) / 2
    balls[o + 3] = ((x1 - x0) ** 2 + (y1 - y0) ** 2 + (z1 - z0) ** 2) / 4 * 1.0002 + 1e-9
  }
  made.set(g, { balls, key }); return balls
}
type Find = (this: THREE.Mesh, rc: THREE.Raycaster, out: THREE.Intersection[], ray: THREE.Ray) => void
const proto = THREE.Mesh.prototype as unknown as { _computeIntersections: Find; __quick?: Find }
/** Three's own search, for the test. */
export const plain: Find = proto.__quick ?? proto._computeIntersections
if (typeof plain === 'function') {
  proto.__quick = plain
  proto._computeIntersections = function (rc, out, ray) {
    const g = this.geometry, d = g.drawRange, n = g.index ? g.index.count : g.attributes.position?.count ?? 0
    // shapes that bend are measured where they stand now, which only three does
    if (n < RUN * 4 || d.start !== 0 || d.count !== Infinity || (g.morphAttributes.position && this.morphTargetInfluences) || (this as unknown as THREE.SkinnedMesh).isSkinnedMesh) return plain.call(this, rc, out, ray)
    const b = runs(g, n), { x, y, z } = ray.origin, u = ray.direction, l = u.x * u.x + u.y * u.y + u.z * u.z
    try {
      for (let o = 0, from = -1, r = 0; o <= b.length; o += 4, r += RUN) {
        let hit = false
        if (o < b.length) { const X = b[o] - x, Y = b[o + 1] - y, Z = b[o + 2] - z, t = Math.max(0, (X * u.x + Y * u.y + Z * u.z) / l), i = X - u.x * t, j = Y - u.y * t, k = Z - u.z * t; hit = i * i + j * j + k * k <= b[o + 3] }
        if (hit) { if (from < 0) from = r } else if (from >= 0) { d.start = from; d.count = Math.min(n, r) - from; plain.call(this, rc, out, ray); from = -1 }
      }
    } finally { d.start = 0; d.count = Infinity }
  }
} else console.warn('three has changed: what is under the pointer is found the slow way')
