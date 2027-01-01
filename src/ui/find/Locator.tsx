import type { Box } from './places'

/** The car from above and from its right side, with a dot where the part is. x runs forward (to the right), as on the page. */
const X = (x: number) => 90 + x * 44, Z = (z: number) => 48 + z * 44, Y = (y: number) => 74 - y * 44
const poly = (p: [number, number][], y: (v: number) => number) => 'M' + p.map(([a, b]) => `${X(a).toFixed(1)} ${y(b).toFixed(1)}`).join('L') + 'Z'
const PLAN: [number, number][] = [[1.95, 0], [1.9, 0.45], [1.7, 0.7], [1.2, 0.82], [-1.3, 0.83], [-1.75, 0.74], [-1.89, 0.4]], HALF = [...PLAN, ...PLAN.slice(1).reverse().map(([x, z]): [number, number] => [x, -z])]
const SIDE: [number, number][] = [[1.93, 0.25], [1.95, 0.55], [1.84, 0.72], [1.2, 1.0], [0.35, 1.47], [-0.3, 1.52], [-1.35, 1.45], [-1.55, 1.38], [-1.84, 0.9], [-1.9, 0.6], [-1.86, 0.28]]
const CABIN: [number, number][] = [[1.0, 1.02], [0.32, 1.4], [-0.3, 1.45], [-1.3, 1.38], [-1.42, 1.02]]
export function Locator({ box, pair, where, dots }: { box?: Box; pair: boolean; where: string; /** for what is in several places */ dots?: (readonly [number, number, number])[] }) {
  if (!box) return null
  const mid = [(box[0] + box[3]) / 2, (box[1] + box[4]) / 2, (box[2] + box[5]) / 2] as const, at = dots ?? (pair ? [mid, [mid[0], mid[1], -mid[2]] as const] : [mid])
  return (
    <svg className="locator" viewBox="0 0 200 172" role="img" aria-label={`On the car: ${where}`}>
      <path d={poly(HALF, Z)} /><path className="thin" d={poly([[1.0, 0.62], [1.12, 0], [1.0, -0.62], [0.35, -0.5], [0.42, 0], [0.35, 0.5]], Z)} /><path className="thin" d={poly([[-1.35, 0.5], [-1.4, 0], [-1.35, -0.5], [-1.7, -0.6], [-1.78, 0], [-1.7, 0.6]], Z)} />
      <text x={90} y={7} textAnchor="middle">Left, passenger’s side</text><text x={90} y={95} textAnchor="middle">Right, driver’s side</text>
      <text x={199} y={50} textAnchor="end">Front</text>
      {at.map(([x, , z], i) => <circle key={i} className="dot" cx={X(x)} cy={Z(z)} r={5.5} />)}
      <g transform="translate(0 90)">
        <path d={poly(SIDE, Y)} /><path className="thin" d={poly(CABIN, Y)} />
        {[1.225, -1.225].map(w => <circle key={w} className="wheel" cx={X(w)} cy={Y(0.29)} r={12.5} />)}
        <path className="ground" d="M4 74.5H196" />{[...new Map(at.map(p => [p[0], p])).values()].map(([x, y]) => <circle key={x} className="dot" cx={X(x)} cy={Y(y)} r={5.5} />)}
      </g>
    </svg>
  )
}
