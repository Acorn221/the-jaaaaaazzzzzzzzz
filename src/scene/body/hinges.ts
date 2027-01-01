import type { Opening } from '../../store'
/** How far each panel has actually swung, in radians, so struts and stays can follow it. */
export const SWING: Record<Opening, number> = { FL: 0, FR: 0, RL: 0, RR: 0, bonnet: 0, boot: 0, flap: 0 }
/** Hinge axes. EST: the door pins stand just inside the skin, found by swinging the door against the wing, sill, pillars and neighbouring door through the full angle. The bonnet turns about its rear corners (manual, "Hood Adjustment"), not its middle. */
export const AXIS = { front: [0.776, 0.6, 0.781], rear: [-0.267, 0.6, 0.777], bonnet: [0.95, 0.965, 0], boot: [-1.47, 1.45, 0] } as const satisfies Record<string, readonly [number, number, number]>
/** How far the front pins lean out towards the bottom, in radians (EST, 0.9 degrees): the door lifts slightly as it opens, so its lower front corner clears the sill. */
export const LEAN = { front: 0.015, rear: 0 } as const
/** Front and rear doors: Honda Europe press text, 2002: "about 70 degrees" and "almost 70"; 68 for the rear is our reading of that. */
export const OPEN = { front: (70 * Math.PI) / 180, rear: (68 * Math.PI) / 180, bonnet: 0.86, boot: -1.3 } as const
/** Where a door's pin line stands, across the car, at a height. */
export const pinZ = (w: 'F' | 'R', y: number) => { const k = w === 'F' ? 'front' : 'rear'; return AXIS[k][2] - (y - AXIS[k][1]) * Math.tan(LEAN[k]) }
