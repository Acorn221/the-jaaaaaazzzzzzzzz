/* A stand-in for the page, so that component files can be loaded in Node. Canvases accept every call and draw nothing. While a
   shape is being made (`strict`) any use of the page is an error: a shape worked out from an empty canvas would be wrong. */
let strict = false
export const watch = async f => { strict = true; try { return await f() } finally { strict = false } }
const anything = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k === 'width' ? 0 : anything(), apply: () => anything(), set: () => true })
const image = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, w * h * 4)) })
const context = canvas => new Proxy({}, { get: (_, k) => k === 'canvas' ? canvas : k === 'getImageData' ? (_x, _y, w, h) => image(w, h) : k === 'createImageData' ? (w, h) => image(w, h ?? 1) : k === 'measureText' ? s => ({ width: String(s).length * 8 }) : () => anything(), set: () => true })
const element = () => { const e = { width: 300, height: 150, style: {}, getContext: () => context(e), addEventListener() {}, removeEventListener() {}, appendChild() {}, setAttribute() {}, toDataURL: () => '' }; return e }
export function install() {
  if (globalThis.document) return
  const guard = f => (...a) => { if (strict) throw new Error('a shape may not use the page: keep canvases and textures out of its function'); return f(...a) }
  globalThis.document = { createElement: guard(element), createElementNS: guard(element), addEventListener() {}, removeEventListener() {}, baseURI: 'http://localhost/', documentElement: element(), body: element(), head: element() }
}
export const remove = () => { delete globalThis.document }
