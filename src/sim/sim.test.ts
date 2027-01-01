import { describe, expect, it } from 'vitest'
import { ENGINE, FINAL, ratioOf } from '../data/spec'
import * as K from './kinematics'
import { Vehicle, torqueAt } from './vehicle'

const run = (v: Vehicle, s: number, inp: Partial<Parameters<Vehicle['step']>[1]>, each?: () => void) => {
  for (let t = 0; t < s; t += 1 / 60) { v.step(1 / 60, { throttle: 0, brake: 0, clutch: 0, steer: 0, handbrake: false, ...inp }); each?.() }
}
const started = () => { const v = new Vehicle(); v.temp = 90; v.start(); run(v, 3, {}); return v }

describe('engine geometry', () => {
  it('displaces 1339 cc at 10.8:1', () => {
    expect(K.DISPLACEMENT * 1e6).toBeCloseTo(1339, 0)
    expect(K.volume(180) / K.volume(0)).toBeGreaterThan(10.6)
    expect(K.volume(180) / K.volume(0)).toBeLessThan(10.95)
  })
  it('fires 1-3-4-2, evenly, at TDC', () => {
    const order = [0, 1, 2, 3].sort((a, b) => K.FIRE_AT[a] - K.FIRE_AT[b]).map(i => i + 1)
    expect(order).toEqual([...ENGINE.firingOrder])
    for (let i = 0; i < 4; i++) expect(K.pistonY(i, K.FIRE_AT[i])).toBeCloseTo(K.PIN_TOP, 6)
  })
  it('keeps rods at constant length', () => {
    for (let i = 0; i < 4; i++) for (let c = 0; c < 720; c += 7) {
      const phi = c * K.DEG + K.TDC + K.THROW[i], r = ENGINE.stroke / 2
      expect(Math.hypot(r * Math.sin(phi) - ENGINE.cylOffset, K.pistonY(i, c) - r * Math.cos(phi))).toBeCloseTo(ENGINE.rod, 9)
    }
  })
  it('opens valves on the right strokes and closes them for compression and power', () => {
    expect(K.intakeLift(465)).toBeCloseTo(K.LIFT.in.valve, 4)
    expect(K.exhaustLift(255)).toBeCloseTo(K.LIFT.ex.valve, 4)
    for (const c of [0, 60, 130, 600, 700]) expect(K.intakeLift(c) + K.exhaustLift(c)).toBe(0)
  })
  it('cuts a cam lobe whose roller contact reproduces the lift', () => {
    for (const k of ['in', 'ex'] as const) {
      const r = K.camProfile(k).map(p => Math.hypot(...p))
      expect(Math.min(...r)).toBeCloseTo(K.VG.baseR, 4)
      expect(Math.max(...r)).toBeGreaterThan(K.VG.baseR + 0.0045)
      expect(Math.max(...r)).toBeLessThan(K.VG.shaft[1] - K.VG.cam[1] - K.VG.shaftR)
      // lobe height as measured with a micrometer in the workshop manual
      expect((Math.max(...r) + K.VG.baseR) * 1000).toBeCloseTo(k === 'in' ? 35.471 : 35.358, 1)
      console.log(k, 'lift', (K.LIFT[k].valve * 1000).toFixed(2))
    }
  })
  it('valves stay clear of the piston', () => {
    for (let c = 0; c < 720; c += 2) {
      const gap = K.PIN_TOP - K.pinY(c * K.DEG + K.TDC) + 0.006
      expect(gap - Math.max(K.intakeLift(c), K.exhaustLift(c))).toBeGreaterThan(0)
    }
  })
})
describe('powertrain', () => {
  it('matches the published ratios and power', () => {
    ;[3.142, 1.75, 1.241, 0.969, 0.805].forEach((r, i) => expect(ratioOf(i + 1)).toBeCloseTo(r, 2))
    expect(FINAL).toBeCloseTo(4.111, 3)
    expect(torqueAt(5700) * 5700 * Math.PI / 30 / 1000).toBeCloseTo(61, 0)
  })
  it('starts and idles', () => { const v = started(); expect(v.running).toBe(true); run(v, 4, {}); expect(Math.abs(v.rpm - ENGINE.idle)).toBeLessThan(80) })
  it('accelerates like a Jazz and tops out near the book figure', () => {
    const v = started(); let t = 0, t100 = 0
    run(v, 90, { throttle: 1 }, () => { t += 1 / 60; if (!t100 && v.kmh > 100) t100 = t })
    console.log('0-100', t100.toFixed(1), 'top', v.kmh.toFixed(0), 'gear', v.gear, 'rpm', v.rpm.toFixed(0))
    // Honda UK brochure: 0-62 mph in 13.3 s, 106 mph
    expect(Math.abs(t100 - 13.3)).toBeLessThan(0.7); expect(Math.abs(v.mph - 106)).toBeLessThan(3)
  })
  it('stops from 100 km/h in the distance measured on 15 in wheels', () => {
    // ADAC 2007: 41 m; Avto magazin 2005: 41.5 m; ADAC 2002: 41.6 m
    const v = started(); while (v.kmh < 100) v.step(1 / 60, { throttle: 1, brake: 0, clutch: 0, steer: 0, handbrake: false })
    const x = v.distance; while (v.v > 0) v.step(1 / 60, { throttle: 0, brake: 1, clutch: 0, steer: 0, handbrake: false })
    expect(Math.abs(v.distance - x - 41.4)).toBeLessThan(1)
  })
  it('brakes to a stop without stalling in auto', () => {
    const v = started(); run(v, 15, { throttle: 1 }); run(v, 8, { brake: 1 }); expect(v.v).toBe(0); expect(v.running).toBe(true)
  })
  it('stalls if you dump the clutch at idle', () => {
    const v = started(); v.auto = false; run(v, 1, { clutch: 1 }); v.shift(3); run(v, 1, { clutch: 1 }); run(v, 2, { clutch: 0, brake: 1 })
    expect(v.stalled).toBe(true)
  })
  it('picks a sensible gear when put back in drive at speed', () => {
    const v = started(); run(v, 14, { throttle: 1 }); v.shift(0); run(v, 1, {}); run(v, 1, { throttle: 0.3 })
    expect(v.target).toBeGreaterThan(1); expect(v.rpm).toBeLessThan(5500)
  })
  it('cycles the radiator fan at idle and stays cool on the move', () => {
    const v = started(); let on = 0, was = false, max = 0
    for (let i = 0; i < 400; i++) { run(v, 1, {}); if (v.fan && !was) on++; was = v.fan; max = Math.max(max, v.temp) }
    expect(on).toBeGreaterThan(1); expect(max).toBeLessThan(95)
    run(v, 60, { throttle: 1 }); expect(v.temp).toBeLessThan(95); expect(v.temp).toBeGreaterThan(75)
  })
  it('reverses', () => { const v = started(); v.shift(-1); run(v, 5, { throttle: 0.4 }); expect(v.v).toBeLessThan(-1) })
  it('holds the rev limiter in neutral', () => { const v = started(); v.auto = false; run(v, 5, { throttle: 1 }); expect(v.rpm).toBeGreaterThan(5900); expect(v.rpm).toBeLessThan(6500) })
})
