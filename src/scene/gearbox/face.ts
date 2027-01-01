/**
 * Engine face of the clutch housing, from five photographs of a 21210-PWL-A00 gearbox. The five cameras and the hole positions were
 * solved together: holes land within 1 to 3 px, about 0.5 mm, of where they are seen. Scale: the 58 mm oil seal (MANUAL) in three
 * photos and three printed sizes on the end-view drawing put the mainshaft 184 +/- 3 mm from the differential.
 * Photo frame: millimetres from the mainshaft, x towards the front, y DOWN, z = depth from the engine face into the gearbox.
 * Everything exported is in powertrain metres, turned so that the differential falls on DIFF.
 */
import { DIFF } from '../../data/layout'
import * as THREE from 'three'
type V2 = [number, number]
/** Plane of the joint between the engine and the clutch housing */
export const FACE_Z = -0.172
const DIFF_PHOTO: V2 = [-180.2, 37]
export const TURN = Math.atan2(DIFF[1], DIFF[0]) - Math.atan2(-DIFF_PHOTO[1], DIFF_PHOTO[0]), CO = Math.cos(TURN), SI = Math.sin(TURN)
/** Photo frame to powertrain axes */
export const fromPhoto = ([x, y]: V2): V2 => [(x * CO + y * SI) / 1000, (x * SI - y * CO) / 1000]
/** The two holes nearest the differential, then clockwise seen from the engine. r = hole radius; thread = tapped in the housing */
export const FACE_HOLES = ([
  [-174.2, -61.1, 6], [-161.7, -24, 6], [-82.4, -173.9, 6.2], [84.2, -186.7, 6.2], [120.9, -108.3, 6], [163.4, -22.2, 6.2], [109.8, 131.2, 6.2], [-97.2, 141.5, 6],
] as [number, number, number][]).map(([x, y, r]) => ({ at: fromPhoto([x, y]), r: r / 1000 }))
/** Two small tapped holes in the lower edge, for the flywheel cover */
export const COVER_HOLES = ([[-30.6, 153], [65.8, 148.4]] as V2[]).map(fromPhoto)
/** Outer and inner edge of the machined face round the clutch, without the differential's box */
export const FACE_OUT = ([[-127.0, -102.5], [-113.6, -126.1], [-99.6, -150.7], [-97.4, -162.5], [-96.3, -177.3], [-91.0, -186.6], [-83.1, -189.5], [-74.9, -186.6], [-69.1, -177.5], [-60.3, -174.9], [-23.7, -176.5], [48.1, -179.6], [64.2, -180.9], [70.8, -187.4], [74.2, -196.3], [82.7, -200.2], [90.3, -198.2], [98.4, -192.6], [102.8, -180.3], [117.0, -149.4], [129.9, -122.2], [131.9, -117.1], [141.1, -113.0], [153.4, -110.9], [165.4, -99.6], [177.2, -86.3], [182.5, -66.8], [181.0, -50.4], [175.6, -34.0], [176.7, -28.9], [177.8, -19.6], [173.7, -11.3], [164.4, -7.3], [159.3, 2.9], [154.3, 34.1], [146.1, 61.1], [141.0, 80.0], [134.8, 97.8], [126.6, 124.3], [126.0, 135.1], [120.0, 142.7], [109.7, 144.9], [93.1, 145.9], [72.4, 148.1], [71.5, 154.2], [65.9, 154.6], [57.9, 151.3], [22.7, 156.7], [-18.8, 158.8], [-31.3, 160.5], [-37.5, 155.5], [-41.6, 153.3], [-80.9, 155.4], [-105.7, 155.6], [-111.6, 145.5], [-119.2, 126.1], [-127.1, 116.4], [-138.6, 84.9], [-142.8, 68.4], [-148.0, 63.3], [-148.0, 58.1], [-151.2, 41.7], [-157.3, 37.8], [-165.4, 25.8], [-176.5, -14], [-183.5, -30], [-186.5, -58], [-182.5, -73.5], [-170, -77], [-150, -72]] as V2[]).map(fromPhoto)
export const FACE_IN = ([[-129.5, -82.5], [-124.1, -100.4], [-92.4, -149.7], [-81.3, -160.5], [-56.5, -165.5], [82.2, -172.5], [96.3, -168.4], [105.4, -158.4], [117.0, -130.3], [110.5, -116.3], [109.5, -104.2], [120.8, -97.6], [131.0, -100.9], [145.3, -99.8], [159.7, -89.5], [170.1, -75.1], [172.3, -54.6], [167.3, -40.3], [153.9, -30.2], [150.8, -22.0], [149.9, -11.7], [154.1, -3.4], [144.9, 36.0], [133.7, 77.7], [134.1, 83.8], [122.2, 117.8], [108.8, 118.9], [98.7, 124.3], [95.9, 135.1], [78.5, 142.6], [43.3, 145.8], [22.6, 148.6], [-18.8, 147.9], [-39.4, 144.6], [-82.7, 144.5], [-83.5, 133.7], [-90.6, 127.8], [-102.9, 127.8], [-111.0, 126.1], [-126.0, 85.8], [-137.1, 58.8], [-142.7, 22.1], [-143.8, 2.0], [-150.1, -34.4], [-139.4, -60.5]] as V2[]).map(fromPhoto)
/** Rear mount flange beside the differential: FOUR tapped holes in a flat face that looks towards the bulkhead. +/- 5 mm (one photo) */
export const REAR_FACE_X = -283
export const REAR_HOLES = ([[-283, -11.5, 61], [-283, -12.5, 20], [-283, 76.6, 56], [-283, 76, 18]] as [number, number, number][]).map(([x, y, z]): [number, number, number] => [...fromPhoto([x, y]), FACE_Z - z / 1000])
export const REAR_NORMAL: V2 = [-CO, -SI]

/** Powertrain axes (m) back to the photo frame (mm) */
export const toPhoto = ([x, y]: V2): V2 => [(x * CO + y * SI) * 1000, (x * SI - y * CO) * 1000]
const FRAME = new THREE.Matrix4().set(CO / 1000, SI / 1000, 0, 0, SI / 1000, -CO / 1000, 0, 0, 0, 0, -1 / 1000, FACE_Z, 0, 0, 0, 1)
/** Moves a geometry built in the photo frame, in millimetres, into powertrain axes. */
export const place = (g: THREE.BufferGeometry) => { g.applyMatrix4(FRAME); g.normalizeNormals(); return g }
const point = (x: number, y: number, z: number): [number, number, number] => [...fromPhoto([x, y]), FACE_Z - z / 1000]
/** Studs of the top mount: centre of each seat, and the direction they stand in. Four photos, +/- 4 mm */
export const STUDS_PHOTO: [number, number, number][] = [[-9.4, -103, 227.7], [-89.1, -51.8, 298.4]]
export const TOP_STUDS = STUDS_PHOTO.map(p => point(...p))
export const TOP_AXIS: V2 = (([x, y]: V2): V2 => [x * 1000, y * 1000])(fromPhoto([0.098, -0.995]))
/** Reversing lamp switch: middle of its seat on top of the casing; it stands along SWITCH_AXIS. Three photos, +/- 5 mm */
export const SWITCH_PHOTO: [number, number, number] = [3.8, -96.3, 197.6]
export const REV_SWITCH = point(...SWITCH_PHOTO), SWITCH_AXIS: V2 = [-SI, CO]
/** Speed sensor: where its axis meets the flat top of the differential's box. PHOTO, z follows the gear inside */
export const SENSOR_PHOTO: [number, number, number] = [DIFF_PHOTO[0] - 53.5, -29, 44.5]
export const SENSOR_SEAT = point(...SENSOR_PHOTO)

/** The detents press down from the top of the casing (PHOTO: two set screws). Rod C has no screw of its own: the manual shows two. */
export const DETENT_DIR = Math.PI / 2 + TURN
