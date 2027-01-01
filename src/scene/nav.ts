import * as THREE from 'three'

/** Turns drags, scrolling and pinching into smooth camera movement. In place of OrbitControls, which zooms one fixed step per wheel
    event, however small, and only towards one point. Here:
    - whatever is under the pointer stays under it while zooming and panning,
    - every movement is eased by the clock, not by the number of pictures, and glides out after letting go,
    - inside the cabin a drag looks round from the seat.
    It only ever moves because of the person's own hand. `target` and `enabled` are the same as in OrbitControls. */
export interface Around {
  /** What is under this spot of the window, in the world, or null */ hit: (x: number, y: number) => THREE.Vector3 | null
  /** Whether a drag looks round from where the eye is */ inside: () => boolean
  /** The person has taken hold of the view */ start: () => void
  /** Height of the floor */ ground?: number
  /** A click that was no drag */ tap?: (e: MouseEvent) => void
}
/** Time constants in seconds: under the hand, and after letting go. */
const HELD = 0.03, FREE = 0.11
/** The eye comes no nearer to a surface, and no further from the car, in metres. */
const NEAR = 0.14, FAR = 14, LEAST = 0.12
/** A tap may tremble by this many pixels; a finger rolls more than a mouse. */
const SLOP = 4, ROLL = 10
/** However fast the flick, it glides on no faster than this, in pixels per millisecond. */
const FLICK = 1.2
/** The lens of the outside views, which the wide one of the cabin goes back to on the way out. */
const LENS = 32
const HOME = new THREE.Vector3(0, 0.65, 0), BOX = new THREE.Box3(new THREE.Vector3(-4, -1, -3), new THREE.Vector3(4, 3, 3))
const a = new THREE.Vector3(), b = new THREE.Vector3(), ball = new THREE.Spherical()

/** How much a wheel event zooms, as the logarithm of the distance. A mouse's notch is about a sixth, a trackpad sends many small ones. */
export function notch(e: { deltaY: number; deltaMode: number; ctrlKey: boolean }) {
  const px = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1)
  // browsers report a pinch on a trackpad as a wheel with ctrl held, in much smaller numbers; a real wheel with ctrl held sends big ones
  return THREE.MathUtils.clamp(px * (e.ctrlKey && Math.abs(px) < 50 ? 0.01 : 0.0014), -0.3, 0.3)
}

export class Nav {
  enabled = true
  readonly target = new THREE.Vector3()
  private yaw = 0; private pitch = 0; private zoom = 0; private slide = new THREE.Vector3()
  private anchor = new THREE.Vector3(); private look = false
  private fingers = new Map<number, { x: number; y: number }>()
  private way: 'turn' | 'pan' = 'turn'; private begun = false; private from = { x: 0, y: 0 }; private speed = { x: 0, y: 0, t: 0 }; private gap = 0
  /** Zoomed out of the cabin: the point to turn round is still the one in front of the seat */ private adrift = false
  private low = -Infinity; private dragged = false; private slop = SLOP
  private wheel = { t: -Infinity, x: 0, y: 0 }
  private el: HTMLElement | null = null
  constructor(private camera: THREE.PerspectiveCamera, private around: Around) {}

  /** True while anything is still to be done. */
  get moving() { return Math.abs(this.yaw) + Math.abs(this.pitch) > 1e-5 || Math.abs(this.zoom) > 1e-5 || this.slide.lengthSq() > 1e-12 }
  /** Forget what is left of a movement. */
  halt() { this.yaw = this.pitch = this.zoom = 0; this.slide.set(0, 0, 0) }
  /** Something else places the camera now. */
  settle() { this.halt(); this.adrift = false; this.low = -Infinity }
  /** Look at the target from where the camera stands. */
  update() { this.camera.lookAt(this.target); this.camera.updateMatrixWorld() }

  connect(el: HTMLElement) {
    this.el = el; el.style.touchAction = 'none'
    el.addEventListener('pointerdown', this.down); el.addEventListener('wheel', this.roll, { passive: false, capture: true }); el.addEventListener('contextmenu', this.menu); el.addEventListener('click', this.click, { capture: true })
    window.addEventListener('pointermove', this.move); window.addEventListener('pointerup', this.up); window.addEventListener('pointercancel', this.up); window.addEventListener('blur', this.drop)
    return () => {
      el.removeEventListener('pointerdown', this.down); el.removeEventListener('wheel', this.roll, { capture: true }); el.removeEventListener('contextmenu', this.menu); el.removeEventListener('click', this.click, { capture: true })
      window.removeEventListener('pointermove', this.move); window.removeEventListener('pointerup', this.up); window.removeEventListener('pointercancel', this.up); window.removeEventListener('blur', this.drop); this.drop(); this.el = null
    }
  }
  private menu = (e: Event) => { if (this.enabled) e.preventDefault() }
  /** A drag that ends where it began is still no click. */
  private click = (e: MouseEvent) => { if (this.dragged) { this.dragged = false; e.stopImmediatePropagation() } else this.around.tap?.(e) }
  private drop = () => { this.fingers.clear(); this.begun = false; if (this.el) this.el.style.cursor = '' }
  /** The point that stays under the pointer: on the car, or at the distance of the target. */
  private grip(x: number, y: number) {
    const p = this.around.hit(x, y); if (p) { this.anchor.copy(p); return }
    const r = this.el!.getBoundingClientRect(); this.camera.updateMatrixWorld()
    a.set(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2, 0.5).unproject(this.camera).sub(this.camera.position).normalize()
    this.camera.getWorldDirection(b); this.anchor.copy(this.camera.position).addScaledVector(a, this.camera.position.distanceTo(this.target) / Math.max(0.2, a.dot(b)))
  }
  private middle() { let x = 0, y = 0; for (const f of this.fingers.values()) { x += f.x; y += f.y } const n = this.fingers.size; return { x: x / n, y: y / n } }
  private spread() { const [p, q] = [...this.fingers.values()]; return Math.max(20, Math.hypot(p.x - q.x, p.y - q.y)) }
  private begin(x: number, y: number) {
    this.begun = this.dragged = true; this.around.start(); this.look = this.fingers.size === 1 && this.way === 'turn' && this.around.inside()
    // a drag from above stops at the floor; one that begins down there goes on underneath
    const g = this.around.ground ?? -Infinity; this.low = this.camera.position.y > g + 0.12 ? g + 0.05 : -Infinity
    if (this.way === 'pan' || this.fingers.size > 1) this.grip(x, y)
    if (this.el) this.el.style.cursor = 'grabbing'
  }
  private down = (e: PointerEvent) => {
    if (!this.enabled || this.fingers.size >= 2 || (e.target as Element)?.closest?.('button,input,select,a')) return
    this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (this.fingers.size === 1) { this.dragged = false; this.slop = e.pointerType === 'touch' ? ROLL : SLOP; this.way = e.button > 0 || e.shiftKey || e.ctrlKey || e.metaKey ? 'pan' : 'turn'; this.begun = false; this.from = { x: e.clientX, y: e.clientY }; this.speed = { x: 0, y: 0, t: e.timeStamp }; this.halt() }
    else { this.halt(); const m = this.middle(); this.begin(m.x, m.y); this.from = m; this.gap = this.spread() }
  }
  private move = (e: PointerEvent) => {
    const f = this.fingers.get(e.pointerId); if (!f) return
    // a knob on the dash took this drag for itself
    if (!this.enabled) { if (Math.hypot(e.clientX - this.from.x, e.clientY - this.from.y) > this.slop) { this.dragged = true; this.drop() } this.halt(); return }
    f.x = e.clientX; f.y = e.clientY
    const m = this.middle(); let dx = m.x - this.from.x, dy = m.y - this.from.y
    if (!this.begun) { if (Math.hypot(dx, dy) <= this.slop) return; this.begin(this.from.x, this.from.y); this.from = m; return }
    this.from = m
    if (this.fingers.size > 1) { const g = this.spread(); this.zoom += Math.log(this.gap / g); this.gap = g; this.pan(dx, dy); return }
    const dt = Math.max(1, e.timeStamp - this.speed.t), k = Math.min(1, dt / 40); this.speed = { x: this.speed.x + (dx / dt - this.speed.x) * k, y: this.speed.y + (dy / dt - this.speed.y) * k, t: e.timeStamp }
    this.drag(dx, dy)
  }
  private up = (e: PointerEvent) => {
    if (!this.fingers.delete(e.pointerId)) return
    if (this.fingers.size) { this.from = this.middle(); this.way = 'turn'; this.speed = { x: 0, y: 0, t: e.timeStamp }; this.look = this.around.inside(); return }
    // a hand that was still moving when it let go lets the view glide on a little
    if (this.begun && this.enabled && e.type === 'pointerup' && e.timeStamp - this.speed.t < 60) { const k = (FREE * 1000) * Math.min(1, FLICK / Math.max(1e-6, Math.hypot(this.speed.x, this.speed.y))); this.drag(this.speed.x * k, this.speed.y * k) }
    this.begun = false; if (this.el) this.el.style.cursor = ''
  }
  private drag(dx: number, dy: number) {
    if (this.way === 'pan') return this.pan(dx, dy)
    const h = this.el?.clientHeight || 800, k = this.look ? (-this.camera.fov * Math.PI) / 180 / h * 1.3 : (2 * Math.PI) / Math.max(h, 600)
    this.yaw -= dx * k; this.pitch -= dy * k
  }
  private pan(dx: number, dy: number) {
    const c = this.camera, h = this.el?.clientHeight || 800; c.getWorldDirection(b)
    const far = Math.max(NEAR, a.copy(this.anchor).sub(c.position).dot(b)), k = (2 * far * Math.tan((c.fov * Math.PI) / 360)) / h
    this.slide.addScaledVector(a.setFromMatrixColumn(c.matrix, 0), -dx * k).addScaledVector(a.setFromMatrixColumn(c.matrix, 1), dy * k)
  }
  private roll = (e: WheelEvent) => {
    if (!this.enabled) return
    e.preventDefault(); e.stopPropagation(); if (!e.deltaY) return // nothing on the car listens to the wheel, and looking for it takes time
    const w = this.wheel; if (e.timeStamp - w.t > 250 || Math.hypot(e.clientX - w.x, e.clientY - w.y) > 12) { this.around.start(); this.grip(e.clientX, e.clientY); w.x = e.clientX; w.y = e.clientY }
    w.t = e.timeStamp; const n = notch(e); this.zoom = n * this.zoom < 0 ? n : THREE.MathUtils.clamp(this.zoom + n, -1.2, 1.2)
  }

  /** Moves the camera on by `dt` seconds. */
  step(dt: number) {
    if (!this.moving) { this.halt(); return false }
    const c = this.camera.position, t = this.target, k = 1 - Math.exp(-Math.min(dt, 0.05) / (this.fingers.size ? HELD : FREE))
    const dy = this.yaw * k, dp = this.pitch * k, dz = this.zoom * k; this.yaw -= dy; this.pitch -= dp; this.zoom -= dz
    if (dy || dp) {
      const pivot = this.look ? c : t, goes = this.look ? t : c; ball.setFromVector3(a.copy(goes).sub(pivot))
      const was = ball.phi; ball.theta += dy; ball.phi = THREE.MathUtils.clamp(ball.phi + (this.look ? -dp : dp), 0.02, Math.PI - 0.02)
      const h = (this.low - t.y) / ball.radius; if (!this.look && dp > 0 && h > -1 && h < 1) { const most = Math.max(was, Math.acos(h)); if (ball.phi > most) { ball.phi = most; this.pitch = 0 } }
      goes.copy(pivot).add(a.setFromSpherical(ball))
    }
    if (this.slide.lengthSq() > 1e-12) { a.copy(this.slide).multiplyScalar(k); this.slide.sub(a); this.shift(a) }
    if (dz) {
      if (dz > 0 && this.around.inside()) this.adrift = true
      let s = Math.exp(dz); const to = c.distanceTo(this.anchor)
      if (s < 1) s = Math.min(1, Math.max(s, NEAR / Math.max(to, 1e-4))); else s = Math.min(s, Math.max(1, FAR / Math.max(c.distanceTo(HOME), 1e-4)))
      if (s === 1) this.zoom = 0
      c.sub(this.anchor).multiplyScalar(s).add(this.anchor); t.sub(this.anchor).multiplyScalar(s).add(this.anchor)
      const d = c.distanceTo(t); if (d < LEAST) t.sub(c).setLength(LEAST).add(c)
      if (s > 1 && this.adrift && !this.around.inside()) this.leave(s)
      // far out, the whole car comes back to the middle
      if (s > 1) this.shift(a.copy(HOME).sub(t).multiplyScalar((1 - 1 / s) * THREE.MathUtils.smoothstep(c.distanceTo(t), 3.5, 8)))
    }
    this.update(); return true
  }
  /** On the way out of the cabin: turn round the car again and not the point before the seat, and narrow the wide lens while stepping back, so that nothing changes size. */
  private leave(s: number) {
    const c = this.camera, t = this.target; c.getWorldDirection(b)
    t.copy(c.position).addScaledVector(b, Math.max(0.6, a.copy(HOME).sub(c.position).dot(b)))
    if (c.fov <= LENS) return
    const was = Math.tan((c.fov * Math.PI) / 360); c.fov = Math.max(LENS, c.fov / s ** 0.5); c.updateProjectionMatrix()
    a.copy(c.position).sub(t).multiplyScalar(was / Math.tan((c.fov * Math.PI) / 360)); c.position.copy(t).add(a)
  }
  /** Moves eye and target together, with the target kept near the car. */
  private shift(by: THREE.Vector3) { b.copy(this.target).add(by).clamp(BOX.min, BOX.max).sub(this.target); this.target.add(b); this.camera.position.add(b) }
}
