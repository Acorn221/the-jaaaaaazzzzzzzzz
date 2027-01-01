/** Values shared between the dashboard, the airbags and the driver's controls. */
/** Steering wheel centre (car x, y, z) and how far the wheel leans back from upright, radians. The column and its shaft follow.
 * PHOTO: the rim seen through the glass in three outside photos, solved together with two brochure cabin photos that also show
 * the front corner of the door glass. Good to about 15 mm in x, 11 mm in y, 6 mm in z and 3 degrees; the real column tilts too. */
export const WHEEL = { at: [0.403, 0.936] as [number, number], z: 0.33, tilt: 0.36 }
/** Airbag deployment, 0 to 1. The driver's cover swings open once t passes 0.02. */
export const srs = { t: 0 }
