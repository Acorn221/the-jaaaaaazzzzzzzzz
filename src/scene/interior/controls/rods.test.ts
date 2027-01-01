import { expect, it } from 'vitest'
import { BRAKE_ROD, BRAKE_TURN, CLUTCH_ROD, CLUTCH_TURN, pinX, pinY, rodLength, rodTilt } from './rods'

for (const [name, r, turn, thick] of [['clutch', CLUTCH_ROD, CLUTCH_TURN, 0.0042], ['brake', BRAKE_ROD, BRAKE_TURN, 0.005]] as const)
  it(`${name} push rod enters the middle of its cylinder and stays in it through the whole stroke`, () => {
    expect(Math.abs(r.z - r.seat[2])).toBeLessThan(0.0005) // straight ahead of the pedal
    let last = -1
    for (let i = 0; i <= 50; i++) {
      const a = (turn * i) / 50, t = rodTilt(r, a), L = rodLength(r), x = pinX(r, a), y = pinY(r, a)
      const depth = x + L * Math.cos(t) - r.seat[0], mouth = y + (r.seat[0] - x) * Math.tan(t) - r.seat[1]
      expect(Math.abs(y + L * Math.sin(t) - r.seat[1])).toBeLessThan(1e-6) // tip on the axis
      expect(depth).toBeGreaterThan(0.01); expect(depth).toBeLessThan(r.depth) // never out, never through the far end
      expect(Math.abs(mouth) + thick).toBeLessThan(r.bore) // clear of the opening's edge
      expect(Math.abs(t)).toBeLessThan(0.035) // level, within 2 degrees
      expect(depth).toBeGreaterThan(last); last = depth // pressing the pedal pushes it in
    }
  })
