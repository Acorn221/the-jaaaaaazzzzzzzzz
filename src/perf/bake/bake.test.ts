import * as THREE from 'three'
import { gunzipSync } from 'node:zlib'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { BUILDERS } from '../builders'
import { pack, unpack } from '../pack'
import { PAGE_BUILDERS } from '../pageBuilders'
import { decode } from './decode'
import { install, remove, watch } from './dom.mjs'
import { encode, ready } from './encode.mjs'

beforeAll(() => ready); afterAll(remove)
const back = async (v: unknown, mm = 0) => { const u = gunzipSync(encode(v, { mm })); return unpack(await decode(u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength) as ArrayBuffer, new Set())) }
const same = (a: ArrayBufferView, b: ArrayBufferView) => { const x = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), y = new Uint8Array(b.buffer, b.byteOffset, b.byteLength); return x.length === y.length && x.every((v, k) => v === y[k]) }
/** Compares a restored tree with the source: plain data exactly, shapes corner by corner along the triangles. Returns the largest errors met. */
function compare(a: any, b: any, at: string, m = { mm: 0, turn: 0, uv: 0, tint: 0 }) {
  if (a instanceof THREE.BufferGeometry) {
    if (!a.attributes.position) { if (b.attributes.position) throw new Error(`${at}: was empty`); return m }
    const P = a.attributes.position, Q = b.attributes.position, n = a.index?.count ?? P.count
    if ((b.index?.count ?? Q.count) !== n) throw new Error(`${at}: ${n} corners became ${b.index?.count ?? Q.count}`)
    if (Object.keys(a.attributes).sort().join() !== Object.keys(b.attributes).sort().join()) throw new Error(`${at}: attributes differ`)
    if (JSON.stringify(a.groups) !== JSON.stringify(b.groups)) throw new Error(`${at}: groups differ`)
    const count = (g: THREE.BufferGeometry) => JSON.stringify(Object.entries(g.morphAttributes).map(([k, l]) => [k, l!.length]).sort()); if (count(a) !== count(b) || a.morphTargetsRelative !== b.morphTargetsRelative) throw new Error(`${at}: second places differ`)
    const I = (g: THREE.BufferGeometry, k: number) => g.index ? g.index.getX(k) : k
    for (let t = 0; t + 2 < n || t < n; t += 3) { // a triangle may start at another of its corners
      const c = Math.min(3, n - t); let best = Infinity, keep = [0, 0, 0, 0]
      for (let r = 0; r < c; r++) {
        let mm = 0, turn = 0, uv = 0, tint = 0
        for (let k = 0; k < c; k++) { const i = I(a, t + k), j = I(b, t + (k + r) % c)
          mm = Math.max(mm, Math.hypot(P.getX(i) - Q.getX(j), P.getY(i) - Q.getY(j), P.getZ(i) - Q.getZ(j)) * 1000)
          for (const name of ['position', 'normal'] as const) a.morphAttributes[name]?.forEach((x, s) => { const y = b.morphAttributes[name]![s], p = new THREE.Vector3().fromBufferAttribute(x, i), q = new THREE.Vector3().fromBufferAttribute(y, j); if (name === 'normal') turn = Math.max(turn, p.angleTo(q) * 57.3); else mm = Math.max(mm, p.distanceTo(q) * 1000) })
          for (const name in a.attributes) { if (name === 'position') continue; const x = a.attributes[name] as THREE.BufferAttribute, y = b.attributes[name] as THREE.BufferAttribute; let d = 0, l = 0, e = 0
            for (let s = 0; s < x.itemSize; s++) { const p = x.array[i * x.itemSize + s], q = y.array[j * x.itemSize + s]; l += p * p; e = Math.max(e, Math.abs(p - q)); d += p * q }
            if (name === 'normal') { const w = Math.hypot(...[0, 1, 2].map(s => y.array[j * 3 + s])); turn = Math.max(turn, l < 1e-12 ? w * 90 : Math.acos(Math.min(1, d / Math.sqrt(l) / (w || 1))) * 57.3) } else if (name === 'color') tint = Math.max(tint, e); else uv = Math.max(uv, e) } }
        const score = mm + turn + uv + tint; if (score < best) { best = score; keep = [mm, turn, uv, tint] }
      }
      m.mm = Math.max(m.mm, keep[0]); m.turn = Math.max(m.turn, keep[1]); m.uv = Math.max(m.uv, keep[2]); m.tint = Math.max(m.tint, keep[3])
    }
    return compare(a.userData, b.userData, at + '.userData', m)
  }
  if (ArrayBuffer.isView(a)) { if (a.constructor !== b?.constructor || !same(a, b)) throw new Error(`${at}: array differs`); return m }
  if (a && typeof a === 'object') { if (Object.keys(a).join() !== Object.keys(b).join()) throw new Error(`${at}: keys differ`); for (const k in a) compare(a[k], b[k], `${at}.${k}`, m); return m }
  if (!Object.is(a, b)) throw new Error(`${at}: ${a} became ${b}`)
  return m
}

test('plain data and arrays come back bit for bit', async () => {
  const v = { a: [1, -0, NaN, Infinity, undefined, null, 'x', true], f: new Float32Array([0.1, NaN, 3]), b: Uint8Array.from({ length: 999 }, (_, k) => k), i: new Int16Array(64), e: new Float32Array(0) }
  compare(v, await back(v), 'v')
})
test('hard edges and texture seams keep their own corners, equal corners are joined', async () => {
  const box = new THREE.BoxGeometry(0.1, 0.1, 0.1).toNonIndexed(), ball = new THREE.SphereGeometry(0.1, 24, 16)
  const [b, s] = await back([box, ball]) as THREE.BufferGeometry[]
  expect(box.attributes.position.count).toBe(36); expect(b.attributes.position.count).toBe(24) // six faces with four corners each
  compare([box, ball], [b, s], 'g'); const u = s.attributes.uv; let left = 0, right = 0; for (let k = 0; k < u.count; k++) { if (u.getX(k) === 0) left++; if (u.getX(k) === 1) right++ }
  expect(Math.min(left, right)).toBeGreaterThan(10) // both sides of the seam are there
})
test('a shape that something else numbers by corner is left alone', async () => {
  const g = new THREE.BoxGeometry().toNonIndexed(), [r] = await back([{ g, path: new Float32Array(36 * 3 * 4) }]) as any[], f = new THREE.BoxGeometry().toNonIndexed(); f.userData.fixed = true
  expect(r.g.index).toBe(null); expect(r.g.attributes.position.count).toBe(36); expect((await back(f) as THREE.BufferGeometry).index).toBe(null)
})
/** Rounds meshes of plain lists as the file does, so that they can be compared as shapes. */
const shaped = (v: any): any => { if (v instanceof THREE.BufferGeometry || !v || typeof v !== 'object' || ArrayBuffer.isView(v)) return v; if (Object.keys(v).join() === 'p,n,i') { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(v.n, 3)); g.setIndex(v.i); return g } return Array.isArray(v) ? v.map(shaped) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shaped(x)])) }
describe('every builder', () => {
  const ALL = { ...BUILDERS, ...PAGE_BUILDERS } as unknown as Record<string, () => Promise<() => unknown>>
  for (const name of Object.keys(ALL)) test(name, async () => {
    if (name in PAGE_BUILDERS) install() // for the canvases beside the shapes; the shapes themselves may not use the page
    const made = await watch(await ALL[name]()), src = name in PAGE_BUILDERS ? made : unpack(pack(made, new Set())), m = compare(shaped(src), shaped(await back(src)), name)
    expect(m.mm).toBeLessThan(0.02); expect(m.turn).toBeLessThan(0.05); expect(m.uv).toBeLessThan(0.0001); expect(m.tint).toBeLessThan(0.0002)
    const small = await back(src, 1); let n = 0 // the phone set has the same shapes, none of them empty
    const walk = (a: any, b: any) => { if (a instanceof THREE.BufferGeometry) { n++; if (a.attributes.position?.count && !(b.index ?? b.attributes.position).count) throw new Error(`${name}: a shape is empty in the phone set`) } else if (a && typeof a === 'object' && !ArrayBuffer.isView(a)) for (const k in a) walk(a[k], b[k]) }
    walk(shaped(src), shaped(small)); if (!['lampMaps', 'wiperSweep', 'wiringLines'].includes(name)) expect(n).toBeGreaterThan(0)
  }, 120_000)
})
