import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef } from 'react'
import { built } from '../../../perf/build'
import * as THREE from 'three'
import { CAR } from '../../../data/spec'
import { ENGINE_AT } from '../../../data/layout'
import { vehicle } from '../../../sim/vehicle'
import { bevelled, coil, cyl, floorTop, latheZ, merge, rbox, tube, type V3 } from '../../chassis/geo'
import { SHAFT_FROM } from '../../chassis/rack/layout'
import { CLUTCH_NUTS, studNut } from '../../bay/clutch'
import { M } from '../../mats'
import { Part } from '../../Part'
import { AirbagCover, coverGeo } from './AirbagCover'
import { LEVERS } from '../console/Console'
import { PLACE } from '../console/geo'
import { SHIFT_Z } from '../../gearbox/layout'
import { SHIFT_AT, SHIFT_N } from '../../gearbox/trace'
import { WHEEL } from './shared'
import { jointCover } from './cover'
import { arm, GAS, GAS_FACE, gasArm, gasPad, hang, PAD_TILT, rubberPad } from './pedal'
import { armBend, BRAKE_FACE, BRAKE_PAD_Z, BRAKE_ROD, BRAKE_TURN, CLUTCH_FACE, CLUTCH_PAD_Z, CLUTCH_ROD, CLUTCH_TURN, COLUMN_END, JOINT_LOW, PAD_Y, padAt, PEDAL_Z, pinX, pinY, PIVOT, type Rod, rodLength, rodTilt, SHAFT_TOP } from './rods'
import { round, scoop, stalks, surrounds } from './stalk'
import { dome, gripTexture, insert, legend, legends, mirrored, mix, rearGeo, rimGeo, shroud, trimTop, turn, type V2 } from './build'
import { keeper } from '../../../perf/kept'

const keep = keeper()

/**
 * Driver's controls of the UK 1.4 SE. MANUAL = Honda workshop manual figure, DRAWING = shape from its drawings,
 * PHOTO = measured from the 2005 UK brochure, EST = judged.
 */
const DIM = {
  z: WHEEL.z, at: WHEEL.at, tilt: WHEEL.tilt,
  jointLow: JOINT_LOW, pinion: SHAFT_FROM, // EST height; the lower shaft leaves the torque sensor in chassis/rack
  pivot: PIVOT, padTilt: PAD_TILT, pedalZ: PEDAL_Z,
  // the clutch and brake heights and strokes (MANUAL) are in rods.ts, the accelerator is in pedal.ts; the pivot was chosen so that the stroke clears the carpet
  padZ: [CLUTCH_PAD_Z, BRAKE_PAD_Z, GAS.padZ], columnEnd: COLUMN_END,
}
/** The two push rods, drawn from the clevis pin along +x; rods.ts places them */
const RODS = [CLUTCH_ROD, BRAKE_ROD], turnOf = [0, 0]
const pushRod = (r: Rod, t: number) => merge([turn([[0, 0.016], [t, 0.016], [t, rodLength(r) - 0.004], [t * 0.6, rodLength(r)], [0, rodLength(r)]], [0, 0, 0], [1, 0, 0], 18), rbox(0.012, 0.016, 0.022, 0.002).translate(0.018, 0, 0),
  ...SIDES.map(s => rbox(0.032, 0.016, 0.003, 0.0012).translate(0.006, 0, s * 0.0095)), cyl(t * 2, 0.006, 6).rotateZ(PI / 2).translate(0.0275, 0, 0), cyl(0.0042, 0.026, 16).rotateX(PI / 2), cyl(0.0068, 0.0025, 18).rotateX(PI / 2).translate(0, 0, 0.0125)])
const PI = Math.PI, SIDES = [-1, 1] as const, Z = DIM.z
/** Studs on the gearbox's shift and select levers in neutral, car axes; the offsets are those in gearbox/details.ts, on the leaning turret. */
const stud = (x: number, y: number, z: number): V3 => [ENGINE_AT[0] + SHIFT_AT[0] + x * SHIFT_N[1] + y * SHIFT_N[0], ENGINE_AT[1] + SHIFT_AT[1] - x * SHIFT_N[0] + y * SHIFT_N[1], ENGINE_AT[2] + SHIFT_Z + z]
/** Where the lever housing's four bolts meet the top of the tunnel, car axes; places EST, clear of the pipe on top of the tank */
const SEATS = [-0.06, 0.06].flatMap(d => [-0.038, 0.038].map((z): V3 => [LEVERS.gear[0] + d, floorTop(LEVERS.gear[0] + d, z), z]))
const SHIFT_PIN = stud(0.034, 0.068, 0), SELECT_PIN = stud(-0.042, 0.002, -0.042)
const plate = new THREE.MeshStandardMaterial({ color: '#c3c8cc', roughness: 0.2, metalness: 0.9 })
/** Seen from both sides once the airbag cover is open */
const shell = new THREE.MeshStandardMaterial({ color: '#242424', roughness: 0.6, side: THREE.DoubleSide })
/** Satin silver paint, a little warm. PHOTO A9 (2008 SE): even silver with soft highlights and no mirror-like glints; the numbers are EST, by eye */
const silver = new THREE.MeshStandardMaterial({ color: '#a4a29d', roughness: 0.5, metalness: 0.55 })
/** Bends an arm sideways below the push rod by `off`; the pivot's end stays straight */
const bendArm = (g: THREE.BufferGeometry, off: number) => { const q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) + off * armBend(q.getY(i))); g.computeVertexNormals(); return g }
const hexBolt = (r: number, h: number) => merge([cyl(r, h, 6), cyl(r * 1.35, h * 0.25, 20).translate(0, -h * 0.4, 0)])

/** Shapes, for perf/pageBuilders.ts */
export function controlShapes() {
    // ---- wheel
    const oval = (x: number, y: number, w: number, h: number) => { const r = Math.min(w, h) / 2, k = Math.max(w, h) / 2 - r; return dome(u => { const a = u * 2 * PI, s = Math.sin(a); return [r * Math.cos(a), r * s + (h > w ? k * Math.sign(Math.round(s * 1e6)) : 0)] }, [[0.01, 0.0034], [0.7, 0.0032], [0.92, 0.0024], [1, 0.0008], [1, -0.003]], 40).rotateZ(-0.09).translate(x, y, trimTop(x)) }
    const cover = coverGeo()
    const wheel = {
      rim: rimGeo(), trims: merge(SIDES.map(insert)), rear: merge([rearGeo(), ...[-1, 1].map(s => bevelled([[s * 0.036, -0.1], [s * 0.066, -0.066], [s * 0.056, -0.06], [s * 0.026, -0.094]] as V2[], 0.002, 0.0005).translate(0, 0, -0.037))]),
      // audio buttons on the left spoke, positions from the photo
      dark: merge([oval(-0.123, -0.002, 0.0155, 0.047), oval(-0.1035, 0.0175, 0.0165, 0.0165), oval(-0.1045, -0.012, 0.0145, 0.034)]),
      hub: merge([cyl(0.024, 0.012, 32).rotateX(PI / 2).translate(0, 0, -0.039), hexBolt(0.0095, 0.006).rotateX(PI / 2).translate(0, 0, -0.0315), rbox(0.05, 0.02, 0.008, 0.003).translate(0, 0.036, -0.036), ...[[0, 1], [1.5, 0.8], [-1.5, 0.8]].map(([a]) => rbox(0.03, 0.09, 0.007, 0.003).translate(0, -0.055, -0.0365).rotateZ(a as number))]),
      tags: merge([legend(2, 0.0135, 0.044).rotateZ(-0.09).translate(-0.123, -0.002, trimTop(0.123) + 0.0038), legend(3, 0.0135, 0.0135).rotateZ(-0.09).translate(-0.1035, 0.0175, trimTop(0.1) + 0.0038), legend(4, 0.0125, 0.0315).rotateZ(-0.09).translate(-0.1045, -0.012, trimTop(0.1) + 0.0038)]),
    }
    // ---- column, in the wheel's axes: -z runs down the shaft
    const keyAt: V3 = [0.0655, -0.033, -0.13], keyTo: V3 = [0.095, -0.036, -0.112]
    const screws: V2[] = [[-0.035, -0.036], [0.035, -0.036], [0, -0.062]]
    const column = {
      shroud: merge([shroud(true), shroud(false), surrounds(), turn([[0, 0], [0.0165, 0], [0.0175, 0.006], [0.0155, 0.0105], [0.0118, 0.011]], keyAt, keyTo, 28)]),
      black: merge([stalks(), latheZ([[0.013, -0.046], [0.036, -0.046], [0.0385, -0.049], [0.0385, -0.064]], 48), // cable reel
        ...SIDES.map(s => cyl(0.0032, 0.012, 14).rotateX(PI / 2).translate(s * 0.0252, 0, -0.043)), // its two drive pins, DRAWING
        // tilt lever: a flat paddle below the left side of the column, DRAWING
        bevelled([[-0.02, -0.056], [-0.058, -0.052], [-0.096, -0.044], [-0.1, -0.035], [-0.092, -0.031], [-0.056, -0.04], [-0.02, -0.044]], 0.012, 0.003).translate(0, 0, -0.176),
        ...screws.map(([x, y]) => latheZ([[0.0042, -0.0545], [0.0042, -0.0535], [0.0058, -0.0535], [0.0058, -0.0545]], 18).translate(x, y, 0)),
        rbox(0.026, 0.034, 0.0095, 0.0038, 4).translate(0.114, -0.0375, -0.1), rbox(0.03, 0.052, 0.011, 0.0048, 4).rotateZ(0.12).translate(0.1175, -0.094, -0.1)]),
      steel: merge([cyl(0.0215, 0.27, 28).rotateX(PI / 2).translate(0, 0, -0.215), turn([[0, 0], [0.0105, 0], [0.0105, 0.0095], [0.0035, 0.0095], [0.0035, 0.018], [0, 0.018]], [0.0935, -0.0358, -0.1129], [0.12, -0.038, -0.097], 24),
        // sliding capsules, tilt bracket and its spring, DRAWING
        rbox(0.115, 0.005, 0.045, 0.002).translate(0, 0.023, -0.205), rbox(0.15, 0.005, 0.03, 0.002).translate(0, 0.028, -0.33), ...SIDES.flatMap(s => [rbox(0.005, 0.085, 0.06, 0.002).translate(s * 0.032, -0.012, -0.205), cyl(0.0055, 0.01, 6).translate(s * 0.048, 0.028, -0.205), cyl(0.0055, 0.01, 6).translate(s * 0.062, 0.034, -0.33)]), cyl(0.0045, 0.1).rotateZ(PI / 2).translate(-0.006, -0.05, -0.17), coil(0.009, 0.0015, 7, 0.05).translate(0.03, -0.055, -0.235),
        new THREE.TorusGeometry(0.0085, 0.0009, 8, 28).rotateY(0.5).translate(0.1165, -0.0625, -0.1)]),
      tags: merge([round(7, 1, 0.1075, 0.052, 0.024, 0.01205), round(6, -1, 0.0785, 0.02, 0.0067, 0.0098)]), scoop: scoop(),
    }
    // ---- shaft from the column to the rack
    const top = SHAFT_TOP
    const yoke = (y: number, dir: number, q: number) => merge([turn([[0.0085, 0], [0.0135, 0], [0.0135, 0.02], [0.0085, 0.02]], [0, y + dir * 0.034, 0], [0, y + dir * 0.012, 0], 24), ...SIDES.map(s => bevelled([[-0.008, 0], [-0.006, 0.02], [0.006, 0.02], [0.008, 0]].map(([x, h]) => [x, y + dir * (0.018 - h)] as V2), 0.004, 0.001).translate(0, 0, s * 0.0135 - 0.002).rotateY(q)), cyl(0.0042, 0.034, 14).rotateX(PI / 2).rotateY(q).translate(0, y, 0), cyl(0.0045, 0.034, 6).rotateX(PI / 2).translate(0.012, y + dir * 0.026, 0)])
    const len = Math.hypot(...top.map((v, i) => v - DIM.jointLow[i])), len2 = Math.hypot(...DIM.jointLow.map((v, i) => v - DIM.pinion[i]))
    const shaft = { top, len, len2,
      mid: merge([yoke(0, 1, 0), yoke(len, -1, 0), cyl(0.0095, len - 0.05, 20).translate(0, len / 2, 0), cyl(0.0128, len * 0.27, 24).translate(0, len * 0.75, 0)]),
      low: merge([yoke(len2, -1, PI / 2), cyl(0.0085, len2 - 0.02, 20).translate(0, len2 / 2 - 0.01, 0)]),
    }
    // ---- pedals: the origin of each is its pivot
    const face = [CLUTCH_FACE, BRAKE_FACE, GAS_FACE]
    const pedal = {
      arms: [merge([bendArm(arm(hang(face[0], 0.029, 0.025), 0.032, 0.017, 0.007), DIM.padZ[0]), cyl(0.011, 0.03).rotateX(PI / 2), rbox(0.01, 0.034, 0.036, 0.002).rotateZ(-DIM.padTilt).translate(face[0][0] + 0.0155, face[0][1] - 0.006, DIM.padZ[0])]),
        merge([arm(hang(face[1], 0.031, 0.026), 0.034, 0.02, 0.008), cyl(0.012, 0.034).rotateX(PI / 2), rbox(0.01, 0.034, 0.036, 0.002).rotateZ(-DIM.padTilt).translate(face[1][0] + 0.0155, face[1][1] - 0.006, DIM.padZ[1])]),
        gasArm()],
      rods: [pushRod(CLUTCH_ROD, 0.0042), pushRod(BRAKE_ROD, 0.005)], pads: [rubberPad(0.058, 0.05, 5), rubberPad(0.064, 0.05, 5), gasPad()], face,
      bracket: merge([...[DIM.pedalZ[0] - 0.034, DIM.pedalZ[0] + 0.034 /* EST: far enough apart for the cylinder's two nuts */, DIM.pedalZ[1] - 0.027, DIM.pedalZ[1] + 0.027].map(z => bevelled([[1.109, 0.685], [1.109, 0.837], [0.925, 0.843], [0.888, 0.81], [0.89, 0.755], [0.945, 0.72]], 0.003, 0.0008).translate(0, 0, z - 0.0015)), rbox(0.18, 0.004, 0.176, 0.001).translate(1.016, 0.84, 0.282),
        cyl(0.0055, 0.2).rotateX(PI / 2).translate(DIM.pivot[0], DIM.pivot[1], 0.2755), ...[DIM.pedalZ[0] - 0.016, DIM.pedalZ[1] - 0.019].map(z => coil(0.0165, 0.0014, 4, 0.012).rotateX(PI / 2).translate(DIM.pivot[0], DIM.pivot[1], z - 0.006)),
        // stop bolt for the clutch pedal, and the plates the push rods pass through, DRAWING
        merge([cyl(0.004, 0.04, 14), hexBolt(0.0068, 0.007).translate(0, 0.02, 0)]).rotateZ(1.1).translate(DIM.pivot[0] - 0.028, DIM.pivot[1] - 0.047, DIM.pedalZ[0]), rbox(0.006, 0.05, 0.066, 0.002).translate(1.106, CLUTCH_ROD.seat[1], CLUTCH_ROD.seat[2]), rbox(0.006, 0.062, 0.05, 0.002).translate(1.106, BRAKE_ROD.seat[1], BRAKE_ROD.seat[2]),
        rbox(0.198, 0.045, 0.004, 0.0015).translate(1.008, 0.775, DIM.pedalZ[2] - 0.02), cyl(0.005, 0.03).rotateX(PI / 2).translate(DIM.pivot[0], DIM.pivot[1], DIM.pedalZ[2] - 0.008), tube([[0.928, 0.797, DIM.pedalZ[2]], [0.985, 0.806, DIM.pedalZ[2] - 0.003], [1.04, 0.808, 0.424], [1.097, 0.8, 0.4028]], 0.0024, 40, 10) /* accelerator cable, to where engine/bolton/throttleShape.ts takes it through the bulkhead; route EST */]),
      nuts: merge(CLUTCH_NUTS.map(q => studNut(q, -1))),
      switch: merge([rbox(0.03, 0.02, 0.02, 0.003).translate(0.865, 0.735, DIM.pedalZ[1]), cyl(0.0045, 0.02, 14).rotateZ(PI / 2).translate(0.888, 0.733, DIM.pedalZ[1])]),
    }
    // ---- linkage below the console and floor. The levers themselves belong to the console
    const linkage = {
      // housing with a deep cup at each corner for its bolt, cable trough at the front: DRAWING B34 (Honda's 2008 UK catalogue), which shows the two rear cups;
      // the front pair and all sizes are EST. It is hidden by the console until pulled apart.
      housing: merge([...SEATS.map(([x, y, z]) => latheZ([[0.0082, 0.005], [0.0142, 0.005], [0.0142, 0.443 - y], [0.017, 0.443 - y], [0.017, 0.002], [0.0082, 0.002], [0.0082, 0.005]], 28).rotateX(-PI / 2).translate(x - LEVERS.gear[0] + 0.47, y + 0.005 - PLACE[1] + 0.008, z)), rbox(0.1, 0.03, 0.09, 0.006).translate(0.47, 0.404, 0), rbox(0.14, 0.006, 0.12, 0.002).translate(0.47, 0.391, 0), ...SIDES.flatMap(s => [rbox(0.11, 0.024, 0.006, 0.002).translate(0.575, 0.402, s * 0.046), cyl(0.014, 0.02).translate(0.6, 0.4, s * 0.054), ...[0, 1, 2, 3].map(i => rbox(0.004, 0.022, 0.008, 0.001).translate(0.435 + i * 0.022, 0.404, s * 0.049))]), rbox(0.11, 0.024, 0.006, 0.002).translate(0.575, 0.402, 0), latheZ([[0.013, 0.016], [0.019, 0.012], [0.021, 0]], 28).rotateX(-PI / 2).translate(0.47, 0.418, 0)]).translate(LEVERS.gear[0] - 0.47, PLACE[1] - 0.008, 0),
      // DRAWING B34: a rubber in the floor of each cup, a metal collar through it and a bolt, 8 x 32 on cars built in Japan (8 x 30 from China); a spring clip on one cable;
      // a washer and a 2.0 x 18 split pin on the round eye. The bolt and pin sizes are Honda's; the rubbers, collars, washer and clip are EST
      rubbers: merge(SEATS.map(([x, y, z]) => latheZ([[0.0066, 0.014], [0.0115, 0.014], [0.0125, 0.0125], [0.0125, 0.0102], [0.0081, 0.0102], [0.0081, 0.0068], [0.0125, 0.0068], [0.0125, 0.0025], [0.0115, 0.001], [0.0066, 0.001]], 28).rotateX(-PI / 2).translate(x, y, z))),
      fixings: (() => {
        const ex = LEVERS.gear[0] + 0.06, ey = LEVERS.gear[1] - 0.031, cx = LEVERS.gear[0] + 0.16, cy = LEVERS.gear[1] - 0.037, z = -0.021
        return merge([
          ...SEATS.flatMap(([x, y, z]) => [latheZ([[0.0043, 0.0155], [0.0064, 0.0155], [0.0064, 0.0012], [0.0098, 0.0012], [0.0098, 0], [0.0043, 0]], 24).rotateX(-PI / 2).translate(x, y, z), // collar, flange down
            cyl(0.004, 0.032, 16).translate(x, y + 0.0155 - 0.016, z), cyl(0.0088, 0.0014, 24).translate(x, y + 0.0162, z), cyl(0.0069, 0.0062, 6).translate(x, y + 0.02, z)]),
          cyl(0.0038, 0.02, 16).translate(ex, ey + 0.0015, z), latheZ([[0.004, 0.0048], [0.0085, 0.0048], [0.0085, 0.0034], [0.004, 0.0034]], 24).rotateX(-PI / 2).translate(ex, ey, z), // stud and washer
          ...SIDES.map(s => cyl(0.0005, 0.018, 8).rotateX(PI / 2 + s * 0.07).translate(ex + s * 0.0005, ey + 0.0066, z)), new THREE.TorusGeometry(0.0015, 0.0005, 6, 14).rotateX(PI / 2).translate(ex, ey + 0.0066, z - 0.0102), // split pin
          rbox(0.0014, 0.0055, 0.026, 0.0004).translate(cx, cy + 0.0125, z), ...SIDES.map(s => rbox(0.0014, 0.021, 0.0032, 0.0004).translate(cx, cy + 0.002, z + s * 0.0106)), // spring clip
        ])
      })(),
      // from the trough, over the tunnel carpet and through the bulkhead, to the two levers on the gearbox's turret (gearbox/details.ts). Route EST
      cables: merge([-0.021, 0.021].flatMap((z, i) => {
        const pin = i ? SHIFT_PIN : SELECT_PIN, eye: V3 = [pin[0], pin[1], pin[2] + 0.004], from = (d: number): V3 => (i ? [eye[0], eye[1] + 0.003, eye[2] + d] : [eye[0] - 0.8 * d, eye[1] + 0.003, eye[2] + 0.6 * d]) /* the select cable comes in from behind the turret */, over: V3[] = i ? [[1.15, 0.6, -0.1], [1.2, 0.605, -0.112], [1.262, 0.575, -0.145]] : [[1.15, 0.555, -0.105], [1.205, 0.5, -0.1], [1.208, 0.468, -0.2]] /* under the shift lever's counterweight */
        return [tube([[LEVERS.gear[0] + 0.07, LEVERS.gear[1] - 0.031, z], [LEVERS.gear[0] + 0.17, LEVERS.gear[1] - 0.038, z], ...([[0.66, 0.424, z], [0.76, 0.414, z * 0.9 - 0.01], [0.88, 0.42, z * 0.8 - 0.03], [0.98, 0.436, z * 0.7 - 0.06], [1.06, 0.515, z * 0.7 - 0.08]] as V3[]).map(([x, y, q]): V3 => [x, x < 0.9 ? Math.min(y, floorTop(x, q) + 0.062) : Math.max(y, floorTop(x, q, false) + 0.045), q]) /* under the airbag unit, then up the toe board clear of its carpet */, [1.108, 0.562, z * 0.75 - 0.099], ...over, from(0.045), eye], 0.0052, 140, 10),
          cyl(0.0095, 0.03).rotateZ(PI / 2).translate(LEVERS.gear[0] + 0.16, LEVERS.gear[1] - 0.037, z), i ? rbox(0.03, 0.013, 0.017, 0.002).translate(LEVERS.gear[0] + 0.06, LEVERS.gear[1] - 0.031, z) /* square plastic end, DRAWING B34 */ : new THREE.TorusGeometry(0.0075, 0.0032, 8, 20).rotateX(PI / 2).translate(LEVERS.gear[0] + 0.06, LEVERS.gear[1] - 0.031, z), new THREE.TorusGeometry(0.0085, 0.0036, 8, 20).rotateX(i ? PI / 2 : 0).rotateY(i ? 0 : PI / 2).translate(pin[0], pin[1], pin[2]), // eye on the gearbox lever
          turn([[0.0055, 0], [0.0095, 0.003], [0.0075, 0.007], [0.0095, 0.011], [0.0075, 0.015], [0.0095, 0.019], [0.0055, 0.024]], from(0.045), from(0.02), 16), rbox(0.012, 0.05, 0.05, 0.004).translate(1.108, 0.562, z * 0.75 - 0.099)]
      })),
      // strap round both cables on the engine side of the grommet, its flange held from below by two nuts: DRAWING. Nuts 6 x 1.0 mm, 9.8 N·m: MANUAL.
      // The drawing has no measurements, so place, sizes and the tab on the bulkhead that carries the studs are EST
      ...(() => {
        const x = 1.15, lo = [0.105, 0.555], hi = [0.1, 0.6] /* -z, y */, top = 0.635, z = -0.0893, a = Math.atan2(hi[1] - lo[1], hi[0] - lo[0]), at = [x - 0.0095, x + 0.0095], nz = z - 0.0125
        const loop = (r: number) => { const s = new THREE.Shape(); s.absarc(hi[0], hi[1], r, a - PI / 2, a + PI / 2, false); s.absarc(lo[0], lo[1], r, a + PI / 2, a + PI * 1.5, false); s.closePath(); return s }
        const strap = loop(0.0116); strap.holes.push(loop(0.0098))
        return {
          clamp: merge([new THREE.ExtrudeGeometry(strap, { depth: 0.01, bevelEnabled: false, curveSegments: 14 }).rotateY(PI / 2).translate(x - 0.005, 0, 0), rbox(0.02, 0.036, 0.0018, 0.0006).translate(x, top - 0.0175, z),
            rbox(0.034, 0.0018, 0.0246, 0.0006).translate(x, top, z - 0.0114), rbox(0.052, 0.002, 0.0246, 0.0006).translate(1.147, top + 0.002, z - 0.0114)]),
          nuts: merge(at.flatMap(q => [cyl(0.0058, 0.005, 6).translate(q, top - 0.0045, nz), cyl(0.0067, 0.0012, 20).translate(q, top - 0.0015, nz), cyl(0.003, 0.017, 12).translate(q, top - 0.004, nz)])),
        }
      })(),
    }
    return { wheel, cover, joint: jointCover(), column, shaft, pedal, linkage }
}
function useGeo() {
  const made = use(built('controls'))
  return keep(made, () => {
    const grip = gripTexture(), tag = legends()
    return { ...made,
      rimM: new THREE.MeshStandardMaterial({ color: '#272727', roughness: 0.68, bumpMap: grip, bumpScale: 1.1 }), padM: new THREE.MeshStandardMaterial({ color: '#2f2f2f', roughness: 0.62, side: THREE.DoubleSide }),
      tagM: new THREE.MeshStandardMaterial({ map: tag, transparent: true, depthWrite: false, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }) }
  })
}
const up = new THREE.Vector3(0, 1, 0)
const aim = (a: V3, b: V3) => new THREE.Quaternion().setFromUnitVectors(up, new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize())

export function Controls() {
  const G = useGeo(), S = G.shaft
  const wheel = useRef<THREE.Group>(null!), mid = useRef<THREE.Mesh>(null!), low = useRef<THREE.Mesh>(null!), pedals = useRef<THREE.Group[]>([]), push = useRef<THREE.Mesh[]>([])
  const quat = useMemo(() => [aim(DIM.jointLow, S.top), aim(DIM.pinion, DIM.jointLow)], [S])
  useFrame(() => {
    const v = vehicle, turnA = -v.steer * CAR.steeringRatio, p = pedals.current
    wheel.current.rotation.z = turnA; mid.current.rotation.y = turnA; low.current.rotation.y = turnA
    turnOf[0] = v.clutchPedal * CLUTCH_TURN; turnOf[1] = v.brake * BRAKE_TURN
    for (let i = 0; i < 2; i++) { const r = RODS[i], g = push.current[i]; g.position.set(pinX(r, turnOf[i]), pinY(r, turnOf[i]), r.z); g.rotation.z = rodTilt(r, turnOf[i]) }
    p[0].rotation.z = turnOf[0]; p[1].rotation.z = turnOf[1]; p[2].rotation.z = v.throttle * GAS.turn
  })
  return (
    <group name="controls">
      <Part id="steering" explode={[-0.1, 0.4, 0]} label={[0.45, 1.05, Z]}>
        <group position={[DIM.at[0], DIM.at[1], Z]} rotation={[0, -PI / 2, 0]}><group rotation={[-DIM.tilt, 0, 0]}>
          <mesh geometry={G.column.shroud} material={M.trim} castShadow /><mesh geometry={G.column.black} material={M.blackPart} castShadow /><mesh geometry={G.column.scoop} material={M.dark} /><mesh geometry={G.column.steel} material={M.steel} /><mesh geometry={G.column.tags} material={G.tagM} />
          <group ref={wheel}>
            <mesh geometry={G.wheel.rim} material={G.rimM} castShadow receiveShadow /><AirbagCover G={G.cover} pad={G.padM} plate={plate} tag={G.tagM} /><mesh geometry={G.wheel.trims} material={silver} receiveShadow />
            <mesh geometry={G.wheel.rear} material={shell} /><mesh geometry={G.wheel.hub} material={M.aluDark} /><mesh geometry={G.wheel.dark} material={M.blackPart} /><mesh geometry={G.wheel.tags} material={G.tagM} />
          </group>
        </group></group>
        <group position={DIM.jointLow} quaternion={quat[0]}><mesh ref={mid} geometry={S.mid} material={M.steelDark} castShadow /></group>
        <group position={DIM.pinion} quaternion={quat[1]}><mesh ref={low} geometry={S.low} material={M.steelDark} /></group>
        <mesh geometry={G.joint.cover} material={shell} castShadow /><mesh geometry={G.joint.clips} material={M.blackPart} />
      </Part>
      <Part id="pedals" explode={[-0.35, 0.1, 0]} label={[0.95, 0.72, 0.32]}>
      {DIM.pedalZ.map((z, i) => (
        <group key={z} ref={g => { if (g) pedals.current[i] = g }} position={[DIM.pivot[0], DIM.pivot[1], z]}><mesh geometry={G.pedal.arms[i]} material={M.blackPart} castShadow /><mesh geometry={G.pedal.pads[i]} material={M.rubber} position={[G.pedal.face[i][0], G.pedal.face[i][1], DIM.padZ[i]]} rotation={[0, 0, -DIM.padTilt]} castShadow /></group>
      ))}
      {G.pedal.rods.map((g, i) => <mesh key={i} ref={m => { if (m) push.current[i] = m }} geometry={g} material={M.steel} castShadow />)}
      <mesh geometry={G.pedal.bracket} material={M.steelDark} /><mesh geometry={G.pedal.nuts} material={M.steel} /><mesh geometry={G.pedal.switch} material={M.blackPart} />
      </Part>
      <Part id="lever"><mesh geometry={G.linkage.housing} material={M.blackPart} /><mesh geometry={G.linkage.rubbers} material={M.rubber} /><mesh geometry={G.linkage.fixings} material={M.steel} /><mesh geometry={G.linkage.cables} material={M.rubber} /><mesh geometry={G.linkage.clamp} material={M.steelDark} /><mesh geometry={G.linkage.nuts} material={M.steel} /></Part>
    </group>
  )
}
