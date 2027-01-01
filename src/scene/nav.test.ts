import { PerspectiveCamera, Vector3 } from 'three'
import { beforeEach, expect, test } from 'vitest'
import { Nav, notch } from './nav'

/* The page's pointer events, made by hand: what matters is where the camera ends up. */
let cam: PerspectiveCamera, nav: Nav, fire: (k: string, e: object) => void, spot: Vector3 | null, seat: boolean, starts: number, now: number, eaten: number, taps: number
const W = 1200, H = 800
beforeEach(() => {
  const on: Record<string, ((e: object) => void)[]> = {}, hear = { addEventListener: (k: string, f: (e: object) => void) => { (on[k] ??= []).push(f) }, removeEventListener: () => {} }
  ;(globalThis as { window?: unknown }).window = hear
  cam = new PerspectiveCamera(32, W / H, 0.03, 400); cam.position.set(4.6, 1.75, 3.7); spot = null; seat = false; starts = eaten = taps = 0; now = 1000
  nav = new Nav(cam, { hit: () => spot?.clone() ?? null, inside: () => seat, start: () => { starts++ }, ground: 0, tap: () => { taps++ } }); nav.target.set(0.08, 0.68, 0); nav.update()
  nav.connect({ ...hear, style: {}, clientHeight: H, getBoundingClientRect: () => ({ left: 0, top: 0, width: W, height: H }) } as unknown as HTMLElement)
  fire = (k, e) => on[k]?.forEach(f => f({ type: k, pointerId: 1, button: 0, timeStamp: now, deltaMode: 0, preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() { eaten++ }, ...e }))
})
const run = (s: number, fps = 60) => { for (let i = 0; i < s * fps; i++) { nav.step(1 / fps); now += 1000 / fps } }
const on = (p: Vector3) => { cam.updateMatrixWorld(); const v = p.clone().project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H] }
const wheel = (dy: number, o = {}) => { const [x, y] = spot ? on(spot) : [600, 400]; fire('wheel', { deltaY: dy, clientX: x, clientY: y, ...o }) }

test('many small scrolls move as far as one big one', () => {
  expect(20 * notch({ deltaY: 6, deltaMode: 0, ctrlKey: false })).toBeCloseTo(notch({ deltaY: 120, deltaMode: 0, ctrlKey: false }), 6)
  expect(Math.abs(notch({ deltaY: 9000, deltaMode: 0, ctrlKey: false }))).toBeLessThan(0.31)
})
test('a notch of the wheel is a glide over many pictures, not a leap', () => {
  wheel(-120); const steps: number[] = []
  for (let i = 0; i < 60; i++) { const p = cam.position.clone(); nav.step(1 / 60); steps.push(p.distanceTo(cam.position)) }
  const all = steps.reduce((x, y) => x + y); expect(all).toBeGreaterThan(0.5); expect(Math.max(...steps) / all).toBeLessThan(0.2); expect(steps.filter(s => s > 1e-4).length).toBeGreaterThan(20)
})
test('zooming keeps the thing pointed at under the pointer, and out again leads back', () => {
  spot = new Vector3(1.3, 0.35, 0.8); const was = on(spot), from = cam.position.clone()
  for (let i = 0; i < 4; i++) wheel(-120); run(2); const is = on(spot); expect(is[0]).toBeCloseTo(was[0], 1); expect(is[1]).toBeCloseTo(was[1], 1)
  expect(cam.position.distanceTo(spot)).toBeLessThan(from.distanceTo(spot) * 0.6)
  for (let i = 0; i < 4; i++) wheel(120); run(2); expect(cam.position.distanceTo(from)).toBeLessThan(0.9)
})
test('never goes through what is pointed at, nor out of sight of the car', () => {
  spot = new Vector3(1.3, 0.35, 0.8); for (let i = 0; i < 60; i++) { wheel(-300); run(0.2) } expect(cam.position.distanceTo(spot)).toBeGreaterThan(0.13)
  spot = null; for (let i = 0; i < 80; i++) { wheel(300); run(0.2) } expect(cam.position.length()).toBeLessThan(15); expect(nav.target.distanceTo(new Vector3(0, 0.65, 0))).toBeLessThan(0.3)
})
test('a tap that trembles moves nothing, and a drag does not leap when it starts', () => {
  const was = cam.position.clone(); fire('pointerdown', { clientX: 600, clientY: 400 }); fire('pointermove', { clientX: 603, clientY: 401 }); fire('pointerup', { clientX: 603, clientY: 401 }); run(0.5)
  expect(cam.position.equals(was)).toBe(true); expect(starts).toBe(0)
  fire('pointerdown', { clientX: 600, clientY: 400 }); fire('pointermove', { clientX: 606, clientY: 400 }); run(0.1); expect(cam.position.distanceTo(was)).toBeLessThan(1e-6); expect(starts).toBe(1)
})
const swipe = (fps: number) => { fire('pointerdown', { clientX: 400, clientY: 400 }); for (let i = 1; i <= 30; i++) { now += 10; fire('pointermove', { clientX: 400 + i * 8, clientY: 400 }); if (i % Math.round(100 / fps) === 0) nav.step(1 / fps) } fire('pointerup', { clientX: 640, clientY: 400 }) }
test('turning keeps the distance, glides out and comes to rest', () => {
  const r = cam.position.distanceTo(nav.target); swipe(50); const let_go = cam.position.clone(); run(0.15); expect(cam.position.distanceTo(let_go)).toBeGreaterThan(0.1)
  run(1.5); expect(cam.position.distanceTo(nav.target)).toBeCloseTo(r, 4); expect(nav.moving).toBe(false)
})
test('a slow screen and a fast one end in the same place', () => {
  swipe(100); run(2, 100); const fast = cam.position.clone(); cam.position.set(4.6, 1.75, 3.7); nav.update(); swipe(20); run(2, 20); expect(cam.position.distanceTo(fast)).toBeLessThan(0.02)
})
test('a hand that stops before it lets go leaves the view where it is', () => {
  fire('pointerdown', { clientX: 400, clientY: 400 }); for (let i = 1; i <= 20; i++) { now += 10; fire('pointermove', { clientX: 400 + i * 8, clientY: 400 }) } run(0.4); const was = cam.position.clone()
  fire('pointerup', { clientX: 560, clientY: 400 }); run(1); expect(cam.position.distanceTo(was)).toBeLessThan(0.002)
})
test('panning carries what was taken hold of along with the pointer', () => {
  spot = new Vector3(1.3, 0.35, 0.8); const [x, y] = on(spot); fire('pointerdown', { clientX: x, clientY: y, button: 2 }); fire('pointermove', { clientX: x + 6, clientY: y }); for (let i = 1; i <= 20; i++) { now += 10; fire('pointermove', { clientX: x + 6 + i * 5, clientY: y - i * 2 }); nav.step(0.01) }
  run(0.5); const p = on(spot); expect(p[0] - x).toBeCloseTo(100, 0); expect(p[1] - y).toBeCloseTo(-40, 0)
})
test('two fingers zoom by as much as they spread, and lifting one does not make the view leap', () => {
  spot = new Vector3(0.5, 0.9, 0.8); const d = cam.position.distanceTo(spot); fire('pointerdown', { clientX: 550, clientY: 400 }); fire('pointerdown', { pointerId: 2, clientX: 650, clientY: 400 })
  for (let i = 1; i <= 25; i++) { now += 10; fire('pointermove', { clientX: 550 - i * 2, clientY: 400 }); fire('pointermove', { pointerId: 2, clientX: 650 + i * 2, clientY: 400 }); nav.step(0.01) } run(0.6)
  expect(cam.position.distanceTo(spot) / d).toBeCloseTo(0.5, 1)
  const was = cam.position.clone(); fire('pointerup', { pointerId: 2, clientX: 700, clientY: 400 }); run(0.3); expect(cam.position.distanceTo(was)).toBeLessThan(1e-3)
})
test('in the seat a drag turns the head and the eye stays', () => {
  seat = true; cam.position.set(-0.01, 1.18, 0.36); nav.target.set(0.26, 1.12, 0.35); nav.update(); const was = cam.position.clone(), ahead = new Vector3(3, 1, 0.3), x = on(ahead)[0]
  swipe(50); run(1); expect(cam.position.distanceTo(was)).toBeLessThan(1e-6); expect(on(ahead)[0]).toBeGreaterThan(x + 50) // what is seen follows the hand
})
test('a knob that takes the drag stops the view at once', () => {
  fire('pointerdown', { clientX: 400, clientY: 400 }); nav.enabled = false; const was = cam.position.clone(); fire('pointermove', { clientX: 500, clientY: 400 }); nav.enabled = true; fire('pointermove', { clientX: 600, clientY: 400 }); run(0.5); expect(cam.position.equals(was)).toBe(true)
  fire('click', {}); expect([eaten, taps]).toEqual([1, 0]) // and letting go of the knob opens no card
})

test('a drag that comes back to where it began is no click, and a rolling finger is one', () => {
  fire('pointerdown', { clientX: 400, clientY: 400 }); fire('pointermove', { clientX: 460, clientY: 400 }); fire('pointermove', { clientX: 401, clientY: 400 }); fire('pointerup', { clientX: 401, clientY: 400 }); fire('click', {}); expect([eaten, taps]).toEqual([1, 0])
  run(1); const was = cam.position.clone(), o = { pointerType: 'touch' }; fire('pointerdown', { clientX: 400, clientY: 400, ...o }); fire('pointermove', { clientX: 406, clientY: 403, ...o }); fire('pointerup', { clientX: 406, clientY: 403, ...o }); fire('click', {}); run(0.5)
  expect([eaten, taps]).toEqual([1, 1]); expect(cam.position.equals(was)).toBe(true)
})
const lift = () => { fire('pointerdown', { clientX: 600, clientY: 600 }); for (let i = 1; i <= 40; i++) { now += 10; fire('pointermove', { clientX: 600, clientY: 600 - i * 8 }); nav.step(0.01) } fire('pointerup', { clientX: 600, clientY: 280 }); run(1) }
test('a drag from above stops at the floor, and the next one goes underneath', () => { lift(); expect(cam.position.y).toBeCloseTo(0.05, 2); lift(); expect(cam.position.y).toBeLessThan(-1) })
test('the fastest flick does not send the car spinning', () => {
  fire('pointerdown', { clientX: 100, clientY: 400 }); for (let i = 1; i <= 8; i++) { now += 10; fire('pointermove', { clientX: 100 + i * 100, clientY: 400 }) } run(0.2); const at = () => Math.atan2(cam.position.x, cam.position.z), was = at()
  now = now - 200; fire('pointerup', { clientX: 900, clientY: 400 }); run(0.01); run(2); let d = Math.abs(at() - was); if (d > Math.PI) d = 2 * Math.PI - d; expect(d).toBeGreaterThan(0.2); expect(d).toBeLessThan(1.3)
})
test('zooming out of the cabin ends with the car in the middle, in the usual lens, and turns round it', () => {
  seat = true; cam.fov = 62; cam.updateProjectionMatrix(); cam.position.set(-0.01, 1.18, 0.36); nav.target.set(0.26, 1.12, 0.35); nav.update()
  for (let i = 0; i < 26; i++) { wheel(120); run(0.1); if (cam.position.x < -1.5) seat = false } run(1)
  expect(cam.fov).toBe(32); expect(nav.target.distanceTo(new Vector3(0, 0.65, 0))).toBeLessThan(0.7)
})
