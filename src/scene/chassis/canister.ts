import { cyl, latheZ, merge, rbox, tube, type V3 } from './geo'

/**
 * Charcoal canister with its two-way valve, in the engine bay between battery and air cleaner.
 * MANUAL (cars from 2002 on), two drawings, both seen from the car's front left: the EVAP location page (SAA2E97A20323400000DAAT00) and the replacement page (25211KBAD01).
 * From them: a box longer than wide, its narrow face with the slides to the front; the valve, a drum nearly as wide as that face with a cup on it, on the front corner towards the engine; a hose from the valve
 * over the corner and down the car's left side to the pipe from the floor, by the front lower corner; a wide bend from the cup into the left side; a strap round both; a smaller box behind on top; two ports at the rear of the left side.
 * EST: every size, the exact spot, the bracket, which port is which, and all routes beyond the drawings. Not confirmed for a 2008 UK car.
 * It stands clear of the bulkhead because accelerator cable, pedal sensor, brake pipes and fuel lines take the room against it, and over 20 mm above the gearbox's shift lever, which slides up 12 mm for 5th and reverse.
 * Valve and hoses stay under y 0.795 where the pedal sensor's lead crosses.
 */
export const CANISTER = { at: [1.256, 0.6275, -0.2245] as V3, size: [0.11, 0.165, 0.075] as V3, wall: 1.1365, valve: [1.286, 0.71, -0.2165] as V3, pipe: [1.321, 0.5612, -0.234] as V3, purge: [1.217, 0.733, -0.2515] as V3, air: [1.215, 0.638, -0.276] as V3 }
/** Vapour line's last stretch, from the hole in the bulkhead to the hose at the canister's front lower corner; `o` is its place in the bundle */
export const vapourEnd = (o: number): V3[] => [[1.083, 0.457, -0.1605 - o], [1.112, 0.4656, -0.1734 - o], [1.1471, 0.4843, -0.2048], [1.1665, 0.494, -0.2017], [1.2241, 0.5213, -0.1786], [1.262, 0.539, -0.179], [1.302, 0.552, -0.181], [1.3195, 0.5605, -0.194], CANISTER.pipe] // past the left of the gearbox harness stay
const [vx, vy, vz] = CANISTER.valve, [px, py, pz] = CANISTER.pipe, LEFT = CANISTER.at[2] - CANISTER.size[2] / 2
/** Valve to the pipe from the floor: over the corner, through the strap, down the left side, round the front lower corner above the foot */
export const DOWN: V3[] = [[vx + 0.004, vy + 0.0225, vz - 0.034], [vx + 0.002, vy + 0.0215, -0.267], [1.276, 0.721, -0.275], [1.2695, 0.703, -0.276], [1.268, 0.665, -0.275], [1.275, 0.612, -0.2745], [1.29, 0.574, -0.2745], [1.309, 0.5625, -0.273], [1.32, 0.5612, -0.262], [px, py, pz - 0.014], [px, py, pz + 0.006]]
/** Cup to the left side: the wide bend */
export const BEND: V3[] = [[vx - 0.004, vy + 0.041, vz - 0.018], [1.28, 0.75, -0.25], [1.266, 0.746, -0.27], [1.252, 0.728, -0.279], [1.247, 0.703, -0.2795], [1.242, 0.683, -0.281], [1.232, 0.673, -0.28], [1.2265, 0.674, -0.271], [1.226, 0.675, LEFT - 0.002]]
export function canister() {
  const { at: [x, y, z], size: [w, h, d], wall, purge, air } = CANISTER, top = y + h / 2, low = y - h / 2, back = x - w / 2, front = x + w / 2, left = LEFT
  const port = (r: number, l: number, at: V3) => latheZ([[r - 0.0015, 0], [r, 0], [r, l - 0.004], [r + 0.001, l - 0.003], [r, l], [r - 0.0015, l]], 24).rotateY(Math.PI).translate(...at) // points to the car's left
  return {
    box: merge([
      rbox(w - 0.004, h, d - 0.004, 0.005).translate(x, y, z), rbox(w + 0.004, 0.007, d + 0.002, 0.0025).translate(x, low + 0.0035, z), rbox(w, 0.005, d, 0.002).translate(x, top - 0.01, z), // foot and lid seam
      ...[0.012, 0.02, 0.028].map(q => rbox(0.003, h - 0.04, 0.003, 0.0012).translate(x + q, y - 0.004, left + 0.001)), // ribs on the long side
      // slides on the front face: two rails, two hooked bars
      ...[-0.0215, 0.0045].map(q => rbox(0.004, 0.118, 0.004, 0.0012).translate(front, y - 0.006, z + q)), ...[0.05, 0.001].flatMap(q => [rbox(0.008, 0.005, 0.042, 0.0015).translate(front + 0.0015, y + q, z - 0.0085), rbox(0.008, 0.022, 0.004, 0.0012).translate(front + 0.0015, y + q - 0.0095, z - 0.0295)]),
      // two-way valve: neck, drum in two halves with a clamping rim and lugs, cup
      cyl(0.009, 0.012, 24).translate(vx, vy + 0.005, vz), cyl(0.031, 0.007, 48).translate(vx, vy + 0.0135, vz), cyl(0.0335, 0.003, 48).translate(vx, vy + 0.018, vz), cyl(0.0305, 0.006, 48).translate(vx, vy + 0.0225, vz),
      ...Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + 0.3; return rbox(0.004, 0.011, 0.006, 0.001).rotateY(-a).translate(vx + 0.0325 * Math.cos(a), vy + 0.018, vz + 0.0325 * Math.sin(a)) }),
      cyl(0.0175, 0.028, 36).translate(vx, vy + 0.039, vz), cyl(0.0185, 0.003, 36).translate(vx, vy + 0.0535, vz),
      port(0.006, 0.02, [vx + 0.004, vy + 0.0225, vz - 0.028]), port(0.0098, 0.018, [vx - 0.004, vy + 0.041, vz - 0.014]), port(0.0098, 0.012, [1.226, 0.675, left + 0.004]),
      // smaller box behind on top, and the two ports
      rbox(0.046, 0.041, 0.062, 0.004).translate(back + 0.027, top + 0.0195, z + 0.002), port(0.0045, 0.02, purge), port(0.006, 0.018, [air[0], air[1], left + 0.003]),
    ]),
    hoses: merge([
      // valve to the pipe from the floor: over the corner, down the left side, round the front lower corner
      tube(DOWN, 0.0075, 110, 14),
      // cup to the left side: the wide bend
      tube(BEND, 0.0115, 80, 18),
      tube([[air[0], air[1], air[2] + 0.004], [air[0], air[1], -0.292], [1.22, 0.645, -0.33], [1.227, 0.6, -0.385], [1.23, 0.56, -0.413], [1.23, 0.538, -0.42]], 0.0075, 50, 12), // to the open air, into the top of the inner wing
    ]),
    bracket: merge([
      // clamps on the hose and the bend, by the valve
      ...([[0.0075, vx + 0.004, vy + 0.0225, vz - 0.0405], [0.0115, vx - 0.004, vy + 0.041, vz - 0.024]] as const).flatMap(([q, a, b, c]) => [latheZ([[q - 0.0005, -0.003], [q + 0.0009, -0.003], [q + 0.0009, 0.003], [q - 0.0005, 0.003]], 28).translate(a, b, c), rbox(0.003, 0.006, 0.005, 0.0006).translate(a, b + q + 0.003, c)]),
      rbox(0.002, 0.11, 0.04, 0.0008).translate(back - 0.001, 0.635, -0.21), rbox(back - wall, 0.002, 0.034, 0.0008).translate((back + wall) / 2, 0.655, -0.21), rbox(0.002, 0.036, 0.034, 0.0008).translate(wall + 0.001, 0.671, -0.21),
      // strap that holds hose and bend together near the top
      rbox(0.048, 0.013, 0.0016, 0.0006).translate(1.2572, 0.7035, -0.292), rbox(0.0016, 0.013, 0.031, 0.0006).translate(1.2804, 0.7035, -0.2773), rbox(0.0016, 0.013, 0.031, 0.0006).translate(1.234, 0.7035, -0.2773)]),
    bolt: merge([cyl(0.0075, 0.0016, 24), cyl(0.005, 0.006, 6).translate(0, 0.0036, 0)]).rotateZ(-Math.PI / 2).translate(wall + 0.0028, 0.673, -0.21),
  }
}
