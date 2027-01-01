/** Where the car stands. Everything that depends on ride height is derived from here; the body itself never moves. */
import { CAR } from '../../data/spec'

/**
 * How far the hub centres sit below the free tyre radius, in car axes. PHOTO: on Honda's square-on side view (2005 UK brochure) the
 * distance from the hub line to the lower window line is 10 mm more than it was in the model with the hubs at the free radius
 * (median of 12 stations, 7 to 13 mm over the camera distances and heights tried). With the road below it this also gives the published height of 1525 mm.
 */
export const DROP = 0.01
/** Hub centres, car axes */
export const HUB_Y = CAR.tyreR - DROP
/**
 * Hub height above the road with the car standing on its tyres. PHOTO: 271 mm front and 277 mm rear on Honda's side view of this
 * tyre size, against a free radius of 292 mm. One mean value is used.
 */
export const LOADED_R = 0.275
/** Road height, car axes */
export const GROUND_Y = HUB_Y - LOADED_R
/**
 * Base line of the frame repair chart, car axes. EST, about +-20 mm: Honda does not print its height. 0.240 fits the rear damper's length (0.239),
 * the boot floor (0.246) and the 140 mm ground clearance (0.232 or more). The rear wheel housing (0.205) and the rear footwell (0.272) do not fit it.
 * Everything taken from the chart must read this value.
 */
export const CHART_BASE = 0.24
