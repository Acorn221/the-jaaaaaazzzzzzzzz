type V = readonly [number, number, number]
const ball = (a: V, l: V) => { const x = a[0] - l[0], y = a[1] - l[1], z = a[2] - l[2], r = Math.max(1e-6, Math.hypot(x, y, z)); return [r, Math.acos(Math.min(1, Math.max(-1, y / r))), Math.atan2(x, z)] as const }
const short = (d: number) => d - 2 * Math.PI * Math.round(d / (2 * Math.PI))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const at = (l: V, r: number, up: number, round: number): [number, number, number] => [l[0] + r * Math.sin(up) * Math.sin(round), l[1] + r * Math.cos(up), l[2] + r * Math.sin(up) * Math.cos(round)]
/** A point on the way from one stand to another: round what is looked at by the shorter way, never through it. k = 0 and 1 give the ends exactly. */
export function between(a: V, la: V, b: V, lb: V, k: number): { at: [number, number, number]; look: [number, number, number] } {
  if (k <= 0) return { at: [...a], look: [...la] }; if (k >= 1) return { at: [...b], look: [...lb] }
  const p = ball(a, la), q = ball(b, lb), look: [number, number, number] = [mix(la[0], lb[0], k), mix(la[1], lb[1], k), mix(la[2], lb[2], k)]
  return { look, at: at(look, p[0] * (q[0] / p[0]) ** k, mix(p[1], q[1], k), p[2] + short(q[2] - p[2]) * k) }
}
/** The direction to look from: the present one if it is within `room` degrees of the one that shows the part best, else turned towards that one only as far as needed. */
export function turned(now: V, best: V, room: number): [number, number, number] {
  const a = ball(now, [0, 0, 0]), b = ball(best, [0, 0, 0]), n = now.map(x => x / a[0]), m = best.map(x => x / b[0])
  const far = (Math.acos(Math.min(1, Math.max(-1, n[0] * m[0] + n[1] * m[1] + n[2] * m[2]))) * 180) / Math.PI; if (far <= room) return [n[0], n[1], n[2]]
  // along the arc between the two, so that the angle left over is `room`
  const w = (far * Math.PI) / 180, k = (far - room) / far, s = Math.sin(w); if (s < 1e-4) return [m[0], m[1], m[2]]
  const i = Math.sin((1 - k) * w) / s, j = Math.sin(k * w) / s; return [n[0] * i + m[0] * j, n[1] * i + m[1] * j, n[2] * i + m[2] * j]
}
