import { create } from 'zustand'
import { FINAL, ratioOf } from '../data/spec'
import { input, vehicle } from '../sim/vehicle'
import { useUI } from '../store'

export type DriveCam = 'chase' | 'bonnet' | 'cabin'
interface Local { /** The start panel, until the person does something with the car */ home: boolean; cam: DriveCam; help: boolean; panel: boolean; dock: boolean; set: (p: Partial<Local>) => void }
/** Interface-only state that the 3D scene does not need, apart from the drive camera. */
export const useLocal = create<Local>(set => ({
  home: typeof location === 'undefined' || !/[?&](part|view)=/.test(location.search), cam: 'chase', help: false, panel: false, dock: false, set: p => set(p),
}))

/** What each input device is asking for. The strongest request wins. */
export const keys = new Set<string>()
export const touch = { throttle: 0, brake: 0, steer: 0 }
export const held = { throttle: 0, brake: 0, clutch: 0, handbrake: false }
export function releaseAll() {
  keys.clear()
  touch.throttle = touch.brake = touch.steer = 0
  held.throttle = held.brake = held.clutch = 0
}

const has = (...k: string[]) => (k.some(c => keys.has(c)) ? 1 : 0)
const pedal = { throttle: 0, brake: 0, clutch: 0, steer: 0 }
const ramp = (c: number, t: number, up: number, down: number, dt: number) => (t > c ? Math.min(t, c + up * dt) : Math.max(t, c - down * dt))
export function tick(dt: number) {
  pedal.throttle = ramp(pedal.throttle, Math.max(has('KeyW', 'ArrowUp'), touch.throttle), 2.2, 5, dt)
  pedal.brake = ramp(pedal.brake, Math.max(has('KeyS', 'ArrowDown'), touch.brake), 2.6, 6, dt)
  pedal.clutch = ramp(pedal.clutch, has('ShiftLeft', 'ShiftRight'), 9, 2.2, dt)
  const s = touch.steer || has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft')
  pedal.steer = ramp(pedal.steer, s, 2.6, 2.6, dt)
  input.throttle = Math.max(pedal.throttle, held.throttle)
  input.brake = Math.max(pedal.brake, held.brake)
  input.clutch = useUI.getState().auto ? 0 : Math.max(pedal.clutch, held.clutch)
  input.steer = pedal.steer
  input.handbrake = held.handbrake || keys.has('Space')
}

/** Sensible gear for the current speed, so changing mode on the move never over-revs the engine. */
function gearForSpeed() {
  for (let g = 1; g < 5; g++) if ((vehicle.wheelSpeed * ratioOf(g) * FINAL * 60) / (2 * Math.PI) < 3200) return g
  return 5
}
export function pick(g: number) {
  const auto = useUI.getState().auto
  if (auto && g === 0 && Math.abs(vehicle.v) > 1) return
  if (auto && g > 0) g = gearForSpeed()
  if (g > 0 && vehicle.v < -1) return
  vehicle.shift(g)
}
export function setAuto(auto: boolean) {
  if (auto && vehicle.target === 0 && vehicle.v > 1) vehicle.shift(gearForSpeed())
  held.clutch = 0
  useUI.getState().set({ auto })
}
export function toggleEngine() {
  if (vehicle.running || vehicle.cranking > 0) { vehicle.stop(); return }
  // in manual, the starter would fight a car left in gear
  if (vehicle.target !== 0 && Math.abs(vehicle.v) < 0.5 && input.clutch < 0.5) vehicle.shift(0)
  vehicle.start()
}
export function setMode(mode: 'workshop' | 'drive') {
  const u = useUI.getState()
  if (u.mode === mode) return
  releaseAll(); held.handbrake = false
  Object.assign(vehicle, { x: 0, z: 0, yaw: 0, v: 0, a: 0, yawRate: 0 })
  vehicle.shift(0)
  u.go('car')
  u.set({ mode, hand: false })
  useLocal.getState().set(mode === 'drive' ? { panel: false, dock: true } : { dock: false })
}
/** Turn the crankshaft by hand. Whatever is in gear turns with it, down to the wheels. */
export function turnTo(deg: number) {
  const phi = (deg * Math.PI) / 180, d = phi - vehicle.vCrank
  vehicle.vCrank = phi
  vehicle.vMain += d
  if (vehicle.gear === 0) return
  const c = d / ratioOf(vehicle.gear)
  vehicle.vCounter += c
  for (let i = 0; i < 4; i++) if (i < 2) vehicle.vWheel[i] += c / FINAL
}
export const nextCam = () => {
  const o: DriveCam[] = ['chase', 'bonnet', 'cabin'], l = useLocal.getState()
  l.set({ cam: o[(o.indexOf(l.cam) + 1) % 3] })
}
