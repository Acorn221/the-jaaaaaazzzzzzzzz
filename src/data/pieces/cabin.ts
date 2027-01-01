import type { Box } from '../../ui/find/places'
import type { Piece, Pieces } from '.'

type V3 = [number, number, number]
/** The same boxes on the other side of the car */
const other = (b: Box[]): Box[] => b.map(([x0, y0, z0, x1, y1, z1]) => [x0, y0, -z1, x1, y1, -z0])
const both = (b: Box[]): Box[] => [...b, ...other(b)]
/** Short boxes along a cable or belt, `r` out from its middle line, so that they stay clear of what lies beside it */
const along = (r: number, ...p: V3[]): Box[] => p.slice(1).flatMap((b, i) => {
  const a = p[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.03)), at = (k: number, t: number) => a[k] + (b[k] - a[k]) * t
  return Array.from({ length: n }, (_, j): Box => { const s = j / n, e = (j + 1) / n, lo = (k: number) => Math.min(at(k, s), at(k, e)) - r, hi = (k: number) => Math.max(at(k, s), at(k, e)) + r; return [lo(0), lo(1), lo(2), hi(0), hi(1), hi(2)] })
})
/** Fuses inside the car by their number in the box. Same layout as underDash in scene/wiring/bodyShapes.ts, which is likely, not proven. */
const fuses = (...n: number[]): Piece => ({ guess: true, cut: n.map((k): Box => { const low = k > 21, z = low ? 0.6348 - (k - 22) * 0.01848 : 0.6403 - (k - 1) * 0.00752, y = low ? 0.6622 : 0.6762, h = low ? 0.0032 : 0.007, w = low ? 0.007 : 0.0032; return [0.795, y - h, z - w, 0.807, y + h, z + w] }) })
const UNKNOWN: Piece = { says: 'We do not know where this one goes' }

// right-hand side of the car; the left is its mirror image
const HANDBRAKE_CABLE: Box[] = [[-0.203, 0.251, 0.018, -0.102, 0.327, 0.064], ...along(0.008, [-0.189, 0.262, 0.05], [-0.2, 0.248, 0.055], [-0.225, 0.227, 0.066], [-0.27, 0.219, 0.086], [-0.4, 0.22, 0.088], [-0.67, 0.22, 0.088], [-0.752, 0.225, 0.09], [-0.773, 0.228, 0.105], [-0.779, 0.228, 0.122], [-0.782, 0.23, 0.155], [-0.782, 0.236, 0.25], [-0.783, 0.2605, 0.308], [-0.778, 0.307, 0.347], [-0.774, 0.325, 0.375], [-0.772, 0.323, 0.408]), [-1.003, 0.216, 0.404, -0.765, 0.33, 0.561], [-1.207, 0.236, 0.547, -0.995, 0.33, 0.591], [-1.26, 0.312, 0.577, -1.2, 0.329, 0.61], [-1.339, 0.304, 0.605, -1.28, 0.325, 0.639], [-1.363, 0.303, 0.627, -1.331, 0.321, 0.645]]
/** Receiver pipes A and B are drawn as one thin pipe; where one ends and the other starts is not known */
const THIN_PIPE: Box[] = along(0.009, [1.14, 0.762, -0.165], [1.163, 0.767, -0.157], [1.178, 0.785, -0.138], [1.202, 0.772, -0.12], [1.232, 0.752, -0.1], [1.243, 0.722, -0.06], [1.24, 0.697, -0.02], [1.244, 0.69, 0.06], [1.25, 0.69, 0.16], [1.25, 0.683, 0.24], [1.26, 0.65, 0.3], [1.266, 0.605, 0.345], [1.295, 0.565, 0.385], [1.34, 0.55, 0.4], [1.42, 0.55, 0.4], [1.505, 0.55, 0.4], [1.55, 0.51, 0.4], [1.605, 0.455, 0.4], [1.64, 0.435, 0.387], [1.69, 0.4, 0.385], [1.718, 0.345, 0.375], [1.738, 0.332, 0.366])
const REAR_DUCT: Box[] = [[0.746, 0.275, 0.066, 0.811, 0.432, 0.112], ...along(0.05, [0.7785, 0.262, 0.094], [0.735, 0.262, 0.165], [0.61, 0.262, 0.2], [0.55, 0.262, 0.225], [0.42, 0.265, 0.256], [0.21, 0.29, 0.258], [0.01, 0.3, 0.258], [-0.03, 0.3, 0.258])]
const FRONT_BELT: Box[] = [...along(0.036, [-0.26, 0.38, 0.637], [-0.263, 0.77, 0.646], [-0.325, 1.22, 0.5]), [-0.292, 0.355, 0.671, -0.214, 0.457, 0.711]], FRONT_BUCKLE: Box[] = [[-0.032, 0.403, 0.089, 0.044, 0.548, 0.164]], REAR_BELT: Box[] = [[-1.08, 0.47, 0.48, -0.81, 1.37, 0.7]]
const BELT = ['seat-belt', '']
const frontBelts: Record<string, Piece> = { '81450SAAE11ZA': { cut: FRONT_BELT, names: BELT }, '81850SAAE11ZA': { cut: other(FRONT_BELT), names: BELT }, '81455SAAG11ZA': { cut: FRONT_BUCKLE }, '81855SAAG21ZA': { cut: other(FRONT_BUCKLE) } }

/** The joint between the two covers of the steering column falls towards the dashboard */
const joint = (x: number) => 0.937 - 0.377 * (x - 0.434), steps = Array.from({ length: 24 }, (_, i) => 0.426 + i * 0.0102)
const LOCK: Box = [0.492, 0.841, 0.385, 0.529, 0.879, 0.415], KEY: Box = [0.472, 0.847, 0.416, 0.507, 0.884, 0.459], FOB: Box = [0.448, 0.785, 0.428, 0.479, 0.841, 0.467], WHEEL_BACK: Box = [0.346, 0.805, 0.184, 0.455, 0.989, 0.476]
const SOCKET: Box = [0.637, 0.562, -0.084, 0.672, 0.593, -0.048]
const PASSENGER_TRAY: Box[] = [[0.637, 0.6, -0.647, 0.79, 0.726, -0.1]]
const SEAT_FRAME: Box[] = [[0.018, 0.381, 0.148, 0.482, 0.472, 0.572], [0.327, 0.407, 0.182, 0.528, 0.433, 0.538]], SEAT_BACK: Box[] = [[-0.253, 0.465, 0.088, 0.033, 1.017, 0.632]], SEAT_CUSHION: Box[] = [[-0.029, 0.413, 0.1, 0.502, 0.597, 0.62]]
const RECLINE_KNOB: Box[] = [[-0.022, 0.424, 0.622, 0.112, 0.46, 0.651]], RECLINE_COVER: Box[] = [[-0.08, 0.396, 0.609, 0.412, 0.544, 0.649]]
const FOOT = { fi: [0.33, 0.242, 0.139, 0.43, 0.388, 0.201], fo: [0.33, 0.242, 0.519, 0.43, 0.388, 0.581], ri: [-0.09, 0.269, 0.139, 0.04, 0.394, 0.201], ro: [-0.09, 0.269, 0.519, 0.04, 0.394, 0.581] } satisfies Record<string, Box>
const REAR_LOCK: Box[] = [[-1.06, 0.75, 0.606, -0.964, 0.883, 0.646]], BACK_R: Box[] = [[-1.124, 0.469, 0.135, -0.864, 1.053, 0.637]], BACK_L: Box[] = [[-1.124, 0.469, -0.637, -0.864, 1.053, 0.115]]

export const CABIN: Pieces = {
  rearSillTrim: {
    '84211SAA003ZA': { cut: [[-0.85, 0.215, 0.635, -0.31, 0.464, 0.727]], names: ['rear-sill-trim'] },
    '84261SAA003ZA': { cut: [[-0.85, 0.215, -0.727, -0.31, 0.464, -0.635]], names: ['rear-sill-trim'] },
  },
  grabHandles: {
    '83240SCC900ZA': { cut: [...both([[-0.134, 1.394, 0.436, 0.094, 1.445, 0.485]]), [-0.814, 1.413, 0.416, -0.586, 1.466, 0.465]] },
    '83422SH3000YC': { cut: both([[0.065, 1.417, 0.458, 0.088, 1.43, 0.472], [-0.129, 1.42, 0.459, -0.106, 1.433, 0.473], [-0.614, 1.441, 0.439, -0.591, 1.454, 0.453], [-0.808, 1.436, 0.437, -0.785, 1.448, 0.451]]) },
    '90132SCC000': { fix: ['handle-front-1-R', 'handle-front-1-L', 'handle-front-2-R', 'handle-front-2-L', 'handle-rear-1-R', 'handle-rear-1-L', 'handle-rear-2-R', 'handle-rear-2-L'] },
  },
  handbrake: {
    '47105SAAG02ZA': { cut: [[-0.012, 0.452, -0.04, 0.244, 0.524, -0.01], [-0.047, 0.405, -0.048, 0.142, 0.461, -0.002], [-0.034, 0.322, -0.07, 0.092, 0.491, -0.012]], part: ['handbrake'] },
    '47510SAAJ54': { cut: HANDBRAKE_CABLE, part: ['handbrake'] },
    '47560SAAJ54': { cut: other(HANDBRAKE_CABLE), part: ['handbrake'] },
    '47342SAA014': { cut: [[0.033, 0.406, -0.041, 0.062, 0.441, -0.025]] },
    '47360SB2000': { cut: [[-0.078, 0.343, -0.044, -0.041, 0.378, 0.028]] },
    '47522594000': { cut: [[-0.086, 0.337, -0.015, -0.06, 0.362, 0.004]] },
  },
  ceilingLamp: {
    '34251S5A003': { cut: [[-0.509, 1.5005, -0.062, -0.451, 1.5045, 0.062]] },
    '34252S5A003ZA': { names: ['ceiling-lamp'] },
    '04110SWA305': { cut: [[-0.488, 1.501, -0.018, -0.475, 1.514, 0.018]] },
  },
  hvValve: {
    '80871SN7003': { cut: [[1.026, 0.701, -0.19, 1.033, 0.729, -0.162]] },
    '80872SN7003': UNKNOWN,
    '80873SN7003': { cut: [[1.026, 0.752, -0.186, 1.033, 0.772, -0.166]] },
  },
  hvAcPipes: {
    '80212SAA003': { cut: [[1.002, 0.699, -0.191, 1.184, 0.777, -0.15]], part: ['hvAcPipes'] },
    '80380SAAE00': { cut: [[1.101, 0.689, -0.195, 1.16, 0.788, -0.135]] },
    '80311SAA003': { cut: along(0.02, [1.55, 0.7635, 0.412], [1.57, 0.748, 0.382], [1.598, 0.722, 0.357], [1.637, 0.69, 0.346], [1.661, 0.645, 0.346], [1.668, 0.58, 0.342], [1.662, 0.51, 0.332], [1.648, 0.468, 0.316], [1.613, 0.431, 0.272], [1.573, 0.402, 0.2515], [1.567, 0.365, 0.2565]), names: ['ac-pipes'] },
    '80315SAA013': { cut: along(0.02, [1.567, 0.3675, 0.232], [1.567, 0.395, 0.232], [1.585, 0.417, 0.235], [1.63, 0.445, 0.246], [1.66, 0.485, 0.258], [1.668, 0.53, 0.264], [1.6675, 0.57, 0.257], [1.66, 0.65, 0.236], [1.66, 0.695, 0.213], [1.6735, 0.707, 0.201], [1.686, 0.699, 0.229], [1.698, 0.6745, 0.262], [1.7055, 0.666, 0.285], [1.7145, 0.667, 0.33], [1.736, 0.652, 0.3455], [1.744, 0.61, 0.3455], [1.755, 0.596, 0.345]), names: ['ac-pipes'] },
    '80321SAAE01': { cut: along(0.02, [1.14, 0.715, -0.165], [1.165, 0.717, -0.165], [1.189, 0.742, -0.162], [1.19, 0.8, -0.152], [1.2, 0.841, -0.105], [1.179, 0.831, -0.06], [1.158, 0.811, 0], [1.149, 0.802, 0.08], [1.145, 0.827, 0.19], [1.154, 0.8405, 0.287], [1.17, 0.856, 0.317], [1.191, 0.8645, 0.355], [1.215, 0.864, 0.386], [1.25, 0.874, 0.405], [1.297, 0.875, 0.414], [1.326, 0.852, 0.41], [1.359, 0.837, 0.39], [1.381, 0.822, 0.3855], [1.43, 0.793, 0.391]), names: ['ac-pipes'] },
    '80341SAA023': { cut: THIN_PIPE, names: ['ac-pipes'], guess: true },
    '80342SAAE03': { cut: THIN_PIPE, names: ['ac-pipes'], guess: true },
    '80440S3N003': { card: 'acSwitch' },
    '80865SN7003': { card: 'acHigh' },
    '80866SAA003': { card: 'acLow' },
  },
  hvDrain: { '80272SAA901': { cut: [[0.911, 0.476, -0.094, 0.944, 0.486, -0.066]] } },
  hvBlower: {
    '79300SAAE01': { cut: [[0.871, 0.58, -0.434, 1.073, 0.953, -0.21]], names: [''] },
    '79305SAA013': { card: 'hvBlower' },
  },
  hvCables: {
    '79680SAA003': { cut: along(0.009, [0.58, 0.805, 0.066], [0.605, 0.805, 0.062], [0.64, 0.805, 0.045], [0.69, 0.803, 0], [0.755, 0.795, -0.07], [0.795, 0.785, -0.118], [0.815, 0.772, -0.146], [0.838, 0.757, -0.15], [0.872, 0.745, -0.15]), part: ['hvCables'] },
    '79685SAA003': { cut: along(0.009, [0.58, 0.805, -0.06], [0.605, 0.805, -0.064], [0.64, 0.807, -0.063], [0.69, 0.812, -0.066], [0.755, 0.819, -0.085], [0.8, 0.822, -0.125], [0.828, 0.823, -0.156], [0.856, 0.823, -0.158], [0.92, 0.823, -0.158]), part: ['hvCables'] },
    '79675SAA003': { cut: along(0.009, [0.535, 0.8225, -0.03], [0.56, 0.8225, -0.034], [0.61, 0.817, -0.036], [0.69, 0.819, -0.045], [0.755, 0.829, -0.07], [0.81, 0.836, -0.135], [0.862, 0.829, -0.183], [0.93, 0.836, -0.199], [0.98, 0.863, -0.209], [1.008, 0.88, -0.212], [1.07, 0.918, -0.212]), part: ['hvCables'] },
  },
  hvRear: {
    '83331SAA003': { cut: REAR_DUCT, part: ['hvRear'] },
    '83332SAA003': { cut: other(REAR_DUCT), part: ['hvRear'] },
    '83333SAAG01': { cut: [[0.761, 0.416, -0.092, 0.833, 0.577, 0.092]] },
  },
  hvFeet: {
    '79891SAA003': { cut: [[0.881, 0.449, 0.058, 0.967, 0.562, 0.11]] },
    '79892SAA003': { cut: [[0.807, 0.453, -0.225, 0.893, 0.565, -0.142]] },
  },
  heater: {
    '79581SAA003ZD': { cut: [[0.509, 0.734, -0.104, 0.539, 0.803, 0.106]] },
    '79570SAA003': { says: 'Behind the middle knob', at: [[0.509, 0.736, -0.033, 0.537, 0.802, 0.035]] },
    '80410SAAE02ZD': { cut: [[0.505, 0.835, 0.072, 0.523, 0.86, 0.111]] },
    '79501SAA003ZD': { cut: [[0.497, 0.831, -0.111, 0.523, 0.864, 0.115]], guess: true },
    '35500SAAE11ZA': { cut: [[0.505, 0.835, -0.107, 0.523, 0.86, -0.068]] },
  },
  ecu: {
    '37821PWEE02': { cut: [[0.797, 0.813, -0.626, 0.823, 0.852, -0.528]], guess: true },
    '37822PWEE00': { cut: [[0.817, 0.632, -0.612, 0.823, 0.657, -0.538]], guess: true },
  },
  fuseBoxCabin: {
    '38235SX8003': { says: 'Kept with the fuses, for pulling them out', at: 'fuseBoxCabin', guess: true },
    '9820040750': fuses(3, 5, 10, 25, 26),
    '9820041000': fuses(1, 4, 12, 13, 18),
    '9820041500': fuses(2, 11, 14, 24, 27),
    '9820042000': fuses(6, 9, 15, 16, 17, 19, 21, 28, 29),
    '39794SDA004': { says: 'One of the relays in this box. We do not know which', at: 'fuseBoxCabin' },
    '39794SDA902': { says: 'One of the relays in this box. We do not know which', at: 'fuseBoxCabin' },
    '38385S9AG21': { says: 'Beside the fuse box, at the panel by the driver\'s right foot', at: 'fuseBoxCabin' },
  },
  airbag: {
    '06770SAAG20ZC': { cut: [[0.347, 0.8, 0.236, 0.443, 0.993, 0.424]], part: ['airbag', 'steering'] },
    '06780SAAE80ZA': { cut: [[0.801, 0.831, -0.512, 0.883, 0.983, -0.208]], part: ['airbag'] },
    '77900SAAG51': { cut: [[0.4315, 0.872, 0.286, 0.48, 0.957, 0.374]], part: ['steering'] },
  },
  sideAirbag: {
    '06783S6AG80ZE': { cut: [[-0.209, 0.626, 0.565, -0.072, 0.863, 0.611]], part: ['sideAirbag'] },
    '06788S6AG80ZE': { cut: [[-0.209, 0.626, -0.611, -0.072, 0.863, -0.565]], part: ['sideAirbag'] },
  },
  pretensioner: frontBelts,
  seatBelts: {
    ...frontBelts,
    '82450SAAG01ZA': { cut: REAR_BELT, names: ['seat-belt'] },
    '82850SAAG01ZA': { cut: other(REAR_BELT), names: ['seat-belt'] },
    '82480SAAG01ZA': { cut: [[-1.242, 1.349, -0.389, -1.188, 1.417, -0.331]] },
    '82455SAA004ZA': { cut: [[-0.834, 0.525, 0.189, -0.757, 0.569, 0.235]] },
    '82855SAAG01ZA': { cut: [[-0.834, 0.525, -0.23, -0.757, 0.569, -0.184]], guess: true },
  },
  beltAdjuster: { '81461S4KA02ZD': { cut: both([[-0.346, 1.234, 0.481, -0.311, 1.289, 0.512]]) } },
  steering: {
    '78501SAAJ61ZA': { cut: [[0.326, 0.755, 0.138, 0.457, 1.117, 0.522]], part: ['steering'] },
    '90161SV4003': { fix: ['wheel-bolt'] },
    '35880SAAG02': { cut: [[0.379, 0.91, 0.196, 0.407, 0.966, 0.237]] },
    '77350SAAG02ZB': { cut: steps.map((x): Box => [x, joint(x + 0.0102) - 0.001, 0.25, x + 0.0102, 0.953, 0.41]) },
    '77360SAAG02ZB': { cut: steps.map((x): Box => [x, 0.775, 0.25, x + 0.0102, joint(x) + 0.001, 0.41]) },
    '35255SAAG02': { card: 'lightLever' },
    '35256SAAG01': { card: 'wiperLever' },
    '35251SCCJ11': { says: 'Between the two levers, inside the covers of the column', at: 'lightLever' },
    '35130SAAJ51': { says: 'On the end of the steering lock, inside the covers of the column', at: [LOCK] },
    '35100SAAE01': { cut: [LOCK] },
    '06350SAAE80': { cut: [LOCK, KEY, FOB] },
    '35111SAH305': { cut: [KEY] },
    '35113SAA307': { cut: [FOB] },
    '72148S0A000HE': { says: 'Inside the remote key', at: [FOB] },
    '78518SAAJ62ZA': { says: 'Covers the back of the wheel\'s middle', at: [WHEEL_BACK], part: ['steering'], guess: true },
    '78512SAAJ61ZA': { says: 'In the cover at the back of the wheel', at: [WHEEL_BACK], part: ['steering'], guess: true },
    '78520SAAJ61': { says: 'Inside the middle of the wheel, under the airbag', at: [WHEEL_BACK], part: ['steering'], guess: true },
    '78570SAAJ61ZA': { says: 'In the right side of the wheel\'s middle', at: [WHEEL_BACK], part: ['steering'], guess: true },
    '39730S2AG01': { says: 'Round or beside the ignition lock', at: [LOCK], guess: true },
  },
  cluster: {
    '78156SAA601': { cut: [[0.654, 0.901, 0.169, 0.689, 1.024, 0.491]], part: ['cluster'] },
    '77200SAA003ZA': { cut: [[0.546, 0.974, 0.138, 0.942, 1.089, 0.518]], part: ['dash'] },
    '77210SAA003ZF': { cut: [[0.511, 0.719, 0.13, 0.92, 1.045, 0.566]], part: ['dash'], guess: true },
    '77215SAA003ZA': { cut: [[0.559, 0.924, 0.14, 0.69, 1.078, 0.51]], part: ['dash'], guess: true },
    '78155SAA601': { says: 'Round the dials, under the lens', at: 'cluster', guess: true },
  },
  pedals: {
    '17800SAA023': { cut: [[0.857, 0.371, 0.428, 0.938, 0.786, 0.472]] },
    '17910SAAE14': { cut: [[0.926, 0.79, 0.398, 1.112, 0.812, 0.458]] },
    '46600SEL003': { cut: [[0.853, 0.415, 0.3, 0.935, 0.786, 0.37]] },
    '46900SAA013': { cut: [[0.849, 0.425, 0.146, 0.934, 0.786, 0.249]] },
    '46545538010': { cut: [[0.849, 0.425, 0.146, 0.886, 0.479, 0.21], [0.853, 0.415, 0.3, 0.89, 0.469, 0.37]] },
  },
  console: {
    '83442SAA003ZA': { cut: [[0.129, 0.471, -0.054, 0.22, 0.498, -0.002]] },
    '39112SAAJ02ZA': { says: 'Probably where the blank plate is, under the power socket', at: [[0.622, 0.548, -0.086, 0.633, 0.562, -0.065]], guess: true },
    '39620SAAG01': { cut: [SOCKET] },
    '77700S2H003ZC': UNKNOWN,
    '83402SAA003ZA': UNKNOWN,
    '39610SAA003': { says: 'Pushes into the power socket', at: [SOCKET] },
  },
  dash: {
    '77610SAA013ZC': { cut: [[0.641, 0.951, -0.119, 0.693, 1.011, 0.128]], part: ['dash'] },
    '77620SAA003ZA': { cut: [[0.561, 0.839, 0.575, 0.651, 0.958, 0.658]] },
    '77630SAA003ZA': { cut: [[0.561, 0.839, -0.658, 0.651, 0.958, -0.575]] },
    '77305SAA003ZB': { cut: [[0.584, 0.624, 0.088, 0.816, 0.819, 0.4205]], part: ['dash'], guess: true },
    '77345SAA003': { says: 'Under the dashboard, above the passenger\'s feet', at: PASSENGER_TRAY, part: ['dash'] },
    '35510SAA003': { card: 'hazardSwitch' },
    '35820SAAG21ZA': { cut: [[0.568, 0.777, 0.568, 0.602, 0.832, 0.597]] },
    '35190S9AJ11ZA': { cut: [[0.568, 0.777, 0.596, 0.602, 0.84, 0.647]] },
    '77290SAA000ZC': { cut: [[0.52, 0.69, -0.113, 0.673, 0.804, 0.115]], part: ['dash'] },
    '77211SAA000ZA': { says: 'On the right-hand end of the dashboard, over its bolts', at: [[0.56, 0.772, 0.675, 1.1, 0.996, 0.78]], part: ['dash'] },
    '77216SAA000ZA': { says: 'On the left-hand end of the dashboard, over its bolts', at: [[0.56, 0.772, -0.78, 1.1, 0.996, -0.675]], part: ['dash'] },
    '77590SAA000ZA': { cut: [[0.637, 0.6, 0.1, 0.79, 0.726, 0.647]], part: ['dash'] },
    '77593SAA000ZA': { cut: [[0.588, 0.738, 0.4125, 0.696, 0.819, 0.657]], part: ['dash'], guess: true },
    '77595SAA003ZA': { cut: PASSENGER_TRAY, part: ['dash'] },
    '77596SAA003ZA': { says: 'Closes the tray on the passenger\'s side', at: PASSENGER_TRAY, part: ['dash'] },
    '61310SAAE03ZZ': { cut: [[0.756, 0.844, -0.639, 0.804, 0.892, 0.639]] },
    '35910S04G01': UNKNOWN,
  },
  glovebox: {
    '77511SAA003': { cut: [[0.598, 0.752, -0.558, 0.767, 0.812, -0.547], [0.579, 0.776, -0.166, 0.755, 0.836, -0.155]], guess: true },
    '77506SAA003': { cut: [[0.751, 0.743, -0.559, 0.774, 0.764, -0.546], [0.74, 0.767, -0.167, 0.762, 0.788, -0.154]] },
    '77541SAA000': { cut: [[0.702, 0.926, -0.384, 0.749, 0.941, -0.329]] },
    '77512SAA003ZA': { says: 'Inside the glovebox', at: 'glovebox', guess: true },
  },
  seats: {
    '81136SAAE32': { cut: SEAT_FRAME, part: ['seats'] },
    '81536SAAG01': { cut: other(SEAT_FRAME), part: ['seats'] },
    '81140SAAG02ZA': { cut: both([[-0.33, 1.016, 0.206, -0.202, 1.252, 0.514]]) },
    '81126SAAQ32': { says: 'Inside the backrest, under the padding', at: SEAT_BACK, part: ['seats'] },
    '81526SAAQ32': { says: 'Inside the backrest, under the padding', at: other(SEAT_BACK), part: ['seats'] },
    '81122SAAE32ZA': { cut: SEAT_BACK, part: ['seats'] },
    '81522SAAG32ZA': { cut: other(SEAT_BACK), part: ['seats'] },
    '81132SAAE22ZA': { cut: SEAT_CUSHION, part: ['seats'] },
    '81532SAAG02ZA': { cut: other(SEAT_CUSHION), part: ['seats'] },
    '81221S3NJ11ZF': { cut: [[0.18, 0.407, 0.627, 0.26, 0.479, 0.651]] },
    '81231S5A013ZC': { cut: RECLINE_KNOB },
    '81631S5A013ZC': { cut: other(RECLINE_KNOB) },
    '81238S5AJ11ZB': { cut: RECLINE_COVER },
    '81638S5AJ01ZC': { cut: other(RECLINE_COVER) },
    '81115SAAJ11ZA': { says: 'On the side of the seat next to the handbrake', at: SEAT_CUSHION, part: ['seats'], guess: true },
    '81515SAAJ01ZA': { says: 'On the side of the seat next to the handbrake', at: other(SEAT_CUSHION), part: ['seats'], guess: true },
    '81144S0AJ01ZF': { cut: both([[-0.252, 0.999, 0.446, -0.218, 1.023, 0.49]]), guess: true },
    '81143SM4J01ZA': { cut: both([[-0.252, 0.999, 0.23, -0.218, 1.023, 0.274]]), guess: true },
  },
  seatFootCovers: {
    '81194SAAG01ZA': { cut: [FOOT.fi] },
    '81197SAAG01ZA': { cut: [FOOT.fo] },
    '81196SAAG01ZA': { cut: [FOOT.ri] },
    '81195SAAG01ZA': { cut: [FOOT.ro] },
    '81594SAAG01ZA': { cut: other([FOOT.fi]) },
    '81597SAAG01ZA': { cut: other([FOOT.fo]) },
    '81596SAAG01ZA': { cut: other([FOOT.ri]) },
    '81595SAAG01ZA': { cut: other([FOOT.ro]) },
  },
  magic: {
    '82220SAAG01ZA': { cut: REAR_LOCK },
    '82620SAAG01ZA': { cut: other(REAR_LOCK) },
    '82225SAA003': { cut: both([[-1.049, 0.785, 0.608, -0.996, 0.816, 0.663]]) },
    '82140SAAR01ZA': { cut: [[-1.157, 1.077, 0.215, -1.057, 1.301, 0.509], [-1.157, 1.077, -0.499, -1.057, 1.301, -0.205]] },
    '82126SAAG02': { says: 'Inside the backrest, under the padding', at: BACK_R, part: ['magic'] },
    '82526SAAG02': { says: 'Inside the backrest, under the padding', at: BACK_L, part: ['magic'] },
    '82136SAA013': { cut: [[-0.79, 0.45, 0.126, -0.416, 0.534, 0.535]], guess: true },
    '82536SLNA01': { cut: [[-0.79, 0.45, -0.535, -0.416, 0.534, 0.093]], guess: true },
    '82122SAAR01ZA': { cut: BACK_R, part: ['magic'] },
    '82522SAAR01ZA': { cut: BACK_L, part: ['magic'] },
    '82132SAAR01ZA': { cut: [[-0.851, 0.453, 0.135, -0.389, 0.613, 0.589]] },
    '82532SAAR01ZA': { cut: [[-0.851, 0.44, -0.589, -0.389, 0.613, 0.115]] },
    '82171SAA003': { cut: [[-0.539, 0.24, 0.118, -0.488, 0.509, 0.452]] },
    '82571SAA003': { cut: [[-0.539, 0.24, -0.529, -0.488, 0.509, -0.175]] },
    '82173SAAJ02': { cut: [[-0.792, 0.453, 0.41, -0.546, 0.493, 0.534]] },
    '82573SAAJ02': { cut: [[-0.792, 0.453, -0.534, -0.546, 0.493, -0.488]] },
    '82222SAA003ZA': { cut: both([[-1.06, 0.75, 0.629, -0.964, 0.883, 0.645]]), guess: true },
  },
  mapLamp: {
    '34401S5A003': { cut: [[0.212, 1.43, 0, 0.251, 1.443, 0.088]], guess: true },
    '34402S5A003': { cut: [[0.212, 1.43, -0.088, 0.251, 1.443, 0]], guess: true },
    '34403S5A013ZA': { names: ['map-lamp'] },
    '04110SWA305': { cut: both([[0.216, 1.437, 0.012, 0.251, 1.457, 0.028]]) },
  },
  bonnetRelease: { '74130SAAE02': { card: 'bonnetCable' } },
}
