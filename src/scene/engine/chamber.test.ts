import { describe, expect, it } from 'vitest'
import { ENGINE } from '../../data/spec'
import * as K from '../../sim/kinematics'
import { GASKET, VALVES, crownAt, roofAt } from './chamber'

describe('combustion chamber', () => {
  it('has the published volume in the head and leaves the rest for the 10.8 compression ratio', () => {
    let head = 0, below = 0, squish = 99
    const h = 0.25, R = (ENGINE.bore * 1000) / 2
    for (let x = -R; x < R; x += h) for (let z = -R; z < R; z += h) {
      const r = Math.hypot(x, z); if (r > R) continue
      head += roofAt(x, z); below += GASKET - crownAt(r); if (r < 36) squish = Math.min(squish, GASKET + roofAt(x, z) - crownAt(r))
    }
    const swept = Math.PI * R * R * ENGINE.stroke, total = ((head + below) * h * h) / 1000
    expect((head * h * h) / 1000).toBeCloseTo(22, 0);
    expect((swept / total) + 1).toBeGreaterThan(10.7); expect((swept / total) + 1).toBeLessThan(10.9); expect(squish).toBeGreaterThan(0.6)
  })
  it('keeps valves clear of the piston, the bore and each other over two turns', () => {
    const a = ENGINE.valveHalfAngle; let piston = 99, bore = 99, pair = 99
    for (let c = 0; c < 720; c += 3) {
      const py = (K.pistonY(0, c) - K.PIN_TOP) * 1000
      const faces = VALVES.map(v => { const l = (v.s > 0 ? K.intakeLift(c) : K.exhaustLift(c)) * 1000; return [0.5, 1].flatMap(k => Array.from({ length: 36 }, (_, i) => { const u = k * v.r * Math.cos((i * Math.PI) / 18), w = k * v.r * Math.sin((i * Math.PI) / 18); return [v.x - v.s * l * Math.sin(a) + u * Math.cos(a), v.y + GASKET - l * Math.cos(a) - v.s * u * Math.sin(a), v.z + w] })) })
      for (const [x, y, z] of faces.flat()) { const r = Math.hypot(x, z); piston = Math.min(piston, y - py - crownAt(r)); bore = Math.min(bore, 36.5 - r) }
      for (const p of faces[0]) for (const q of faces[1]) pair = Math.min(pair, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))
    }
    expect(piston).toBeGreaterThan(2); expect(bore).toBeGreaterThan(0.5); expect(pair).toBeGreaterThan(5)
  })
})
