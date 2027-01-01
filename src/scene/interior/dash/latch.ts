import type { P2 } from './anchors'
import { faceX, pad, type V3 } from './form'

/* Numbers only: the production build works them out once, because they need the whole roof line (PLAIN in perf/bake/plugin.mjs). */
/** Row of the pad where the airbag panel starts, about 115 mm ahead of the seam. EST */
export const BROW = 6.4
/** Door in the airbag panel that opens. The seam is hidden from outside, so its size is EST from the width of the module in the drawing. */
export const LID = { z: [-0.52, -0.2] as P2, hinge: pad(BROW, -0.36) }
/** Angle the airbag door swings through: up past vertical, back over the pad. EST */
export const LID_OPEN = 2.9
/** Middle of the latch and how far the lid leans there. PHOTO */
export const LATCH = (() => { const y = 0.9268, z = -0.3565, d = 0.013; return { y, z, x: faceX(y, z), tilt: Math.atan2(faceX(y + d, z) - faceX(y - d, z), 2 * d), yaw: -Math.atan2(faceX(y, z + 0.03) - faceX(y, z - 0.03), 0.06) } })()
/** The switch plate's bay at the foot of the driver's vent pod. PHOTO: a close view of the plate and the vent above it, scaled from the vent; 3 mm set-in is EST. */
export const PLATE = { z0: 0.5695, z1: 0.6405, y0: 0.7815, y1: 0.8285 }
export const PZ = (PLATE.z0 + PLATE.z1) / 2, PY = (PLATE.y0 + PLATE.y1) / 2
export const SWITCHES = { at: [faceX(PY, PZ) + 0.0022, PY, PZ] as V3, tilt: Math.atan((faceX(PLATE.y1, PZ) - faceX(PLATE.y0, PZ)) / (PLATE.y1 - PLATE.y0)) }
