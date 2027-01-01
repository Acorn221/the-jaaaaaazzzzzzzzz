import * as THREE from 'three'

interface Attr { a: ArrayBufferView; s: number; n: boolean }
interface Packed { __geo: true; attrs: Record<string, Attr>; index: Attr | null; sphere: number[]; groups: THREE.GeometryGroup[]; data: unknown; morphs: Record<string, Attr[]>; relative: boolean }

/** Turns geometries inside any plain structure into something that can be posted, and lists the buffers to hand over. */
export function pack(v: unknown, move: Set<ArrayBuffer>): unknown {
  if (v instanceof THREE.BufferGeometry) {
    if (!v.boundingSphere) v.computeBoundingSphere()
    const attr = (x: THREE.BufferAttribute): Attr => { move.add(x.array.buffer as ArrayBuffer); return { a: x.array, s: x.itemSize, n: x.normalized } }
    const attrs: Record<string, Attr> = {}; for (const k in v.attributes) attrs[k] = attr(v.attributes[k] as THREE.BufferAttribute)
    const morphs: Record<string, Attr[]> = {}, M = v.morphAttributes as Record<string, THREE.BufferAttribute[]>; for (const k in M) morphs[k] = M[k].map(attr)
    const b = v.boundingSphere!; return { __geo: true, attrs, index: v.index ? attr(v.index) : null, sphere: [...b.center.toArray(), b.radius], groups: v.groups, data: pack(v.userData, move), morphs, relative: v.morphTargetsRelative } satisfies Packed
  }
  if (Array.isArray(v)) return v.map(x => pack(x, move))
  if (ArrayBuffer.isView(v)) { move.add(v.buffer as ArrayBuffer); return v }
  if (v && typeof v === 'object') {
    if (Object.getPrototypeOf(v) !== Object.prototype) throw new Error(`cannot send a ${v.constructor.name} from the building thread`)
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, pack(x, move)]))
  }
  if (typeof v === 'function') throw new Error('cannot send a function from the building thread')
  return v
}
export function unpack(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(unpack)
  if (!v || typeof v !== 'object' || ArrayBuffer.isView(v)) return v
  const p = v as Packed, m = v as { __mesh?: true; p: Float32Array; n: Float32Array; i: Uint32Array }
  if (m.__mesh) return { p: Array.from(m.p), n: Array.from(m.n), i: Array.from(m.i) } // geo/body.ts works on plain lists
  if (!p.__geo) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, unpack(x)]))
  const g = new THREE.BufferGeometry(), attr = (x: Attr) => new THREE.BufferAttribute(x.a as THREE.TypedArray, x.s, x.n)
  for (const k in p.attrs) g.setAttribute(k, attr(p.attrs[k]))
  if (p.index) g.setIndex(attr(p.index))
  g.groups = p.groups; g.userData = unpack(p.data) as Record<string, unknown>; g.morphTargetsRelative = p.relative
  for (const k in p.morphs) (g.morphAttributes as Record<string, THREE.BufferAttribute[]>)[k] = p.morphs[k].map(attr)
  const [x, y, z, r] = p.sphere; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, y, z), r); return g
}
