/** The dark studio the car stands in: every value in one place. EST: all chosen by eye from pictures, none measured on a real studio. */
export type Card = { at: [number, number, number]; along: [number, number, number]; size: [number, number]; soft: number; color: [number, number, number] }
export type Look = {
  /** the seats' light through the windows, against the bright studio */
  cabin: number
  /** the far floor and the foot of the wall, the wall overhead, and both in the calm working light */
  ground: string; top: string; calm: string; calmTop: string
  floor: string; pool: string; poolR: number; mirror: number; rough: number; blur: [number, number]
  key: number; keyColor: string; keyAt: [number, number, number]; hemi: number; calmHemi: number; env: number; exposure: number; bloom: number
  /** what paint and chrome mirror: the wall at the horizon, overhead, the ground near and far, and the dark low skyline */
  wall: [number, number, number]; ceiling: [number, number, number]; near: number; far: number; band: number; cards: Card[] }
const X: [number, number, number] = [1, 0, 0], Z: [number, number, number] = [0, 0, 1]
const both = (f: (s: number) => Card) => [f(-1), f(1)]
const g = (v: number, c: [number, number, number] = [1, 1, 1]): [number, number, number] => [v * c[0], v * c[1], v * c[2]]
export const LOOK: Look = {
  cabin: 0.95, ground: '#3f4449', top: '#090b0d', calm: '#74797d', calmTop: '#7f8488', floor: '#14181c', pool: '#48525b', poolR: 3.9, mirror: 1.5, rough: 0.55, blur: [300, 120],
  key: 1.0, keyColor: '#fffaf2', keyAt: [2.5, 7, 3.5], hemi: 0.26, calmHemi: 0.75, env: 1.0, exposure: 1.1, bloom: 0.03,
  wall: [0.30, 0.34, 0.39], ceiling: [0.015, 0.018, 0.024], near: 0.05, far: 0.16, band: 0.10,
  cards: [
    // overhead: soft-edged, as an open bonnet's windscreen mirrors it whole
    { at: [-0.3, 4.4, 0], along: X, size: [3.1, 1.25], soft: 0.75, color: g(4.2) },
    // long strips along the roof edge, thin ones at shoulder height, and a dim wall of light for the doors
    ...both(s => ({ at: [-0.2, 2.35, s * 4.6], along: X, size: [5.2, 0.22], soft: 0.15, color: g(6) })),
    ...both(s => ({ at: [-0.1, 1.55, s * 5.4], along: X, size: [4.8, 0.1], soft: 0.08, color: g(3.4) })),
    ...both(s => ({ at: [0, 0.75, s * 6], along: X, size: [4.4, 0.55], soft: 0.5, color: g(0.75, [0.92, 0.97, 1.05]) })),
    { at: [6, 1.7, 0], along: Z, size: [2.6, 0.5], soft: 0.4, color: g(1.9) },
    { at: [-6, 1.9, 0], along: Z, size: [2.8, 0.45], soft: 0.35, color: g(2.4) },
  ] }
