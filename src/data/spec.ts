/**
 * Every number the model is built from, with where it came from.
 *   sourced   - published by Honda or listed by a spec/parts site
 *   derived   - measured from a Honda drawing or a photo, or calculated from sourced numbers
 *   estimated - judged from photos / Honda's figures / typical practice
 */
export type Confidence = 'sourced' | 'derived' | 'estimated'
export interface SpecRow { group: string; name: string; value: string; confidence: Confidence; source: string; url?: string }


export const ENGINE = {
  bore: 0.073,
  stroke: 0.08,
  rod: 0.1345,
  compression: 10.8,
  borePitch: 0.08,
  cylOffset: 0.01,
  pinToCrown: 0.0285,
  valveInD: 0.032,
  valveExD: 0.028,
  valveHalfAngle: (15 * Math.PI) / 180,
  /** Crank degrees, 0 = firing TDC, 720 per cycle */
  EVO: 140, EVC: 370, IVO: 350, IVC: 580,
  /** Crank throw of each cylinder leads/lags so that firing runs 1-3-4-2 */
  firingOrder: [1, 3, 4, 2],
  idle: 650,
  mainJournalD: 0.05, rodJournalD: 0.04, pistonPinD: 0.018, valveStemD: 0.0055,
  headHeight: 0.12, lobeIn: 0.035471, lobeEx: 0.035358,
  springFreeIn: 0.05052, springFreeEx: 0.05737,
  ringTop: 0.00104, ringSecond: 0.00122, ringOil: 0.002,
  limiter: 6200,
  redline: 6000,
} as const

export const GEARBOX = {
  /** [mainshaft teeth, countershaft teeth] */
  teeth: [[14, 44], [20, 35], [29, 36], [32, 31], [41, 33]] as [number, number][],
  reverse: [13, 42] as [number, number],
  final: [18, 74] as [number, number],
  centreDistance: 0.0675,
  /** Gear face widths 1st to 5th and shaft diameters, from the workshop manual */
  thickness: [0.0269, 0.0274, 0.0279, 0.027, 0.0289],
  mainshaftD: 0.035, countershaftD: 0.038, driveshaftBoreD: 0.026, diffPinionShaftD: 0.018,
  clutchDiscT: 0.0076, clutchArea: 0.0136,
}
export const ratioOf = (g: number) =>
  g === 0 ? 0 : g < 0 ? -GEARBOX.reverse[1] / GEARBOX.reverse[0] : GEARBOX.teeth[g - 1][1] / GEARBOX.teeth[g - 1][0]
export const FINAL = GEARBOX.final[1] / GEARBOX.final[0]

export const CAR = {
  length: 3.845, width: 1.675, height: 1.525, wheelbase: 2.45,
  /** Tracks for the 185/55 R15 tyres fitted to the UK 1.4 */
  trackF: 1.44, trackR: 1.43,
  frontX: 1.225, rearX: -1.225,
  tyreR: 0.0254 * 7.5 + 0.55 * 0.185, tyreW: 0.185, rimR: 0.0254 * 7.5,
  frontDiscT: 0.021, rearDiscT: 0.009, frontDiscD: 0.258, rearDiscD: 0.239,
  steeringRatio: 14.49, steeringWheelD: 0.38,
  mass: 1041, driver: 75,
  cda: 0.72, crr: 0.012,
  maxSteer: (36 * Math.PI) / 180, // mean of 38 deg inner and 34 deg outer
  paint: '#77a2bc', // basecoat for every painted surface, fitted to white-balanced photos of facelift cars
}

/** Full-load torque in N.m. Peaks are the UK car's published 119 N.m and 61 kW; the shape between is read off Honda's Fig. 5 and 12. */
export const TORQUE: [number, number][] = [
  [0, 0], [400, 45], [1000, 97], [1500, 107], [2000, 113], [2800, 119], [3500, 117.5], [4000, 116],
  [4500, 113.5], [5000, 109.5], [5700, 102.2], [6000, 96], [6500, 80], [7000, 0],
]

const SRC = {
  paper: ['Honda R&D Technical Review 13-2 (2001)', 'https://global.honda/en/technical-review/PDF/013-2/013-2_43e.pdf'],
  design: ['Honda workshop manual, Design Specifications', 'http://www.hondafitjazz.com/manual/A00/HTML/9K/SAA2E9K000000000000NBAT00.HTML'],
  limits: ['Honda workshop manual, Standards and Service Limits', 'http://www.hondafitjazz.com/manual/A00/HTML/00/SAA2E00000000000000NDAT01.HTML'],
  gearbox: ['Honda workshop manual, Manual Transmission', 'http://www.hondafitjazz.com/manual/A00/HTML/00/SAA2E00000000000000NDAT02.HTML'],
  chassis: ['Honda workshop manual, Steering, Suspension, Brakes', 'http://www.hondafitjazz.com/manual/A00/HTML/00/SAA2E00000000000000NDAT04.HTML'],
  brochure: ['Honda (UK) Jazz brochure, 2005', 'https://autocatalogarchive.com/wp-content/uploads/2016/10/Honda-Jazz-2005-UK.pdf'],
  rod: ['Parts listing, 13210-PWA-000', 'https://www.athousakis.gr/en/mpiela/connecting-rod-l13a-13210-pwa-000-pwa-for-honda-5.html'],
  discs: ['Parts catalogues', 'https://www.autodoc.co.uk/car-parts/brake-disc-10132/honda/jazz/jazz-ii-gd/120218-1-4-idsi-ge3-gd1'],
  frame: ['Honda workshop manual, Frame Repair Chart', 'http://www.hondafitjazz.com/manual/A00/HTML/00/SAA2E00J20100000000LEAT00.HTML'],
  shafts: ['Honda workshop manual, Driveshafts Reassembly', 'http://www.hondafitjazz.com/manual/A00/HTML/KF/SAA2EKFE16226600000LDAT00.HTML'],
  suspension: ['Honda workshop manual, Suspension Component Location Index', 'http://www.hondafitjazz.com/manual/A00/HTML/00/SAA2E00B20200000000DAAT10.HTML'],
  fuelcut: ['Honda workshop manual, Fuel Supply System Description', 'http://www.hondafitjazz.com/manual/A00/HTML/97/SAA2E97A20300000000CAAT10.HTML'],
  chain: ['Honda workshop manual, Cam Chain Installation', 'http://www.hondafitjazz.com/manual/A00/HTML/90/SAA2E90A14674300000KCAT10.HTML'],
  paint: ['Paint code list for the Jazz', 'https://carpaintcode.vernicispray.co.uk/2-en-418-2008-honda-jazz-2008.jsp'],
} as const
const sourced = (group: string, name: string, value: string, s: keyof typeof SRC, note = ''): SpecRow => ({ group, name, value, confidence: 'sourced', source: SRC[s][0] + note, url: SRC[s][1] })
const derived = (group: string, name: string, value: string, source: string): SpecRow => ({ group, name, value, confidence: 'derived', source })
const guess = (group: string, name: string, value: string, source: string): SpecRow => ({ group, name, value, confidence: 'estimated', source })

export const SPEC_TABLE: SpecRow[] = [
  sourced('Engine', 'Type', 'L13A, inline-4, SOHC, 8 valves, 8 plugs', 'paper'),
  sourced('Engine', 'Bore × stroke', '73 × 80 mm (1339 cc)', 'design'),
  sourced('Engine', 'Compression ratio', '10.8 : 1', 'design'),
  sourced('Engine', 'Max power', '83 PS (61 kW) at 5700 rpm', 'brochure', '. The kW figure is converted. Honda\'s paper on the Japanese engine quotes 63 kW'),
  sourced('Engine', 'Max torque', '119 N·m at 2800 rpm', 'brochure'),
  derived('Engine', 'Torque curve', '97 N·m at 1000 rpm, 119 at 2800, 102 at 5700', 'Fig. 5 and 12 of Honda\'s paper, scaled to the UK car\'s published peaks. Beyond 6000 rpm estimated'),
  sourced('Engine', 'Firing order', '1-3-4-2', 'limits'),
  sourced('Engine', 'Idle speed', '650 rpm (manual gearbox)', 'limits'),
  sourced('Engine', 'Ignition timing at idle', '8° BTDC', 'limits'),
  sourced('Engine', 'Part-load spark', '20° BTDC intake side, 17° exhaust side', 'paper', ', at 1500 rpm'),
  sourced('Engine', 'Main / rod journals', '50 / 40 mm', 'limits'),
  sourced('Engine', 'Con rod big end / piston pin', '43 / 18 mm', 'limits'),
  sourced('Engine', 'Con rod length', '134.5 mm', 'rod'),
  sourced('Engine', 'Cylinder head height', '120 mm', 'limits'),
  sourced('Engine', 'Valve diameters', '32 mm in, 28 mm ex', 'paper'),
  sourced('Engine', 'Valve stems', '5.5 mm', 'limits'),
  sourced('Engine', 'Included valve angle', '30°', 'paper'),
  sourced('Engine', 'Cam lobe height', '35.471 mm in, 35.358 mm ex', 'limits'),
  sourced('Engine', 'Valve spring free length', '50.52 mm in, 57.37 mm ex', 'limits'),
  sourced('Engine', 'Piston ring grooves', '1.04, 1.22 and 2.01 mm', 'limits'),
  sourced('Engine', 'Fan switches on', '91 to 95 °C', 'limits'),
  derived('Engine', 'Valve lift', '8.1 mm in, 7.8 mm ex', 'Manual\'s lobe height and clearance, through the rocker geometry measured from Fig. 4 and 6 of Honda\'s paper'),
  derived('Engine', 'Valve gear layout', 'Rocker shaft above the cam, crossed roller arms', 'Measured from Fig. 4 of Honda\'s paper'),
  guess('Engine', 'Valve timing', 'IVO 10° BTDC, IVC 40° ABDC, EVO 40° BBDC, EVC 10° ATDC', 'Not published'),
  guess('Engine', 'Bore spacing', '80 mm', 'A wiki on this engine family. The manual\'s drawing measures 84 mm, give or take 4'),
  sourced('Engine', 'Timing chain', 'Silent chain, 126 links, 23 and 46 tooth sprockets', 'chain', '; teeth counted on the drawings, links and 6.35 mm pitch from a parts maker\'s listing for the GD1 with the L13A1'),
  guess('Engine', 'Cylinder offset', '10 mm', 'Honda confirms an offset but not the amount'),
  sourced('Engine', 'Rev limit', 'Fuel cut above 6200 rpm', 'fuelcut', '. The red band on the rev counter starts at 6000'),
  sourced('Gearbox', 'Ratios', '3.142, 1.750, 1.241, 0.969, 0.805', 'design'),
  sourced('Gearbox', 'Reverse / final drive', '3.230 / 4.111', 'design'),
  sourced('Gearbox', 'Gear widths, 1st to 5th', '26.9, 27.4, 27.9, 27.0, 28.9 mm', 'gearbox'),
  sourced('Gearbox', 'Free-running gears', '1st and 2nd on the countershaft; 3rd, 4th and 5th on the mainshaft', 'gearbox'),
  sourced('Gearbox', 'Shaft diameters', '35 mm main, 38 mm counter', 'gearbox'),
  sourced('Gearbox', 'Clutch', 'Single dry plate, 136 cm² friction area', 'design', '. A table for another market gives 143 cm²'),
  sourced('Gearbox', 'Clutch disc thickness, new', '7.25 to 7.95 mm', 'limits'),
  derived('Gearbox', 'Tooth counts', '14/44, 20/35, 29/36, 32/31, 41/33, reverse 13/42, final 18/74', 'Whole-number pairs that give Honda\'s ratios; other pairs are possible'),
  derived('Gearbox', 'Shaft centre distance', '67.5 mm', 'Measured from photos of the gearbox, within about 3 mm'),
  derived('Gearbox', 'Clutch disc diameter', '190 mm', 'Two makers\' replacement clutches for the 1.4'),
  sourced('Gearbox', 'Driveshaft lengths', '501 to 506 mm left, 787 to 792 mm right', 'shafts'),
  sourced('Body', 'Length × width × height', '3845 × 1675 × 1525 mm', 'brochure'),
  sourced('Body', 'Width over mirrors', '1878 mm', 'brochure'),
  sourced('Body', 'Height with aerial', '1600 mm', 'brochure'),
  sourced('Body', 'Wheelbase', '2450 mm', 'design'),
  sourced('Body', 'Ground clearance', '140 mm', 'design', ''),
  sourced('Body', 'Paint', 'Sirius Blue Metallic, B-528M', 'paint', '. Shade fitted to photos'),
  derived('Body', 'Outline and window shapes', 'Traced from side, front and rear views', 'Honda (UK) brochure pictures, scaled to the published dimensions'),
  guess('Body', 'Surface curvature between views', 'By eye', 'Wikimedia Commons and brochure photos'),
  guess('Chassis', 'Drag area (Cd × A)', '0.72 m²', 'Chosen so the model reaches the brochure\'s 106 mph'),
  sourced('Chassis', 'Kerb weight', '1041 kg (SE manual)', 'brochure'),
  sourced('Chassis', 'Track front / rear', '1440 / 1430 mm on 15 inch wheels', 'design'),
  sourced('Chassis', 'Tyres', '185/55 R15 on alloys', 'brochure'),
  sourced('Chassis', 'Steering', '14.49 : 1, 2.83 turns, 380 mm wheel', 'design'),
  sourced('Chassis', 'Steering lock', '38° inner, 34° outer', 'chassis'),
  sourced('Chassis', 'Wheel alignment', 'Front camber 0°, rear -1°, caster 2°10\'', 'chassis'),
  sourced('Chassis', 'Brakes', 'Vented front discs, rear discs', 'brochure', ''),
  sourced('Chassis', 'Rear suspension', 'Trailing arms joined by an axle beam, separate springs and dampers', 'suspension', '. Honda\'s spec table calls it a De Dion axle; it is commonly described as a torsion beam'),
  sourced('Chassis', 'Body mounting points', 'Engine mount bolts 102 and 218 mm ahead of the datum, gearbox mount 175 mm ahead, strut tops 1092 mm apart', 'frame'),
  derived('Chassis', 'Engine position', 'Crankshaft about 178 mm ahead of the front axle', 'Differential placed on the front axle line, using distances measured on photos of the gearbox. Height estimated'),
  sourced('Chassis', 'Disc sizes', '258 × 21 mm front, 239 × 9 mm rear', 'discs', '. The front was 239 mm until August 2004 and 258 mm after'),
  sourced('Chassis', 'Fuel tank', '42 litres', 'brochure'),
  sourced('Performance', '0 to 62 mph', '13.3 s', 'brochure'),
  sourced('Performance', 'Top speed', '106 mph', 'brochure'),
  guess('Chassis', 'Spring and damper rates', 'Chosen to look right', 'Chosen for 170 kg on each wheel and 1.5 Hz'),
]
