import { BAY } from './fixings/bay'
import { BOOT } from './fixings/boot'
import { CABIN } from './fixings/cabin'
import { DOORS } from './fixings/doors'
import { ENGINE } from './fixings/engine'
import { set, type Fixing } from './fixings/kit'
import { OUTSIDE } from './fixings/outside'
import { SEATS } from './fixings/seats'
import { UNDER } from './fixings/under'
export { onGlass, ridesOn } from './fixings/kit'
export type { Fixing, FixingKind } from './fixings/kit'

/** Only fixings whose place a drawing, a photo or the model's own bolt shows. Where a source gives a count without a place, the note says so.
    Most are kept by area, one file each in ./fixings. To add some, write a `...set(...)` line in the list below; you do not need to know the area files.
    Do not put an older copy of this file back: it would lose the marks in ./fixings. */
export const FIXINGS: Fixing[] = [
  ...OUTSIDE, ...BAY, ...DOORS, ...ENGINE, ...UNDER, ...CABIN, ...BOOT, ...SEATS,
  ...set('bolt', 'Front bumper beam, bolt', 'frBeam', { how: 'The front bumper comes off first. Support the beam before the last bolt comes out.', level: 'derived', note: 'Photos and Honda\'s frame chart. Height estimated. No torque found.' }, [
    ['beam-low-R', [1.861, 0.443, 0.4565], [1, 0, 0]], ['beam-low-L', [1.861, 0.443, -0.4565], [1, 0, 0]], ['beam-high-R', [1.861, 0.498, 0.4565], [1, 0, 0]], ['beam-high-L', [1.861, 0.498, -0.4565], [1, 0, 0]]]),
  ...set('bolt', 'Dipstick tube, bolt', 'dipstick', { how: 'The tube then pulls up out of the oil pan. Fit a new O-ring at its foot, 8.8 x 1.9 mm.', level: 'derived', note: 'Honda workshop manual (2002 to 2005) and parts list. No torque found.' }, [
    ['dipstick-bolt', [1.5826, 0.5104, 0.1339], [0.982, -0.191, 0]]]),
  ...set('nut', 'ABS unit, nut', 'absUnit', { tool: '10 mm socket', how: 'Plug and six pipes off first, then both nuts, then lift the unit off its bracket. Bleed the brakes afterwards.', level: 'derived', note: 'Honda workshop manual (2002 to 2005) and a photo. Socket size estimated.' }, [['abs-nut-rear', [1.5025, 0.618, 0.4151], [-0.1928, 0, -0.9812]], ['abs-nut-front', [1.5604, 0.618, 0.4037], [-0.1928, 0, -0.9812]]]),
  ...set('nut', 'Brake pipe nut on the ABS unit', 'brakePipeNuts', { tool: 'Brake pipe spanner, 10 mm', torque: '15 N·m', how: 'Mark each pipe before you undo it. Hold a cloth under it: brake fluid strips paint. Bleed the brakes afterwards.', level: 'derived', note: 'Honda workshop manual (2002 to 2005) and photos. Spanner size estimated.' }, [
    ['abs-pipe-out-1', [1.5098, 0.7184, 0.47], [0, 1, 0]], ['abs-pipe-out-2', [1.5223, 0.7184, 0.4507], [0, 1, 0]], ['abs-pipe-out-3', [1.5498, 0.7184, 0.4453], [0, 1, 0]], ['abs-pipe-out-4', [1.5696, 0.7184, 0.4582], [0, 1, 0]],
    ['abs-pipe-in-1', [1.5007, 0.695, 0.4188], [-0.1928, 0, -0.9812]], ['abs-pipe-in-2', [1.5611, 0.695, 0.407], [-0.1928, 0, -0.9812]]]),
  ...set('nut', 'Brake pipe nut on the master cylinder', 'brakePipes', { tool: 'Brake pipe spanner, 10 mm', torque: '15 N·m', how: 'Hold a cloth under it: brake fluid strips paint. Bleed the brakes afterwards.', level: 'estimated', note: 'Honda workshop manual (2002 to 2005). Position and spanner size estimated.' }, [['master-pipe-1', [1.284, 0.695, 0.3675], [0, 0, 1]], ['master-pipe-2', [1.262, 0.695, 0.3675], [0, 0, 1]]]),
  ...set('clip', 'Brake pipe clip near the ABS unit', 'brakePipes', { how: 'Ease each pipe out of its slot; do not bend it.', level: 'derived', note: 'Photo.' }, [['abs-comb', [1.478, 0.7325, 0.52], [0, 0, 1]]]),
  ...set('clip', 'Brake pipe clip at the strut tower', 'brakePipes', { how: 'Ease each pipe out of its slot; do not bend it.', level: 'estimated', note: 'Honda workshop manual (2002 to 2005). Position estimated.' }, [['abs-pipe-block', [1.283, 0.7355, 0.434], [0, 0, 1]]]),
  ...set('bolt', 'Compressor, hose bolt', 'acPipes', { torque: '9.8 N·m (6 x 1.0 mm)', how: 'The system is under pressure. Only a qualified air conditioning garage should undo this.', level: 'derived', note: 'Honda workshop manual (2002 to 2005). Position estimated.' }, [
    ['ac-joint-suction', [1.5832, 0.3745, 0.2492], [0, 1, 0]], ['ac-joint-discharge', [1.549, 0.3745, 0.232], [0, 1, 0]]]),
  ...set('bolt', 'Condenser, hose bolt', 'acPipes', { how: 'The system is under pressure. Only a qualified air conditioning garage should undo this.', level: 'estimated', note: 'Honda drawing. The bolt and its position estimated. No torque found.' }, [
    ['ac-joint-condenser', [1.754, 0.614, 0.345], [-1, 0, 0]]]),
  ...set('bolt', 'Air conditioning pipe clamp, bolt', 'acPipes', { how: 'It holds the pipe\'s clamp to its bracket. The pipe itself stays closed.', level: 'derived', note: 'Photo. Size and position estimated. No torque found.' }, [
    ['ac-clamp-bolt', [1.5037, 0.7845, 0.504], [0, 1, 0]]]),
  ...set('bolt', 'ABS sensor, front, bolt', 'absFront', { tool: '10 mm socket', torque: '9.8 N·m (6 mm)', how: 'Turn the steering to full lock, or take the wheel off. If the sensor is stuck, do not lever on its body.', level: 'estimated', note: 'Honda workshop manual (2002 to 2005). Position and socket size estimated.' }, [['abs-front-bolt-R', [1.2006, 0.3518, 0.7004], [-0.522, 0.8529, -0]], ['abs-front-bolt-L', [1.2006, 0.3518, -0.7004], [-0.522, 0.8529, 0]]]),
  ...set('bolt', 'ABS sensor, rear, bolt', 'absRear', { tool: '10 mm socket', torque: '9.8 N·m (6 mm)', how: 'If the sensor is stuck, do not lever on its body.', level: 'estimated', note: 'Honda workshop manual (2002 to 2005), page for rear drum brakes. Position and socket size estimated.' }, [['abs-rear-bolt-R', [-1.2088, 0.331, 0.632], [0.001, -0.0173, -0.9998]], ['abs-rear-bolt-L', [-1.2088, 0.331, -0.632], [0.001, -0.0173, 0.9998]]]),
]
