import { CAR, ENGINE, FINAL, TORQUE, ratioOf } from '../data/spec'
import { mod } from './kinematics'

export function torqueAt(rpm: number) {
  if (rpm <= 0) return 0
  for (let i = 1; i < TORQUE.length; i++) {
    const [r1, t1] = TORQUE[i]
    if (rpm <= r1) { const [r0, t0] = TORQUE[i - 1]; return t0 + ((t1 - t0) * (rpm - r0)) / (r1 - r0) }
  }
  return 0
}
/** Rolling radius of the loaded tyre: sets revs against road speed. DERIVED from a measured 31.9 km/h per 1000 rpm in 5th on 14 in wheels (Avto magazin 2002), scaled to the 15 in tyre. */
export const ROLL_R = 0.284
/** Full-throttle starts in auto: revs the clutch is dropped at. Tuned to the measured 0-40 and 0-100 km/h (Automobil Revue 2002). */
const LAUNCH = 3000
export const frictionAt = (rpm: number) => (rpm < 1 ? 0 : 9 + rpm * 0.0021)

export interface Input { throttle: number; brake: number; clutch: number; steer: number; handbrake: boolean }

const J_ENGINE = 0.13, RPM = 60 / (2 * Math.PI), G = 9.81
const M = CAR.mass + CAR.driver, CLUTCH_MAX = 185

/** Radiator fan switch temperatures, deg C */
export const FAN_ON = 93, FAN_OFF = 87.5
export class Vehicle {
  // powertrain
  rpm = 0; crank = 0; running = false; cranking = 0; private catchT = 0; private launch = false; ignition = false; stalled = false
  gear = 0; target = 0; shiftT = 0
  clutchPedal = 0; clutchTorque = 0; throttle = 0; load = 0; limiter = 0
  // chassis
  v = 0; a = 0; ay = 0; x = 0; z = 0; yaw = 0; steer = 0; yawRate = 0
  brake = 0; handbrake = false
  heave = 0; pitch = 0; roll = 0; private dh = 0; private dp = 0; private dr = 0
  distance = 0; temp = 20; fan = false; fuelUsed = 0
  // visual phases (radians, slowed down in the workshop)
  vCrank = 0; vMain = 0; vCounter = 0; vWheel = [0, 0, 0, 0]
  auto = true; workshop = true

  get wheelSpeed() { return this.v / ROLL_R }
  get kmh() { return this.v * 3.6 }
  get mph() { return this.v * 2.23694 }

  start() { if (!this.running) { this.ignition = true; this.cranking = 1.1; this.stalled = false } }
  stop() { this.running = false; this.ignition = false; this.cranking = 0 }
  shift(to: number) {
    if (to < -1 || to > 5 || to === this.target) return
    if (to === -1 && this.v > 1) return
    this.target = to; this.shiftT = 0.34; this.gear = 0
  }

  private autoShift(inp: Input) {
    if (!this.running || this.shiftT > 0) return
    if (this.target < 0) return
    if (this.target === 0) { if (inp.throttle > 0.05) {
      // pick the lowest gear that keeps the engine in its working range at this speed
      let g = 1
      while (g < 5 && this.wheelSpeed * ratioOf(g) * FINAL * RPM > 4200) g++
      this.shift(g)
    } return }
    if (this.v < 0.3 && inp.throttle < 0.02) return
    const r = (g: number) => this.wheelSpeed * ratioOf(g) * FINAL * RPM
    const up = 2300 + 3500 * this.throttle ** 1.5, down = 1250 + 1900 * this.throttle ** 2
    const cur = r(this.target)
    if (cur > up && this.target < 5 && r(this.target + 1) > 1150) this.shift(this.target + 1)
    else if (cur < down && this.target > 1 && r(this.target - 1) < 5400) this.shift(this.target - 1)
  }

  step(dt: number, inp: Input) {
    const n = Math.max(1, Math.ceil(dt / 0.002))
    for (let i = 0; i < n; i++) this.sub(dt / n, inp)
  }

  private sub(dt: number, inp: Input) {
    const ease = (c: number, t: number, k: number) => c + (t - c) * Math.min(1, dt * k)
    this.throttle = ease(this.throttle, inp.throttle, 12)
    this.brake = ease(this.brake, inp.brake, 14)
    this.handbrake = inp.handbrake
    if (this.auto) this.autoShift(inp)
    if (this.shiftT > 0) { this.shiftT -= dt; if (this.shiftT <= 0.12) this.gear = this.target }

    // clutch: 0 = engaged, 1 = pedal down
    const ratio = ratioOf(this.gear) * FINAL
    const wIn = this.wheelSpeed * ratio
    let pedal = inp.clutch
    if (this.auto) {
      if (this.shiftT > 0) pedal = 1
      else if (this.gear !== 0) {
        const inRpm = wIn * RPM
        // slip the clutch when pulling away, open it when nearly stopped
        const bite = Math.max(0, Math.min(1, (this.rpm - 850) / 900)) * (inp.throttle > 0.02 ? 1 : 0)
        pedal = inRpm > 1150 ? 0 : 1 - Math.max(bite * 0.8, Math.min(1, Math.max(0, (inRpm - 850) / 300)))
        // foot flat from rest: hold the revs, then drop the clutch
        if (Math.abs(this.v) < 0.1 && inp.throttle > 0.9 && this.rpm < LAUNCH) { pedal = 1; this.launch = true }
        else if (this.launch) { pedal = 0; if (inRpm > 1150 || inp.throttle < 0.5) this.launch = false }
      }
    }
    this.clutchPedal = ease(this.clutchPedal, pedal, pedal > this.clutchPedal ? 40 : 14)
    // free from 82% of the pedal's travel, which leaves the pad at least the manual's 61 mm off the floor
    const cap = CLUTCH_MAX * Math.max(0, Math.min(1, (1 - this.clutchPedal - 0.18) / 0.7))

    // engine
    let te = 0
    const w = this.rpm / RPM
    if (this.cranking > 0) {
      this.cranking -= dt
      te += Math.max(0, (270 - this.rpm) * 0.4)
      if (this.cranking < 0.45 && this.rpm > 180) { this.running = true; this.cranking = 0; this.catchT = 0.8 }
    }
    if (this.rpm > ENGINE.limiter) this.limiter = 0.05
    if (this.limiter > 0) this.limiter -= dt
    let load = 0
    if (this.running) {
      const thr = this.auto && this.shiftT > 0 && Math.abs(this.v) > 0.1 ? 0 : this.throttle
      const cold = this.temp < 60 ? 250 : 0
      const err = ENGINE.idle + cold - this.rpm
      const idle = Math.max(0, Math.min(0.4, 0.043 + err * 0.0011))
      load = this.limiter > 0 ? 0 : Math.max(thr > 0.01 || this.rpm < 900 ? idle : 0, thr) // the manual cuts the fuel above 900 rpm with the throttle closed
      const full = torqueAt(this.rpm) + frictionAt(this.rpm)
      te += full * (1 - Math.exp(-3.2 * load)) / (1 - Math.exp(-3.2))
      if (this.catchT > 0) this.catchT -= dt
      else if (this.rpm < 330) { this.running = false; this.stalled = true }
    }
    this.load = ease(this.load, load, 25)
    te -= Math.min(frictionAt(this.rpm) + (this.running ? 0 : 6), (w * J_ENGINE) / dt + Math.max(0, te))

    // clutch torque: friction-limited, stiff on the slip speed
    let tc = 0
    if (this.gear !== 0) {
      const slip = w - wIn
      tc = Math.max(-cap, Math.min(cap, slip * 26))
    }
    this.clutchTorque = tc
    this.rpm = Math.max(0, this.rpm + ((te - tc) / J_ENGINE) * dt * RPM)

    // vehicle
    const s = Math.sign(this.v)
    const drive = (tc * ratio * 0.93) / ROLL_R
    const brake = this.brake * 1.03 * M * G + (this.handbrake ? 0.35 * M * G : 0)
    const drag = 0.5 * 1.2 * CAR.cda * this.v * Math.abs(this.v)
    const driveLim = Math.max(-0.55 * M * G, Math.min(0.55 * M * G, drive))
    const resist = brake + CAR.crr * M * G
    let f = driveLim - drag
    const v0 = this.v
    if (Math.abs(this.v) < 0.02 && Math.abs(f) < resist) { this.v = 0 } else {
      f -= (s || Math.sign(f)) * resist
      const nv = this.v + (f / (M * 1.06)) * dt
      this.v = s !== 0 && Math.sign(nv) !== s && Math.abs(driveLim) < resist ? 0 : nv
    }
    this.a = ease(this.a, (this.v - v0) / dt, 18)
    this.distance += Math.abs(this.v) * dt

    // steering + path (bicycle model with a grip limit)
    const lim = CAR.maxSteer / (1 + Math.max(0, Math.abs(this.v) - 4) * 0.11)
    const want = inp.steer * (this.workshop ? CAR.maxSteer : lim)
    this.steer = ease(this.steer, want, 5)
    let yr = (this.v * Math.tan(this.steer)) / CAR.wheelbase
    const grip = 0.8 * G
    if (Math.abs(yr * this.v) > grip) yr = (Math.sign(yr) * grip) / Math.abs(this.v)
    this.yawRate = this.workshop ? 0 : yr
    this.ay = this.yawRate * this.v
    if (!this.workshop) {
      this.yaw -= this.yawRate * dt
      this.x += Math.cos(this.yaw) * this.v * dt
      this.z -= Math.sin(this.yaw) * this.v * dt
    }

    // body on its springs
    const accel = this.workshop ? this.a * 0.25 : this.a
    this.dp += (-(this.pitch - accel * 0.0045) * 95 - this.dp * 9) * dt; this.pitch += this.dp * dt
    this.dr += (-(this.roll + this.ay * 0.0085) * 95 - this.dr * 8) * dt; this.roll += this.dr * dt
    this.dh += (-this.heave * 130 - this.dh * 9) * dt; this.heave += this.dh * dt

    // Coolant: heat from the engine, lost through the radiator once the thermostat opens (Honda: starts at 80 to 84 °C, fully open at 95). Airflow, from road speed or the fan, is tuned, not published.
    this.fan = this.temp >= FAN_ON || (this.fan && this.temp > FAN_OFF)
    const open = Math.min(1, Math.max(0, (this.temp - 82) / 13))
    const air = 0.05 + Math.min(1, Math.abs(this.v) / 15) * 2.4 + (this.fan ? 1.9 : 0)
    this.temp = Math.max(20, this.temp + dt * ((this.running ? 0.15 + this.load * 1.7 : -0.03) - open * air))
    this.fuelUsed += this.running ? Math.max(0, te + frictionAt(this.rpm)) * w * dt / (0.33 * 32e6) : 0
    this.crank = mod(this.crank + w * dt, 4 * Math.PI)
  }

  /** Advance what you see. `slow` scales the whole powertrain, never the physics. */
  visual(dt: number, slow: number) {
    const w = this.rpm / RPM, ws = this.wheelSpeed
    const counter = ws * FINAL
    const main = this.gear !== 0 ? counter * ratioOf(this.gear) : w * (1 - this.clutchPedal)
    const c = this.gear !== 0 ? counter : 0
    this.vCrank = mod(this.vCrank + w * dt * slow, 4 * Math.PI)
    this.vMain += main * dt * slow
    this.vCounter += (this.gear !== 0 ? c : counter) * dt * slow
    const diff = this.workshop ? 0 : (this.yawRate * CAR.trackF) / 2 / ROLL_R
    for (let i = 0; i < 4; i++) {
      const left = i % 2 === 0
      const locked = i > 1 && this.handbrake
      this.vWheel[i] += (locked ? 0 : ws + (left ? diff : -diff)) * dt * slow
    }
  }
}
export const vehicle = new Vehicle()
export const input: Input = { throttle: 0, brake: 0, clutch: 0, steer: 0, handbrake: false }
if (typeof window !== 'undefined') (window as any).__vehicle = vehicle, (window as any).__input = input
