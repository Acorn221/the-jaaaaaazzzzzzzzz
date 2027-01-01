/* The pixels of the lamps' surface patterns. They need nothing from the body panels, so they are worked out on another thread
   (perf/builders.ts) while the panels are; index.tsx makes the textures. */

/** Sizes the patterns share with the shapes, checked against geo.ts in maps.test.ts: the two front reflectors, the rear bowls and
    half the height of the window they sit in, the height of its middle, and the depth that 1 stands for in `tailMaps`. */
export const SIZE = { main: 0.085, turn: 0.032, cup: 0.0397, half: 0.0418, mid: 0.8866, deep: 0.05 }
/** Mirror part of each bowl as a share of its radius, and its focal length (for the cups, also as a share). */
export const BOWL = { main: { r: 1, F: 0.022, flute: 0.0145 }, turn: { r: 0.94, F: 0.022 }, cup: { r: 0.85, F: 0.5 } }
export interface Pixels { d: Uint8Array<ArrayBuffer> | Int16Array<ArrayBuffer>; w: number; h: number }
/** The bowls are sent as slopes, up and across, in whole steps of 1 / SLOPE: these change evenly, so they pack to a tenth of the size of
    finished normals. index.tsx turns them into normals. */
export const SLOPE = 4096
const data = (d: Pixels['d'], w: number, h: number): Pixels => ({ d, w, h })
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** Repeatable noise, 0 to 1, so that no two facets catch the same light. */
const hash = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7 + 7.3) * 43758.5453; return v - Math.floor(v) }
/**
 * Object-space normals for a bowl: upright convex flutes `flute` wide, each swelling and leaning a little differently up its
 * length, so the bowl breaks up what it reflects into long streaks. Sixteen bits, because eight show as bands in a mirror.
 */
export function bowlNormals(R: number, F: number, flute: number, size: number, wild = 1, deep = 1.1) {
  const d = new Int16Array(size * size * 2), wrap = (v: number) => ((v % 1) + 1) % 1
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const z = ((i + 0.5) / size - 0.5) * 2 * R, y = ((j + 0.5) / size - 0.5) * 2 * R, k = (j * size + i) * 2, c = Math.floor(z / flute), q = y / flute
    const lean = wild * 0.42 * Math.sin(q * 1.25 + hash(c, 1) * 2.2) + wild * 0.2 * Math.sin(q * 2.9 + hash(c, 2) * 6.3), nz = -z / (2 * F) + (wrap(z / flute) - 0.5) * deep + (hash(c, 3) - 0.5) * 0.3 * wild + wild * 0.12 * Math.sin(q * 1.7 + hash(c, 4) * 6.3), ny = -y / (2 * F) + lean
    d[k] = Math.round(ny * SLOPE); d[k + 1] = Math.round(nz * SLOPE)
  }
  return data(d, size, size)
}
/**
 * Object-space normals for the main reflector (PHOTO, six lamps): a plain mirror across the middle and towards the grille, which shows
 * one large upside-down picture of the road and sky; upright facets, broad and shallow, only above and below, strongest on the outer side. Above, one fine ripple without steps stands in for them (EST), so that what it mirrors breaks up into upright streaks as in the photos.
 */
export function mainNormals(R: number, F: number, flute: number, size: number) {
  const d = new Int16Array(size * size * 2)
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const z = ((i + 0.5) / size - 0.5) * 2 * R, y = ((j + 0.5) / size - 0.5) * 2 * R, k = (j * size + i) * 2, up = y > 0, at = z + 0.12 * Math.abs(y), c = Math.floor(at / flute), t = at / flute - c, wave = (w: number) => Math.sin((at / w) * Math.PI * 2)
    const on = ss(0.016, 0.03, Math.abs(y)) * lerp(0.12, 1, ss(-0.03, 0.045, z)), bend = (t - 0.5) * ss(0, 0.07, t) * ss(1, 0.93, t)
    const nz = -z / (2 * F) + on * (up ? 0.13 * wave(0.0068) + 0.05 * wave(0.0113) : bend * 0.42 + (hash(c, 3) - 0.5) * 0.16), ny = -y / (2 * F) + on * (up ? 0.12 * wave(0.0036) * (0.65 + 0.35 * wave(0.0197)) + 0.05 * wave(0.0151) : (hash(c, 6) - 0.5) * 0.3)
    d[k] = Math.round(ny * SLOPE); d[k + 1] = Math.round(nz * SLOPE)
  }
  return data(d, size, size)
}
/** A deep bowl shades itself: `floor` is how bright its bottom stays. */
export function bowlShade(floor: number, size = 64) {
  const d = new Uint8Array(size * size * 4)
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const q = 255 * lerp(floor, 1, ss(0.1, 0.95, Math.hypot(i + 0.5 - size / 2, j + 0.5 - size / 2) / (size / 2))); d.set([q, q, q, 255], (j * size + i) * 4) }
  return data(d, size, size)
}
/** How the lit reflector glows: brightest round the bulb and down the flutes. EST. */
export function bowlGlow(R: number, flute: number, size: number) {
  const d = new Uint8Array(size * size * 4)
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const z = ((i + 0.5) / size - 0.5) * 2 * R, y = ((j + 0.5) / size - 0.5) * 2 * R, r = Math.hypot(y, z) / R, f = Math.abs((((z / flute) % 1) + 1) % 1 - 0.5) * 2, q = 255 * clamp((0.12 + 0.88 * Math.exp(-r * r * 3.5)) * (0.86 + 0.14 * f * f))
    d.set([q, q, q, 255], (j * size + i) * 4)
  }
  return data(d, size, size)
}


/** Side of the square covered by `chamberMaps`, centred on the main reflector. */
export const CHAMBER = { w: 0.36 }
/**
 * The bright chamber outboard of the main reflector (PHOTO, a 2008 SE and two more): one satin silver surface with two soft steps that
 * follow the bowl and a level ledge at its middle; below the ledge it faces the road, so it is darker, with one soft fold. Angles are EST.
 */
export function chamberMaps(R: number) {
  const N = 512, col = new Uint8Array(N * N * 4), nor = new Uint8Array(N * N * 4), bump = (v: number, w: number) => Math.exp(-((v / w) ** 2))
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const z = ((i + 0.5) / N - 0.5) * CHAMBER.w, y = ((j + 0.5) / N - 0.5) * CHAMBER.w, r = Math.hypot(y, z) || 1, d = r - R, k = (j * N + i) * 4, high = ss(0.014, 0.02, y), low = ss(0.001, -0.004, y), ledge = (1 - high) * (1 - low)
    const step = high * (0.34 * bump(d - 0.022, 0.0028) + 0.26 * bump(d - 0.037, 0.0028)), roll = high * 0.1 * Math.sin(d * 55)
    const fold = low * (0.4 * bump(z - 0.118, 0.004) - 0.3 * bump(z - 0.128, 0.004)), u = (z / r) * (step + roll) + fold, v = (y / r) * (step + roll) + high * 0.1 + ledge * 0.6 - low * 0.16
    const c = lerp(lerp(0.88, 0.8, ss(0.02, 0.07, d)), 0.5, low) * (1 - 0.3 * bump(y + 0.0035, 0.0022)) * (1 - 0.12 * high * bump(d - 0.0255, 0.002)) + ledge * 0.12
    const l = Math.hypot(u, v, 1), q = 255 * clamp(c); nor.set([(u / l + 1) * 127.5, (v / l + 1) * 127.5, (1 / l + 1) * 127.5, 255], k); col.set([q * 0.97, q * 0.99, q, 255], k)
  }
  return { map: data(col, N, N), normalMap: data(nor, N, N) }
}

/** Area covered by the tail reflector maps, in metres from the middle of the window's inner edge: outwards and up. */
export const TAIL = { u0: -0.09, w: 0.4, v0: -0.18, h: 0.4 }
/**
 * What lies behind the red lens (PHOTO, one lamp of each side): a round bowl above the window, a flat reflex strip under it with a
 * fluted bowl below that, and level steps out to the edge. `facets`: tilt outwards and up, how well it reflects, depth. `parts`: light
 * from the tail and brake lamp, light from the rear fog lamp, reflex strip, fine lines inside the lens. Depths, tilts and the spread of
 * the light are EST, and so is the fog lamp's place in the lower bowl: the bulb lists give a bulb of its own but not where it sits.
 */
/** Where the lower bowl catches the light: place, half size, strength (PHOTO: a few uneven patches, different on every car and from every side). */
const GLINTS = [[0.044, -0.026, 0.007, 0.011, 0.7], [0.061, -0.03, 0.006, 0.008, 0.95], [0.086, -0.029, 0.014, 0.0045, 0.8], [0.108, -0.022, 0.004, 0.009, 0.4], [0.026, -0.012, 0.002, 0.016, 0.4]]
/** Slow change from place to place, -1 to 1. */
const drift = (u: number, v: number) => (Math.sin(u * 61 + v * 23 + 1.1) + Math.sin(v * 83 - u * 37 + 0.4) + Math.sin(u * 29 + v * 47 + 2.6)) / 3
export function tailMaps(half: number) {
  const W = 512, H = 1024, facets = new Uint8Array(W * H * 4), parts = new Uint8Array(W * H * 4), S = 0.0072, saw = (v: number, p: number) => v / p - Math.floor(v / p)
  const up = { u: 0.134, v: half + 0.057, a: 0.073, b: 0.062 }, low = { u: 0.072, v: -half - 0.05 }, strip = -half - 0.026, wall = 0.15
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = TAIL.u0 + (TAIL.w * (i + 0.5)) / W, v = TAIL.v0 + (TAIL.h * (j + 0.5)) / H, k = (j * W + i) * 4, U = (u - up.u) / up.a, Y = (v - up.v) / up.b, e = Math.hypot(U, Y)
    let a = 0, b = 0, c = 0, d = 0.012, tail = 0.03, fog = 0, flex = 0
    if (v > half - 0.01 && e < 1) { // upper bowl
      const r = Math.hypot(u - up.u, v - up.v), t = saw(v, S); a = -U * 0.9; b = -Y * 0.95 + (t - 0.5) * 0.1; d = lerp(0.038, 0.011, e * e)
      c = (0.3 + 0.09 * drift(u * 1.6, v * 1.6)) * lerp(0.93, 1, ss(0, 0.14, t)) * lerp(0.35, 1, ss(0.009, 0.014, r)) // darker where the bulb comes through
      if (Math.abs(u - up.u) < 0.006 && v - up.v > 0.012 && v - up.v < 0.036) { c = 0.42; b = 0.2 }
      if (e > 0.975) { c = saw(Math.atan2(Y, U), 0.07) < 0.6 ? 0.55 : 0.32; b = 0.3 }
      tail = 0.32 + 0.24 * (1 - Math.abs(2 * t - 1)) + 1.5 * Math.exp(-((r / 0.017) ** 2)) + 0.45 * Math.exp(-((r / 0.036) ** 2))
    } else if (v < -half && v > strip && u < wall) { flex = 0.75 + 0.25 * (hash(Math.floor(u / 0.0016), Math.floor(v / 0.0016)) > 0.5 ? 1 : 0); if (u > 0.07) flex = Math.min(1, flex * 1.3); d = 0.003; tail = 0.05; fog = 0.16 }
    else if (v < strip && u < wall) { // lower bowl: upright flutes, and a floor in blocks
      const p = 0.0125, t = saw(u, p), y = v - low.v, r = Math.hypot((u - low.u) / 0.055, y / 0.03); let hit = 0
      for (const [gu, gv, w, h, q] of GLINTS) hit = Math.max(hit, q * ss(w + 0.0025, w - 0.001, Math.abs(u - gu + y * 0.12)) * ss(h + 0.003, h - 0.001, Math.abs(y - gv)))
      a = -(u - low.u) / 0.09 + (t - 0.5) * 0.25; b = lerp(-y / 0.05, 0.4, hit); d = lerp(0.03, 0.013, clamp(r * r))
      c = (0.27 + 0.07 * drift(u * 2, v * 2) + hit * 0.75) * lerp(0.85, 1, ss(0, 0.12, t)) * lerp(1, 0.7, ss(0.75, 1.15, Math.abs(u - low.u) / 0.075)); tail = 0.05
      fog = 0.22 + 0.25 * (1 - Math.abs(2 * t - 1)) + 1.5 * Math.exp(-((r / 0.42) ** 2)) + 0.4 * Math.exp(-r * r)
    } else { // steps: a broad face and a narrow riser, in lengths that lean a little differently
      const n = Math.floor(v / S), t = saw(v, S), face = t < 0.84, near = Math.exp(-((Math.max(0, e - 1) / 0.45) ** 2)), by = v > 0 ? near : 0.1, zone = drift(u, v)
      const from = v > 0 ? e - 1.05 - 0.25 * hash(n, 4) : (u - wall) / 0.09 - 0.05 - 0.2 * hash(n, 4), long = 0.25 + 0.3 * hash(n, 6) // a few steps catch the light, close to a bowl
      const spark = (hash(Math.floor(n / 3), 8) > 0.45 ? 0.5 + 0.5 * hash(n, 9) : 0) * ss(-0.03, 0.03, from) * ss(long + 0.2, long - 0.15, from) * (v > 0 ? ss(-0.85, -0.6, Y) : 1) * (v > half || v < -half ? 1 : 0)
      a = 0.22 + zone * 0.12; b = 0.12 + (t - 0.4) * 0.12; c = (0.33 + 0.09 * zone + spark * 0.7) * (face ? 1 : lerp(0.97, 0.7, ss(0.1, 0.8, zone + spark))); d = 0.0075
      tail = by * (face ? 0.35 + 0.5 * t : 0.12) + 0.04; fog = v < 0 ? (face ? 0.12 + 0.2 * t : 0.05) * ss(0.24, 0.15, u) : 0
    }
    const line = 0.9 + 0.1 * ss(0.05, 0.3, Math.min(saw(v, 0.0024), 1 - saw(v, 0.0024)) * 2), q = (x: number) => Math.round(255 * clamp(x))
    facets.set([q(a / 4 + 0.5), q(b / 4 + 0.5), q(c / 1.2), q(d / SIZE.deep)], k); parts.set([q(tail / 2.3), q(fog / 2.3), q(flex), q(line)], k)
  }
  return { facets: data(facets, W, H), parts: data(parts, W, H) }
}

/** The amber bulb's colour, caught by the ribs of the indicator's bowl. PHOTO (three cars): a soft orange patch, wider than high and broken into upright streaks. Its strength is EST. */
function glint(m: Pixels, R: number, rib: number): Pixels {
  for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) {
    const k = (j * m.w + i) * 4, z = ((i + 0.5) / m.w - 0.5) * 2 * R, y = ((j + 0.5) / m.h - 0.5) * 2 * R
    const g = Math.exp(-((y / 0.0105) ** 2) - (z / 0.016) ** 2) * (0.7 + 0.3 * Math.cos((z / rib) * Math.PI * 2)); [1, 0.33, 0.08].forEach((c, q) => { m.d[k + q] = Math.round(m.d[k + q] * lerp(1, c, g)) })
  }
  return m
}
export function buildLampMaps() {
  const r1 = SIZE.main * BOWL.main.r, c = SIZE.cup * BOWL.cup.r
  return {
    main: { normalMap: mainNormals(r1, BOWL.main.F, BOWL.main.flute, 256), emissiveMap: bowlGlow(r1, BOWL.main.flute, 256), map: bowlShade(0.7) },
    turn: { normalMap: bowlNormals(SIZE.turn * BOWL.turn.r, BOWL.turn.F, 0.0075, 128, 0.25, 0.5), map: glint(bowlShade(0.5), SIZE.turn * BOWL.turn.r, 0.0075) },
    cup: { normalMap: bowlNormals(c, SIZE.cup * BOWL.cup.F, 0.0125, 128, 0, 0.4), map: bowlShade(0.4) },
    chamber: chamberMaps(SIZE.main), tail: tailMaps(SIZE.half),
  }
}
