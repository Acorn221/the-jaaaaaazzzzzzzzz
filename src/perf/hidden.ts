import type { UI } from '../store'

/** Parts no pixel of which shows through the closed casings, from 14 directions round the engine and the gearbox. The crank,
    chain, countershaft, rods, cam and synchros stay out of this list: a little of each can be seen through openings. */
export const INSIDE = new Set<string>(['piston', 'valveIn', 'valveEx', 'rocker', 'mainshaft'])

/** Nothing picked, ghosted or hidden by hand: any of those can open a view of what lies behind. */
const untouched = (u: UI) => u.selected === null && !u.slice && !(u as { hidden?: string[] }).hidden?.length
/** True when the closed casings hide everything in INSIDE: nothing cut, glazed, removed, pulled apart or picked. */
export const sealed = (u: UI) => u.casing === 'solid' && u.explode === 0 && untouched(u)

/** Parts wholly out of sight with the car shut up, checked the same way from 28 places round the nose, 0.87 m up or higher. */
export const BONNET = new Set<string>([...INSIDE, 'block', 'bearingBridge', 'headGasket', 'valveCover', 'oilCap', 'oilPump', 'head', 'crank', 'rod', 'cam', 'chain', 'plugIn', 'plugEx', 'coils', 'intake', 'throttle',
  'airbox', 'injectors', 'alternator', 'egr', 'thermostat', 'engineMount', 'starter', 'dipstick', 'flywheel', 'clutch', 'synchro', 'diff'])
/** True when the closed body hides everything in BONNET from a high enough eye. */
export const covered = (u: UI) => u.body === 'solid' && u.explode === 0 && untouched(u) && !Object.values(u.open).some(Boolean)
/** Eye height and distance from the engine, metres, from which BONNET was checked. */
export const ABOVE = 0.87, BEYOND = 1.6
