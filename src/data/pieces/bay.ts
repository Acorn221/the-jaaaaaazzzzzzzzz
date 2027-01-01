import type { Box } from '../../ui/find/places'
import type { Piece, Pieces } from '.'

type P3 = [number, number, number]
/** A row of cubes along a pipe or a lead: `r` is half the cube. */
const run = (r: number, ...p: P3[]): Box[] => p.slice(1).flatMap((b, i) => {
  const a = p[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / r))
  return Array.from({ length: n + 1 }, (_, k): Box => { const [x, y, z] = a.map((v, j) => v + ((b[j] - v) * k) / n); return [x - r, y - r, z - r, x + r, y + r, z + r] })
})
/** Keeps the boxes of these rows to what is drawn as part of one card. */
const only = (part: string, rows: Record<string, Piece>): Record<string, Piece> => Object.fromEntries(Object.entries(rows).map(([n, p]) => [n, p.cut && !p.part ? { ...p, part: [part] } : p]))
/** The same boxes on the other side of the car. */
const flip = (b: Box[]): Box[] => b.map(([a, c, d, e, f, g]) => [a, c, -g, e, f, -d])

// one box for each cylinder, timing chain end last
const PER = [[-0.017, 0.005], [0.063, 0.085], [0.144, 0.165], [0.224, 0.245]], HEAD = [[-0.049, -0.027], [0.029, 0.051], [0.109, 0.131], [0.189, 0.211], [0.267, 0.289]]
const injectors = PER.map(([a, b]): Box => [1.492, 0.621, a - 0.002, 1.545, 0.686, b + 0.002])
const injectorRings = PER.flatMap(([a, b]): Box[] => [[1.516, 0.671, a, 1.536, 0.686, b], [1.493, 0.625, a, 1.513, 0.639, b]])

// fans: the air conditioning fan is on the driver's side, the radiator's own on the passenger's side; z and middle of each
const FY = 0.448, FAN = { rad: -0.164, ac: 0.156 }
const disc = (x0: number, x1: number, z: number, r: number): Box[] => Array.from({ length: 22 }, (_, i) => { const d = (2 * r) / 22, y = -r + i * d, w = Math.sqrt(Math.max(0, r * r - Math.min(Math.abs(y), Math.abs(y + d)) ** 2)); return [x0, FY + y, z - w, x1, FY + y + d, z + w] })
const blades = (z: number, r: number): Box[] => {
  const e = 0.18, m = 0.04, top = FY + 0.153
  return [
    [1.655, FY + m, z - e, 1.6868, top, z + e], [1.655, FY - e, z - e, 1.6868, FY - m, z + e], [1.655, FY - m, z + m, 1.6868, FY + m, z + e], [1.655, FY - m, z - e, 1.6868, FY + m, z - m],
    [1.685, FY - 0.048, z - 0.048, 1.717, FY + 0.048, z + 0.048], ...disc(1.6868, 1.7088, z, r), [1.7078, FY - 0.1565, z - 0.1565, 1.7285, FY + 0.1565, z + 0.1565],
  ]
}
const shroud = (z: number): Box[] => [[1.685, 0.269, z - 0.1595, 1.729, 0.627, z + 0.1595]]
const upperHose: Box[] = [[1.577, 0.601, -0.361, 1.719, 0.652, -0.252], [1.420, 0.582, -0.360, 1.591, 0.643, -0.068]]

const servoEnd: Box[] = [[1.2265, 0.666, 0.285, 1.297, 0.775, 0.385]], brakeCap: Box[] = [[1.213, 0.868, 0.286, 1.311, 0.898, 0.384]]
const breather: Box[] = [[1.396, 0.730, -0.101, 1.423, 0.812, -0.056]], damper: Box[] = [[1.511, 0.666, 0.093, 1.552, 0.687, 0.134]]
const egrPad: Box[] = [[1.461, 0.678, 0.258, 1.547, 0.697, 0.350]], egrFoot: Box[] = [[1.462, 0.693, 0.295, 1.547, 0.707, 0.356]]
const mountRight: Box[] = [[1.312, 0.550, 0.415, 1.458, 0.636, 0.524]], idler: Box[] = [[1.399, 0.459, 0.338, 1.479, 0.539, 0.365]]
const clutch: Box[] = [[1.504, 0.229, 0.336, 1.618, 0.344, 0.381]], sealBolt: Box[] = [[1.339, 0.469, 0.337, 1.366, 0.497, 0.350]]
const upperRail: Box[] = [[0.908, 0.663, 0.627, 1.397, 0.939, 0.775]], lampPanel: Box[] = [[1.390, 0.595, 0.459, 1.640, 0.839, 0.714]]
const sideSensor: Box[] = [[-0.275, 0.459, 0.683, -0.225, 0.525, 0.709]], frontSensor: Box[] = [[1.548, 0.475, 0.540, 1.597, 0.525, 0.580]]
const frontDoor: Box[] = [[-0.155, 0.520, 0.690, 0.785, 0.920, 0.775]], rearDoor: Box[] = [[-1.017, 0.535, 0.690, -0.258, 0.880, 0.768]]
const dipstickRing: Box[] = [[1.505, 0.362, 0.141, 1.520, 0.373, 0.157]]
const rodDriver: Box[] = [[1.133, 0.972, 0.370, 1.162, 0.988, 0.562]], rodPassenger: Box[] = [[1.151, 0.976, 0.079, 1.249, 0.990, 0.375]]
/** Fuses in the box under the bonnet: middle of each, turned ones lie the other way. */
const FX: [number, number, 't'?][][] = [[[1.3704, 0.5746], [1.4012, 0.4724]], [[1.3768, 0.5746], [1.3882, 0.4724]], [[1.3641, 0.5746], [1.3605, 0.5617, 't'], [1.3605, 0.5554, 't']], [[1.3575, 0.5746], [1.3833, 0.5746], [1.3947, 0.4724]]]
const fuses = (i: number): Box[] => FX[i].map(([x, z, t]) => { const a = t ? 0.0068 : 0.0031, b = t ? 0.0031 : 0.0068; return [x - a, 0.789, z - b, x + a, 0.821, z + b] })

const loomFront: P3[] = [[1.430, 0.700, 0.594], [1.472, 0.658, 0.584], [1.510, 0.626, 0.582], [1.596, 0.612, 0.538], [1.620, 0.612, 0.512], [1.646, 0.613, 0.482], [1.668, 0.615, 0.458], [1.690, 0.619, 0.446], [1.708, 0.624, 0.437], [1.722, 0.628, 0.4245], [1.729, 0.628, 0.404], [1.752, 0.637, 0.377], [1.768, 0.656, 0.345], [1.774, 0.670, 0.300], [1.774, 0.672, 0.200], [1.774, 0.672, 0]]
const sill: Box[] = [[-0.34, 0.240, 0.610, 0.820, 0.360, 0.692]]
/** Its rear end is drawn, but only loaded with the card of the rear lamp wiring. */
const floorLoom: Piece = { says: 'Along both sills under the trim, across the floor and back to the rear lamps', at: [...sill, ...flip(sill)] }
const purgeLong = run(0.008, [1.368, 0.888, -0.11], [1.346, 0.897, -0.103], [1.303, 0.889, -0.095], [1.27, 0.872, -0.12], [1.246, 0.835, -0.148], [1.229, 0.803, -0.19], [1.219, 0.79, -0.25], [1.217, 0.775, -0.288], [1.217, 0.748, -0.299], [1.217, 0.733, -0.261])
const receiver = run(0.0075, [1.14, 0.762, -0.165], [1.163, 0.767, -0.157], [1.178, 0.785, -0.138], [1.202, 0.772, -0.12], [1.232, 0.752, -0.1], [1.243, 0.722, -0.06], [1.24, 0.697, -0.02], [1.244, 0.69, 0.06], [1.25, 0.69, 0.16], [1.25, 0.683, 0.24], [1.26, 0.65, 0.3], [1.266, 0.605, 0.345], [1.295, 0.565, 0.385], [1.34, 0.55, 0.4], [1.505, 0.55, 0.4], [1.55, 0.51, 0.4], [1.605, 0.455, 0.4], [1.64, 0.435, 0.387], [1.69, 0.4, 0.385], [1.718, 0.345, 0.375], [1.738, 0.332, 0.366])
const coilA: Piece = { card: 'coilsFront', guess: true }, coilB: Piece = { card: 'coilsRear', guess: true }, UNKNOWN: Piece = { says: 'We do not know where this one goes' }

/** In the engine bay and on the outside of the engine. */
export const BAY: Pieces = {
  block: only('block', {
    '11106PWA300': { says: 'Screwed into the cylinder block, closing a hole', at: 'block' },
    '11107PWA300': { says: 'Under the head of the 24 mm sealing bolt', at: 'block' },
    '11850PWA020': { cut: [[1.451, 0.443, -0.036, 1.475, 0.550, 0.066]] },
    '91214PWA003': { says: 'Round the crankshaft at the gearbox end, behind the flywheel', at: 'crank' },
  }),
  head: only('head', {
    '90008PWA003': { cut: HEAD.flatMap(([a, b]): Box[] => [[1.317, 0.658, a - 0.002, 1.343, 0.684, b + 0.002], [1.433, 0.668, a - 0.002, 1.459, 0.690, b + 0.002]]) },
    '12230PWA000': { cut: [[1.349, 0.617, -0.068, 1.430, 0.691, -0.048]] },
    '12208PWA003': { says: 'Screwed into the cylinder head, closing a hole', at: 'head' },
    '12209PWA000': { says: 'Under the head of the 16 mm sealing bolt', at: 'head' },
  }),
  valveCover: only('valveCover', {
    '12030PWA000': { says: 'Between the valve cover and the cylinder head, all the way round', at: [[1.311, 0.679, -0.052, 1.462, 0.697, 0.334]] },
    '12341PWA000': { says: 'Between the valve cover and the cylinder head, all the way round', at: [[1.311, 0.679, -0.052, 1.462, 0.697, 0.334]] },
    '90011PWA000': { fix: ['cover-f1', 'cover-f2', 'cover-f3', 'cover-end', 'cover-r1', 'cover-r2', 'cover-r3'] },
    '90442P0A000': { cut: [[0.216, 0.232], [0.058, 0.074], [-0.029, -0.013]].map(([a, b]): Box => [1.449, 0.700, a - 0.002, 1.470, 0.7075, b + 0.002]).concat([[0.204, 0.22], [0.084, 0.1], [-0.038, -0.022]].map(([a, b]): Box => [1.302, 0.687, a - 0.002, 1.323, 0.6945, b + 0.002]), [[1.335, 0.690, 0.329, 1.356, 0.6975, 0.349]]) },
  }),
  oilCap: only('oilCap', { '15613PC6000': { cut: [[1.343, 0.786, 0.282, 1.398, 0.7965, 0.337]] } }),
  sump: only('sump', {
    '90009PY3000': { fix: ['oil-drain'] },
    '9410914000': { cut: [[1.3285, 0.190, 0.214, 1.334, 0.216, 0.240]] },
    '11252PWA000': { says: 'Between the oil pan and the engine', at: 'sump' },
    '11203PWA003': UNKNOWN,
  }),
  chainCase: only('chainCase', {
    '91212PWA003': { says: 'In the chain case, round the crankshaft, behind the crankshaft pulley', at: [[1.367, 0.329, 0.329, 1.439, 0.401, 0.339]] },
    '12208PHM300': { cut: sealBolt, guess: true },
    '12209PHM300': { says: 'Under the head of the 12 mm sealing bolt', at: sealBolt, guess: true },
  }),
  plugIn: { '980795615E': { card: 'plugIn' } },
  plugEx: { '980795615E': { card: 'plugEx' } },
  coils: { '30520PWAS01': coilA, '30521PWAS01': coilB, '30510SAAJ01': UNKNOWN },
  coilsFront: { '30520PWAS01': coilA, '30521PWAS01': coilB },
  coilsRear: { '30520PWAS01': coilA, '30521PWAS01': coilB },
  intake: only('intake', {
    '17100PWEG00': { cut: [[1.33, 0.596, -0.101, 1.60, 0.7275, 0.27], [1.5575, 0.596, -0.101, 1.60, 0.820, 0.27]] }, // without the engine cover on top of it
    '17105PWA007': { says: 'Between the intake manifold and the cylinder head', at: 'intake' },
    '17121PWA000': { cut: [[1.361, 0.728, -0.085, 1.557, 0.873, 0.269]] },
    '17115PWA000': { says: 'Under the engine cover, where it is held', at: [[1.390, 0.855, 0.222, 1.417, 0.875, 0.248], [1.386, 0.862, -0.048, 1.411, 0.883, -0.022]] },
    '17130PWA003': { says: 'In the breather line between the engine and the intake manifold', at: 'intake' },
    '11855P72000': { says: 'Round the PCV valve', at: 'intake' },
    '17131PWA000': { says: 'On the PCV valve', at: 'intake' },
    '17133PWAG00': { says: 'On the PCV valve', at: 'intake' },
    '17135PWEG10': { says: 'Between the valve cover and the intake', at: breather, guess: true },
    '17153PWEG00': { cut: breather, guess: true },
    '17132PWA000': { says: 'Under the intake manifold, holding it to the engine', at: 'intake' },
    '17134PWA000': { says: 'Under the intake manifold, holding it to the engine', at: 'intake' },
    '17145PWA000': { says: 'On the intake manifold, where the exhaust gas comes in', at: 'intake' },
    '17146PWA004': { says: 'Behind the EGR plate', at: 'intake' },
  }),
  throttle: only('throttle', {
    '16400PWEG01': { cut: [[1.359, 0.765, -0.154, 1.481, 0.8735, -0.0815]] },
    '16176PWEG01': { says: 'Between the throttle body and the intake manifold', at: [[1.368, 0.798, -0.097, 1.446, 0.866, -0.083]] },
    '19506PWEG00': { cut: [[1.229, 0.654, -0.184, 1.435, 0.797, -0.143]], guess: true },
    '19507PWEE00': { cut: run(0.010, [1.425, 0.793, -0.103], [1.434, 0.761, -0.108], [1.465, 0.754, -0.115], [1.495, 0.737, -0.108], [1.509, 0.687, -0.091], [1.517, 0.62, -0.064], [1.518, 0.581, -0.036], [1.504, 0.574, -0.03]), guess: true },
  }),
  airbox: only('airbox', {
    '17220PWA505': { says: 'Inside the air cleaner box, under the lid', at: [[1.488, 0.655, -0.315, 1.71, 0.82, -0.157]] },
    '17210PWAJ10': { cut: [[1.495, 0.7195, -0.310, 1.60, 0.822, -0.160], [1.59, 0.6855, -0.310, 1.7025, 0.822, -0.160]] },
    '17201PWEG10': { cut: [[1.488, 0.645, -0.35, 1.71, 0.822, -0.155]] },
    '17217P2J300': { fix: ['air-lid-1', 'air-lid-2'] },
    '17212PWAJ10': { cut: [[1.557, 0.645, -0.453, 1.627, 0.715, -0.337]], guess: true },
    '17228PWAJ10': { cut: [[1.370, 0.795, -0.174, 1.444, 0.869, -0.145]] },
    '74156SAA003': { cut: [[1.469, 0.677, -0.452, 1.591, 0.751, -0.348]], guess: true },
  }),
  injectors: only('injectors', {
    '16450PWEG01': { cut: injectors },
    '16451PWEG01': { says: 'On the injector, where it meets the fuel rail', at: injectors },
    '91301PWEG01': { cut: injectorRings, guess: true },
    '91301PDFE01': { cut: injectorRings, guess: true },
    '16610PWEG02': { cut: damper },
    '16682PWA003': { says: 'Over the pulsation damper on the fuel rail', at: damper },
    '16638PH7000': { says: 'On the fuel pipe', at: [[1.250, 0.679, -0.087, 1.536, 0.712, -0.027]] },
  }),
  exhaustManifold: only('exhaustManifold', {
    '18100PWAG01': { cut: [[1.110, 0.425, -0.016, 1.299, 0.631, 0.268]] },
    '18115PWA004': { says: 'Between the exhaust manifold and the cylinder head', at: [[1.283, 0.574, -0.016, 1.299, 0.618, 0.268]] },
    '18120PWA000': { cut: [[1.111, 0.477, -0.02, 1.279, 0.668, 0.292]] },
    '11942PWA000': { cut: [[1.160, 0.426, 0.016, 1.255, 0.475, 0.155]] },
  }),
  alternator: only('alternator', {
    '31141PWA004': { cut: [[1.526, 0.507, 0.338, 1.590, 0.571, 0.372]] },
    '31150RSH004': { cut: [[1.534, 0.553, 0.224, 1.559, 0.589, 0.246]], guess: true },
    '31140P64902': { cut: [[1.543, 0.547, 0.227, 1.559, 0.571, 0.243]] },
  }),
  compressor: only('compressor', {
    '38900PWAJ01': { cut: clutch },
    '38924PWAJ01': { says: 'Inside the clutch, behind the pulley', at: clutch },
    '90023PWA000': { cut: [[0.281, 0.303], [0.201, 0.223]].flatMap(([a, b]): Box[] => [[1.599, 0.338, a, 1.617, 0.359, b], [1.599, 0.214, a, 1.617, 0.235, b]]) },
    '38801PCA006': { cut: [[1.519, 0.275, 0.168, 1.543, 0.299, 0.188]], guess: true },
    '38908PWA016': { says: 'On the compressor', at: 'compressor' },
    '38912P06006': { says: 'Inside the clutch, between the front plate and the compressor shaft', at: clutch },
  }),
  belt: only('belt', {
    '38942PWA004': { cut: idler },
    '38946PWA000': { fix: ['belt-idler'] },
    '38944PWA000': { says: 'On the bolt of the idler pulley', at: idler },
    '38945PHM000': { says: 'On the bolt of the idler pulley', at: idler },
    '38947PWA000': { cut: [[1.416, 0.475, 0.357, 1.463, 0.523, 0.365]], guess: true },
  }),
  oilFilter: { '90015PH1013': { fix: ['filter-holder'] } },
  egr: only('head', {
    '18715PB2000': { says: 'Under the EGR valve, on its flange', at: egrFoot },
    '18711PWA000': { cut: egrPad, guess: true },
    '18714PWA004': { says: 'On the face of the EGR passage', at: egrPad, guess: true },
  }),
  engineMount: only('engineMount', {
    '50826SAAE01': { cut: mountRight },
    '50823SAAE01': { cut: [[1.352, 0.632, 0.343, 1.426, 0.656, 0.502]] },
    '50830SAAE01': { says: 'On the right engine mount', at: mountRight },
    '50805SAA013': { cut: [[1.348, 0.523, -0.458, 1.452, 0.542, -0.424], [1.3765, 0.523, -0.458, 1.4235, 0.599, -0.345]] },
    '50825SAA013': { cut: [[1.297, 0.43, -0.40, 1.378, 0.58, -0.262], [1.422, 0.45, -0.40, 1.462, 0.58, -0.262], [1.36, 0.47, -0.345, 1.46, 0.53, -0.26]] },
    '50810SAA003': { cut: [[1.038, 0.174, -0.167, 1.113, 0.286, -0.013]] },
    '50827SAA030': { cut: [[1.064, 0.236, -0.137, 1.116, 0.375, -0.114], [1.064, 0.236, -0.072, 1.116, 0.375, -0.050], [1.095, 0.255, -0.137, 1.118, 0.375, -0.050]] },
    '50840SAA003': { cut: [[1.490, 0.324, -0.440, 1.570, 0.404, -0.408], [1.348, 0.37, -0.456, 1.50, 0.44, -0.430]] },
    '50845SAAE01': { cut: [[1.427, 0.310, -0.414, 1.549, 0.437, -0.354]] },
  }),
  loom: {
    '32110PWEE03': { cut: [[1.112, 0.356, -0.368, 1.576, 0.907, 0.334]], names: ['wiring'] },
    '32117SAAE54': { says: 'Behind the dashboard', at: 'dash' },
    '32107SAAE24': floorLoom,
    '32107SAAE25': floorLoom,
    '32200SAAE14': { cut: [...run(0.016, ...loomFront), ...flip(run(0.016, ...loomFront))], part: ['loom'], names: [''] },
    '32156SAA901': { says: 'Above the roof lining, to the room lamps', at: 'ceilingLamp' },
    '32109SAAE52': { says: 'Up the right rear pillar and inside the tailgate', at: 'gateTrim', guess: true },
    '32751SAAE01': { cut: frontDoor, names: ['door-wires'] },
    '32752SAAE51': { cut: flip(frontDoor), names: ['door-wires'] },
    '32753SAAE10': { cut: [...rearDoor, ...flip(rearDoor)], names: ['door-wires'] },
    '32601SEL920': { cut: [[1.477, 0.419, -0.431, 1.581, 0.481, -0.343], [1.458, 0.424, -0.345, 1.50, 0.445, -0.308], [1.57, 0.465, -0.432, 1.612, 0.49, -0.41]], part: ['battery'] },
    '32610SAA010': { cut: [[1.291, 0.632, 0.343, 1.354, 0.70, 0.485]], names: [''], part: ['battery'], guess: true },
  },
  dipstick: only('dipstick', {
    '15650PWA000': { cut: [[1.588, 0.554, 0.124, 1.628, 0.704, 0.162]] },
    '15200PWA000': { cut: [[1.501, 0.354, 0.123, 1.605, 0.573, 0.157]] },
    '91302GE0000': { cut: dipstickRing },
  }),
  crankSensor: { '91333PNA003': { says: 'Round the sensor, where it goes into the engine', at: 'crankSensor' } },
  camSensor: { '91333PNA003': { says: 'Round the sensor, where it goes into the engine', at: 'camSensor' } },
  mapSensor: { '37831PDFE01': { says: 'Round the sensor, where it goes into the intake manifold', at: 'mapSensor' } },
  purgeValve: only('throttle', {
    '36163PWA000': { cut: [[1.417, 0.870, -0.119, 1.436, 0.892, -0.100]], guess: true },
    '36164PWA000': { cut: [[1.380, 0.870, -0.119, 1.400, 0.892, -0.100]], guess: true },
    '36165PWEG00': { cut: [[1.348, 0.834, -0.116, 1.381, 0.882, -0.066]], guess: true },
    '36167PWEG00': { cut: purgeLong, guess: true },
    '36168PWEG00': { cut: purgeLong, guess: true },
    '36166PAAA01': { says: 'Where two of the purge hoses meet', at: purgeLong, guess: true },
  }),
  pedalSensor: only('throttle', {
    '37972PWEE00': { cut: [[1.160, 0.558, -0.361, 1.211, 0.676, -0.304]], guess: true },
    '37974PWEE01': { cut: [[1.182, 0.668, -0.354, 1.192, 0.735, -0.238]], guess: true },
    '37996PWEE00': { cut: [[1.153, 0.686, -0.333, 1.190, 0.735, -0.240]] },
  }),
  servo: only('servo', {
    '01469SAB000': { cut: [[1.130, 0.605, 0.245, 1.236, 0.785, 0.425]] },
    '46100SAAJ51': { cut: servoEnd },
    '01462S04J73': { says: 'Inside the master cylinder', at: servoEnd },
    '46402SAAE01': { cut: run(0.0115, [1.227, 0.745, 0.295], [1.25, 0.78, 0.287], [1.276, 0.816, 0.27], [1.296, 0.843, 0.236], [1.264, 0.864, 0.185], [1.24, 0.868, 0.1], [1.27, 0.84, 0.07], [1.32, 0.805, 0.07], [1.355, 0.789, 0.07], [1.394, 0.801, 0.07]) },
    '46185S04J01': { says: 'Between the servo and the master cylinder', at: [[1.226, 0.666, 0.285, 1.245, 0.724, 0.385]] },
    '46120S04J71': { says: 'Inside the master cylinder, at the servo end', at: servoEnd },
    '46122S04J12': { says: 'Inside the master cylinder, at the front end', at: servoEnd },
  }),
  brakeFluid: only('servo', {
    '46662S9A003': { cut: brakeCap },
    '46666S2K003': { says: 'Inside the reservoir, under the cap', at: 'brakeFluid' },
    '46669S5A003': { says: 'Under the cap', at: brakeCap },
  }),
  absUnit: { '57115SAAG00': { cut: [[1.490, 0.537, 0.410, 1.605, 0.633, 0.495]], names: [''] } },
  battery: only('battery', {
    '31500TF3G13': { cut: [[1.314, 0.672, -0.536, 1.446, 0.893, -0.345]] },
    '32410SAAE01': { cut: run(0.016, [1.317, 0.88, -0.37], [1.284, 0.838, -0.338], [1.284, 0.70, -0.314], [1.33, 0.606, -0.28], [1.468, 0.566, -0.2], [1.533, 0.566, -0.09], [1.53, 0.556, 0.02], [1.521, 0.494, 0.05]), names: [''] },
    '32600SAA900': { cut: [[1.290, 0.742, -0.61, 1.326, 0.90, -0.49]], names: [''] },
  }),
  batteryTerminals: only('battery', {
    '32601SK7900': { cut: [[1.360, 0.879, -0.388, 1.374, 0.895, -0.352], [1.360, 0.879, -0.528, 1.374, 0.895, -0.492]] },
    '32602SK7900': { fix: ['battery-lead-1', 'battery-lead-2'] },
    '32418PLA300': { cut: [[1.313, 0.876, -0.391, 1.379, 0.905, -0.349]] },
  }),
  batteryTray: only('batteryTray', {
    '31512SAA000': { cut: [[1.298, 0.860, -0.467, 1.464, 0.890, -0.413]] },
    '31521SEL000': { cut: [[1.312, 0.665, -0.551, 1.459, 0.748, -0.329]] },
    '31522SEL010': { says: 'On the battery box', at: [[1.312, 0.665, -0.551, 1.459, 0.748, -0.329]], guess: true },
  }),
  radiator: only('radiator', {
    '19010PWAE01': { cut: [[1.7125, 0.236, -0.362, 1.758, 0.655, 0.339]] },
    '19011PH2004': { says: 'Low on the radiator', at: 'radiator' },
    '19012PD2004': { says: 'Round the drain tap, low on the radiator', at: 'radiator' },
    '19501PWAJ00': { cut: upperHose },
    '19502PWAJ00': { cut: [[1.603, 0.259, 0.147, 1.719, 0.350, 0.248], [1.495, 0.319, 0.117, 1.635, 0.418, 0.264]] },
    '19020PMET01': { cut: blades(FAN.rad, 0.1525) },
    '19030PWAJ51': { cut: [[1.66, 0.41, -0.208, 1.69, 0.487, -0.12]] },
    '19015PWAJ51': { cut: shroud(FAN.rad) },
    '38611PWAJ01': { cut: blades(FAN.ac, 0.1435) },
    '38616PWAJ01': { cut: [[1.66, 0.41, 0.112, 1.69, 0.487, 0.196]] },
    '38615PWAJ01': { cut: shroud(FAN.ac) },
    '80110SAA013': { card: 'acCondenser' },
    '80101SFE003': { says: 'Inside the tube at the left end of the condenser', at: 'acCondenser' },
    '74149SAAJ00': { says: 'On the condenser', at: 'acCondenser' },
    '80115SAA020': { says: 'At the top right corner of the condenser', at: [[1.755, 0.55, 0.28, 1.80, 0.65, 0.36]] },
    '80116SAA020': { says: 'At the top left corner of the condenser', at: [[1.755, 0.55, -0.36, 1.80, 0.65, -0.28]] },
    '80117SAA000': { says: 'Along the top edge of the condenser', at: 'acCondenser' },
    '80107SCC003': { says: 'On the pins at the two top corners of the condenser', at: 'acCondenser' },
    '80175SAA003': { says: 'Under the two bottom corners of the condenser', at: 'acCondenser' },
    '74171SAAJ00': { says: 'At the top of the radiator, holding it in place', at: 'radiator' },
  }),
  radiatorCap: only('radiator', {
    '19050PWAJ52': { cut: [[1.649, 0.647, -0.354, 1.691, 0.757, -0.312]] },
    '19508PWAJ00': { cut: [[1.658, 0.620, -0.362, 1.744, 0.655, -0.308]], guess: true },
  }),
  coolantTank: only('radiator', {
    '19101PWAJ00': { cut: [[1.618, 0.350, -0.430, 1.688, 0.6125, -0.360]] },
    '19102PM5A00': { cut: [[1.630, 0.604, -0.425, 1.680, 0.628, -0.375]] },
    '19103PWAJ00': { names: ['overflow-hose'] },
  }),
  hvHoses: only('hvHoses', {
    '79721SAA900': { cut: [[1.140, 0.588, -0.051, 1.291, 0.645, -0.015]] },
    '79725SAA000': { cut: [[1.119, 0.690, -0.14, 1.29, 0.738, 0.11], [1.24, 0.577, -0.141, 1.427, 0.70, -0.055]] },
    '79731SAAE00': { cut: [[1.103, 0.696, 0.072, 1.136, 0.738, 0.114], [1.103, 0.600, -0.048, 1.136, 0.642, -0.006]] },
  }),
  fuseBox: only('fuseBox', {
    '38251SAAN13': { cut: [[1.321, 0.804, 0.431, 1.419, 0.838, 0.603]] },
    '38252SAA003': { cut: [[1.323, 0.764, 0.435, 1.417, 0.8165, 0.598]], guess: true },
    '38251SAAJ00': { says: 'Under the fuse box, holding it to the body', at: [[1.321, 0.764, 0.431, 1.419, 0.838, 0.603]] },
    '38216SM4003': { cut: [[1.3515, 0.798, 0.4408, 1.376, 0.819, 0.4568]] },
    '38255S5A003': { cut: [[1.332, 0.796, 0.456, 1.367, 0.818, 0.482]] },
    '38212SM4003': { cut: [[1.3695, 0.798, 0.480, 1.392, 0.819, 0.496]] },
    '38231S04961': { cut: [[1.3662, 0.5206], [1.3662, 0.5065], [1.3751, 0.4649]].map(([x, z]): Box => [x - 0.0076, 0.795, z - 0.0072, x + 0.0076, 0.819, z + 0.0072]), guess: true },
    '9820041000': { cut: fuses(0) },
    '9820041500': { cut: fuses(1) },
    '9820042000': { cut: fuses(2) },
    '9820043000': { cut: fuses(3) },
    '38213SM4003': { cut: [[1.3415, 0.798, 0.494, 1.358, 0.819, 0.517]] },
  }),
  horn: only('horn', { '38101SAAJ00': { cut: [[1.617, 0.300, 0.440, 1.645, 0.407, 0.474]] } }),
  wiperMotor: only('wiperMotor', {
    '76505SAAE11': { cut: [[1.124, 0.918, 0.272, 1.186, 0.981, 0.433]] },
    '76540SAA004': { cut: rodDriver, guess: true },
    '76550SAA004': { cut: rodPassenger, guess: true },
    '76530SAA004': { cut: [[1.150, 0.903, 0.545, 1.20, 1.022, 0.602], [1.165, 0.95, 0.50, 1.215, 0.985, 0.56], [1.195, 0.955, 0.39, 1.262, 0.985, 0.53], [1.238, 0.962, 0.051, 1.294, 1.022, 0.40]] },
    '76520SLA004': { cut: [...rodDriver, ...rodPassenger], guess: true },
  }),
  washerBottle: only('washerBottle', {
    '76840SAAE14': { cut: [[1.588, 0.349, 0.484, 1.776, 0.555, 0.613], [1.622, 0.541, 0.404, 1.706, 0.741, 0.580]] },
    '76802SAA004': { cut: [[1.619, 0.730, 0.390, 1.682, 0.754, 0.459]] },
    '76806SAAE01': { cut: [[1.636, 0.354, 0.580, 1.679, 0.440, 0.618]], guess: true },
    '76806SE0J01': { cut: [[1.688, 0.354, 0.580, 1.731, 0.440, 0.618]], guess: true },
    '76810SAAE01': { cut: [[1.282, 0.983, -0.240, 1.317, 1.029, -0.188], [1.282, 0.983, 0.150, 1.317, 1.029, 0.202]], part: ['body'], guess: true },
    '76825SAA004': { cut: run(0.0075, [1.692, 0.362, 0.6], [1.68, 0.361, 0.6115], [1.64, 0.366, 0.612], [1.611, 0.385, 0.6], [1.6045, 0.42, 0.575], [1.6042, 0.47, 0.55], [1.6035, 0.53, 0.522], [1.602, 0.577, 0.5085]), guess: true },
  }),
  impactSensor: only('impactSensor', {
    '77930SELN81': { cut: frontSensor },
    '77940SELN81': { cut: flip(frontSensor) },
    '77970SAAN92': { cut: [...sideSensor, ...flip(sideSensor)], names: [''] },
  }),
  headlampAdjusters: {
    '33130SJKJ01': { names: ['lamp-motor'] },
    '33131SAAE01': { cut: [[1.577, 0.751, 0.519, 1.593, 0.786, 0.536]], names: ['lamp-frame'], guess: true },
    '33181SAAE01': { cut: [[1.577, 0.751, -0.536, 1.593, 0.786, -0.519]], names: ['lamp-frame'], guess: true },
  },
  canister: only('tank', { '17371SAA003': { cut: [[1.250, 0.718, -0.254, 1.322, 0.741, -0.180]] } }),
  acPipes: {
    '80311SAA003': { cut: [[1.461, 0.754, 0.377, 1.56, 0.796, 0.535], [1.538, 0.46, 0.297, 1.682, 0.78, 0.43], [1.551, 0.364, 0.243, 1.657, 0.476, 0.324]], names: ['ac-pipes'] },
    '80315SAA013': { cut: [[1.538, 0.364, 0.219, 1.60, 0.42, 0.2425], [1.59, 0.415, 0.224, 1.68, 0.535, 0.273], [1.648, 0.52, 0.19, 1.715, 0.717, 0.291], [1.697, 0.584, 0.255, 1.764, 0.69, 0.356]], names: ['ac-pipes'] },
    '80321SAAE01': { cut: [[1.135, 0.70, -0.176, 1.19, 0.737, -0.153], [1.176, 0.72, -0.176, 1.21, 0.80, -0.142], [1.135, 0.7905, -0.165, 1.463, 0.89, 0.43]], names: ['ac-pipes'] },
    '80341SAA023': { cut: receiver, names: ['ac-pipes'], guess: true },
    '80342SAAE03': { cut: receiver, names: ['ac-pipes'], guess: true },
  },
  frUpperRail: only('frUpperRail', { '60614SAA300ZZ': { cut: upperRail, names: [''] }, '60714SAAJ00ZZ': { cut: flip(upperRail), names: [''] } }),
  frLampPanel: only('frLampPanel', { '04601SAAG40ZZ': { cut: lampPanel, names: [''] }, '04611SAAG40ZZ': { cut: flip(lampPanel), names: [''] } }),
  starter: { '31200PWAG51': { card: 'starter' } },
}
