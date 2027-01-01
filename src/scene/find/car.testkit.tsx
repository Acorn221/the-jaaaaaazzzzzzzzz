import { createRoot, events, extend, flushSync } from '@react-three/fiber'
import * as THREE from 'three'
import { vi } from 'vitest'

/** The whole car, built in Node with a stand-in for the graphics card, so that tests can look at the real meshes and what lies round them. */
export async function buildCar() {
  // everything a 2D canvas can be asked for, without drawing anything
  const ink = (canvas: unknown): unknown => new Proxy({ canvas } as Record<string, unknown>, {
    get: (t, k: string) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : /ImageData$/.test(k) ? (a: number, b: number, c?: number, d?: number) => { const w = c ?? a, h = d ?? b; return { width: w, height: h, data: new Uint8ClampedArray((w || 1) * (h || 1) * 4) } } : /Gradient$|Pattern$/.test(k) ? () => ({ addColorStop() {}, setTransform() {} }) : () => undefined,
    set: (t, k: string, v) => { t[k] = v; return true },
  })
  const canvas = () => { const c: Record<string, unknown> = { width: 1200, height: 800, style: {}, addEventListener() {}, removeEventListener() {}, setAttribute() {}, toDataURL: () => '' }; const x = ink(c); c.getContext = () => x; return c }
  vi.stubGlobal('document', { createElement: canvas, createElementNS: canvas, baseURI: 'http://x/', hidden: false, addEventListener() {}, removeEventListener() {}, documentElement: { style: {} } })
  vi.stubGlobal('requestAnimationFrame', (f: (t: number) => void) => setTimeout(() => f(performance.now()), 0)); vi.stubGlobal('cancelAnimationFrame', clearTimeout)
  vi.doMock('@react-three/drei', async real => ({ ...(await real<object>()), Html: () => null })) // name tags need a page
  const { Car } = await import('../../App'), { useUI } = await import('../../store'), { useStage } = await import('../../perf/stage'), { building } = await import('../../perf/build')
  await Promise.all([import('../Interior'), import('../Engine'), import('../Gearbox'), import('../frame/Frame')]) // fetched late by the page
  extend(THREE as never)
  vi.stubGlobal('window', { addEventListener() {}, removeEventListener() {}, innerWidth: 1200, innerHeight: 800, devicePixelRatio: 1, setTimeout, clearTimeout }) // after the imports: with a window there, some libraries take this for a browser
  const el = canvas() as unknown as HTMLCanvasElement
  const gl = { domElement: el, render() {}, setPixelRatio() {}, getPixelRatio: () => 1, setSize() {}, shadowMap: {}, xr: { addEventListener() {}, removeEventListener() {}, enabled: false }, capabilities: { getMaxAnisotropy: () => 8, isWebGL2: true, maxTextureSize: 8192 }, info: { render: {}, memory: {}, programs: [] }, extensions: { has: () => true, get: () => ({}) }, getContext: () => ({}), getRenderTarget: () => null, setRenderTarget() {}, compile() {}, compileAsync: async () => {}, dispose() {}, forceContextLoss() {}, renderLists: { dispose() {} } }
  const root = createRoot(el); await root.configure({ gl: gl as never, size: { width: 1200, height: 800, top: 0, left: 0 }, frameloop: 'never', shadows: false, events })
  let store!: ReturnType<typeof root.render>; flushSync(() => { store = root.render(<Car />) })
  const rest = async (ms = 0) => { await new Promise(r => setTimeout(r, ms)) }, step = () => store.getState().advance(performance.now() / 1000)
  /** Waits until every shape asked for is there and React has nothing left to add. */
  const still = async () => { let n = -1, calm = 0; for (let i = 0; i < 3000 && calm < 8; i++) { await rest(25); step(); let k = 0; store.getState().scene.traverse(() => { k++ }); calm = k === n && !building() ? calm + 1 : 0; n = k } }
  await still(); useStage.setState({ at: 5 }); await still()
  const scene = store.getState().scene
  /** A real click at a place of the 1200 by 800 picture, through the app's own click code. Returns the ray it went along. */
  const click = async (at: number[], look: number[], x: number, y: number) => {
    const { drawn } = await import('./pick'), s = store.getState(), e = { offsetX: x, offsetY: y, pointerId: 1, target: el, button: 0 }
    if (!s.events.filter) s.setEvents({ filter: hits => drawn(hits) })
    s.camera.position.set(at[0], at[1], at[2]); s.camera.lookAt(look[0], look[1], look[2]); (s.camera as THREE.PerspectiveCamera).fov = 40; s.camera.updateProjectionMatrix(); s.camera.updateMatrixWorld(true)
    for (const k of ['onPointerDown', 'onPointerUp', 'onClick'] as const) s.events.handlers![k](e as never)
    const ray = s.raycaster.ray.clone(); s.camera.position.set(0, 60, 0); return ray // away again, or the mirrors would try to draw
  }
  return { scene, car: scene.children.find(c => c.children.length > 1) as THREE.Object3D, ui: useUI, still, step, click }
}
