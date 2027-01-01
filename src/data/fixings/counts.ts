import { FIXINGS, type Fixing } from '../fixings'

/** How many there should be, where a source gives the number. A card adds a line for those that have no mark, so nobody pulls against one that is still in. */
export interface Count { holds: string[]; /** what is missing, for one and for more */ one: string; more: string; total: number; ids?: RegExp; source: string }
const MAN = 'Honda workshop manual, 2002 to 2005 edition', US = 'Honda 2008 US manual', c = (holds: string | string[], one: string, more: string, total: number, source: string, ids?: RegExp): Count => ({ holds: [holds].flat(), one, more, total, ids, source })
export const COUNTS: Count[] = [
  c(['frontBumper', 'splashShield'], 'clip under the front edge', 'clips under the front edge', 4, US, /^tray-(tab|corner)-/),
  c('splashShield', 'clip further back (estimated)', 'clips further back, in the wheel arches and underneath (estimated)', 6, US),
  c('innerFender', 'clip inside the left wheel arch', 'clips inside the wheel arches', 9, MAN, /^liner-clip-/),
  c('innerFender', 'bolt inside the left wheel arch', 'bolts inside the wheel arches', 1, MAN),
  c('rearBumper', 'screw', 'screws', 8, MAN, /^rear-(arch|side)-screw-/), c('rearBumper', 'bolt', 'bolts', 2, MAN, /^rear-top-bolt-/), c('rearBumper', 'clip', 'clips', 2, MAN, /^rear-under-/),
  c('cowlCover', 'clip along the rear edge', 'clips along the rear edge', 5, MAN, /^cowl-rear-/), c('cowlCover', 'clip at the front edge', 'clips at the front edge', 3, MAN, /^cowl-front-/),
  c('wiperMotor', 'bolt of the frame', 'bolts of the frame', 3, MAN, /^wiper-frame-/),
  c('headlamps', 'bolt of the lamps', 'bolts of the lamps', 6, MAN, /^lamp-(bracket|rear|under)-/), c('headlamps', 'screw of the lamps', 'screws of the lamps', 2, MAN, /^lamp-side-/),
  c('tailLamps', 'nut', 'nuts', 10, MAN, /^tail-(nut|foot)-/), c('tailLamps', 'screw below the lamps', 'screws below the lamps', 2, MAN, /^tail-screw-/),
  c('bonnetCatch', 'bolt', 'bolts', 3, MAN, /^bonnet-lock-/), c('washerBottle', 'bolt', 'bolts', 2, MAN, /^washer-bolt-/), c('washerBottle', 'clip on the neck', 'clips on the neck', 1, MAN),
  c('doorTrim', 'clip', 'clips', 28, MAN, /^door-(front|rear)-clip-/), c('doorTrim', 'screw behind the grips', 'screws behind the grips', 10, US, /^door-(front|rear)-grip-/), c('doorTrim', 'clip of the small rear corner trims', 'clips of the small rear corner trims', 2, MAN, /^door-rear-corner-/),
  c('windowRegulator', 'bolt of the rails and motors', 'bolts of the rails and motors', 28, MAN, /^(front|rear)-window-/), c('windowRegulator', 'bolt between a glass and its regulator', 'bolts between the glasses and their regulators', 8, MAN, /^glass-/), c('windowRegulator', 'nut or bolt of the rear doors\' guide channels', 'nuts and bolts of the rear doors\' guide channels', 6, MAN, /^channel-rear-/),
  c('doorLatch', 'screw', 'screws', 12, 'A US parts list', /^(front|rear)-latch-/), c('mirrors', 'nut, behind the trim in the corner of the door', 'nuts, 3 for each mirror, behind the trim in the corner of the door', 6, US, /^mirror-nut-/),
  c('doorRR', 'nut of its hinges, behind the centre pillar trim', 'nuts of its hinges, behind the centre pillar trim', 4, US), c('doorRL', 'nut of its hinges, behind the centre pillar trim', 'nuts of its hinges, behind the centre pillar trim', 4, US),
  c('valveCover', 'bolt', 'bolts', 7, 'A US parts list', /^cover-/), c('coils', 'bolt', 'bolts', 8, MAN, /^coil-/), c('injectors', 'nut of the fuel rail', 'nuts of the fuel rail', 2, MAN, /^rail-nut-/), c('throttle', 'bolt', 'bolts', 4, MAN, /^throttle-bolt-/),
  c('engineMount', 'bolt of the rear mount on the subframe', 'bolts of the rear mount on the subframe', 3, MAN, /^mount-rear-[123]$/), c('engineMount', 'bolt of the front gearbox mount', 'bolts of the front gearbox mount', 5, MAN, /^mount-front-(body|gear)-/),
  c('undertray', 'clip', 'clips', 8, MAN, /^floor-cover-/),
  c('radio', 'clip of the centre panel', 'clips of the centre panel', 7, MAN, /^centre-clip-/), c('radio', 'screw between the radio and the centre panel', 'screws between the radio and the back of the centre panel', 7, MAN, /^radio-screw-/),
  c('cluster', 'screw of the covers', 'screws of the covers', 9, MAN, /^cluster-(lower-screw|upper)-/), c('cluster', 'clip of the covers', 'clips of the covers', 11, MAN, /^cluster-(panel|lower-clip)-/), c('cluster', 'screw behind them, of the instruments', 'screws behind them, of the instruments', 4, MAN, /^cluster-screw-/),
  c('gloveInner', 'clip', 'clips', 6, MAN, /^glove-clip-/), c('dash', 'clip of the trim round the fuse cover', 'clips of the trim round the fuse cover', 4, MAN, /^tray-trim-clip-/), c('dash', 'screw of the trim round the fuse cover', 'screws of the trim round the fuse cover', 2, MAN, /^tray-trim-screw-/), c('fuseBoxCabin', 'nut', 'nuts', 2, MAN, /^fuse-box-nut-/),
  c('dash', 'bolt of the whole dash', 'bolts of the whole dash', 10, MAN, /^dash-end-/), c('console', 'clip', 'clips', 3, MAN, /^console-(front|side)/),
  c('steering', 'bolt between the wheel and the airbag', 'bolts between the wheel and the airbag', 2, 'A parts list'), c('steering', 'cover screw', 'cover screws', 3, MAN, /^column-cover-/), c('airbag', 'bolt of the driver\'s airbag', 'bolts of the driver\'s airbag', 2, 'A parts list'),
  c('beltAdjuster', 'bolt of the height adjuster (estimated)', 'bolts of the height adjusters, behind the pillar trim (estimated)', 4, US), c('pretensioner', 'bolt or screw of the reels (estimated)', 'fixings of the reels, a bolt and a screw each (estimated)', 4, US),
  c('airbag', 'nut of the passenger airbag', 'nuts of the passenger airbag', 3, MAN, /^airbag-nut-/), c('srsUnit', 'bolt', 'bolts', 3, MAN, /^srs-bolt-/), c('seats', 'bolt', 'bolts', 8, MAN, /^seat-(front|rear)-/),
  c('magic', 'bolt of the floor brackets', 'bolts of the floor brackets', 4, MAN, /^rear-seat-/), c('magic', 'clip of the carpet behind the seats', 'clips of the carpet behind the seats', 7, MAN, /^boot-floor-/), c('magic', 'screw of the foot guides', 'screws of the foot guides', 4, MAN, /^foot-guide-screw-/),
  c('magic', 'bolt of the foot guides', 'bolts of the foot guides', 2, MAN, /^foot-guide-bolt-/), c('magic', 'bolt of the seatback catches', 'bolts of the seatback catches', 4, MAN, /^seatback-catch-/),
  c('bootFloor', 'clip', 'clips', 7, MAN, /^boot-floor-/), c('bootTrim', 'clip of the side trims', 'clips of the side trims', 10, MAN, /^boot-side-clip-/), c('bootTrim', 'clip round the rear windows', 'clips round the rear windows', 14, MAN, /^quarter-/),
  c('bootTrim', 'clip of the trim across the back', 'clips of the trim across the back', 4, MAN, /^rear-trim-/), c('bootTrim', 'tie-down hook', 'tie-down hooks', 4, MAN, /^tie-down-/),
  c('gateTrim', 'clip round the panel', 'clips round the panel', 10, MAN, /^gate-clip-/), c('gateTrim', 'clip beside the pull pocket, with a centre pin to push in first', 'clips beside the pull pocket, with a centre pin to push in first', 2, MAN, /^gate-pin-/),
  c('tailgate', 'hinge nut on the body, above the roof lining', 'hinge nuts on the body, above the roof lining', 4, MAN, /^lid-hinge-nut-/),
  c('rearWiper', 'nut of the arm', 'nuts of the arm', 1, MAN, /^gate-wiper-nut$/), c('rearWiper', 'bolt of the motor', 'bolts of the motor', 3, MAN, /^gate-wiper-motor-/), c('highBrakeLight', 'bolt', 'bolts', 2, MAN, /^gate-stop-/),
  c('bonnet', 'hinge bolt', 'hinge bolts', 8, MAN, /^(hinge-bonnet|bonnet-hinge)-/),
  c('gasStruts', 'bolt', 'bolts', 8, MAN, /^(gate-strut|strut-body)-/), c('rearSillTrim', 'clip', 'clips', 6, MAN, /^sill-rear-/),
]
export const marked = (x: Count) => (x.ids ? FIXINGS.filter((f: Fixing) => x.ids!.test(f.id)).length : 0)
/** For a card: what a source counts and the model does not mark. */
export const unmarked = (belongs: (id: string) => boolean) => COUNTS.filter(x => x.holds.some(belongs)).flatMap(x => { const n = x.total - marked(x); return n > 0 ? [`${n} ${n > 1 ? x.more : x.one}`] : [] })
