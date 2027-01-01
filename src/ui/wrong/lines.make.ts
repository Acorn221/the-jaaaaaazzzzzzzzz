import { openingAt, SIDE, sideZ, tailX, topY, warp } from '../../geo/body'

/* Works out the lines along seals and seams from the body itself, for lines.json. Not loaded by the page: tracing the skin is slow.
   lines.test.ts compares, and writes the file with  MAKE=1 npx vitest run src/ui/wrong/lines.test.ts */
type V3 = [number, number, number]
type P2 = [number, number]
const r3 = (l: V3[]) => l.map(p => p.map(v => +v.toFixed(3)) as V3), at = (l: P2[], x: number) => { for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]]; if ((x - a[0]) * (x - b[0]) <= 0) return a[1] + (b[1] - a[1]) * ((x - a[0]) / (b[0] - a[0] || 1)) } return l[l.length - 1][1] }
const run = (n: number, f: (t: number) => V3) => r3(Array.from({ length: n + 1 }, (_, i) => f(i / n)))
const both = (half: V3[]) => [...half, ...half.slice(0, -1).reverse().map(([x, y, z]): V3 => [x, y, -z])]
const side = (x: number, y: number): V3 => [x, y, sideZ(x, y)], tail = (y: number, z: number): V3 => [tailX(y, z), y, z]
/** x where the windscreen's bowed edge `q` runs at this width */
const screen = (q: number, z: number): V3 => { let x = q; for (let i = 0; i < 8; i++) x += q - warp(x, topY(x, z), z)[0]; return [x, topY(x, z), z] }
const wide = (y: number) => 0.665 + (0.56 - 0.665) * Math.min(1, Math.max(0, (y - 0.98) / 0.44))
const edge = (q: number): V3 => { let z = 0.6; for (let i = 0; i < 12; i++) z = wide(screen(q, z)[1]); return screen(q, z) }
export const make = (): Record<string, V3[]> => ({
  gate: both(run(28, t => openingAt(-Math.PI / 2 + Math.PI * t))),
  screen: [...run(8, t => { const e = edge(1.32)[2]; return screen(1.32, -e + 2 * e * t) }), ...run(12, t => edge(1.32 + (0.345 - 1.32) * t)), ...run(8, t => { const e = edge(0.345)[2]; return screen(0.345, e - 2 * e * t) }), ...run(12, t => { const [x, y, z] = edge(0.345 + (1.32 - 0.345) * t); return [x, y, -z] })],
  rearFoot: run(8, t => tail(1.045, -0.5 + t)),
  lamp: r3(SIDE.lamp.filter(([x]) => x > -1.79).filter((_, i) => i % 3 === 0).map(([x, y]) => { let z = 0.7; try { z = sideZ(x, y) } catch { /* off the end */ } return [x, y, z] })),
  sillF: run(8, t => side(0.7 - 0.9 * t, at([[-0.27, 0.985], [0, 0.972], [0.5, 0.945], [0.75, 0.935]], 0.7 - 0.9 * t))), sillR: run(6, t => side(-0.3 - 0.62 * t, at([[-1, 1.045], [-0.5, 1.0], [-0.3, 0.992]], -0.3 - 0.62 * t))),
  post: run(6, t => side(-0.262 - 0.068 * t, 1.0 + 0.42 * t)),
})
