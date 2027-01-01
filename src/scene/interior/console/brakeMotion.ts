/**
 * One motion for the whole handbrake: lever, rod, equaliser, both cables and the levers on the rear calipers (chassis/corner/Corners.tsx).
 * No shapes here, so that the brakes can read it without loading the console. Lengths in metres, car axes unless noted.
 */
import * as THREE from 'three'
import { vehicle } from '../../../sim/vehicle'

type V3 = [number, number, number]
/** Pivot. PHOTO: its side of the car, and its height from two pictures solved together on the pocket's corners (16 mm lower than first drawn, give or take 5; the released angle came out at 2 degrees, give or take 2). EST: how far forward. Turn of the lever from released to applied. MANUAL gives 7 to 10 clicks for cars with rear drums; the angle per click is EST. */
export const HAND = { at: [0.01, 0.475, -0.025] as V3, off: 0.005, on: 0.34, clicks: 8 }
export const CLICK = (HAND.on - HAND.off) / HAND.clicks
/**
 * DRAWING (manual SAA2E00D00060845111KBAD01, SAA2J00D00060800000MCJD03): the rod hooks into the bottom of the lever's plate, below the pivot, and runs back and down
 * to the equaliser; the cables carry on in the same line to their guide on the tunnel. EST: all lengths. The arm is chosen so that the cables' pull turns the caliper levers by about 20 degrees.
 */
const ARM = 0.045, HOOK = -1.146 // radians, lever released
export const ROD = 0.118 // hook to the equaliser's pin
export const GUIDE = new THREE.Vector3(-0.1, 0.327, 0) // where the cables' line meets the guide
/** The rod's hook with the lever turned by `a`, from the pivot */
export const hookAt = (a: number, out = new THREE.Vector3()) => out.set(ARM * Math.cos(HOOK + a), ARM * Math.sin(HOOK + a), 0)
export const hookCar = (a: number, out = new THREE.Vector3()) => { hookAt(a, out); out.x += HAND.at[0]; out.y += HAND.at[1]; out.z += HAND.at[2]; return out }
const H = new THREE.Vector3(), rest = hookCar(HAND.off).distanceTo(GUIDE)
/** How far the cables are drawn forward with the lever turned by `a`. A pulled rod, equaliser and cables lie in one straight line, so this is simply how much further the hook is from the guide. */
export const pullAt = (a: number) => hookCar(a, H).distanceTo(GUIDE) - rest
export const angleAt = (n: number) => HAND.off + (HAND.on - HAND.off) * n
export const FULL_PULL = pullAt(HAND.on)

/** The pawl's pin from the pivot, in the lever's axes, and its turn when a tooth passes and when the button is right in. EST */
export const PAWL: [number, number] = [0.0575, 0.0135], LIFT = { tooth: 0.14, button: 0.24 }

/** Present state: `now` 0 released to 1 applied, `angle` of the lever, `pull` on the cables, `press` of the button (0 to 1), `click` how far the pawl is lifted by a tooth passing under it (0 to 1). */
export const brakeTravel = { now: 0, angle: HAND.off, pull: 0, press: 0, click: 0 }
let raw = 0, seen = -1
/** Everything that moves with the handbrake calls this each frame with the scene's clock; the first call of a frame does the work. */
export function stepBrake(time: number) {
  if (time === seen) return brakeTravel
  const dt = seen < 0 ? 0 : Math.min(0.1, Math.max(0, time - seen)), want = vehicle.handbrake ? 1 : 0, before = raw, B = brakeTravel; seen = time
  raw += Math.sign(want - raw) * Math.min(Math.abs(want - raw), dt * 3.2)
  // on the way up the pawl drops from tooth to tooth; letting the lever down needs the button, which holds the pawl clear
  const n = raw * HAND.clicks, f = n - Math.floor(n + 1e-9), up = want > before && raw < 1
  B.now = up ? (Math.floor(n + 1e-9) + Math.max(0, f) ** 0.6) / HAND.clicks : raw
  B.click = up ? Math.max(0, f) ** 0.6 : 0
  const press = want < raw || (want === 0 && raw > 0) ? 1 : 0; B.press += Math.sign(press - B.press) * Math.min(Math.abs(press - B.press), dt * 14)
  B.angle = angleAt(B.now); B.pull = pullAt(B.angle)
  return B
}
