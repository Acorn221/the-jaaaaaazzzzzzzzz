import * as THREE from 'three'
import { DIM, HANDLE, SEAT, SLIM, WIDE } from './build'
import { BACK_UP, ease, GUIDE, HINGE, LEAN, LEG_AT, RISE, solve, STRIKE_AT } from './linkage'

/** Where every part of the seats is, for given positions of the mechanism. Seats.tsx draws from this and seats/sweep.test.ts checks clearances with it. */
export interface RearPose { /** 0 upright, 1 folded */ dive: number; /** 0 down, 1 cushion raised */ tip: number; /** head restraint: 0 on its lowest notch, 1 raised */ up: number }
export interface FrontPose { /** metres ahead of the normal position */ slide: number; /** backrest: 0 normal, 1 laid back level */ recline: number }
/** Height of the raised head restraint above its lowest setting. PHOTO: 2008 UK cars show it almost on the backrest; EST: one notch. */
export const HEAD_UP = 0.03
/** Head restraint at its lowest, in the backrest foam's axes: its feet touch the top (PHOTO: Honda's side view) */
export const HEAD_AT = [0.572, 0] as const
/** Head restraint lifted out: it lies front side up on the boot carpet, whose top is at 0.477 (missing/lid.ts). CALCULATED: turned to where it would come to rest, on two lines of its back 90 mm apart. */
export const LOOSE = [-1.3, 0.4638, Math.PI + 0.124] as const
/** How far a head restraint is seen rising before it lies in the boot. CALCULATED: the left one stands under the centre belt's cover in the roof and would meet it at 0.07; by hand it is tilted past. */
export const PULL = { L: 0.055, R: 0.15 } as const
/** How far the laid-flat front backrest stays up from level, so that it rests on the folded rear seat */
export const LAID = 0.122
/** Front backrest and its head restraint */
export const FRONT_LEAN = Math.PI / 2 + DIM.lean, FRONT_HEAD = [0.565, -0.004, 0.02] as const
/** Side airbag cover and shoulder lever on the backrest. EST: how far out, limited by the pillar trim. */
export const BAG_AT = (s: number) => [0.245, 0.005, s * 0.257] as const, WALK_AT = (s: number) => [0.485, 0, s * 0.246] as const
export const frontLean = (recline: number) => FRONT_LEAN + ease(recline) * (Math.PI / 2 - DIM.lean - LAID)

/** EST: the backrest's foam gives where it comes to lie on the cushion. The space left for it follows from the photos of the folded seat. */
export const squash = (dive: number) => 1 - 0.36 * Math.max(0, (ease(dive) - 0.9) / 0.1)

const T = (x: number, y: number, z = 0, r = 0) => new THREE.Matrix4().makeRotationZ(r).setPosition(x, y, z)
const S = (x: number, y: number, z: number) => new THREE.Matrix4().makeScale(x, y, z), R = (a: 'X' | 'Y', r: number) => (a === 'X' ? new THREE.Matrix4().makeRotationX(r) : new THREE.Matrix4().makeRotationY(r))
export type Placed = Record<string, THREE.Matrix4>
/** Car axes from each rear part's own. `m` is the seat's middle within the section, from buildSeats(). */
export function rearParts(k: 'L' | 'R', m: number, q: RearPose): Placed {
  const w = k === 'L' ? WIDE : SLIM, e = DIM.rearW / 2, out = k === 'L' ? -1 : 1, car = T(0, 0, k === 'L' ? w / 2 - e : e - w / 2).multiply(S(1, 1, out)), at = (...M: THREE.Matrix4[]) => M.reduce((a, b) => a.multiply(b), car.clone())
  const p = solve(ease(q.dive), ease(q.tip)), arm = T(p.pivot[0], p.pivot[1], 0, p.cushion), seat = T(SEAT[0], SEAT[1]), hinge = T(HINGE[0], HINGE[1], 0, p.back), back = T(RISE, 0), head = T(HEAD_AT[0] + HEAD_UP * q.up, HEAD_AT[1], m), o = w / 2
  const O: Placed = { arms: at(arm), leg: at(arm, T(LEG_AT[0], LEG_AT[1], m, p.leg - p.cushion)), legEnd: at(arm, T(LEG_AT[0], LEG_AT[1], m, p.leg - p.cushion)), feet: at(hinge), brackets: at(T(HINGE[0], HINGE[1])), pins: at(T(HINGE[0], HINGE[1])), guides: at(T(GUIDE[0], GUIDE[1], m)), flap: at(T(HINGE[0] - 0.055, HINGE[1] + 0.0235, 0, p.back)) }
  for (const g of ['base', 'baseIn', 'baseSeam', 'tray', 'cover', 'rim', 'latchBox', 'cable']) O[g] = at(arm, seat)
  for (const g of ['back', 'backIn', 'backSeam', 'skirt']) O[g] = at(hinge, back, S(1, squash(q.dive), 1))
  for (const g of ['board', 'latch', 'latchPlate', 'latchCover', 'iso']) O[g] = at(hinge, back)
  for (const g of ['rest', 'restSeam', 'posts']) O[g] = at(hinge, back, head)
  O.caps = at(hinge, back, T(0.577, -0.024, m)); O.bezel = O.pull = at(hinge, back, T(0.574, -0.006, HANDLE(w))); O.striker = at(T(STRIKE_AT[0], STRIKE_AT[1], o, LEAN))
  return O
}
/** The same for a front seat, `s` = -1 for the passenger's on the left. `fixed` parts stay on the floor. */
export function frontParts(s: -1 | 1, q: FrontPose): { fixed: Placed; moving: Placed } {
  const car = (x: number) => T(DIM.front[0] + x, 0, s * DIM.z), mv = car(q.slide), at = (...M: THREE.Matrix4[]) => M.reduce((a, b) => a.multiply(b), mv.clone()), mir = S(1, 1, s)
  const side = T(0, DIM.front[1], s * 0.262).multiply(mir), seat = T(DIM.baseAt[0], DIM.baseAt[1], 0, 0.1), back = T(DIM.pivotAt[0], DIM.pivotAt[1], 0, frontLean(q.recline)), tall = S(DIM.tall, 1, 1), buckle = T(0.0915, 0.5385, -s * 0.255, -0.3).multiply(mir)
  const O: Placed = { bar: at(), shield: at(side), lever: at(side), base: at(seat), baseIn: at(seat), baseSeam: at(seat), stalk: at(buckle), buckle: at(buckle) }
  for (const g of ['back', 'backIn', 'backSeam', 'panel', ...(s < 0 ? ['pocket', 'hem'] : [])]) O[g] = at(back, tall)
  O.rest = O.restSeam = at(back, T(FRONT_HEAD[0], FRONT_HEAD[1], 0, FRONT_HEAD[2])); O.bag = at(back, T(...BAG_AT(s)), R('X', s * 0.1), mir); O.walk = O.walkLever = at(back, T(...WALK_AT(s)), R('Y', s * 0.14), mir)
  return { fixed: { rails: car(0), feet: car(0).multiply(mir) }, moving: O }
}
