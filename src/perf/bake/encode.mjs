/* Turns what a builder returns into one compact file. Used only when building; decode.ts reads it back in the browser.
   Positions go on a 1/65536 m grid (0.013 mm at most), normals on 14-bit octahedra, texture coordinates on a 1/16384 grid,
   vertex colours on a 1/4096 grid.
   Corners are joined only when position, normal, texture coordinate and every other attribute are the same after rounding, so
   hard edges and texture seams stay. Triangles keep their order. A shape whose corners are numbered in a list beside it, or with
   userData.fixed set, is stored as it is. Everything that is not a geometry is stored exactly. */
import { gzipSync } from 'node:zlib'
import { BufferGeometry, Float32BufferAttribute, DataUtils } from 'three'
import { MeshoptEncoder as E, MeshoptSimplifier as S } from 'meshoptimizer'

export const FORMAT = 1
const GRID = 65536, UV = 16384, TINT = 4096, BITS = 14
export const ready = Promise.all([E.ready, S.ready])
/** A mesh of geo/body.ts: three plain lists, whose corners are numbered by `i`. */
const isMesh = v => Object.keys(v).join() === 'p,n,i' && [v.p, v.n, v.i].every(Array.isArray) && v.p.length === v.n.length && v.p.length % 3 === 0
const bytes = a => new Uint8Array(a.buffer, a.byteOffset, a.byteLength)

/** Corners of `own` whose shading the thinned triangles `t` do not reproduce: at the nearest place on `t` the direction is off by more than
    `cos` allows for that corner, or another attribute (`more`: values, how many for a corner, how much each may differ) is. The simplifier only limits an average over the area, which lets narrow creases and highlights in the paint go. */
function off(own, t, p, n, err, cos, more) {
  const cell = Math.max(err * 4, 0.012), H = v => Math.floor(v / cell), key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512, grid = new Map(), reach = err * 1.5 + 1e-5
  for (let f = 0; f < t.length; f += 3) {
    const v = [t[f] * 3, t[f + 1] * 3, t[f + 2] * 3], lo = [0, 1, 2].map(c => H(Math.min(p[v[0] + c], p[v[1] + c], p[v[2] + c]) - reach)), hi = [0, 1, 2].map(c => H(Math.max(p[v[0] + c], p[v[1] + c], p[v[2] + c]) + reach))
    // cells of the triangle's box that its plane does not pass are left out
    const a = [0, 1, 2].map(c => p[v[1] + c] - p[v[0] + c]), b = [0, 1, 2].map(c => p[v[2] + c] - p[v[0] + c]), N = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...N) || 1, far = cell * 0.87 + reach
    for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) {
      if (Math.abs(((x + 0.5) * cell - p[v[0]]) * N[0] + ((y + 0.5) * cell - p[v[0] + 1]) * N[1] + ((z + 0.5) * cell - p[v[0] + 2]) * N[2]) / l > far) continue
      const k = key(x, y, z), g = grid.get(k); if (g) g.push(f); else grid.set(k, [f])
    }
  }
  const bad = [], seen = new Set()
  for (const c of own) {
    if (seen.has(c)) continue; seen.add(c)
    const o = c * 3, X = p[o], Y = p[o + 1], Z = p[o + 2], nx = n[o], ny = n[o + 1], nz = n[o + 2]; let best = -Infinity
    for (const f of grid.get(key(H(X), H(Y), H(Z))) ?? []) {
      const A = t[f] * 3, B = t[f + 1] * 3, C = t[f + 2] * 3
      const ux = p[B] - p[A], uy = p[B + 1] - p[A + 1], uz = p[B + 2] - p[A + 2], vx = p[C] - p[A], vy = p[C + 1] - p[A + 1], vz = p[C + 2] - p[A + 2], wx = X - p[A], wy = Y - p[A + 1], wz = Z - p[A + 2]
      const uu = ux * ux + uy * uy + uz * uz, uv = ux * vx + uy * vy + uz * vz, vv = vx * vx + vy * vy + vz * vz, wu = wx * ux + wy * uy + wz * uz, wv = wx * vx + wy * vy + wz * vz, D = uu * vv - uv * uv; if (D <= 0) continue
      let s = (vv * wu - uv * wv) / D, r = (uu * wv - uv * wu) / D
      if (s < 0) { s = 0; r = wv / vv } else if (r < 0) { r = 0; s = wu / uu } else if (s + r > 1) { s = (vv - uv + wu - wv) / (uu + vv - 2 * uv); r = 1 - s } // nearest edge
      s = Math.min(1, Math.max(0, s)); r = Math.min(1 - s, Math.max(0, r))
      const dx = wx - s * ux - r * vx, dy = wy - s * uy - r * vy, dz = wz - s * uz - r * vz; if (dx * dx + dy * dy + dz * dz > reach * reach) continue
      const q = 1 - s - r, mx = q * n[A] + s * n[B] + r * n[C], my = q * n[A + 1] + s * n[B + 1] + r * n[C + 1], mz = q * n[A + 2] + s * n[B + 2] + r * n[C + 2], dot = (mx * nx + my * ny + mz * nz) / (Math.hypot(mx, my, mz) * Math.hypot(nx, ny, nz) || 1)
      let d = dot - cos[c]
      for (const [v, w, most] of more) for (let k = 0; k < w; k++) { const far = 1 - Math.abs(q * v[t[f] * w + k] + s * v[t[f + 1] * w + k] + r * v[t[f + 2] * w + k] - v[c * w + k]) / most[k]; if (far < d) d = far }
      if (d > best) best = d
    }
    if (best < 0) bad.push([best, c])
  }
  return bad.sort((a, b) => a[0] - b[0])
}
/** How far shading may turn, in degrees, by the radius of the connected piece in metres: 3 on panels, where the eye follows a highlight, 35 on bolts and clips. */
const turn = r => r > 0.2 ? 3 : r > 0.08 ? 10 : 35, ROUNDS = 14
/** For each corner of `own`, the cosine of the turn allowed: pieces are told apart by the places their triangles share. */
function limits(own, p, count) {
  const at = new Map(), up = [], who = new Int32Array(count).fill(-1), root = k => { while (up[k] !== k) k = up[k] = up[up[k]]; return k }
  for (const c of own) if (who[c] < 0) { const k = `${p[c * 3]},${p[c * 3 + 1]},${p[c * 3 + 2]}`; let w = at.get(k); if (w === undefined) { at.set(k, w = up.length); up.push(w) } who[c] = w }
  for (let f = 0; f < own.length; f += 3) { const a = root(who[own[f]]); up[root(who[own[f + 1]])] = a; up[root(who[own[f + 2]])] = a }
  const box = new Map(), cos = new Float32Array(count)
  for (const c of own) { const r = root(who[c]); let b = box.get(r); if (!b) box.set(r, b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]); for (let a = 0; a < 3; a++) { const v = p[c * 3 + a]; if (v < b[a]) b[a] = v; if (v > b[a + 3]) b[a + 3] = v } }
  for (const [r, b] of box) box.set(r, Math.cos(turn(Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) / 2) * Math.PI / 180))
  for (const c of own) cos[c] = box.get(root(who[c])); return cos
}
/** One small copy of a shape: at most `mm` off, and less for small parts. Never empty. Each group is thinned by itself. */
function thin(g, mm) {
  const p = g.attributes.position.array, q = Float32Array.from(p, v => Math.round(v * GRID) / GRID), count = p.length / 3
  const n = Float32Array.from(g.attributes.normal?.array ?? new Float32Array(p.length)), idx = g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({ length: count }, (_, k) => k)
  // corners that will be stored as one are one from here on; apart, they would look like the edge of a surface and stay
  const cols = Object.entries(g.attributes).filter(([, a]) => !a.isInterleavedBufferAttribute).map(([k, a]) => [k === 'position' ? q : a.array, a.itemSize, k === 'position' ? GRID : k === 'normal' ? 4096 : /^uv/.test(k) ? UV : TINT]), one = new Map(), same = new Int32Array(count).fill(-1)
  for (let j = 0; j < idx.length; j++) { const c = idx[j]; if (same[c] < 0) { let key = ''; for (const [a, w, m] of cols) for (let k = 0; k < w; k++) { const v = Math.round(a[c * w + k] * m); key += String.fromCharCode(v & 65535, (v >>> 16) & 65535) } const f = one.get(key); if (f === undefined) one.set(key, c); same[c] = f ?? c } idx[j] = same[c] }
  if (!g.boundingSphere) g.computeBoundingSphere()
  const err = Math.min(mm / 1000, g.boundingSphere.radius * 0.05), w = err / (S.getScale(q, 3) || 1) / 0.1
  // `runs`: lengths of the pieces a shape was merged from, one after another (engine/bolton/shapes.ts)
  let at = 0; const old = g.userData.runs, runs = old && [], parts = g.groups.length ? g.groups : old ? old.map(count => ({ start: (at += count) - count, count })) : [{ start: 0, count: idx.length }], out = [], groups = []
  for (const r of parts) {
    const own = idx.slice(r.start, Math.min(idx.length, r.start + r.count)); let o = own
    if (own.length % 3 === 0 && own.length > 36) {
      // a lens may keep the distance to its edge at each corner, a panel its tint: 1% of the range, for colours 5%, for places on a texture 2% of its width at most
      const more = Object.entries(g.attributes).filter(([k, a]) => !['position', 'normal'].includes(k) && !a.isInterleavedBufferAttribute).map(([k, a]) => { const w = a.itemSize, lo = Array(w).fill(Infinity), hi = Array(w).fill(-Infinity); for (const c of own) for (let j = 0; j < w; j++) { const v = a.array[c * w + j]; if (v < lo[j]) lo[j] = v; if (v > hi[j]) hi[j] = v } return [a.array, w, lo.map((l, j) => /^uv/.test(k) ? 0.02 : Math.max(1e-9, (hi[j] - l) * (k === 'color' ? 0.05 : 0.01)))] })
      const cos = limits(own, q, count), lock = new Uint8Array(count)
      for (let k = 1; k <= ROUNDS; k++) {
        const t = S.simplifyWithAttributes(own, q, 3, n, 3, [w, w, w], lock, 0, err, ['ErrorAbsolute', 'Permissive', 'Prune'])[0]; if (!t.length) break
        const bad = g.attributes.normal ? off(own, t, q, n, err, cos, more) : []; if (process.env.TALK && own.length > 60000) console.log('   ', own.length / 3, 'round', k, '->', t.length / 3, 'off', bad.length)
        o = t.length < own.length ? t : own; if (!bad.length) break
        // hold the worst corner of each neighbourhood, a smaller one every round: holding all that are off would keep nearly everything
        const near = Math.max(0.002, 0.04 / 1.4 ** (k - 1)), held = new Set()
        for (const [, c] of bad) { const h = [0, 1, 2].map(a => Math.floor(q[c * 3 + a] / near)).join(); if (!held.has(h)) { held.add(h); lock[c] = 1 } }
      }
    }
    if (g.groups.length) groups.push({ ...r, start: out.length, count: o.length }); runs?.push(o.length); for (const x of o) out.push(x)
  }
  return { index: Uint32Array.from(out), groups, runs }
}

export function encode(value, { mm = 0 } = {}) {
  const blobs = [], data = [], geos = [], seen = new Map(), arrays = new Map(); let at = 0
  const put = (u8, info) => { blobs.push({ ...info, o: at, l: u8.byteLength }); data.push(u8); at += u8.byteLength; const pad = -at & 3; if (pad) { data.push(new Uint8Array(pad)); at += pad } return blobs.length - 1 }
  const table = (u8, n, stride) => E.encodeVertexBufferLevel(u8, n, stride, 3, 1)
  /** Any typed array, bit for bit. */
  const exact = (a, width = 1) => {
    let r = arrays.get(a); if (r !== undefined) return r
    // numbers that all lie on the grid are stored as whole numbers, one column for each of x, y and z if that is smaller
    if (a instanceof Float32Array && a.length >= 64 && a.every(x => Math.abs(x) < 16384 && Number.isInteger(x * GRID) && !Object.is(x, -0))) {
      const v = Int32Array.from(a, x => x * GRID), ways = [4, ...(a.length % 3 ? [] : [12])].map(s => [table(bytes(v), v.length * 4 / s, s), s]).sort((p, q) => gzipSync(p[0]).length - gzipSync(q[0]).length)
      r = put(ways[0][0], { k: 'g', q: GRID, n: v.length * 4 / ways[0][1], s: ways[0][1] }); arrays.set(a, r); return r
    }
    const u = bytes(a), size = a.BYTES_PER_ELEMENT * width, stride = size % 4 ? 4 : size, whole = stride <= 256 && u.length % stride === 0 && u.length >= 64
    r = put(whole ? table(u, u.length / stride, stride) : u, { t: a.constructor.name, k: whole ? 'v' : 'r', n: u.length / (whole ? stride : 1), s: whole ? stride : 1 }); arrays.set(a, r); return r
  }
  function geometry(g, fixed = false) {
    if (seen.has(g)) return seen.get(g)
    const id = geos.length; seen.set(g, id); geos.push(null)
    if (!g.boundingSphere) g.computeBoundingSphere()
    const names = Object.keys(g.attributes), pos = g.attributes.position, morphs = Object.keys(g.morphAttributes)
    let kept = g.userData
    const plain = !fixed && !g.userData.fixed && pos?.array instanceof Float32Array && pos.itemSize === 3 && names.every(k => !g.attributes[k].isInterleavedBufferAttribute)
      // a second place for every corner is stored like the first; anything else that moves stays as it is
      && (!morphs.length || !g.morphTargetsRelative && morphs.every(k => /^(position|normal)$/.test(k) && g.morphAttributes[k].every(x => x.array instanceof Float32Array && x.itemSize === 3 && x.count === pos.count)))
    const out = { a: {}, i: null, sphere: [...g.boundingSphere.center.toArray(), g.boundingSphere.radius], groups: g.groups, data: null, relative: g.morphTargetsRelative, m: {} }
    if (!plain) {
      for (const k of names) out.a[k] = { b: exact(g.attributes[k].array, g.attributes[k].itemSize), s: g.attributes[k].itemSize, n: g.attributes[k].normalized }
      if (g.index) out.i = exact(g.index.array); for (const k of morphs) out.m[k] = g.morphAttributes[k].map(x => ({ b: exact(x.array, x.itemSize), s: x.itemSize, n: x.normalized }))
    } else {
      const N = pos.count, small = mm && !morphs.length ? thin(g, mm) : null, from = small?.index ?? (g.index ? g.index.array : null), columns = []
      if (small) { out.groups = small.groups; if (small.runs) kept = { ...kept, runs: small.runs } }
      for (const [k, x, m] of [...names.map(k => [k, g.attributes[k]]), ...morphs.flatMap(k => g.morphAttributes[k].map((x, m) => [k, x, m]))]) {
        const a = x.array, s = x.itemSize; let v, info
        if (k === 'position') { v = new Int32Array(N * 3); for (let i = 0; i < v.length; i++) v[i] = Math.round(a[i] * GRID); info = { k: 'g', q: GRID } }
        else if (k === 'normal' && s === 3 && a instanceof Float32Array) { const f = new Float32Array(N * 4), none = []
          for (let i = 0; i < N; i++) { const l = Math.hypot(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]); if (l < 1e-6) none.push(i); for (let c = 0; c < 3; c++) f[i * 4 + c] = l < 1e-6 ? 0 : a[i * 3 + c] / l }
          const o = E.encodeFilterOct(f, N, 8, BITS); v = new Int32Array(o.slice().buffer); for (const i of none) v[i * 2] = v[i * 2 + 1] = 0; info = { k: 'o' } }
        else if (/^uv/.test(k) && a instanceof Float32Array) { v = Int32Array.from(a, c => Math.round(c * UV)); info = { k: 'g', q: UV } }
        else if (k === 'color' && a instanceof Float32Array && a.every(c => Math.abs(c) < 64)) { v = Int32Array.from(a, c => Math.round(c * TINT)); info = { k: 'g', q: TINT } }
        else { const size = s * a.BYTES_PER_ELEMENT; if (size % 4) { const w = new a.constructor(N * Math.ceil(size / 4) * 4 / a.BYTES_PER_ELEMENT), step = w.length / N; for (let i = 0; i < N; i++) for (let c = 0; c < s; c++) w[i * step + c] = a[i * s + c]; v = new Int32Array(w.buffer); info = { k: 'x', t: a.constructor.name, pad: step } } else { v = new Int32Array(a.slice(0, N * s).buffer); info = { k: 'x', t: a.constructor.name, pad: s } } }
        columns.push([k, v, v.length / N, { ...info, s, n: x.normalized }, m])
      }
      // join corners that are the same in every column, numbering them in the order the triangles use them
      const map = new Int32Array(N).fill(-1), M = new Map(), first = [], count = from ? from.length : N, idx = new Uint32Array(count)
      for (let j = 0; j < count; j++) {
        const i = from ? from[j] : j; let r = map[i]
        if (r < 0) { let key = ''; for (const [, v, w] of columns) for (let c = 0; c < w; c++) key += String.fromCharCode(v[i * w + c] & 65535, (v[i * w + c] >>> 16) & 65535); r = M.get(key); if (r === undefined) { M.set(key, r = first.length); first.push(i) } map[i] = r }
        idx[j] = r
      }
      const n = first.length
      for (const [k, v, w, info, m] of columns) { const o = new Int32Array(n * w); for (let j = 0; j < n; j++) for (let c = 0; c < w; c++) o[j * w + c] = v[first[j] * w + c]; const { s, n: norm, ...rest } = info; if (rest.k === 'o') { const zero = []; for (let j = 0; j < n; j++) if (!o[j * 2] && !o[j * 2 + 1]) zero.push(j); if (zero.length) rest.zero = zero } // a corner without a normal stays without one
        const ref = { b: put(n ? table(bytes(o), n, w * 4) : new Uint8Array(0), { ...rest, n, s: w * 4 }), s, n: norm }; if (m === undefined) out.a[k] = ref; else (out.m[k] ??= [])[m] = ref }
      out.i = put(count ? (count % 3 ? E.encodeIndexSequence(bytes(idx), count, 4) : E.encodeIndexBuffer(bytes(idx), count, 4)) : new Uint8Array(0), { k: count % 3 ? 'q' : 'i', n: count, s: n < 65536 ? 2 : 4 })
    }
    out.data = tree(kept); geos[id] = out; return id
  }
  /** Pixels in the phone set are averaged two by two. */
  const halve = ({ d, w, h }) => {
    const half = d instanceof Uint16Array, get = half ? DataUtils.fromHalfFloat : x => x, put = half ? DataUtils.toHalfFloat : Math.round, W = w / 2, H = h / 2, o = new d.constructor(W * H * 4)
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) for (let c = 0; c < 4; c++) { let t = 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) t += get(d[((2 * j + b) * w + 2 * i + a) * 4 + c]); o[(j * W + i) * 4 + c] = put(t / 4) }
    return { d: o, w: W, h: H }
  }
  function tree(v) {
    if (v === undefined) return { $: 'u' }
    if (typeof v === 'number') return Number.isFinite(v) && !Object.is(v, -0) ? v : { $: 'n', v: Object.is(v, -0) ? '-0' : String(v) }
    if (v === null || typeof v === 'string' || typeof v === 'boolean') return v
    if (v.isBufferGeometry) return { $: 'g', v: geometry(v) }
    if (Array.isArray(v)) return Array.from(v, tree)
    if (isMesh(v)) { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(v.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(v.n, 3)); g.setIndex(v.i.length ? v.i : [0, 0, 0].slice(0, 0)); return { $: 'm', v: geometry(g) } }
    if (ArrayBuffer.isView(v)) return { $: 'a', v: exact(v) }
    if (typeof v !== 'object' || Object.getPrototypeOf(v) !== Object.prototype) throw new Error(`a builder may not return a ${v.constructor?.name ?? typeof v}`)
    if ('$' in v) throw new Error('a builder may not use the key $')
    if (mm && ArrayBuffer.isView(v.d) && v.w >= 256 && v.h >= 256 && v.d.length === v.w * v.h * 4) v = halve(v)
    // a list beside a shape with a whole number of entries for each of its corners is taken to go by corner number
    const lists = Object.values(v).filter(x => (ArrayBuffer.isView(x) || Array.isArray(x)) && x.length > 8).map(x => x.length)
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x?.isBufferGeometry ? { $: 'g', v: geometry(x, lists.some(n => n % x.attributes.position?.count === 0)) } : tree(x)]))
  }
  const t = tree(value); let head = Buffer.from(JSON.stringify({ f: FORMAT, t, geos, blobs })); if (head.length % 4) head = Buffer.concat([head, Buffer.alloc(4 - head.length % 4, 32)])
  const len = Buffer.alloc(4); len.writeUInt32LE(head.length); return gzipSync(Buffer.concat([len, head, ...data]), { level: 9 })
}
