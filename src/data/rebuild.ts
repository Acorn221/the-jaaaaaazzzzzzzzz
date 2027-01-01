import type { ItemId } from '../scene/gearbox/items'

/**
 * Rebuild data for the 5-speed manual gearbox (SWLM) of a 2008 UK Honda Jazz 1.4 i-DSI SE.
 *
 * Every figure names the page it was read on. No figure here is estimated: one that no source gives is stored as
 * `known: false`, with where to look for it. Honda's workshop manual covers earlier cars (2002 on), so its figures are
 * `honda-earlier`, and `support` says whether Honda still sells the part under the same number for the 2008 car.
 * Two things are not from a source, and are marked: tips in `advice`, and the place of steps whose `order` is 'inferred'.
 */

// ---------- types ----------

/** The two housings have no card of their own, so they are named here. */
export type PartRef = ItemId | 'clutchHousing' | 'transmissionHousing'
/** Where a figure or step comes from. */
export type Level = 'honda-2008' | 'honda-earlier' | 'seller' | 'owner' | 'unknown'
/** Honda part number, 2003 against 2008. 'same-number' backs an earlier figure; 'different-number' means it is not confirmed for 2008. */
export type Support = 'same-number' | 'different-number' | 'not-compared' | 'read-for-2008'
export type Unit = 'mm' | 'N·m' | 'kgf·m' | '×' | 'L' | 'g' | 'min' | 'deg' | 'turn'

export interface KnownFigure {
  known: true
  /** One value, or a range with `min` and `max`. A range with only `max` reads "up to". */
  value?: number
  min?: number
  max?: number
  unit: Unit
  level: Exclude<Level, 'unknown'>
  support: Support
  sources: SourceId[]
  note?: string
}
export interface UnknownFigure {
  known: false
  /** What is missing and why. */
  why: string
  /** How the owner could settle it. */
  settle: string
  /** Said in place of 'Not known' when sources give different figures. Both stand in `why`. */
  says?: string
}
export type Figure = KnownFigure | UnknownFigure

export interface Source {
  title: string
  /** Page or drawing name within the source. */
  page: string
  url?: string
  /** Cars, years and gearbox the source names. */
  covers: string
  level: Exclude<Level, 'unknown'>
}

/** Which way a named face of a part points along its shaft. 'clutch' = towards the engine, 'outer' = away from it. */
export interface Direction {
  id: string
  part: ItemId
  /** The face or edge to look for. */
  face: string
  /** 'neighbour': the source gives the direction by the part it faces, not along a shaft; read `text`. 'unknown': it matters, but no source settles it. */
  points: 'clutch' | 'outer' | 'neighbour' | 'unknown'
  text: string
  sources: SourceId[]
  level: Exclude<Level, 'unknown'>
  /** Read from one of Honda's drawings, which gives no words. Show it as such, and tell the owner to compare with the old part. */
  fromDrawing?: true
  /** The reading rests on a few pixels: tell the owner to copy the old part first of all. */
  weak?: true
  support: Support
}

export interface Fastener {
  name: string
  /** null: not a gearbox item (flywheel bolts, mounts and so on). */
  item: PartRef | null
  /** Thread as printed, for example '8 x 1.25 mm'. null: not printed. */
  thread: string | null
  length: Figure | null
  /** null: the source gives no count. */
  count: number | null
  torque: Figure
  leftHand?: true
  /** Tightening order or method, in words. */
  order?: string
  /** Sealant, oil or staking. Left out when no source gives any. */
  treatment?: string
  /** Honda says to fit a new one. */
  replace?: true
  note?: string
  sources: SourceId[]
}

export type Phase =
  | 'removal' | 'drain' | 'stripdown' | 'mainshaft-strip' | 'countershaft-strip' | 'differential-strip' | 'lever-strip' | 'inspection'
  | 'bearings-seals' | 'countershaft-build' | 'mainshaft-build' | 'differential-build' | 'differential-shim' | 'mainshaft-shim' | 'lever-build'
  | 'casing' | 'clutch' | 'hydraulics' | 'driveshafts' | 'refit' | 'fluid' | 'checks'

export interface Step {
  id: string
  phase: Phase
  title: string
  text: string
  /** Every gearbox part this step concerns, for highlighting. */
  items: PartRef[]
  /** Parts that come off in this step, in the order they come off. Single parts come off before `groupsOff`. */
  removes?: PartRef[]
  /** Parts that go on in this step, in the order they go on. Single parts go on before `groupsOn`. */
  fits?: PartRef[]
  /** Whole assemblies that move as one: see GROUPS. Their parts are already in `items`. */
  groupsOff?: GroupId[]
  groupsOn?: GroupId[]
  /** A trial fit for a measurement: parts go on and come off again within the step. */
  trial?: true
  /** Things concerned that are not gearbox items. */
  others?: string[]
  /** Way the parts travel in this step, only where Honda says or draws it. 'clutch' and 'outer' are along the shaft, 'out' is along the part's own axis. Left out: no source gives it. */
  move?: { way: 'clutch' | 'outer' | 'out'; sources: SourceId[] }
  fasteners?: FastenerId[]
  /** Keys of TOOLS. */
  tools?: ToolId[]
  /** Keys of CONSUMABLES. */
  uses?: ConsumableId[]
  /** Honda says to fit these new. */
  replace?: PartRef[]
  warnings?: string[]
  /** Ids in DIRECTIONS. */
  directions?: string[]
  /** What to check before going on. */
  checks?: string[]
  /** Bench advice added here. No source says it: show it apart from Honda's own words. */
  advice?: string[]
  /** Ids in LIMITS. */
  limits?: string[]
  /** Figures used in this step that are not limits or torques. */
  figures?: { label: string; figure: Figure }[]
  level: Level
  sources: SourceId[]
  /** 'honda': Honda's own place in the order. 'inferred': placed here from what sits on what, and `orderNote` says why. */
  order: 'honda' | 'inferred'
  orderNote?: string
}

export interface Limit {
  id: string
  /** First part is the one measured. */
  parts: PartRef[]
  others?: string[]
  /** What is measured. */
  measure: string
  standard: Figure
  /** null: Honda gives a standard but no service limit. */
  limit: Figure | null
  /** 'max': worn when the reading is above `limit`. 'min': worn when below. null when there is no limit. */
  limitIs: 'max' | 'min' | null
  /** What Honda says to do when it is out. */
  ifOut: string
  /** Set where two sources differ; both are kept. */
  conflict?: string
  sources: SourceId[]
}

export interface Shim { thickness: number; partNumber: string; chartLetter: string }
export interface NotKnown { known: false; reason: string }
export interface Consumable { name: string; partNumber: string | null; use: string; note?: string; sources: SourceId[] }
export interface Tool { name: string; number: string | null; sources: SourceId[]; note?: string }

export interface ReplacePart {
  part: ItemId | null
  name: string
  /** 2008 UK number read in Honda's catalogue for this car, or Honda's standard number for the size printed there (the note says so). Null when neither is known. */
  number2008: string | null
  /** Number for a different car (2007 US 1.5 Fit). A lead for a parts counter, never an order number. */
  lead?: string
  count: number | null
  /** 'honda': Honda prints "Replace". 'measure': only if it fails its check. */
  why: 'honda' | 'measure'
  note?: string
  sources: SourceId[]
}

export interface Fault { id: string; name: string; symptom: string; parts: PartRef[]; remedy: string; level: Exclude<Level, 'unknown'>; confidence: 'good' | 'one source' | 'weak'; sources: SourceId[] }
export interface Conflict { id: string; about: string; versions: { says: string; sources: SourceId[] }[]; advice: string; /** Ids of the steps where it matters. */ steps: string[] }
export interface Unknown { id: string; rank: number; what: string; risk: string; settle: string; parts: PartRef[] }

// ---------- sources ----------

const WM = 'Honda workshop manual, 2002 to 2005 cars, 5-speed manual (copy at hondafitjazz.com).'
const wm = (title: string, page: string, dir = '01', covers = WM): Source => ({ title: `Honda workshop manual: ${title}`, page, url: `http://www.hondafitjazz.com/manual/A00/HTML/${dir}/${page.slice(0, 25)}.HTML`, covers, level: 'honda-earlier' })
const CAT_NOTE = "Honda parts catalogue 17SAA801, 2008 Jazz, Great Britain, 1.4 SE, 5-speed manual."
const cat = (title: string, page: string): Source => ({ title: `Honda parts catalogue: ${title}`, page, covers: CAT_NOTE, level: 'honda-2008' })

export const SOURCES = {
  removal: wm('Manual Transmission Removal', 'SAA2E01E34150100000KAAT00'),
  install: wm('Manual Transmission Installation', 'SAA2E01E34150100000KCAT00, drawings KCAD01 to KCAD20'),
  engineInstall: wm('Engine Installation (L12A/L13A without ETCS)', 'SAA2E95A18223800000KCAT00, drawing KCAD06', '95'),
  rackInstall: wm('Steering Gearbox Installation', 'SAA2EK0F18100057111KCAT00, drawings KCAD02, KCAD03 and KCAD05', 'K0'),
  strip: wm('Manual Transmission Disassembly', 'SAA2E01E34150100000LCAT00'),
  clutchHousingView: wm('Exploded View, Clutch Housing', 'SAA2E01E34150100000LCAT00, drawing LCAD01'),
  transHousingView: wm('Exploded View, Transmission Housing', 'SAA2E01E34150100000LCAT00, drawing LCAD02'),
  assembly: wm('Manual Transmission Reassembly', 'SAA2E01E34150100000LDAT00, drawings LDAD01 to LDAD12'),
  counterStrip: wm('Countershaft Disassembly', 'SAA2E01E34150200000LCAT00'),
  counterBuild: wm('Countershaft Reassembly', 'SAA2E01E34150200000LDAT00, drawings LDAD01 to LDAD12'),
  counterInspect: wm('Countershaft Inspection', 'SAA2E01E34150200000MAAT00'),
  counterClear: wm('Countershaft Assembly Clearance Inspection', 'SAA2E01E34150200000MAAT10'),
  counterBearing: wm('Countershaft Bearing Replacement', 'SAA2E01E34150217421KBAT00'),
  mainStrip: wm('Mainshaft Disassembly', 'SAA2E01E34150400000LCAT00'),
  mainBuild: wm('Mainshaft Reassembly', 'SAA2E01E34150400000LDAT00, drawings LDAD01 to LDAD04'),
  mainInspect: wm('Mainshaft Inspection', 'SAA2E01E34150400000MAAT00'),
  mainClear: wm('Mainshaft Assembly Clearance Inspection', 'SAA2E01E34150400000MAAT10'),
  mainShim: wm('Mainshaft Thrust Clearance Adjustment', 'SAA2E01E34150400000MBAT00'),
  mainSeal: wm('Mainshaft Bearing and Oil Seal Replacement', 'SAA2E01E34150439501KBAT00'),
  reverseFork: wm('Reverse Shift Fork Clearance Inspection', 'SAA2E01E34150339111MAAT00'),
  leverClear: wm('Shift Lever Clearance Inspection', 'SAA2E01E34150339122MAAT00'),
  leverView: wm('Change Lever Assembly Disassembly/Reassembly', 'SAA2E01E34150339122MFAT00, drawing MFAD01'),
  cables: wm('Gearshift Mechanism Replacement', 'SAA2E01E34150339122KBAT00, drawing KBAD01'),
  forkClear: wm('Shift Forks Clearance Inspection', 'SAA2E01E34150354901MAAT00'),
  forkView: wm('Shift Forks Disassembly/Reassembly', 'SAA2E01E34150354901MFAT00, drawing MFAD01'),
  diffView: wm('Differential Component Location Index', 'SAA2E01E34150700000DAAT00'),
  diffBearing: wm('Differential Carrier Bearings/Speedometer Drive Gear Replacement', 'SAA2E01E34150719612KBAT10'),
  diffSeal: wm('Differential Oil Seal Replacement', 'SAA2E01E34150719632KBAT00'),
  backlash: wm('Backlash Inspection', 'SAA2E01E34150719642MAAT00'),
  finalGear: wm('Differential Final Driven Gear/Carrier Replacement', 'SAA2E01E34150727002KBAT00'),
  diffShim: wm('Differential Thrust Clearance Adjustment (L12A/L13A 5MT)', 'SAA2E91E34150700000MBAT00', '91'),
  synchroRing: wm('Synchro Ring and Gear Inspection', 'SAA2E01E34171157322MAAT00'),
  synchroSleeve: wm('Synchro Sleeve and Hub Inspection and Reassembly', 'SAA2E01E34171157331MGAT00'),
  fluid: wm('MTF Inspection and Replacement', 'SAA2E01E34100041701MDAT00, drawing MDAD01'),
  reverseSwitch: wm('Back-Up Light Switch Test', 'SAA2E01E34100014001FEAT00'),
  clutch: wm('Clutch Replacement', 'SAA2E01E34116300000KBAT00, drawings KBAD01 to KBAD19'),
  clutchPedal: wm('Clutch Pedal Adjustment', 'SAA2E01E34116317041MBAT30'),
  slave: wm('Clutch Slave Cylinder Replacement', 'SAA2E01E34116317081KBAT00'),
  slaveView: wm('Clutch Slave Cylinder Overhaul', 'SAA2E01E34116317081LAAT00, drawing LAAD01'),
  master: wm('Clutch Master Cylinder Removal', 'SAA2E01E34116317031KBAT00'),
  lift: wm('Lift and Support Points', 'SAA2E000000000K0041BAAT00, drawings BAAD12 and BAAD13', '00'),
  shaftRemove: wm('Driveshafts Removal', 'SAA2E00E16226600000KAAT00', '00'),
  shaftInstall: wm('Driveshafts Installation', 'SAA2E00E16226600000KCAT00', '00'),
  shaftInspect: wm('Driveshaft Inspection', 'SAA2E00E16226600000MAAT00', '00'),
  shaftStrip: wm('Driveshafts Disassembly (L12A/L13A)', 'SAA2E2CE16226600000LCAT00', '2C'),
  shaftBuild: wm('Driveshafts Reassembly', 'SAA2EKFE16226600000LDAT00', 'KF'),
  specs: wm('Standards and Service Limits 2, Manual Transmission and Differential', 'SAA2E00000000000000NDAT02', '00'),
  specsClutch: wm('Standards and Service Limits 1, Clutch', 'SAA2E00000000000000NDAT01', '00'),
  schedule: wm('Maintenance Schedule for Normal Conditions, European Model', 'SAA2EAJ000000000000JBAT01', 'AJ'),
  catClutchCase: cat('M-1 Clutch case', 'M-1, drawing SAHEM0100'),
  catCase: cat('M-2 Transmission case', 'M-2, drawing SAHEM0200'),
  catRelease: cat('M-3 Clutch release', 'M-3, drawing SAHEM0300'),
  catMain: cat('M-4 Mainshaft', 'M-4, drawing SAHEM0400'),
  catCounter: cat('M-5 Countershaft', 'M-5, drawing SAHEM0500'),
  catLever: cat('M-6 Shift lever and shift arm', 'M-6, drawing SAHEM0600'),
  catFork: cat('M-7 Shift fork', 'M-7, drawing SAHEM0700'),
  catDiff: cat('M-8 Differential', 'M-8, drawing SAHEM0800'),
  catClutch: cat('E-18 Clutch and flywheel', 'E-18, drawing SAHEE1800'),
  catShaft: cat('B-21 Front driveshaft', 'B-21, drawing SAHEB2100'),
  catCables: cat('B-34 Shift lever', 'B-34, drawing SAHEB3400'),
  catSteering: cat('Steering gear, right-hand drive', 'view 85256, no. 37'),
  catBlock: cat('Cylinder block and oil pan', 'view 85270, no. 18'),
  catHydraulics: cat('B-23-21 Clutch master cylinder, right-hand drive', 'B-23-21, drawing SAHEB2321'),
  ownersManual: { title: 'Honda Jazz owner\'s manual, Manual Transmission Fluid', page: 'page 302', url: 'https://manualslib.com/manual/811004/Honda-Jazz.html?page=302', covers: 'Honda Jazz. The page names no year or engine.', level: 'honda-earlier' },
  clubJazz: { title: 'Club Jazz forum, topic 97: noisy manual gearbox and shaft bearings', page: 'replies 1, 2, 37, 41, 42 and 59', url: 'https://clubjazz.org/forum/index.php?topic=97.0', covers: 'UK owners, Jazz 2002 to 2008. Reply 59 is a 2008 1.4 i-DSI.', level: 'owner' },
  faultList: { title: 'Australian Car Reviews: Honda GD1/GD3 Jazz recalls and faults', page: 'Whirring/rattling noise from manual transmission', url: 'https://www.australiancar.reviews/recalls-faults-honda-gd1-gd3-jazz-2002-08/', covers: 'Honda UK bulletin SJ-04-008-03, December 2009: GD1, GD5, GE2 and GE3 Jazz, 2003 to 2008, as quoted there.', level: 'owner' },
} satisfies Record<string, Source>
export type SourceId = keyof typeof SOURCES

// ---------- small helpers ----------

type Range = number | [min: number | null, max: number]
/** A figure from Honda's manual for earlier cars. */
const wmFig = (v: Range, unit: Unit, support: Support, sources: SourceId[], note?: string): KnownFigure => ({
  known: true, ...(typeof v === 'number' ? { value: v } : { ...(v[0] === null ? {} : { min: v[0] }), max: v[1] }), unit, level: 'honda-earlier', support, sources, ...(note ? { note } : {}),
})
const catLen = (value: number, sources: SourceId[]): KnownFigure => ({ known: true, value, unit: 'mm', level: 'honda-2008', support: 'read-for-2008', sources })
const unknown = (why: string, settle: string): UnknownFigure => ({ known: false, why, settle })
/** Two pages of the same manual give different torques. Neither may look like the answer. The cards say the same: data/torques.ts. */
const differ = (both: string): UnknownFigure => ({ known: false, says: 'Two figures', why: `${both}.`, settle: 'Check your manual.' })

// ---------- parts: groups, shaft lists, counts ----------

/** How many pieces one id covers, where it is more than one. */
export const ITEM_COUNT: Partial<Record<ItemId, number>> = {
  gbBall: 2, gbBallSpring: 2, gbWasher12: 2, gbSetScrew: 2, gbReverseForkBolt: 2, gbLockCamBolt: 2, gbShiftCoverBolt: 4, gbDowel8: 2, gbDowel14: 2, gbDowelEngine: 2,
  gbJointBolt: 14, gbCableBracketBolt: 3, gbMountStud: 2, gbLowerPlateBolt: 3, gbRollPin: 2, gbCableClip: 2, gbCableWasher: 4, gbCotterPin: 2, gbFinalBolt: 10,
  gbPinion: 2, gbSideGear: 2, gbShaftBar: 2, gbOuterJoint: 2, gbInnerJoint: 2, gbShaftSetRing: 2, gbTripodClip: 2, gbShaftStopRing: 2, gbShaftBoot: 4, gbHeatCoverBolt: 3, gbFlywheelPin: 3,
}

/** Assemblies that move as one. */
export const GROUPS = {
  mainshaftAssembly: { name: 'Mainshaft assembly', items: ['gbMainshaft', 'gbNeedle3', 'gbGear3', 'gbRing3', 'gbSpring3', 'gbHub34', 'gbSleeve34', 'gbSpring4', 'gbRing4', 'gbGear4', 'gbNeedle4', 'gbCollar45', 'gbNeedle5', 'gbGear5', 'gbRing5', 'gbSpring5', 'gbHub5', 'gbSleeve5', 'gbSpringR', 'gbRingR', 'gbConeRing', 'gbCollar5', 'gbBearingMainRear'] },
  countershaftAssembly: { name: 'Countershaft assembly', items: ['gbCountershaft', 'gbNeedle1', 'gbGear1', 'gbDamper1', 'gbRing1', 'gbSpring1', 'gbHub12', 'gbSleeve12', 'gbSpring2', 'gbRing2', 'gbCollar2', 'gbDamper2', 'gbNeedle2', 'gbGear2', 'gbGear3c', 'gbGear4c', 'gbGear5c', 'gbBearingCounterIn', 'gbBearingCounterOut', 'gbWasher22', 'gbLocknut'] },
  shiftForks: { name: 'Shift forks', items: ['gbFork12', 'gbFork34', 'gbFork5', 'gbPiece5R', 'gbWasher8', 'gbBolt8'] },
  differentialAssembly: { name: 'Differential assembly', items: ['gbCarrier', 'gbFinalGear', 'gbFinalBolt', 'gbSpeedoGear', 'gbBearingDiffR', 'gbBearingDiffL', 'gbPinionShaft', 'gbPinion', 'gbSideGear'] },
  shiftLeverAssembly: { name: 'Shift lever assembly', items: ['gbShiftCover', 'gbShiftLever', 'gbDustCover', 'gbSealShift', 'gbSelectSpringCollar', 'gbSelectSpring', 'gbSelectSpringPlate', 'gbInterlock', 'gbShiftArm', 'gbWasherArm', 'gbBoltArm', 'gbSelectLever', 'gbDustSeal', 'gbShiftLeverCover', 'gbRoller', 'gbRollerBolt'] },
  speedSensor: { name: 'Vehicle speed sensor', items: ['gbVssBody', 'gbVssGear', 'gbVssSpring', 'gbVssWasher', 'gbVssERing'] },
  slaveCylinder: { name: 'Clutch slave cylinder', items: ['gbSlaveBody', 'gbSlaveSpring', 'gbSlaveCup', 'gbSlavePiston', 'gbSlaveBoot', 'gbPushRod', 'gbBleeder', 'gbBleederCap'] },
  driveshafts: { name: 'Driveshafts', items: ['gbShaftBar', 'gbOuterJoint', 'gbInnerJoint', 'gbShaftSetRing', 'gbTripodClip', 'gbShaftStopRing', 'gbShaftBoot', 'gbBootBand', 'gbShaftDamper'] },
} satisfies Record<string, { name: string; items: ItemId[] }>
export type GroupId = keyof typeof GROUPS

/** Parts in order along each shaft, clutch end first, in the order Honda's steps fit them. */
export interface ShaftList { id: 'mainshaft' | 'countershaft' | 'differential' | 'selector'; name: string; from: string; to: string; items: ItemId[]; sources: SourceId[]; note?: string }
export const SHAFTS: ShaftList[] = [
  { id: 'mainshaft', name: 'Mainshaft', from: 'clutch end', to: 'outer end', items: ['gbSealInput', 'gbBearingMainFront', 'gbWasher36', 'gbWasher26', ...GROUPS.mainshaftAssembly.items, 'gbShimMain', 'gbOilGuideM'], sources: ['mainBuild', 'clutchHousingView', 'transHousingView'], note: 'The first four stay in the clutch housing and the last two in the transmission housing. The distance collar sits inside the tapered cone ring.' },
  { id: 'countershaft', name: 'Countershaft', from: 'clutch end', to: 'outer end', items: ['gbOilGuideC', 'gbNeedleCounter', ...GROUPS.countershaftAssembly.items], sources: ['counterBuild', 'clutchHousingView'], note: "Honda's steps fit the 2nd gear distance collar with the friction damper, before 2nd gear. The exploded view draws the collar outside 2nd gear." },
  { id: 'differential', name: 'Differential', from: 'clutch side', to: 'transmission side', items: ['gbSealDiffR', 'gbBearingDiffR', 'gbSpeedoGear', 'gbFinalBolt', 'gbFinalGear', 'gbCarrier', 'gbSideGear', 'gbPinion', 'gbPinionShaft', 'gbBearingDiffL', 'gbShimDiff', 'gbSealDiffL'], sources: ['diffView', 'finalGear', 'clutchHousingView', 'transHousingView'], note: 'The side gears, pinions and pinion shaft sit inside the carrier.' },
  { id: 'selector', name: 'Shift lever shaft', from: 'outside the housing', to: 'inside the housing', items: ['gbShiftLever', 'gbDustCover', 'gbSealShift', 'gbShiftCover', 'gbSelectSpringCollar', 'gbSelectSpring', 'gbSelectSpringPlate', 'gbInterlock', 'gbShiftArm', 'gbWasherArm', 'gbBoltArm'], sources: ['leverView'], note: 'The shift arm sits inside the interlock.' },
]

/**
 * What sits on what: the first part comes off before the second and goes back after it. Used by the test to check that the
 * strip-down and the assembly agree. Group names stand for the whole assembly in the casing.
 */
const chain = (a: ItemId[]): [ItemId, ItemId][] => a.slice(1).map((x, i) => [x, a[i]])
export const SITS_ON: [PartRef | GroupId, PartRef | GroupId][] = [
  // mainshaft and countershaft, in fitting order; the bare shaft is the base
  ...chain(GROUPS.mainshaftAssembly.items.slice(1)), ...chain(GROUPS.countershaftAssembly.items.slice(1)),
  // clutch housing
  ['gbBearingMainFront', 'gbSealInput'], ['gbWasher36', 'gbBearingMainFront'], ['gbWasher26', 'gbWasher36'], ['mainshaftAssembly', 'gbWasher26'],
  ['gbNeedleCounter', 'gbOilGuideC'], ['countershaftAssembly', 'gbNeedleCounter'], ['differentialAssembly', 'gbSealDiffR'], ['differentialAssembly', 'gbMagnet'], ['mainshaftAssembly', 'differentialAssembly'], ['countershaftAssembly', 'differentialAssembly'],
  ['gbLockCam', 'countershaftAssembly'], ['gbLockCamBolt', 'gbLockCam'], ['gbReverseFork', 'gbLockCam'], ['gbReverseFork', 'mainshaftAssembly'], ['gbReverseForkBolt', 'gbReverseFork'], ['gbIdler', 'gbReverseFork'], ['gbIdlerShaft', 'gbIdler'],
  // transmission housing
  ['gbShimMain', 'gbOilGuideM'], ['transmissionHousing', 'gbShimMain'], ['transmissionHousing', 'gbGutter'], ['transmissionHousing', 'gbShimDiff'], ['transmissionHousing', 'gbSealDiffL'], ['transmissionHousing', 'gbDowel14'], ['transmissionHousing', 'gbIdlerShaft'],
  ['transmissionHousing', 'mainshaftAssembly'], ['transmissionHousing', 'countershaftAssembly'], ['transmissionHousing', 'differentialAssembly'],
  ['gbJointBolt', 'transmissionHousing'], ['gbJointBolt', 'gbHanger'], ['gbSealingScrew', 'transmissionHousing'],
  ['gbDowel8', 'transmissionHousing'], ['shiftLeverAssembly', 'gbDowel8'], ['gbShiftCoverBolt', 'shiftLeverAssembly'],
  ['gbBall', 'transmissionHousing'], ['gbBallSpring', 'gbBall'], ['gbWasher12', 'gbBallSpring'], ['gbSetScrew', 'gbWasher12'],
  // forks
  ['gbFork5', 'gbFork34'], ['gbPiece5R', 'gbFork5'], ['gbWasher8', 'gbPiece5R'], ['gbBolt8', 'gbWasher8'],
  // differential
  ['gbFinalBolt', 'gbFinalGear'], ['gbBearingDiffR', 'gbSpeedoGear'],
  // shift lever assembly
  ['gbSealShift', 'gbShiftCover'], ['gbDustCover', 'gbSealShift'], ['gbShiftLever', 'gbDustCover'], ['gbSelectSpring', 'gbSelectSpringCollar'], ['gbSelectSpringPlate', 'gbSelectSpring'], ['gbInterlock', 'gbSelectSpringPlate'], ['gbShiftArm', 'gbInterlock'],
  ['gbShiftLever', 'gbShiftArm'], ['gbWasherArm', 'gbShiftLever'], ['gbBoltArm', 'gbWasherArm'], ['gbSelectLever', 'gbDustSeal'], ['gbRoller', 'gbSelectLever'], ['gbRollerBolt', 'gbRoller'],
  // speed sensor
  ['gbVssBolt', 'speedSensor'], ['speedSensor', 'gbVssRing'],
]

// ---------- directions ----------

const dir = (id: string, part: ItemId, face: string, points: Direction['points'], text: string, sources: SourceId[], support: Support = 'same-number'): Direction => ({ id, part, face, points, text, sources, level: 'honda-earlier', support })
export const DIRECTIONS: Direction[] = [
  dir('dirWasher36', 'gbWasher36', 'Outer edge of the dish', 'outer', 'The outer edge points towards the gears and the middle rests on the ball bearing side. The flat 26 mm washer lies on top.', ['assembly', 'clutchHousingView'], 'not-compared'),
  dir('dirWasher22', 'gbWasher22', 'Outer edge of the dish', 'clutch', 'The outer edge points towards the ball bearing and the middle towards the locknut.', ['counterBuild'], 'not-compared'),
  dir('dirBearingMainRear', 'gbBearingMainRear', 'Shielded side', 'outer', 'The shield faces away from the gears. Honda says to note the direction.', ['mainBuild']),
  dir('dirHub5', 'gbHub5', 'Sloped shoulder of the boss', 'outer', 'The sloped shoulder faces the ball bearing. The 2008 synchro set has a different part number, so compare the new hub with the old one.', ['mainBuild'], 'different-number'),
  dir('dirSleeve5', 'gbSleeve5', 'Long chamfer on the outside', 'outer', 'The long chamfer faces the ball bearing. The 2008 synchro set has a different part number, so compare the new sleeve with the old one.', ['mainBuild'], 'different-number'),
  dir('dirDamper1', 'gbDamper1', 'Fingers', 'outer', 'The fingers fit the grooves of the 1st/2nd hub, which goes on after this part.', ['counterBuild']),
  dir('dirDamper2', 'gbDamper2', 'Fingers', 'clutch', 'The fingers fit the grooves of the 1st/2nd hub, which is already on the shaft.', ['counterBuild']),
  dir('dirSleeve12', 'gbSleeve12', 'Straight reverse teeth', 'clutch', 'The straight teeth go towards 1st gear.', ['counterBuild']),
  dir('dirGear3c', 'gbGear3c', 'Long boss', 'outer', 'The long boss faces 4th gear.', ['counterBuild']),
  dir('dirGear4c', 'gbGear4c', 'Long boss', 'clutch', 'The long boss faces 3rd gear.', ['counterBuild']),
  dir('dirGear5c', 'gbGear5c', 'Ridge', 'clutch', 'The ridge faces 4th gear and the ring-shaped recess faces the bearings.', ['counterBuild']),
  dir('dirBearingCounterOut', 'gbBearingCounterOut', 'Snap ring groove', 'outer', 'The groove and the shield are on the locknut side. Honda says to note the direction.', ['counterBuild']),
  dir('dirFinalGear', 'gbFinalGear', 'Chamfer on the inside diameter', 'outer', 'The chamfer faces the carrier flange, which lies on the transmission side of the gear.', ['finalGear']),
  dir('dirBearingDiffR', 'gbBearingDiffR', 'Sealed side', 'clutch', 'The seal faces away from the differential.', ['diffBearing'], 'different-number'),
  dir('dirBearingDiffL', 'gbBearingDiffL', 'Sealed side', 'outer', 'The seal faces away from the differential.', ['diffBearing'], 'different-number'),
  dir('dirIdler', 'gbIdler', 'Boss', 'clutch', 'The boss faces the clutch housing.', ['assembly', 'clutchHousingView'], 'not-compared'),
  { ...dir('dirWasher8', 'gbWasher8', 'Outer edge of the dish', 'neighbour', 'The outer edge faces the 5-R shift piece and the middle faces the bolt head. Compare with the old part.', ['clutchHousingView'], 'not-compared'), fromDrawing: true },
  { ...dir('dirWasherArm', 'gbWasherArm', 'Outer edge of the dish', 'neighbour', 'The outer edge faces the shift arm and the middle faces the bolt head. Compare with the old part.', ['leverView'], 'not-compared'), fromDrawing: true },
  dir('dirConeRing', 'gbConeRing', 'Finger', 'neighbour', 'Turn the ring until its finger touches the 5th shift fork, just before the housing goes on.', ['assembly']),
  dir('dirOilGuideM', 'gbOilGuideM', 'Finger and mark', 'neighbour', 'Line up the finger and the mark with the groove in the transmission housing.', ['assembly'], 'not-compared'),
  dir('dirSlaveSpring', 'gbSlaveSpring', 'Small end', 'neighbour', 'The small end faces the piston.', ['slaveView'], 'not-compared'),
  dir('dirSlaveCup', 'gbSlaveCup', 'Lip', 'neighbour', 'Honda draws the lip towards the spring.', ['slaveView'], 'not-compared'),
  dir('dirRollers', 'gbInnerJoint', 'High shoulder of each roller', 'neighbour', 'The high shoulders face outwards on the spider.', ['shaftBuild']),
  // it matters, but no source settles it
  { ...dir('dirHub12', 'gbHub12', 'Grooves in the boss that stop short of the splines', 'outer', 'The grooves stop short of the splines on the 2nd gear side. On the 1st gear side they run right into the splines.', ['counterBuild'], 'same-number'), fromDrawing: true, weak: true },
  { ...dir('dirHub34', 'gbHub34', 'Open ends of the three stop slots', 'outer', 'The three stop slots are open towards 4th gear and closed towards 3rd gear. Compare with the old part.', ['mainBuild'], 'same-number'), fromDrawing: true },
  { ...dir('dirSleeve34', 'gbSleeve34', 'Three short stop teeth', 'outer', 'The three short stop teeth are at the 4th gear end. They go in the stop slots of the hub. Compare with the old part.', ['mainBuild'], 'same-number'), fromDrawing: true },
  dir('dirBearingMainFront', 'gbBearingMainFront', 'Either face', 'unknown', 'Honda does not say whether this bearing has a direction. Look for a shield on one side only, and copy the old one.', ['mainSeal']),
  dir('dirBearingCounterIn', 'gbBearingCounterIn', 'Either face', 'unknown', 'Honda asks for a direction on the outer bearing only and says nothing about this one.', ['counterBuild']),
  dir('dirNeedleCounter', 'gbNeedleCounter', 'Marked end', 'unknown', 'Honda does not say which end faces the driver.', ['counterBearing'], 'not-compared'),
  dir('dirSealInput', 'gbSealInput', 'Open side with the spring', 'unknown', 'Honda drives it in from the gearbox side but does not state the direction. Copy the old seal.', ['mainSeal'], 'not-compared'),
  { ...dir('dirSealDiffR', 'gbSealDiffR', 'Open side', 'outer', 'The open side faces into the gearbox and the closed side faces the driveshaft. Compare with the old part.', ['diffSeal'], 'not-compared'), fromDrawing: true },
  { ...dir('dirSealDiffL', 'gbSealDiffL', 'Open side', 'clutch', 'The open side faces into the gearbox and the closed side faces the driveshaft. Compare with the old part.', ['diffSeal'], 'not-compared'), fromDrawing: true },
  dir('dirSealShift', 'gbSealShift', 'Open side with the spring', 'unknown', 'Honda shows where the seal goes but not its direction. Copy the old seal.', ['leverView'], 'not-compared'),
]

// ---------- shims ----------

const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], letters2 = letters.slice(0, 15).map((l) => `A${l}`)
/** Honda's chart: 41 shims, 0.60 to 1.80 mm in steps of 0.03 mm. */
export const MAINSHAFT_SHIMS: Shim[] = [...letters, ...letters2].map((chartLetter, i) => ({ chartLetter, thickness: (60 + 3 * i) / 100, partNumber: `${23931 + i}-P21-000` }))
/** Honda's chart: 17 shims. The letters I and O are not used, and the half sizes come after the whole ones. Numbers are as printed, with four characters at the end. */
export const DIFFERENTIAL_SHIMS: Shim[] = [...'ABCDEFGHJKLMNPQRS'].map((chartLetter, i) => ({ chartLetter, thickness: i < 9 ? (100 + 10 * i) / 100 : (105 + 10 * (i - 9)) / 100, partNumber: `${41441 + i}-PL3-A000` }))
export const SHIM_INFO = {
  mainshaft: { item: 'gbShimMain' as ItemId, springWasher: wmFig(0.75, 'mm', 'not-compared', ['mainShim'], 'Fitted height Honda allows for the 36 mm spring washer.'), clearance: wmFig([0.11, 0.18], 'mm', 'same-number', ['mainShim', 'specs']), sources: ['mainShim', 'catCase'] as SourceId[], chartNote: 'The letters are the rows of the chart. The page does not say that they are marked on the shims, so measure the shim.' },
  differential: { item: 'gbShimDiff' as ItemId, clearance: wmFig([0, 0.1], 'mm', 'same-number', ['diffShim', 'specs']), sources: ['diffShim', 'catDiff'] as SourceId[], chartNote: 'The letters are the rows of the chart. Check the part numbers by VIN before ordering.' },
}

export interface MainshaftShimResult { known: true; /** Allowed shim thickness, from Honda's formula. */ min: number; max: number; middle: number; shim: Shim; /** Another shim equally close to the middle. */ equal: Shim | null; /** End play the formula expects with `shim`. */ clearance: number }
/** Thousandths of a millimetre, so that sums are exact. */
const um = (mm: number) => Math.round(mm * 1000)

/**
 * Honda's shim selection for the mainshaft, in mm.
 * @param distance1 end of the transmission housing to the washer on the mainshaft, average of three readings
 * @param distance2 end of the clutch housing to the bearing inner race, average of three readings
 */
export function mainshaftShim(distance1: number, distance2: number): MainshaftShimResult | NotKnown {
  if (!Number.isFinite(distance1) || !Number.isFinite(distance2)) return { known: false, reason: 'Enter both distances.' }
  if (distance1 < 0 || distance2 < 0) return { known: false, reason: "A distance below zero is outside Honda's method. Measure again." }
  const sum = um(distance1) + um(distance2), max = sum - 750 - 110, min = sum - 750 - 180, twiceMiddle = min + max
  const off = (s: Shim) => Math.abs(2 * um(s.thickness) - twiceMiddle)
  const fits = MAINSHAFT_SHIMS.filter((s) => um(s.thickness) >= min && um(s.thickness) <= max).sort((a, b) => off(a) - off(b) || a.thickness - b.thickness)
  if (!fits.length) return { known: false, reason: `The formula asks for a shim of ${(min / 1000).toFixed(2)} to ${(max / 1000).toFixed(2)} mm, and Honda lists 0.60 to 1.80 mm. Measure again.` }
  return { known: true, min: min / 1000, max: max / 1000, middle: twiceMiddle / 2000, shim: fits[0], equal: fits[1] && off(fits[1]) === off(fits[0]) ? fits[1] : null, clearance: (sum - 750 - um(fits[0].thickness)) / 1000 }
}

export type DifferentialShimResult =
  | { known: true; keep: true; shim: Shim; clearance: number }
  /** Shims that should bring the clearance into the standard, the one nearest its middle first. Arithmetic only: Honda gives the chart and says to check again. */
  | { known: true; keep: false; choices: { shim: Shim; clearance: number }[] }
/** Differential side clearance, in mm. Honda gives no formula, only "choose from the chart and measure again", so the sum here is plain arithmetic. */
export function differentialShim(fittedShim: number, measuredClearance: number): DifferentialShimResult | NotKnown {
  if (!Number.isFinite(fittedShim) || !Number.isFinite(measuredClearance)) return { known: false, reason: 'Enter the thickness of the fitted shim and the clearance.' }
  if (measuredClearance < 0) return { known: false, reason: 'A clearance below zero cannot be measured with a feeler gauge. Measure again.' }
  const now = DIFFERENTIAL_SHIMS.find((s) => um(s.thickness) === um(fittedShim))
  if (!now) return { known: false, reason: "That thickness is not in Honda's chart. Measure the shim again." }
  const gap = um(measuredClearance)
  if (gap <= 100) return { known: true, keep: true, shim: now, clearance: measuredClearance }
  const choices = DIFFERENTIAL_SHIMS.map((shim) => ({ shim, left: gap - (um(shim.thickness) - um(fittedShim)) })).filter((c) => c.left >= 0 && c.left <= 100).sort((a, b) => Math.abs(a.left - 50) - Math.abs(b.left - 50))
  if (!choices.length) return { known: false, reason: "No shim in Honda's chart closes this gap. Check the bearings and that the differential is fully home, then measure again." }
  return { known: true, keep: false, choices: choices.map(({ shim, left }) => ({ shim, clearance: left / 1000 })) }
}

// ---------- tools and consumables ----------

const honda = (name: string, number: string, sources: SourceId[], note?: string): Tool => ({ name, number, sources, ...(note ? { note } : {}) })
export const TOOLS = {
  driver40: honda('Driver, 40 mm inside', '07746-0030100', ['mainBuild', 'counterBuild', 'diffBearing', 'diffShim']),
  att25: honda('Attachment, 25 mm inside', '07746-0030200', ['counterBuild']),
  att30: honda('Attachment, 30 mm inside', '07746-0030300', ['mainBuild', 'counterBuild']),
  att35: honda('Attachment, 35 mm inside', '07746-0030400', ['counterBuild']),
  driver: honda('Driver handle', '07749-0010000', ['mainSeal', 'counterBearing', 'diffSeal', 'clutch']),
  att37x40: honda('Attachment, 37 x 40 mm', '07746-0010200', ['mainSeal'], 'The drawing on the same page prints 07749-0010200.'),
  att52x55: honda('Attachment, 52 x 55 mm', '07746-0010400', ['mainSeal', 'counterBearing'], 'The mainshaft drawing prints 07749-0010400; the countershaft drawing agrees with the list.'),
  bearingPuller: honda('Adjustable bearing puller, 25 to 40 mm', '07JAC-PH80100', ['mainSeal', 'counterBearing']),
  removerShaft: honda('Bearing remover shaft', '07JAC-PH80200', ['mainSeal', 'counterBearing']),
  slideHammer: honda('Slide hammer', '07741-0010201', ['mainSeal', 'counterBearing', 'clutch']),
  sealPilot: honda('Pilot, 26 x 30 mm', '07JAD-PH80200', ['diffSeal']),
  sealAttachment: honda('Seal driver attachment', '07JAD-PN00100', ['diffSeal']),
  shaftBase: honda('Mainshaft base', '07GAJ-PG20130', ['mainShim']),
  shaftCollar: honda('Mainshaft collar', '07GAJ-PG20120', ['mainShim']),
  shaftHolder: honda('Mainshaft holder', '07GAJ-PG20110', ['mainShim']),
  ballJoint: honda('Ball joint remover, 28 mm', '07MAC-SL00200', ['shaftRemove']),
  clutchAlign: honda('Clutch alignment tool set', '07PAF-0020000', ['clutch']),
  ringGearHolder: honda('Ring gear holder', '07LAB-PV00100', ['clutch'], 'Honda also accepts 07924-PD20003.'),
  pilotRemover: honda('Bearing remover shaft, pilot bearing', '07936-KC10500', ['clutch']),
  pilotAttachment: honda('Attachment, 28 x 30 mm', '07946-1870100', ['clutch']),
  threadAdapter: honda('Threaded adapter, 22 x 1.5 mm', '07XAC-0010100', ['shaftStrip']),
  shaftHammer: honda('Sliding hammer set', '07936-5790001', ['shaftStrip']),
  bandTool: honda('Boot band tool', 'KD-3191', ['shaftBuild'], 'Not a Honda number. Honda accepts an equivalent.'),
  bandPincers: honda('Boot band pincers', 'J-35910', ['shaftBuild'], 'A Kent-Moore number. Honda accepts an equivalent.'),
  press: { name: 'Hydraulic press and steel blocks', number: null, sources: ['mainStrip', 'counterStrip'] },
  snapRingPliers: { name: 'Snap ring pliers, spreading type', number: null, sources: ['strip'] },
  bearingSeparator: { name: 'Bearing puller and bearing separator', number: null, sources: ['diffBearing'] },
  dialGauge: { name: 'Dial gauge', number: null, sources: ['mainShim', 'mainClear', 'backlash'] },
  depthGauge: { name: 'Straight edge, depth gauge and vernier caliper', number: null, sources: ['mainShim'] },
  feelerGauge: { name: 'Feeler gauges', number: null, sources: ['mainClear', 'counterClear', 'forkClear'] },
  micrometer: { name: 'Micrometer', number: null, sources: ['mainInspect', 'counterInspect'], note: 'Honda says what to measure but does not name the tool. The limits are given to a hundredth of a millimetre.' },
  vBlocks: { name: 'V-blocks', number: null, sources: ['backlash'] },
  transJack: { name: 'Transmission jack', number: null, sources: ['removal'] },
  hoist: { name: 'Chain hoist', number: null, sources: ['removal'] },
  allen5: { name: '5 mm Allen key', number: null, sources: ['removal'] },
  stands: { name: 'Floor jack, safety stands and wheel blocks', number: null, sources: ['lift', 'shaftRemove'] },
  plasticHammer: { name: 'Plastic hammer', number: null, sources: ['shaftRemove', 'mainShim'] },
  prybar: { name: 'Pry bar', number: null, sources: ['shaftRemove'] },
  vinylTape: { name: 'Vinyl tape', number: null, sources: ['assembly'] },
} satisfies Record<string, Tool>
export type ToolId = keyof typeof TOOLS

export const CONSUMABLES = {
  mtf: { name: 'Genuine Honda Manual Transmission Fluid (MTF)', partNumber: null, use: 'Fill the gearbox. Oil contact surfaces with it during assembly.', note: 'Lubricant for the contact surfaces. Motor oil makes the change stiffer.', sources: ['fluid'] },
  gasket: { name: 'Honda liquid gasket', partNumber: '08C70-K0234M', use: 'Housing joint, shift arm cover joint and the thread of the 32 mm sealing screw.', note: 'Fit within 5 minutes of applying it. Wait at least 20 minutes before you fill the gearbox.', sources: ['assembly'] },
  urea: { name: 'Honda Urea Grease UM264', partNumber: '41211-PY5-305', use: 'Release fork, release fork bolt, release bearing, its guide, clutch disc splines and the end of the slave cylinder push rod.', sources: ['clutch', 'install', 'slave'] },
  brakeLube: { name: 'Brake assembly lube', partNumber: null, use: 'Slave cylinder piston cup, boot and rod.', sources: ['slaveView', 'slave'] },
  brakeFluid: { name: 'Brake fluid, DOT 3 or DOT 4', partNumber: null, use: 'Clutch hydraulics. Never reuse drained fluid.', sources: ['slave'] },
  grease: { name: 'Grease', partNumber: null, use: 'Shift shaft, shift arm cover bores, select lever and the cable eyes.', note: 'Grease gun points. Honda does not name the grease: check your manual.', sources: ['leverView', 'cables', 'install'] },
  jointGrease: { name: 'Joint grease from the driveshaft or boot set', partNumber: null, use: 'Inner and outer driveshaft joints.', sources: ['shaftBuild'] },
  solvent: { name: 'Cleaning solvent', partNumber: null, use: 'Wash all parts and dry them. Never wash the release bearing: it is packed with grease.', sources: ['assembly', 'clutch'] },
} satisfies Record<string, Consumable>
export type ConsumableId = keyof typeof CONSUMABLES

// ---------- fasteners ----------

const LEN_UNKNOWN = unknown('Length not known.', 'Measure the bolt you take out.')
const nm = (v: Range, support: Support, sources: SourceId[], note?: string) => wmFig(v, 'N·m', support, sources, note)
export const FASTENERS = {
  drain: { name: 'Drain plug', item: 'gbDrain', thread: null, length: null, count: 1, torque: nm(39, 'not-compared', ['transHousingView', 'fluid']), treatment: 'New 14 mm washer.', sources: ['transHousingView', 'fluid', 'catCase'] },
  filler: { name: 'Filler plug', item: 'gbFiller', thread: null, length: null, count: 1, torque: nm(44, 'not-compared', ['transHousingView', 'fluid']), treatment: 'New 20 mm washer.', sources: ['transHousingView', 'fluid', 'catCase'] },
  joint: { name: '8 mm flange bolts, housing joint', item: 'gbJointBolt', thread: '8 x 1.25 mm', length: catLen(40, ['catCase']), count: 14, torque: nm(27, 'not-compared', ['transHousingView', 'assembly', 'diffShim']), order: "Finger-tight first, then in several steps in Honda's numbered cross pattern, 1 to 14, in drawing LDAD10. Bolts 5 and 9 also hold the transmission hanger.", sources: ['assembly', 'transHousingView'] },
  sealingScrew: { name: '32 mm sealing screw', item: 'gbSealingScrew', thread: null, length: null, count: 1, torque: nm(25, 'not-compared', ['transHousingView', 'assembly']), treatment: 'Liquid gasket 08C70-K0234M on the thread.', sources: ['assembly', 'transHousingView'] },
  setScrew: { name: 'Set screws, detent springs', item: 'gbSetScrew', thread: null, length: null, count: 2, torque: nm(22, 'same-number', ['transHousingView']), treatment: 'New 12 mm washers.', sources: ['transHousingView'] },
  reverseSwitch: { name: 'Reversing light switch', item: null, thread: null, length: null, count: 1, torque: nm(29, 'different-number', ['transHousingView', 'reverseSwitch'], 'The switch has a new part number from gearbox no. 4007452.'), treatment: 'New 18 mm washer.', sources: ['transHousingView', 'reverseSwitch', 'catCase'] },
  shiftCover: { name: '6 mm flange bolts, shift arm cover', item: 'gbShiftCoverBolt', thread: '6 x 1.0 mm', length: catLen(20, ['catLever']), count: 4, torque: nm(12, 'not-compared', ['transHousingView', 'assembly']), sources: ['transHousingView', 'assembly'] },
  reverseFork: { name: '6 mm special bolts, reverse shift fork', item: 'gbReverseForkBolt', thread: '6 x 1.0 mm', length: catLen(22.5, ['catFork']), count: 2, torque: nm(15, 'not-compared', ['clutchHousingView', 'assembly']), sources: ['clutchHousingView', 'assembly'] },
  lockCam: { name: '6 mm special bolts, reverse lock cam', item: 'gbLockCamBolt', thread: '6 x 1.0 mm', length: catLen(22.5, ['catFork']), count: 2, torque: nm(15, 'not-compared', ['clutchHousingView', 'assembly']), sources: ['clutchHousingView', 'assembly'] },
  piece5R: { name: '8 mm special bolt, 5-R shift piece', item: 'gbBolt8', thread: '8 x 1.0 mm', length: catLen(24, ['catFork']), count: 1, torque: nm(31, 'not-compared', ['forkView', 'assembly']), note: 'See the thread conflict with the shift arm bolt.', sources: ['forkView', 'assembly', 'catFork'] },
  shiftArm: { name: 'Shift arm bolt', item: 'gbBoltArm', thread: '8 x 1.25 mm', length: catLen(24, ['catLever']), count: 1, torque: nm(31, 'not-compared', ['leverView'], 'Honda prints only 3.2 kgf·m here, without the N·m. For the 5-R shift piece bolt, which has the same part number in 2008, Honda gives 3.2 kgf·m as 31 N·m.'), note: 'See the thread conflict with the 5-R shift piece bolt.', sources: ['leverView', 'catLever'] },
  roller: { name: '6 mm bolt, select lever roller', item: 'gbRollerBolt', thread: '6 x 1.0 mm', length: catLen(8, ['catLever']), count: 1, torque: nm(9.8, 'not-compared', ['leverView']), sources: ['leverView'] },
  speedSensor: { name: '6 mm flange bolt, speed sensor', item: 'gbVssBolt', thread: null, length: catLen(20, ['catRelease']), count: 1, torque: nm(9.8, 'not-compared', ['clutchHousingView']), sources: ['clutchHousingView'] },
  breatherBracket: { name: '6 mm flange bolt, breather tube bracket', item: 'gbBreatherBracketBolt', thread: '6 x 1.0 mm', length: catLen(12, ['catClutchCase']), count: 1, torque: nm(12, 'not-compared', ['clutchHousingView'], 'Estimated: printed for "starter cable bracket B".'), sources: ['clutchHousingView', 'catClutchCase'] },
  locknut: { name: '22 mm locknut, countershaft', item: 'gbLocknut', thread: '22 mm, left-hand', length: null, count: 1, torque: nm(108, 'different-number', ['counterBuild'], 'The nut has a new part number from gearbox no. 4009203.'), leftHand: true, order: 'Tighten to 108 N·m, loosen, then tighten to 108 N·m again.', treatment: 'Stake the tab into the groove of the shaft.', replace: true, sources: ['counterBuild', 'catCounter'] },
  finalGear: { name: 'Final driven gear bolts', item: 'gbFinalBolt', thread: '10 x 1.0 mm', length: LEN_UNKNOWN, count: 10, torque: nm(101, 'same-number', ['finalGear']), leftHand: true, order: 'In a cross pattern, in several steps.', sources: ['finalGear'] },
  cableBracket: { name: '8 mm flange bolts, shift cable bracket', item: 'gbCableBracketBolt', thread: '8 x 1.25 mm', length: catLen(45, ['catClutchCase']), count: 3, torque: nm(27, 'not-compared', ['install']), sources: ['install', 'catClutchCase'] },
  lowerPlate: { name: '6 mm bolts, clutch cover plate', item: 'gbLowerPlateBolt', thread: '6 x 1.0 mm', length: LEN_UNKNOWN, count: 3, torque: nm(12, 'not-compared', ['install']), sources: ['install'] },
  releaseForkBolt: { name: 'Release fork bolt', item: 'gbReleaseForkBolt', thread: null, length: LEN_UNKNOWN, count: 1, torque: unknown('No torque found for the release fork pivot bolt.', 'Leave it in place unless it is loose or worn. Otherwise check your manual.'), sources: ['clutch'] },
  slave: { name: 'Slave cylinder mounting bolts', item: null, thread: '8 x 1.25 mm', length: catLen(30, ['catHydraulics']), count: 2, torque: nm(22, 'not-compared', ['slave', 'install']), sources: ['slave', 'install', 'catHydraulics'] },
  bleeder: { name: 'Bleeder screw', item: 'gbBleeder', thread: null, length: null, count: 1, torque: nm(8, 'not-compared', ['slave', 'slaveView'], 'Do not go over it.'), sources: ['slave', 'slaveView'] },
  linePipeClip: { name: '6 mm bolt, clutch hose clip', item: null, thread: '6 x 1.0 mm', length: LEN_UNKNOWN, count: 1, torque: nm(9.8, 'not-compared', ['install']), sources: ['install'] },
  damper: { name: 'Bolts, clutch hydraulic damper and bracket', item: 'gbFluidBolt', thread: null, length: LEN_UNKNOWN, count: null, torque: unknown("No torque found for the damper's bolts.", "Check your manual, clutch hydraulics."), sources: ['catHydraulics'] },
  banjo: { name: 'Banjo bolt, clutch hose', item: 'gbBanjoBolt', thread: null, length: null, count: null, torque: unknown('No torque found for the banjo bolt.', "Check your manual, clutch hydraulics."), treatment: 'Two sealing washers.', sources: ['catHydraulics'] },
  flywheel: { name: 'Flywheel bolts', item: null, thread: '12 x 1.0 mm', length: LEN_UNKNOWN, count: 6, torque: nm(118, 'not-compared', ['clutch']), order: 'Finger-tight, then in a cross pattern in several steps.', sources: ['clutch', 'catClutch'] },
  pressurePlate: { name: 'Pressure plate bolts', item: null, thread: null, length: LEN_UNKNOWN, count: 6, torque: nm(25, 'not-compared', ['clutch']), order: "Finger-tight, then in several steps in Honda's numbered cross pattern, 1 to 6, in drawing KBAD16.", sources: ['clutch'] },
  engineJoint: { name: 'Transmission mounting bolts', item: null, thread: '12 x 1.25 mm', length: LEN_UNKNOWN, count: 6, torque: nm(64, 'not-compared', ['install']), note: 'Five lower ones and one upper one are drawn. They may differ in length: mark each with its hole.', sources: ['install'] },
  hoistStay: { name: 'Air cleaner stay bolts', item: null, thread: '8 x 1.25 mm', length: LEN_UNKNOWN, count: 2, torque: nm(22, 'not-compared', ['install']), sources: ['install'] },
  frontMount: { name: 'Front transmission mount bolts', item: null, thread: '10 x 1.25 mm', length: LEN_UNKNOWN, count: 5, torque: nm(39, 'not-compared', ['install']), sources: ['install'] },
  rearBracket: { name: 'Rear mount bracket bolts, into the gearbox', item: null, thread: '10 x 1.25 mm', length: LEN_UNKNOWN, count: 3, torque: nm(44, 'not-compared', ['install']), sources: ['install'] },
  rearMount: { name: 'Rear mount bolt, through the bracket', item: null, thread: '12 x 1.25 mm', length: LEN_UNKNOWN, count: 1, torque: differ('59 or 69 N·m'), sources: ['install', 'rackInstall'] },
  subframe: { name: 'Front subframe bolts', item: null, thread: '14 x 1.5 mm', length: LEN_UNKNOWN, count: 4, torque: nm(93, 'not-compared', ['install']), replace: true, sources: ['install'] },
  rearMountSubframe: { name: 'Rear mount to subframe bolts', item: null, thread: '10 x 1.25 mm', length: LEN_UNKNOWN, count: 3, torque: nm(44, 'not-compared', ['install']), sources: ['install'] },
  steeringLong: { name: 'Steering rack bracket and subframe stay, long bolts', item: null, thread: '10 x 1.25 mm', length: LEN_UNKNOWN, count: null, torque: differ('39 or 49 N·m'), note: 'The short bolts are 49 N·m on both pages.', sources: ['install', 'rackInstall'] },
  steeringShort: { name: 'Steering rack bracket and subframe stay, short bolts', item: null, thread: '10 x 1.25 mm', length: LEN_UNKNOWN, count: null, torque: nm(49, 'not-compared', ['install', 'rackInstall']), note: 'For the long bolts beside them two pages disagree.', sources: ['install', 'rackInstall'] },
  steeringClamp: { name: 'Steering rack clamp bolts', item: null, thread: '10 x 1.25 mm', length: LEN_UNKNOWN, count: 2, torque: nm(44, 'not-compared', ['install']), sources: ['install'] },
  topMountNut: { name: 'Top gearbox mount, nuts on the studs', item: 'gbMountStud', thread: '10 x 1.25 mm', length: null, count: 2, torque: differ('39 or 49 N·m'), sources: ['install', 'engineInstall'] },
  topMountThrough: { name: 'Top gearbox mount, long bolt through the rubber', item: null, thread: '10 x 1.25 mm', length: LEN_UNKNOWN, count: 1, torque: nm(44, 'not-compared', ['install']), sources: ['install'] },
  topMountBolt: { name: 'Top gearbox mount bolt, short', item: null, thread: '10 x 1.25 mm', length: LEN_UNKNOWN, count: 1, torque: differ('39 or 49 N·m'), sources: ['install', 'engineInstall'] },
  mountStud: { name: '10 mm studs, top mount', item: 'gbMountStud', thread: null, length: catLen(70, ['catCase']), count: 2, torque: unknown('No torque found for screwing the studs into the housing.', 'Leave them in place. If one comes out with its nut, check your manual.'), sources: ['catCase'] },
  batteryTray: { name: 'Battery tray bolts', item: null, thread: '8 x 1.25 mm', length: LEN_UNKNOWN, count: 3, torque: nm(22, 'not-compared', ['install']), sources: ['install'] },
  groundCable: { name: 'Earth cable bolt', item: null, thread: '6 x 1.0 mm', length: LEN_UNKNOWN, count: 1, torque: nm(9.8, 'not-compared', ['install']), sources: ['install'] },
  heatCover: { name: '6 mm bolts, driveshaft heat cover', item: 'gbHeatCoverBolt', thread: '6 x 1.0 mm', length: catLen(14, ['catShaft']), count: 3, torque: nm(9.8, 'not-compared', ['shaftInstall', 'install']), order: 'In the order 1, 2, 3 of drawing KCAD12: the two upper ones, then the lower one.', sources: ['shaftInstall', 'install', 'catShaft'] },
  lowerArm: { name: 'Lower arm ball joint castle nut', item: null, thread: '12 x 1.25 mm', length: null, count: 2, torque: nm([49, 59], 'not-compared', ['shaftInstall', 'install']), order: 'Tighten to the lower figure, then only as far as the next pin hole. Never loosen it to line up.', treatment: 'New lock pin.', note: 'One on each side of the car.', sources: ['shaftInstall', 'install'] },
  trackRod: { name: 'Track rod ball joint nut', item: null, thread: '10 x 1.25 mm', length: null, count: 2, torque: nm(43, 'not-compared', ['install']), treatment: 'New split pin.', note: 'One on each side of the car.', sources: ['install'] },
  stabilizer: { name: 'Stabilizer link nut', item: null, thread: '10 x 1.25 mm', length: null, count: 2, torque: nm(29, 'not-compared', ['install']), order: 'Hold the pin with a 5 mm Allen key.', note: 'One on each side of the car.', sources: ['install'] },
  spindle: { name: 'Spindle nut', item: null, thread: '22 x 1.5 mm', length: null, count: 2, torque: nm(181, 'not-compared', ['shaftInstall', 'install']), treatment: 'Stake the shoulder of the nut against the driveshaft.', replace: true, note: 'One on each side of the car.', sources: ['shaftInstall', 'install'] },
  wheel: { name: 'Wheel nuts', item: null, thread: null, length: null, count: null, torque: nm(108, 'not-compared', ['shaftInstall']), sources: ['shaftInstall'] },
  leverHousing: { name: 'Gear lever housing bolts', item: null, thread: '8 x 1.25 mm', length: LEN_UNKNOWN, count: 4, torque: nm(22, 'not-compared', ['cables']), note: 'The 2008 parts list shows 8 x 32 mm for cars built in Japan and 8 x 30 mm for cars built in China.', sources: ['cables', 'catCables'] },
  cableGrommet: { name: '6 mm nuts, cable grommet bracket', item: null, thread: '6 x 1.0 mm', length: null, count: 2, torque: nm(9.8, 'not-compared', ['cables']), sources: ['cables'] },
  masterNuts: { name: 'Clutch master cylinder nuts', item: null, thread: '8 x 1.25 mm', length: null, count: 2, torque: nm(13, 'not-compared', ['master']), sources: ['master'] },
  pedalRodNut: { name: 'Clutch push rod locknut', item: null, thread: null, length: null, count: 1, torque: nm(18, 'not-compared', ['clutchPedal']), sources: ['clutchPedal'] },
  pedalStopNut: { name: 'Clutch pedal adjusting bolt locknut', item: null, thread: null, length: null, count: 1, torque: nm(9.8, 'not-compared', ['clutchPedal']), sources: ['clutchPedal'] },
} satisfies Record<string, Fastener>
export type FastenerId = keyof typeof FASTENERS

// ---------- inspection limits ----------

const NO_MIN = null
type Lim = Omit<Limit, 'standard' | 'limit' | 'limitIs' | 'sources'>
/** `limitValue` null: Honda gives no service limit. */
const lim = (l: Lim, standard: [min: number | null, max: number], limitValue: number | null, limitIs: 'max' | 'min' | null, support: Support, sources: SourceId[], unit: Unit = 'mm'): Limit => ({
  ...l, standard: wmFig(standard, unit, support, sources), limit: limitValue === null ? null : wmFig(limitValue, unit, support, sources), limitIs, sources,
})
const NEW_SHAFT = 'Replace the mainshaft.', NEW_COUNTER = 'Replace the countershaft.', NO_ACTION = 'Replace the worn part.'
export const LIMITS: Limit[] = [
  // mainshaft
  lim({ id: 'mainEndPlay', parts: ['gbMainshaft', 'gbShimMain'], measure: 'Mainshaft end play in the closed housings', ifOut: 'Choose another 72 mm shim.' }, [0.11, 0.18], null, null, 'same-number', ['mainShim', 'specs']),
  lim({ id: 'mainA', parts: ['gbMainshaft', 'gbBearingMainRear'], measure: 'Shaft diameter at the outer ball bearing (A)', ifOut: NEW_SHAFT }, [25.987, 26], 25.93, 'min', 'same-number', ['mainInspect', 'specs']),
  lim({ id: 'mainB', parts: ['gbMainshaft', 'gbCollar45'], measure: 'Shaft diameter at the 4th and 5th gear distance collar (B)', ifOut: NEW_SHAFT }, [28.992, 29.005], 28.93, 'min', 'same-number', ['mainInspect', 'specs']),
  lim({ id: 'mainC', parts: ['gbMainshaft', 'gbNeedle3'], measure: 'Shaft diameter at the 3rd gear needle bearing (C)', ifOut: NEW_SHAFT }, [34.984, 35], 34.93, 'min', 'same-number', ['mainInspect', 'specs']),
  lim({ id: 'mainD', parts: ['gbMainshaft', 'gbBearingMainFront'], measure: 'Shaft diameter at the clutch-side ball bearing (D)', ifOut: NEW_SHAFT }, [25.977, 25.99], 25.92, 'min', 'same-number', ['mainInspect', 'specs']),
  lim({ id: 'mainE', parts: ['gbMainshaft', 'gbPilotBearing'], measure: 'Shaft diameter at the pilot bearing (E)', ifOut: 'Honda gives no service limit here.' }, [14.87, 14.89], null, null, 'same-number', ['mainInspect', 'specs']),
  lim({ id: 'mainRunout', parts: ['gbMainshaft'], measure: 'Shaft runout, held at both ends, over two turns', ifOut: NEW_SHAFT }, [NO_MIN, 0.02], 0.05, 'max', 'same-number', ['mainInspect', 'specs']),
  lim({ id: 'gear3Play', parts: ['gbGear3', 'gbMainshaft'], measure: 'Clearance between 2nd and 3rd gears', ifOut: 'Measure the thickness of 3rd gear.' }, [0.06, 0.21], 0.33, 'max', 'same-number', ['mainClear', 'specs']),
  lim({ id: 'gear3Thick', parts: ['gbGear3'], measure: '3rd gear thickness', ifOut: 'Below the limit: replace 3rd gear. Within it: replace the 3rd/4th hub and sleeve.' }, [27.92, 27.97], 27.85, 'min', 'same-number', ['mainClear', 'specs']),
  lim({ id: 'gear4Play', parts: ['gbGear4', 'gbCollar45'], measure: 'Clearance between 4th gear and the distance collar', ifOut: 'Measure the collar, then 4th gear.' }, [0.06, 0.19], 0.31, 'max', 'same-number', ['mainClear', 'specs']),
  lim({ id: 'gear4Thick', parts: ['gbGear4'], measure: '4th gear thickness', ifOut: 'Below the limit: replace 4th gear. Within it: replace the 3rd/4th hub and sleeve.' }, [27.02, 27.07], 26.95, 'min', 'same-number', ['mainClear', 'specs']),
  lim({ id: 'gear5Play', parts: ['gbGear5', 'gbCollar45'], measure: 'Clearance between the distance collar and 5th gear', ifOut: 'Measure the collar, then 5th gear.' }, [0.06, 0.19], 0.31, 'max', 'same-number', ['mainClear', 'specs']),
  lim({ id: 'gear5Thick', parts: ['gbGear5'], measure: '5th gear thickness', ifOut: 'Below the limit: replace 5th gear. Within it: replace the 5th hub and sleeve.' }, [28.92, 28.97], 28.85, 'min', 'same-number', ['mainClear', 'specs']),
  lim({ id: 'mainGearBore', parts: ['gbGear3', 'gbGear4', 'gbGear5'], measure: 'Bore of 3rd, 4th and 5th gears', ifOut: NO_ACTION }, [39.009, 39.025], 39.07, 'max', 'same-number', ['specs']),
  lim({ id: 'collar45Side', parts: ['gbCollar45'], measure: 'Distance collar, length of each side of the flange', ifOut: 'Outside the standard: replace the collar.' }, [24.03, 24.06], null, null, 'same-number', ['mainClear', 'specs']),
  lim({ id: 'collar45Length', parts: ['gbCollar45'], measure: 'Distance collar, overall length', ifOut: NO_ACTION }, [51.97, 52.03], null, null, 'same-number', ['specs']),
  lim({ id: 'collar45Bore', parts: ['gbCollar45'], measure: 'Distance collar, inside diameter', ifOut: NO_ACTION }, [29.014, 29.024], 29.06, 'max', 'same-number', ['specs']),
  lim({ id: 'collar45Outside', parts: ['gbCollar45'], measure: 'Distance collar, outside diameter', ifOut: NO_ACTION }, [34.989, 35], 34.93, 'min', 'same-number', ['specs']),
  lim({ id: 'collar5Length', parts: ['gbCollar5'], measure: 'Collar between the 5th hub and the bearing, length', ifOut: 'Outside the standard: replace the collar.' }, [12, 12.05], null, null, 'same-number', ['mainClear', 'specs']),
  lim({ id: 'collar5Bore', parts: ['gbCollar5'], measure: 'Collar between the 5th hub and the bearing, inside diameter', ifOut: NO_ACTION }, [26.02, 26.17], null, null, 'same-number', ['specs']),
  // countershaft
  lim({ id: 'counterA', parts: ['gbCountershaft', 'gbBearingCounterIn', 'gbBearingCounterOut'], measure: 'Shaft diameter at the ball bearings (A)', ifOut: NEW_COUNTER }, [24.98, 24.993], 24.93, 'min', 'same-number', ['counterInspect', 'specs']),
  lim({ id: 'counterB', parts: ['gbCountershaft', 'gbNeedle1'], measure: 'Shaft diameter at the 1st gear needle bearing (B)', ifOut: NEW_COUNTER }, [37.984, 38], 37.934, 'min', 'same-number', ['counterInspect', 'specs']),
  lim({ id: 'counterC', parts: ['gbCountershaft', 'gbNeedleCounter'], measure: 'Shaft diameter at the clutch-side needle bearing (C)', ifOut: NEW_COUNTER }, [34, 34.015], 33.95, 'min', 'same-number', ['counterInspect', 'specs']),
  lim({ id: 'counterRunout', parts: ['gbCountershaft'], measure: 'Shaft runout, held at both ends, over two turns', ifOut: NEW_COUNTER }, [NO_MIN, 0.02], 0.05, 'max', 'same-number', ['counterInspect', 'specs']),
  lim({ id: 'gear1Play', parts: ['gbGear1', 'gbCountershaft'], measure: 'Clearance between 1st gear and the countershaft', ifOut: 'Measure the thickness of 1st gear.', conflict: "Honda's clearance page gives 0.22 mm, shown here. Honda's specification page gives 0.24 mm." }, [0.03, 0.12], 0.22, 'max', 'same-number', ['counterClear']),
  lim({ id: 'gear1Thick', parts: ['gbGear1'], measure: '1st gear thickness', ifOut: 'Below the limit: replace 1st gear. Within it: replace the 1st/2nd hub and sleeve.' }, [26.89, 26.94], 26.86, 'min', 'same-number', ['counterClear', 'specs']),
  lim({ id: 'gear1Bore', parts: ['gbGear1'], measure: 'Bore of 1st gear', ifOut: NO_ACTION }, [43.009, 43.025], 43.07, 'max', 'same-number', ['specs']),
  lim({ id: 'gear2Play', parts: ['gbGear2', 'gbGear3c'], measure: 'Clearance between 2nd and 3rd gears', ifOut: 'Measure the collar, then 2nd gear.' }, [0.04, 0.12], 0.24, 'max', 'same-number', ['counterClear', 'specs']),
  lim({ id: 'gear2Thick', parts: ['gbGear2'], measure: '2nd gear thickness', ifOut: 'Below the limit: replace 2nd gear. Within it: replace the 1st/2nd hub and sleeve.' }, [27.41, 27.46], 27.36, 'min', 'same-number', ['counterClear', 'specs']),
  lim({ id: 'gear2Bore', parts: ['gbGear2'], measure: 'Bore of 2nd gear', ifOut: NO_ACTION }, [45.009, 45.025], 45.07, 'max', 'same-number', ['specs']),
  lim({ id: 'collar2Length', parts: ['gbCollar2'], measure: '2nd gear distance collar, length', ifOut: 'Below the limit: replace the collar.' }, [27.53, 27.56], 27.51, 'min', 'same-number', ['counterClear', 'specs']),
  lim({ id: 'collar2Bore', parts: ['gbCollar2'], measure: '2nd gear distance collar, inside diameter', ifOut: NO_ACTION }, [34, 34.01], 34.04, 'max', 'same-number', ['specs']),
  lim({ id: 'collar2Outside', parts: ['gbCollar2'], measure: '2nd gear distance collar, outside diameter', ifOut: NO_ACTION }, [39.989, 40], 39.93, 'min', 'same-number', ['specs']),
  // synchro
  lim({ id: 'ringGap', parts: ['gbRing1', 'gbRing2', 'gbRing3', 'gbRing4'], measure: 'Gap between synchro ring and gear, ring held evenly on the cone, all the way round. 1st to 4th', ifOut: 'Replace the ring and the gear.' }, [0.85, 1.1], 0.4, 'min', 'same-number', ['synchroRing', 'specs']),
  lim({ id: 'ringGap5', parts: ['gbRing5'], measure: 'Gap between synchro ring and gear, ring held evenly on the cone, all the way round. 5th', ifOut: 'Replace the ring and the gear.' }, [0.85, 1.1], 0.4, 'min', 'different-number', ['synchroRing', 'specs']),
  // forks and selector
  lim({ id: 'forkSleeve', parts: ['gbFork12', 'gbFork34', 'gbSleeve12', 'gbSleeve34'], measure: 'Clearance between the 1-2 or 3-4 fork and its sleeve', ifOut: 'Measure the fork fingers.' }, [0.35, 0.65], 1, 'max', 'different-number', ['forkClear', 'specs']),
  lim({ id: 'forkSleeve5', parts: ['gbFork5', 'gbSleeve5'], measure: 'Clearance between the 5th fork and its sleeve', ifOut: 'Measure the fork fingers.' }, [0.35, 0.65], 1, 'max', 'different-number', ['forkClear', 'specs']),
  lim({ id: 'forkFinger', parts: ['gbFork12', 'gbFork34'], measure: 'Finger thickness, 1-2 and 3-4 forks', ifOut: 'Outside the standard: replace the fork. Within it: replace the sleeve with its hub.' }, [7.4, 7.6], null, null, 'different-number', ['forkClear', 'specs']),
  lim({ id: 'forkFinger5', parts: ['gbFork5'], measure: 'Finger thickness, 5th fork', ifOut: 'Outside the standard: replace the fork. Within it: replace the sleeve with its hub.' }, [6.7, 6.9], null, null, 'same-number', ['forkClear', 'specs']),
  lim({ id: 'forkArm', parts: ['gbShiftArm', 'gbFork12', 'gbFork34', 'gbPiece5R'], measure: 'Clearance between the shift arm and the forks or shift piece', ifOut: 'Measure the width of the shift arm.' }, [0.2, 0.5], 0.62, 'max', 'different-number', ['forkClear', 'specs']),
  lim({ id: 'armWidth', parts: ['gbShiftArm'], measure: 'Width of the shift arm finger', ifOut: 'Outside the standard: replace the shift arm. Within it: replace the fork or shift piece.' }, [12.9, 13], null, null, 'not-compared', ['forkClear', 'specs']),
  lim({ id: 'armBore', parts: ['gbShiftArm'], measure: 'Bore of the shift arm', ifOut: NO_ACTION }, [13.973, 14], null, null, 'not-compared', ['specs']),
  lim({ id: 'armShaft', parts: ['gbShiftArm', 'gbShiftLever'], measure: 'Clearance between the shift shaft and the shift arm', ifOut: NO_ACTION }, [0.013, 0.07], 0.1, 'max', 'not-compared', ['specs']),
  lim({ id: 'leverSelect', parts: ['gbShiftLever', 'gbSelectLever'], measure: 'Clearance between the shift lever and the select lever', ifOut: 'Measure the groove of the shift lever.', conflict: 'Both Honda pages print 0.55 mm, but one converts it to 0.022 in and the other to 0.024 in. Use the millimetres.' }, [0.05, 0.35], 0.55, 'max', 'not-compared', ['leverClear', 'specs']),
  lim({ id: 'leverGroove', parts: ['gbShiftLever'], measure: 'Groove in the shift lever', ifOut: 'Outside the standard: replace the shift lever. Within it: replace the select lever.' }, [13, 13.15], null, null, 'not-compared', ['leverClear', 'specs']),
  lim({ id: 'selectFinger', parts: ['gbSelectLever'], measure: 'Finger width of the select lever', ifOut: NO_ACTION }, [12.8, 12.95], null, null, 'not-compared', ['specs']),
  // reverse
  lim({ id: 'reverseForkGap', parts: ['gbReverseFork', 'gbIdler'], measure: 'Clearance between the reverse fork and the idler gear', ifOut: 'Measure the width of the reverse fork claw.' }, [1.3, 1.9], 2.5, 'max', 'same-number', ['reverseFork', 'specs']),
  lim({ id: 'reverseForkWidth', parts: ['gbReverseFork'], measure: 'Width of the reverse fork claw', ifOut: 'Outside the standard: replace the fork. Within it: replace the idler gear.' }, [13.5, 13.8], null, null, 'same-number', ['reverseFork', 'specs']),
  lim({ id: 'idlerBore', parts: ['gbIdler'], measure: 'Bore of the reverse idler gear', ifOut: NO_ACTION }, [15.016, 15.043], 15.08, 'max', 'not-compared', ['specs']),
  lim({ id: 'idlerShaft', parts: ['gbIdler', 'gbIdlerShaft'], measure: 'Clearance between the idler gear and its shaft', ifOut: NO_ACTION }, [0.032, 0.077], 0.14, 'max', 'not-compared', ['specs']),
  // differential
  lim({ id: 'diffClear', parts: ['gbShimDiff', 'gbBearingDiffL'], measure: 'Clearance between the 72 mm shim and the bearing in the closed housings', ifOut: 'Choose another 72 mm shim and measure again.' }, [0, 0.1], null, null, 'same-number', ['diffShim', 'specs']),
  lim({ id: 'diffBacklash', parts: ['gbPinion', 'gbSideGear', 'gbCarrier'], measure: 'Backlash of both pinions, with both driveshafts fitted', ifOut: 'Replace the differential carrier.' }, [0.05, 0.15], null, null, 'different-number', ['backlash', 'specs']),
  lim({ id: 'diffPinShaft', parts: ['gbCarrier', 'gbPinionShaft'], measure: 'Clearance between the carrier and the pinion shaft', ifOut: NO_ACTION }, [0.023, 0.057], 0.1, 'max', 'different-number', ['specs']),
  lim({ id: 'diffPinBore', parts: ['gbCarrier'], measure: 'Bore of the carrier for the pinion shaft', ifOut: NO_ACTION }, [18.01, 18.028], null, null, 'different-number', ['specs']),
  lim({ id: 'diffDriveBore', parts: ['gbCarrier', 'gbInnerJoint'], measure: 'Bore of the carrier for the driveshaft', ifOut: NO_ACTION }, [26.025, 26.045], null, null, 'different-number', ['specs']),
  lim({ id: 'pinionBore', parts: ['gbPinion'], measure: 'Bore of the pinions', ifOut: NO_ACTION }, [18.042, 18.066], null, null, 'different-number', ['specs']),
  lim({ id: 'pinionShaft', parts: ['gbPinion', 'gbPinionShaft'], measure: 'Clearance between the pinions and their shaft', ifOut: NO_ACTION }, [0.055, 0.095], 0.15, 'max', 'different-number', ['specs']),
  // clutch
  lim({ id: 'clutchFingers', parts: [], others: ['Pressure plate'], measure: 'Height difference of the diaphragm spring fingers', ifOut: 'Replace the pressure plate.' }, [NO_MIN, 0.8], 1, 'max', 'not-compared', ['clutch', 'specsClutch']),
  lim({ id: 'clutchWarp', parts: [], others: ['Pressure plate'], measure: 'Warpage of the pressure plate', ifOut: 'Replace the pressure plate.' }, [NO_MIN, 0.03], 0.15, 'max', 'not-compared', ['clutch', 'specsClutch']),
  lim({ id: 'discThick', parts: [], others: ['Clutch disc'], measure: 'Clutch disc thickness', ifOut: 'Replace the disc.', conflict: 'The clutch page prints the limit as 5.0 mm but converts it to 0.24 in, which is about 6.1 mm. The specification page prints 5.0 mm (0.20 in), so the millimetres stand.' }, [7.25, 7.95], 5, 'min', 'not-compared', ['clutch', 'specsClutch']),
  lim({ id: 'rivetDepth', parts: [], others: ['Clutch disc'], measure: 'Depth of the rivets below the lining, both sides', ifOut: 'Replace the disc.', conflict: 'Use the millimetres: the inches printed beside them look like a misprint.' }, [1.1, 1.6], 0.2, 'min', 'not-compared', ['clutch', 'specsClutch']),
  lim({ id: 'flywheelRunout', parts: [], others: ['Flywheel'], measure: 'Runout of the flywheel face over two turns, engine in place', ifOut: 'Replace the flywheel. Do not resurface it.' }, [NO_MIN, 0.05], 0.15, 'max', 'not-compared', ['clutch', 'specsClutch']),
]

// ---------- procedure ----------

type StepInput = Omit<Step, 'items' | 'level' | 'order'> & { items?: PartRef[]; level?: Level; order?: Step['order'] }
/** Fills `items` with every part the step names, and takes Honda's order and level unless told otherwise. */
const step = (s: StepInput): Step => {
  const groups = [...(s.groupsOff ?? []), ...(s.groupsOn ?? [])].flatMap((g) => GROUPS[g].items as readonly ItemId[])
  const fast = (s.fasteners ?? []).flatMap((f) => (FASTENERS[f] as Fastener).item ?? [])
  const { items = [], level = 'honda-earlier', order = 'honda', ...rest } = s
  return { ...rest, items: [...new Set<PartRef>([...(s.removes ?? []), ...(s.fits ?? []), ...groups, ...fast, ...items])], level, order }
}
const OUTWARD = (...sources: SourceId[]): Step['move'] => ({ way: 'outer', sources })

export const STEPS: Step[] = [
  // ----- drain -----
  step({ id: 'rem-lift', phase: 'removal', title: 'Raise the car', text: "Park on level ground. Loosen the front wheel nuts slightly while the wheels are on the ground. Block the rear wheels, behind and ahead. Jack up the front, raise the car on to safety stands under Honda's support points, front and rear, and set it about level.", others: ['Car body', 'Front wheels'], fasteners: ['wheel'], tools: ['stands'], warnings: ['Never work on or under a car that is held only by a jack.', "Use only the support points in Honda's drawings, behind the front wheels and ahead of the rear wheels."], checks: ['Rock the car gently. It must stand firmly before you go under it.'], sources: ['shaftRemove', 'lift'], order: 'inferred', orderNote: "Honda's gearbox pages do not mention lifting. The driveshaft page starts with it." }),
  step({ id: 'rem-wheels', phase: 'removal', title: 'Front wheels off', text: 'Take off the wheel nuts and both front wheels.', others: ['Front wheels'], fasteners: ['wheel'], sources: ['shaftRemove'], order: 'inferred', orderNote: 'Follows from lifting the car.' }),
  step({ id: 'drain-check', phase: 'drain', title: 'Look at the old fluid', text: 'With the car level and the engine off, take out the filler plug and check the level and state of the fluid. Then take out the drain plug and let it empty.', fasteners: ['filler', 'drain'], items: ['gbWasher20', 'gbWasher14', 'gbMagnet'], advice: ['Collect any metal in the fluid and keep it. Honda gives no guide to how much is normal.'], sources: ['fluid'], order: 'inferred', orderNote: "Honda's gearbox removal page does not say when to drain. Its driveshaft page drains before the shafts are pulled." }),
  step({ id: 'drain-close', phase: 'drain', title: 'Close the drain', text: 'Refit the drain plug with a new washer so that the gearbox does not drip while you work.', fasteners: ['drain'], items: ['gbWasher14'], replace: ['gbWasher14'], sources: ['shaftRemove', 'fluid'] }),
  // ----- removal -----
  step({ id: 'rem-battery', phase: 'removal', title: 'Battery, air cleaner and battery tray', text: 'Disconnect the negative lead first, then the positive one. Take out the battery, the air cleaner housing, the harness clips, the earth cable and the battery tray.', others: ['Battery', 'Air cleaner', 'Battery tray'], fasteners: ['batteryTray', 'groundCable'], warnings: ['Lay covers over the wings to protect the paint.', 'Write down the radio presets, and have the anti-theft code to hand.'], sources: ['removal'] }),
  step({ id: 'rem-slave', phase: 'removal', title: 'Slave cylinder', text: 'Unbolt the slave cylinder with its line still joined and hang it aside.', groupsOff: ['slaveCylinder'], fasteners: ['slave'], warnings: ['Do not bend the clutch line.', 'Do not press the clutch pedal once the cylinder is off: nothing holds the piston in.'], sources: ['removal'] }),
  step({ id: 'rem-boot', phase: 'removal', title: 'Release fork boot', text: 'Take the rubber boot and its clip off the release fork.', removes: ['gbForkBoot'], items: ['gbReleaseFork'], sources: ['removal'] }),
  step({ id: 'rem-plugs', phase: 'removal', title: 'Switch, sensor and clips', text: 'Unplug the reversing light switch and the speed sensor, and free the harness and oxygen sensor clips.', items: ['gbVssBody', 'gbHarnessStay', 'gbWasher18'], others: ['Reversing light switch'], sources: ['removal'] }),
  step({ id: 'rem-cables', phase: 'removal', title: 'Gear cables with their bracket', text: 'Unbolt the cable bracket first. Then take out the split pins and washers, lift the cable eyes off the levers, and move the cables and bracket aside together.', removes: ['gbHarnessStay', 'gbCableBracketBolt', 'gbCableBracket', 'gbCotterPin', 'gbCableWasher'], items: ['gbCableClip', 'gbShiftLever', 'gbSelectLever'], fasteners: ['cableBracket'], warnings: ['Do not bend the cables.'], sources: ['removal', 'cables'] }),
  step({ id: 'rem-hoist', phase: 'removal', title: 'Hold the engine', text: 'Hang the engine from a chain hoist at the air cleaner stay, with an 8 x 1.25 mm bolt.', others: ['Engine', 'Air cleaner stay'], tools: ['hoist'], warnings: ['The engine must hang safely before any mount comes off.'], advice: ['The chain holds the engine only. The car itself stays on its stands.'], sources: ['removal'] }),
  step({ id: 'rem-top', phase: 'removal', title: 'Upper bolt and top mount', text: 'Take out the one upper gearbox bolt, then the top gearbox mount bracket.', items: ['gbMountStud'], others: ['Top gearbox mount'], fasteners: ['engineJoint', 'topMountNut', 'topMountThrough', 'topMountBolt'], sources: ['removal'] }),
  step({ id: 'rem-hubs', phase: 'removal', title: 'Free the front hubs', text: 'Take off the splash shield. Lift the staked tab of each spindle nut and undo the nut. Hold each stabilizer link pin with the 5 mm Allen key, undo its nut and part the link. Take the clips, castle nuts and pins off the lower arms and track rods and free the ball joints with the special tool. Tap the driveshaft out of the hub with a plastic hammer and pull the hub outwards.', items: ['gbOuterJoint'], others: ['Front hubs', 'Lower arms', 'Track rods', 'Stabilizer links'], fasteners: ['spindle', 'stabilizer', 'lowerArm', 'trackRod'], tools: ['allen5', 'ballJoint', 'plasticHammer'], warnings: ['The spindle nut (driveshaft nut) is very tight. Pulling on a long bar can rock the car off its stands: if it will not move, stop and leave it to a garage.', 'Wear eye protection.', 'Do not damage the rubber boots of the ball joints.'], advice: ['Do not stretch the brake hose when you pull the hub outwards.'], sources: ['removal', 'shaftRemove'] }),
  step({ id: 'rem-shafts', phase: 'removal', title: 'Driveshafts', text: 'Take off the heat cover. Lever each inner joint out of the differential and draw the shaft straight out.', removes: ['gbHeatCoverBolt', 'gbHeatCover'], groupsOff: ['driveshafts'], items: ['gbSealDiffL', 'gbSealDiffR'], fasteners: ['heatCover'], move: { way: 'out', sources: ['shaftRemove'] }, warnings: ['Do not pull on the shaft itself: the inner joint can come apart.', 'Keep the shaft straight so that it does not cut the oil seal.'], tools: ['prybar'], sources: ['removal', 'shaftRemove'] }),
  step({ id: 'rem-subframe', phase: 'removal', title: 'Subframe', text: 'Unbolt the subframe stay, the steering rack bracket and clamp, and the rear gearbox mount. Hold the subframe on a jack with a length of timber, take out its bolts and lower it.', others: ['Front subframe', 'Steering rack', 'Rear gearbox mount'], fasteners: ['steeringLong', 'steeringShort', 'steeringClamp', 'rearMountSubframe', 'subframe'], warnings: ['The hoist carries the engine from here on. Look at it again before you lower the subframe.', 'Honda uses new subframe bolts on refitting.'], sources: ['removal', 'install'] }),
  step({ id: 'rem-mounts', phase: 'removal', title: 'Rear mount, cover plate and front mount', text: 'Take off the rear mount and its bracket, the plate under the flywheel, the front mount and the air cleaner stay.', removes: ['gbLowerPlateBolt', 'gbLowerPlate'], others: ['Rear gearbox mount', 'Front gearbox mount', 'Air cleaner stay'], fasteners: ['rearMount', 'rearBracket', 'lowerPlate', 'frontMount', 'hoistStay'], warnings: ['Never undo the bracket that the chain hangs from. Honda appears to use the name "air cleaner stay" for two brackets. If you find only one, stop and support the engine another way first.'], sources: ['removal'] }),
  step({ id: 'rem-lower', phase: 'removal', title: 'Draw the gearbox off', text: 'Put a jack under the gearbox and take out the lower bolts. Draw it away from the engine until the shaft is clear of the clutch, then lower it.', items: ['gbDowelEngine', 'gbMainshaft', 'clutchHousing', 'transmissionHousing'], others: ['Clutch'], fasteners: ['engineJoint'], tools: ['transJack'], move: OUTWARD('removal'), advice: ['Do not let the gearbox hang on the shaft while it is still in the clutch.'], sources: ['removal'] }),
  step({ id: 'rem-release', phase: 'removal', title: 'Release fork and bearing', text: 'Squeeze the set spring with pliers to free the fork from its bolt. Take out the fork and the release bearing.', removes: ['gbReleaseSpring', 'gbReleaseFork', 'gbReleaseBearing'], items: ['gbReleaseForkBolt'], checks: ['Spin the bearing by hand. Replace it if it has play.'], warnings: ['Never wash the release bearing: it is packed with grease.'], sources: ['removal', 'clutch'] }),
  // ----- strip-down -----
  step({ id: 'strip-stand', phase: 'stripdown', title: 'Stand it on timber', text: 'Rest the clutch housing on two pieces of timber, thick enough to keep the end of the mainshaft off the bench. The outer end points up.', items: ['clutchHousing', 'transmissionHousing', 'gbMainshaft'], advice: ['Clean the outside first, so that no dirt falls in when you open it.'], sources: ['strip'] }),
  step({ id: 'strip-detents', phase: 'stripdown', title: 'Set screws and detents', text: 'Take out the two set screws, their washers, springs and steel balls. Unscrew the reversing light switch.', removes: ['gbSetScrew', 'gbWasher12', 'gbBallSpring', 'gbBall', 'gbWasher18'], others: ['Reversing light switch'], fasteners: ['setScrew', 'reverseSwitch'], advice: ['The balls are small. Lift them out with a magnet before you turn the gearbox.'], sources: ['strip'] }),
  step({ id: 'strip-lever', phase: 'stripdown', title: 'Shift lever assembly', text: 'Take off the breather tube. Unbolt the shift arm cover and lift the shift lever assembly out as one.', removes: ['gbBreatherClamp', 'gbBreather', 'gbShiftCoverBolt'], groupsOff: ['shiftLeverAssembly'], items: ['gbBreatherClip', 'gbBreatherPlug', 'gbDowel8'], fasteners: ['shiftCover'], move: { way: 'out', sources: ['transHousingView'] }, sources: ['strip', 'transHousingView'] }),
  step({ id: 'strip-lever-dowels', phase: 'stripdown', title: 'Dowel pins of the shift arm cover', text: 'Take out the two 8 x 10 mm dowel pins.', removes: ['gbDowel8'], sources: ['strip'] }),
  step({ id: 'strip-plugs', phase: 'stripdown', title: 'Drain and filler plugs', text: 'Take out the drain plug and the filler plug.', removes: ['gbDrain', 'gbWasher14', 'gbFiller', 'gbWasher20'], fasteners: ['drain', 'filler'], sources: ['strip'] }),
  step({ id: 'strip-vss', phase: 'stripdown', title: 'Speed sensor', text: 'Unbolt the speed sensor and draw it out.', removes: ['gbVssBolt'], groupsOff: ['speedSensor'], fasteners: ['speedSensor'], sources: ['strip'] }),
  step({ id: 'strip-vss-ring', phase: 'stripdown', title: 'Speed sensor O-ring', text: 'Take off the old O-ring.', removes: ['gbVssRing'], sources: ['strip'] }),
  step({ id: 'strip-joint', phase: 'stripdown', title: 'Housing bolts', text: 'Loosen the fourteen 8 mm bolts in several steps, working in a cross pattern. Take them out with the hanger.', removes: ['gbJointBolt', 'gbHanger'], fasteners: ['joint'], items: ['gbPipeClip'], sources: ['strip'] }),
  step({ id: 'strip-snapring', phase: 'stripdown', title: 'Free the snap ring', text: 'Take out the 32 mm sealing screw. Reach through its hole with snap ring pliers and spread the 52 mm snap ring out of the groove in the countershaft bearing.', removes: ['gbSealingScrew'], items: ['gbSnapRing', 'gbBearingCounterOut', 'transmissionHousing'], fasteners: ['sealingScrew'], tools: ['snapRingPliers'], advice: ['The housing will not lift until the ring is clear of its groove. Do not force it.'], sources: ['strip'] }),
  step({ id: 'strip-housing', phase: 'stripdown', title: 'Lift off the transmission housing', text: 'Keep the snap ring spread and lift the housing straight up off the shafts. Take out the two dowel pins.', removes: ['transmissionHousing', 'gbDowel14'], items: ['gbSnapRing', 'gbShimMain', 'gbShimDiff', 'gbOilGuideM', 'gbGutter'], move: OUTWARD('strip', 'assembly'), advice: ['Get a helper: one spreads the ring while the other lifts.', 'The two 72 mm shims come up with the housing or stay on the bearings. Label them: one is for the mainshaft and one for the differential.'], sources: ['strip'] }),
  step({ id: 'strip-idler', phase: 'stripdown', title: 'Reverse idler', text: 'Lift out the reverse gear shaft and the reverse idler gear.', removes: ['gbIdlerShaft', 'gbIdler'], items: ['gbReverseFork'], directions: ['dirIdler'], limits: ['reverseForkGap'], move: OUTWARD('strip', 'clutchHousingView'), checks: ['Measure the clearance between the reverse fork and the idler gear before you take them apart.'], sources: ['strip', 'reverseFork'] }),
  step({ id: 'strip-reversefork', phase: 'stripdown', title: 'Reverse shift fork and lock cam', text: 'Unbolt the reverse shift fork, then the reverse lock cam.', removes: ['gbReverseForkBolt', 'gbReverseFork', 'gbLockCamBolt', 'gbLockCam'], fasteners: ['reverseFork', 'lockCam'], sources: ['strip'] }),
  step({ id: 'strip-shafts', phase: 'stripdown', title: 'Both shafts with the forks', text: 'Tape the mainshaft splines. Lift the mainshaft, the countershaft and all the shift forks out together.', groupsOff: ['mainshaftAssembly', 'countershaftAssembly', 'shiftForks'], tools: ['vinylTape'], move: OUTWARD('strip', 'clutchHousingView'), warnings: ['Bare splines cut the input seal.'], checks: ['Measure the clearance between each fork and its sleeve while they are still together.'], limits: ['forkSleeve', 'forkSleeve5'], advice: ['Take care that the 26 mm washer and the 36 mm spring washer do not fall.'], sources: ['strip', 'forkClear'] }),
  step({ id: 'strip-washers', phase: 'stripdown', title: 'Mainshaft washers', text: 'Lift the flat 26 mm washer and the 36 mm spring washer off the ball bearing in the clutch housing.', removes: ['gbWasher26', 'gbWasher36'], directions: ['dirWasher36'], sources: ['strip'] }),
  step({ id: 'strip-diff', phase: 'stripdown', title: 'Differential', text: 'Lift out the differential.', groupsOff: ['differentialAssembly'], move: OUTWARD('strip', 'assembly'), sources: ['strip'] }),
  step({ id: 'strip-magnet', phase: 'stripdown', title: 'Magnet', text: 'Take the magnet out of the clutch housing.', removes: ['gbMagnet'], advice: ['Clean the magnet and look at what was on it.'], sources: ['strip'] }),
  step({ id: 'strip-guides', phase: 'stripdown', title: 'Gutter, oil guide and shims', text: 'From the transmission housing take the oil gutter plate, the mainshaft shim, oil guide plate M and the differential shim.', removes: ['gbGutter', 'gbShimMain', 'gbOilGuideM', 'gbShimDiff'], advice: ['Measure both shims and write the thickness down with the position.'], sources: ['strip', 'transHousingView'] }),
  step({ id: 'strip-forks', phase: 'stripdown', title: 'Take the forks apart', text: 'Lift the forks out of the sleeves of the two shafts. Undo the 8 mm special bolt and take off its spring washer. Slide the 5-R shift piece off the 5th fork rod and draw the rod out of the 3-4 fork.', removes: ['gbBolt8', 'gbWasher8', 'gbPiece5R', 'gbFork5', 'gbFork34', 'gbFork12'], fasteners: ['piece5R'], directions: ['dirWasher8'], limits: ['forkFinger', 'forkFinger5'], sources: ['strip', 'forkView'] }),
  // ----- lever assembly apart -----
  step({ id: 'lever-off-shaft', phase: 'lever-strip', title: 'Shift lever out of its cover', text: 'Undo the shift arm bolt and take off its spring washer. Draw the shift lever out and collect the shift arm, interlock, spring plate, select spring and collar.', removes: ['gbBoltArm', 'gbWasherArm', 'gbShiftLever', 'gbShiftArm', 'gbInterlock', 'gbSelectSpringPlate', 'gbSelectSpring', 'gbSelectSpringCollar'], fasteners: ['shiftArm'], directions: ['dirWasherArm'], limits: ['forkArm', 'leverSelect', 'armShaft'], checks: ['Measure the shift arm against the forks and the shift lever against the select lever before you go further.'], move: { way: 'out', sources: ['leverView'] }, sources: ['leverView', 'leverClear', 'forkClear'], order: 'inferred', orderNote: 'Honda gives an exploded view and no steps.' }),
  step({ id: 'lever-off-select', phase: 'lever-strip', title: 'Select lever and seals', text: 'Take out the 6 mm bolt and the roller, then draw out the select lever with its cover. Prise out the dust cover, the oil seal and the dust seal.', removes: ['gbRollerBolt', 'gbRoller', 'gbSelectLever', 'gbShiftLeverCover', 'gbDustCover', 'gbSealShift', 'gbDustSeal'], items: ['gbShiftCover'], fasteners: ['roller'], limits: ['leverGroove', 'selectFinger'], sources: ['leverView'], order: 'inferred', orderNote: 'Honda gives an exploded view and no steps.' }),
  step({ id: 'vss-apart', phase: 'lever-strip', title: 'Speed sensor gear', text: 'To clean or replace the sensor gear, take off the E-ring, washer, spring and gear.', removes: ['gbVssERing', 'gbVssWasher', 'gbVssSpring', 'gbVssGear'], items: ['gbVssBody'], sources: ['clutchHousingView'], order: 'inferred', orderNote: 'Honda gives an exploded view and no steps.' }),
  // ----- mainshaft apart -----
  step({ id: 'main-measure', phase: 'mainshaft-strip', title: 'Measure before you press anything', text: 'Stand the shaft on a socket under the inner race of the bearing and push the shaft down. Measure the play of 3rd, 4th and 5th gears.', items: ['gbMainshaft', 'gbGear3', 'gbGear4', 'gbGear5', 'gbCollar45', 'gbBearingMainRear'], tools: ['feelerGauge', 'dialGauge'], limits: ['gear3Play', 'gear4Play', 'gear5Play'], advice: ['These readings are only possible while the shaft is still together. They decide which gears, hubs and collars you need.'], sources: ['mainClear'], order: 'inferred', orderNote: "Honda puts this on its own page. It has to come before the shaft is pressed apart." }),
  step({ id: 'main-off-end', phase: 'mainshaft-strip', title: 'Outer end of the mainshaft', text: 'Take off the ball bearing, tapered cone ring, distance collar, outer synchro ring and spring, and the 5th synchro sleeve.', removes: ['gbBearingMainRear', 'gbCollar5', 'gbConeRing', 'gbRingR', 'gbSpringR', 'gbSleeve5'], directions: ['dirBearingMainRear', 'dirSleeve5'], move: OUTWARD('mainStrip', 'mainBuild'), warnings: ['Honda does not name a puller for this bearing.'], advice: ['Keep each synchro ring with its own gear and mark each sleeve against its hub.'], sources: ['mainStrip'] }),
  step({ id: 'main-off-hub5', phase: 'mainshaft-strip', title: 'Press off the 5th hub', text: 'Support 5th gear on steel blocks and press the shaft out of the 5th hub. Then take off the synchro parts, 5th gear, the bearings, the distance collar, 4th gear and the 3rd/4th sleeve.', removes: ['gbHub5', 'gbSpring5', 'gbRing5', 'gbGear5', 'gbNeedle5', 'gbCollar45', 'gbNeedle4', 'gbGear4', 'gbRing4', 'gbSpring4', 'gbSleeve34'], tools: ['press'], directions: ['dirHub5', 'dirSleeve34'], move: OUTWARD('mainStrip', 'mainBuild'), warnings: ['Honda warns against a jaw puller: it can damage the gear teeth.'], sources: ['mainStrip', 'mainBuild'] }),
  step({ id: 'main-off-hub34', phase: 'mainshaft-strip', title: 'Press off the 3rd/4th hub', text: 'Support 3rd gear on steel blocks and press the shaft out of the 3rd/4th hub. Take off the synchro parts, 3rd gear and its bearing.', removes: ['gbHub34', 'gbSpring3', 'gbRing3', 'gbGear3', 'gbNeedle3'], items: ['gbMainshaft'], tools: ['press'], directions: ['dirHub34'], move: OUTWARD('mainStrip', 'mainBuild'), warnings: ['Honda warns against a jaw puller: it can damage the gear teeth.'], sources: ['mainStrip'] }),
  // ----- countershaft apart -----
  step({ id: 'counter-measure', phase: 'countershaft-strip', title: 'Measure before you press anything', text: 'Measure the clearance between 1st gear and the shaft, and between 2nd and 3rd gears, with feeler gauges.', items: ['gbCountershaft', 'gbGear1', 'gbGear2', 'gbGear3c'], tools: ['feelerGauge'], limits: ['gear1Play', 'gear2Play'], sources: ['counterClear'], order: 'inferred', orderNote: "Honda puts this on its own page. It has to come before the shaft is pressed apart." }),
  step({ id: 'counter-off-nut', phase: 'countershaft-strip', title: 'Locknut', text: 'Clamp the shaft in a vice between blocks of wood. Lift the staked tab out of the groove with a chisel, then undo the locknut and take off the spring washer.', removes: ['gbLocknut', 'gbWasher22'], items: ['gbCountershaft'], fasteners: ['locknut'], directions: ['dirWasher22'], move: OUTWARD('counterStrip', 'counterBuild'), warnings: ['Wear eye protection.', 'Left-hand thread: turn it clockwise to undo it.'], sources: ['counterStrip'] }),
  step({ id: 'counter-off-bearings', phase: 'countershaft-strip', title: 'Ball bearings and 5th gear', text: 'Support 5th gear on steel blocks and press the shaft out of the two ball bearings. Take off 5th gear.', removes: ['gbBearingCounterOut', 'gbBearingCounterIn', 'gbGear5c'], tools: ['press'], directions: ['dirBearingCounterOut', 'dirBearingCounterIn', 'dirGear5c'], move: OUTWARD('counterStrip', 'counterBuild'), advice: ['Mark the two bearings: they have the same diameter but are different parts.'], sources: ['counterStrip'] }),
  step({ id: 'counter-off-4', phase: 'countershaft-strip', title: '4th gear', text: 'Support 4th gear on steel blocks and press the shaft out of it.', removes: ['gbGear4c'], tools: ['press'], directions: ['dirGear4c'], move: OUTWARD('counterStrip', 'counterBuild'), sources: ['counterStrip'] }),
  step({ id: 'counter-off-3', phase: 'countershaft-strip', title: '3rd gear', text: 'Support 3rd gear on steel blocks and press the shaft out of it.', removes: ['gbGear3c'], tools: ['press'], directions: ['dirGear3c'], move: OUTWARD('counterStrip', 'counterBuild'), sources: ['counterStrip'] }),
  step({ id: 'counter-off-12', phase: 'countershaft-strip', title: '2nd gear, hub and 1st gear', text: 'Take off 2nd gear with its bearing, friction damper and collar. Then take off the synchro parts, reverse gear, the 1st/2nd hub, the other friction damper, 1st gear and its bearing.', removes: ['gbGear2', 'gbNeedle2', 'gbDamper2', 'gbCollar2', 'gbRing2', 'gbSpring2', 'gbSleeve12', 'gbHub12', 'gbSpring1', 'gbRing1', 'gbDamper1', 'gbGear1', 'gbNeedle1'], items: ['gbCountershaft'], directions: ['dirHub12', 'dirSleeve12', 'dirDamper1', 'dirDamper2'], move: OUTWARD('counterBuild'), advice: ['Mark which face of the 1st/2nd hub points to 2nd gear before it comes off. Its direction is not known for certain.', 'Lay the parts out in order, and tie each synchro ring to its gear.'], sources: ['counterBuild'], order: 'inferred', orderNote: "Honda's strip-down page stops at 3rd gear. This is its assembly order in reverse." }),
  // ----- differential -----
  step({ id: 'diff-backlash', phase: 'differential-strip', title: 'Backlash of the bevel gears', text: 'Rest the differential on V-blocks with both driveshafts fitted. Measure the backlash of both pinions with a dial gauge.', items: ['gbPinion', 'gbSideGear', 'gbPinionShaft', 'gbCarrier', 'gbInnerJoint'], tools: ['vBlocks', 'dialGauge'], limits: ['diffBacklash', 'diffPinShaft', 'pinionShaft', 'diffPinBore', 'diffDriveBore', 'pinionBore'], warnings: ['The 2008 carrier has another part number: check by VIN.'], sources: ['backlash'] }),
  step({ id: 'diff-off-bearings', phase: 'differential-strip', title: 'Carrier bearings and speedometer gear', text: 'Turn both bearings by hand. If either is rough or worn, pull it off with a bearing separator. The speedometer drive gear comes off after the clutch-side bearing.', removes: ['gbBearingDiffR', 'gbSpeedoGear', 'gbBearingDiffL'], tools: ['bearingSeparator'], directions: ['dirBearingDiffR', 'dirBearingDiffL'], move: { way: 'out', sources: ['diffBearing'] }, sources: ['diffBearing'] }),
  step({ id: 'diff-off-gear', phase: 'differential-strip', title: 'Final driven gear', text: 'Only if the gear or the carrier needs replacing: undo the ten bolts in several steps, in a cross pattern, and lift the gear off the carrier.', removes: ['gbFinalBolt', 'gbFinalGear'], items: ['gbCarrier'], fasteners: ['finalGear'], directions: ['dirFinalGear'], warnings: ['Left-hand threads: turn them clockwise to undo them.'], sources: ['finalGear'] }),
  // ----- inspection -----
  step({ id: 'insp-clean', phase: 'inspection', title: 'Clean everything', text: 'Wash all parts in solvent and dry them. Clean the old gasket off both joint faces.', items: ['clutchHousing', 'transmissionHousing'], uses: ['solvent'], warnings: ['No flames near solvent.'], sources: ['assembly'], order: 'inferred', orderNote: 'Honda says this at the start of assembly. Clean parts are also needed for measuring.' }),
  step({ id: 'insp-main', phase: 'inspection', title: 'Mainshaft', text: 'Look at the gear teeth and bearing surfaces. Measure the shaft at the five marked places and check its runout. Measure the gears and collars.', items: ['gbMainshaft', 'gbGear3', 'gbGear4', 'gbGear5', 'gbCollar45', 'gbCollar5'], tools: ['micrometer', 'dialGauge'], limits: ['mainA', 'mainB', 'mainC', 'mainD', 'mainE', 'mainRunout', 'gear3Thick', 'gear4Thick', 'gear5Thick', 'mainGearBore', 'collar45Side', 'collar45Length', 'collar45Bore', 'collar45Outside', 'collar5Length', 'collar5Bore'], sources: ['mainInspect', 'mainClear', 'specs'] }),
  step({ id: 'insp-counter', phase: 'inspection', title: 'Countershaft', text: 'Look at the gear teeth and bearing surfaces. Measure the shaft at the three marked places and check its runout. Measure 1st and 2nd gears and the collar.', items: ['gbCountershaft', 'gbGear1', 'gbGear2', 'gbCollar2', 'gbDamper1', 'gbDamper2', 'gbGear3c', 'gbGear4c', 'gbGear5c'], tools: ['micrometer', 'dialGauge'], limits: ['counterA', 'counterB', 'counterC', 'counterRunout', 'gear1Thick', 'gear1Bore', 'gear2Thick', 'gear2Bore', 'collar2Length', 'collar2Bore', 'collar2Outside'], checks: ['Check both friction dampers for wear.'], sources: ['counterInspect', 'counterClear', 'counterBuild', 'specs'] }),
  step({ id: 'insp-synchro', phase: 'inspection', title: 'Synchro rings, sleeves and hubs', text: 'Look for rounded teeth on the rings, sleeves, hubs and gears, and for wear inside each ring. Look at the thrust face and the cone of each gear for wear and roughness, and at the gear teeth for uneven wear, scoring and cracks. Oil each cone, press its ring on and turn it: it must not slip. Then measure the gap between ring and gear all the way round.', items: ['gbRing1', 'gbRing2', 'gbRing3', 'gbRing4', 'gbRing5', 'gbRingR', 'gbConeRing', 'gbHub12', 'gbHub34', 'gbHub5', 'gbSleeve12', 'gbSleeve34', 'gbSleeve5', 'gbSpring1', 'gbSpring2', 'gbSpring3', 'gbSpring4', 'gbSpring5', 'gbSpringR'], tools: ['feelerGauge'], limits: ['ringGap', 'ringGap5'], warnings: ['Always replace a sleeve and its hub as a set.'], checks: ['Slide each sleeve over its hub by hand. It must move freely, with its three sets of longer teeth in the three sets of deeper grooves.'], sources: ['synchroRing', 'synchroSleeve'] }),
  step({ id: 'insp-bearings', phase: 'inspection', title: 'Bearings', text: 'Turn every ball and needle bearing and look for wear and roughness. If a shaft bearing is noisy, replace all seven ball and housing bearings.', items: ['gbBearingMainFront', 'gbBearingMainRear', 'gbNeedleCounter', 'gbBearingCounterIn', 'gbBearingCounterOut', 'gbBearingDiffR', 'gbBearingDiffL', 'gbNeedle1', 'gbNeedle2', 'gbNeedle3', 'gbNeedle4', 'gbNeedle5'], checks: ['Honda gives no wear figure for the bearings themselves.'], sources: ['mainBuild', 'counterBuild', 'diffBearing', 'faultList'] }),
  step({ id: 'insp-selector', phase: 'inspection', title: 'Forks, shift arm and reverse parts', text: 'Measure the fork fingers, the shift arm, the levers, the reverse fork claw and the idler gear on its shaft.', items: ['gbFork12', 'gbFork34', 'gbFork5', 'gbPiece5R', 'gbShiftArm', 'gbShiftLever', 'gbSelectLever', 'gbReverseFork', 'gbIdler', 'gbIdlerShaft', 'gbLockCam'], limits: ['forkFinger', 'forkFinger5', 'armWidth', 'armBore', 'armShaft', 'leverGroove', 'selectFinger', 'reverseForkWidth', 'idlerBore', 'idlerShaft'], checks: ['Move the reverse shift fork through its travel. One owner cured a clicking noise in 2nd gear by replacing this part.'], sources: ['forkClear', 'leverClear', 'reverseFork', 'specs', 'clubJazz'] }),
  // ----- bearings and seals in the housings -----
  step({ id: 'seal-off-clutch', phase: 'bearings-seals', title: 'Shaft bearings and input seal out of the clutch housing', text: 'Pull the mainshaft ball bearing with the slide hammer, then lever the input seal up and out on the gearbox side, as Honda draws it. Pull the countershaft needle bearing and lift out oil guide plate C.', removes: ['gbBearingMainFront', 'gbSealInput', 'gbNeedleCounter', 'gbOilGuideC'], items: ['clutchHousing'], tools: ['bearingPuller', 'removerShaft', 'slideHammer'], directions: ['dirBearingMainFront', 'dirSealInput', 'dirNeedleCounter'], move: OUTWARD('mainSeal', 'counterBearing'), advice: ['Note the depth and direction of each seal before you drive it out. Honda gives no depth.'], warnings: ["Honda's words say to take the input seal out from the clutch side, but its drawing shows the gearbox side. Do not force it through towards the clutch."], sources: ['mainSeal', 'counterBearing'] }),
  step({ id: 'seal-off-diff', phase: 'bearings-seals', title: 'Differential seal out of the clutch housing', text: 'Drive the differential seal out of the clutch housing from the inside.', removes: ['gbSealDiffR'], items: ['clutchHousing'], directions: ['dirSealDiffR'], move: { way: 'clutch', sources: ['diffSeal'] }, sources: ['diffSeal'] }),
  step({ id: 'seal-off-trans', phase: 'bearings-seals', title: 'Seal out of the transmission housing', text: 'Drive the differential seal out of the transmission housing from the inside.', removes: ['gbSealDiffL'], items: ['transmissionHousing'], directions: ['dirSealDiffL'], move: { way: 'outer', sources: ['diffSeal'] }, sources: ['diffSeal'] }),
  step({ id: 'seal-on-input', phase: 'bearings-seals', title: 'New input seal and ball bearing', text: 'Drive the new input seal in from the gearbox side, then the ball bearing from the same side.', fits: ['gbSealInput', 'gbBearingMainFront'], items: ['clutchHousing'], tools: ['driver', 'att37x40', 'att52x55'], replace: ['gbSealInput'], directions: ['dirSealInput', 'dirBearingMainFront'], move: { way: 'clutch', sources: ['mainSeal'] }, advice: ['Honda gives no fitting depth for the seal. Copy the depth of the old one.'], sources: ['mainSeal'] }),
  step({ id: 'seal-on-counter', phase: 'bearings-seals', title: 'Oil guide plate C and needle bearing', text: 'Put oil guide plate C in the bore and drive the new needle bearing in after it.', fits: ['gbOilGuideC', 'gbNeedleCounter'], items: ['clutchHousing'], tools: ['driver', 'att52x55'], directions: ['dirNeedleCounter'], move: { way: 'clutch', sources: ['counterBearing'] }, sources: ['counterBearing'] }),
  step({ id: 'seal-on-diff', phase: 'bearings-seals', title: 'New differential seal, clutch housing', text: 'Drive the new seal into the clutch housing from the outside with the seal tools, closed side towards the driving tool.', fits: ['gbSealDiffR'], items: ['clutchHousing'], tools: ['driver', 'sealAttachment', 'sealPilot'], replace: ['gbSealDiffR'], directions: ['dirSealDiffR'], move: { way: 'outer', sources: ['diffSeal'] }, warnings: ['The two seals differ: 35 x 58 x 8 mm in the clutch housing, 35 x 56 x 8 mm in the transmission housing.'], sources: ['diffSeal', 'clutchHousingView'] }),
  step({ id: 'seal-on-diff-trans', phase: 'bearings-seals', title: 'New differential seal, transmission housing', text: 'Drive the new seal into the transmission housing from the outside with the seal tools, closed side towards the driving tool.', fits: ['gbSealDiffL'], items: ['transmissionHousing'], tools: ['driver', 'sealAttachment', 'sealPilot'], replace: ['gbSealDiffL'], directions: ['dirSealDiffL'], move: { way: 'clutch', sources: ['diffSeal'] }, warnings: ['The two seals differ: 35 x 58 x 8 mm in the clutch housing, 35 x 56 x 8 mm in the transmission housing.'], sources: ['diffSeal', 'transHousingView'] }),
  // ----- countershaft together -----
  step({ id: 'counter-on-1', phase: 'countershaft-build', title: '1st gear end', text: 'Oil all contact surfaces. Fit the needle bearing, 1st gear, the friction damper, the 1st gear synchro ring and its spring.', fits: ['gbNeedle1', 'gbGear1', 'gbDamper1', 'gbRing1', 'gbSpring1'], items: ['gbCountershaft'], uses: ['mtf'], directions: ['dirDamper1'], move: { way: 'clutch', sources: ['counterBuild'] }, sources: ['counterBuild'] }),
  step({ id: 'counter-on-hub', phase: 'countershaft-build', title: '1st/2nd hub and reverse gear', text: 'Line up the fingers of the friction damper with the grooves in the hub and fit the hub. Fit reverse gear, the synchro spring and the 2nd gear synchro ring.', fits: ['gbHub12', 'gbSleeve12', 'gbSpring2', 'gbRing2'], items: ['gbDamper1'], directions: ['dirHub12', 'dirSleeve12'], move: { way: 'clutch', sources: ['counterBuild'] }, checks: ['Reverse gear slides freely on the hub. Its longer teeth sit in the deeper grooves.'], sources: ['counterBuild', 'synchroSleeve'] }),
  step({ id: 'counter-on-2', phase: 'countershaft-build', title: '2nd gear', text: 'Fit the distance collar and the second friction damper, with its fingers in the grooves of the hub. Then fit the needle bearing and 2nd gear.', fits: ['gbCollar2', 'gbDamper2', 'gbNeedle2', 'gbGear2'], items: ['gbHub12'], directions: ['dirDamper2'], move: { way: 'clutch', sources: ['counterBuild'] }, sources: ['counterBuild'] }),
  step({ id: 'counter-on-3', phase: 'countershaft-build', title: 'Press on 3rd gear', text: 'Press 3rd gear on to the shaft with the driver and the 35 mm attachment.', fits: ['gbGear3c'], tools: ['press', 'driver40', 'att35'], directions: ['dirGear3c'], move: { way: 'clutch', sources: ['counterBuild'] }, sources: ['counterBuild'] }),
  step({ id: 'counter-on-45', phase: 'countershaft-build', title: 'Press on 4th and 5th gears', text: 'Press on 4th gear, then 5th gear, each with the driver and the 30 mm attachment.', fits: ['gbGear4c', 'gbGear5c'], tools: ['press', 'driver40', 'att30'], directions: ['dirGear4c', 'dirGear5c'], move: { way: 'clutch', sources: ['counterBuild'] }, sources: ['counterBuild'] }),
  step({ id: 'counter-on-bearings', phase: 'countershaft-build', title: 'Press on the two ball bearings', text: 'Press on the inner bearing, then the outer one with the snap ring groove, each with the driver and the 25 mm attachment.', fits: ['gbBearingCounterIn', 'gbBearingCounterOut'], tools: ['press', 'driver40', 'att25'], directions: ['dirBearingCounterIn', 'dirBearingCounterOut'], move: { way: 'clutch', sources: ['counterBuild'] }, advice: ['Check the side of the groove now. If it is wrong the snap ring cannot hold the shaft.'], sources: ['counterBuild'] }),
  step({ id: 'counter-on-nut', phase: 'countershaft-build', title: 'New locknut', text: 'Fit the spring washer and a new locknut. Hold the shaft in a vice between blocks of wood. Tighten the nut, loosen it, tighten it again to the same torque, then stake its tab into the groove.', fits: ['gbWasher22', 'gbLocknut'], items: ['gbCountershaft'], fasteners: ['locknut'], replace: ['gbLocknut'], directions: ['dirWasher22'], move: { way: 'clutch', sources: ['counterBuild'] }, warnings: ['Wear eye protection.', 'Left-hand thread.'], sources: ['counterBuild'] }),
  step({ id: 'counter-check', phase: 'countershaft-build', title: 'Check the play again', text: 'Measure the play of 1st and 2nd gears on the finished shaft.', items: ['gbGear1', 'gbGear2', 'gbGear3c', 'gbCountershaft'], tools: ['feelerGauge'], limits: ['gear1Play', 'gear2Play'], sources: ['counterClear'], order: 'inferred', orderNote: 'Honda does not ask for this again here. It uses the same limits to prove the build.' }),
  // ----- mainshaft shim, first part: before the shaft is built -----
  step({ id: 'shim-main-trial', phase: 'mainshaft-shim', title: 'Trial shaft for the shim', text: 'With the shim and oil guide plate M out of the transmission housing, fit only the 3rd/4th hub, the long distance collar, the 5th hub, the short collar and the ball bearing to the bare mainshaft. Put it in the transmission housing and lay the 26 mm washer on the shaft.', trial: true, items: ['gbMainshaft', 'gbHub34', 'gbCollar45', 'gbHub5', 'gbCollar5', 'gbBearingMainRear', 'gbWasher26', 'gbShimMain', 'gbOilGuideM', 'transmissionHousing'], tools: ['press'], warnings: ['The hubs are a press fit, so they have to come off again for the final build.'], sources: ['mainShim'], order: 'inferred', orderNote: 'Honda puts this on its own page. It needs a bare shaft, so it comes before the mainshaft is built.' }),
  step({ id: 'shim-main-measure', phase: 'mainshaft-shim', title: 'Measure and choose the shim', text: 'Distance 1: from the end of the transmission housing to the washer. Distance 2, without the washers in place: from the end of the clutch housing to the inner race of the ball bearing. Measure each at three places and use the average. Put both into the shim calculator.', trial: true, items: ['gbShimMain', 'gbBearingMainFront', 'gbWasher36', 'gbWasher26', 'clutchHousing', 'transmissionHousing'], tools: ['depthGauge'], limits: ['mainEndPlay'], figures: [{ label: 'Fitted height of the 36 mm spring washer', figure: SHIM_INFO.mainshaft.springWasher }], advice: ['Do this with the bearings you will use. A new bearing can change the result.'], sources: ['mainShim'], order: 'inferred', orderNote: 'Follows the trial fit.' }),
  step({ id: 'shim-main-apart', phase: 'mainshaft-shim', title: 'Take the trial shaft apart again', text: 'Lift the shaft out of the transmission housing. Take off the ball bearing and the short collar, press the shaft out of the 5th hub, take off the long collar, then press the shaft out of the 3rd/4th hub.', trial: true, items: ['gbMainshaft', 'gbWasher26', 'gbBearingMainRear', 'gbCollar5', 'gbHub5', 'gbCollar45', 'gbHub34'], tools: ['press'], move: OUTWARD('mainStrip', 'mainBuild'), warnings: ['The final build starts with a bare shaft: the gears sit under the hubs.'], advice: ['There are no gears to press against now, so support the hub itself. Honda gives no words for this.'], sources: ['mainStrip', 'mainShim'], order: 'inferred', orderNote: 'Honda leaves this out. The gears cannot go on until the hubs are off.' }),
  // ----- mainshaft together -----
  step({ id: 'main-on-3', phase: 'mainshaft-build', title: '3rd gear', text: 'Oil the contact surfaces, but keep the hubs dry. Fit the needle bearing, 3rd gear, its synchro ring and spring.', fits: ['gbNeedle3', 'gbGear3', 'gbRing3', 'gbSpring3'], items: ['gbMainshaft'], uses: ['mtf'], move: { way: 'clutch', sources: ['mainBuild'] }, warnings: ['No oil on the 3rd/4th hub or the 5th hub.'], sources: ['mainBuild'] }),
  step({ id: 'main-on-hub34', phase: 'mainshaft-build', title: '3rd/4th hub and sleeve', text: 'Support 2nd gear on steel blocks and press on the 3rd/4th hub. Fit the sleeve with its stops in line with those of the hub.', fits: ['gbHub34', 'gbSleeve34'], items: ['gbMainshaft'], tools: ['press', 'driver40', 'att30'], directions: ['dirHub34', 'dirSleeve34'], move: { way: 'clutch', sources: ['mainBuild'] }, warnings: ['Do not put the longer teeth of the sleeve in the wide slots of the hub: they damage the spring.'], checks: ['Move the sleeve both ways by hand.'], sources: ['mainBuild', 'synchroSleeve'] }),
  step({ id: 'main-on-45', phase: 'mainshaft-build', title: '4th and 5th gears', text: 'Fit the 4th gear synchro spring and ring, 4th gear with its bearing, the distance collar, then the second bearing and 5th gear with its synchro ring and spring.', fits: ['gbSpring4', 'gbRing4', 'gbGear4', 'gbNeedle4', 'gbCollar45', 'gbNeedle5', 'gbGear5', 'gbRing5', 'gbSpring5'], uses: ['mtf'], move: { way: 'clutch', sources: ['mainBuild'] }, sources: ['mainBuild'] }),
  step({ id: 'main-on-hub5', phase: 'mainshaft-build', title: '5th hub and sleeve', text: 'Press on the 5th hub with the driver and the 30 mm attachment, then fit its sleeve.', fits: ['gbHub5', 'gbSleeve5'], tools: ['press', 'driver40', 'att30'], directions: ['dirHub5', 'dirSleeve5'], move: { way: 'clutch', sources: ['mainBuild'] }, warnings: ['Hub and sleeve both have a right way round.'], sources: ['mainBuild'] }),
  step({ id: 'main-on-end', phase: 'mainshaft-build', title: 'Outer end of the mainshaft', text: 'Fit the outer synchro spring and ring, the tapered cone ring, the short distance collar and the ball bearing.', fits: ['gbSpringR', 'gbRingR', 'gbConeRing', 'gbCollar5', 'gbBearingMainRear'], directions: ['dirBearingMainRear'], move: { way: 'clutch', sources: ['mainBuild'] }, sources: ['mainBuild'] }),
  step({ id: 'main-check', phase: 'mainshaft-build', title: 'Check the play again', text: 'Measure the play of 3rd, 4th and 5th gears on the finished shaft, in the same way as before the strip-down.', items: ['gbGear3', 'gbGear4', 'gbGear5', 'gbCollar45', 'gbMainshaft'], tools: ['feelerGauge', 'dialGauge'], limits: ['gear3Play', 'gear4Play', 'gear5Play'], sources: ['mainClear'], order: 'inferred', orderNote: 'Honda does not ask for this again here. It uses the same limits to prove the build.' }),
  // ----- differential together -----
  step({ id: 'diff-on-gear', phase: 'differential-build', title: 'Final driven gear', text: 'If you took the gear off, fit it with the chamfer on its inside diameter facing the carrier. Tighten the ten bolts in a cross pattern in several steps.', fits: ['gbFinalGear', 'gbFinalBolt'], items: ['gbCarrier'], fasteners: ['finalGear'], directions: ['dirFinalGear'], warnings: ['Left-hand threads.'], sources: ['finalGear'] }),
  step({ id: 'diff-on-bearings', phase: 'differential-build', title: 'Speedometer gear and carrier bearings', text: 'Fit the speedometer drive gear with its fingers in the grooves of the carrier. Press each new bearing on until it bottoms. A bearing that passed its check stays on.', fits: ['gbSpeedoGear', 'gbBearingDiffR', 'gbBearingDiffL'], tools: ['press', 'driver40'], directions: ['dirBearingDiffR', 'dirBearingDiffL'], checks: ['There is no gap between either bearing and the carrier.'], sources: ['diffBearing'] }),
  // ----- differential shim -----
  step({ id: 'shim-diff-trial', phase: 'differential-shim', title: 'Trial fit of the differential', text: 'Put a 72 mm shim of the old thickness in the transmission housing. Lay the differential in the clutch housing, close the housings and tighten the joint bolts in a cross pattern. Seat the differential in the clutch housing with the driver.', trial: true, items: ['gbShimDiff', 'gbBearingDiffL', 'gbCarrier', 'gbJointBolt', 'clutchHousing', 'transmissionHousing'], fasteners: ['joint'], tools: ['driver40'], sources: ['diffShim'], order: 'inferred', orderNote: 'Honda puts this on its own page. The housings are still empty at this point.' }),
  step({ id: 'shim-diff-measure', phase: 'differential-shim', title: 'Measure the side clearance', text: 'Measure the clearance between the shim and the outer race of the bearing in the transmission housing. If it is above the standard, choose another shim, fit it and measure again.', trial: true, items: ['gbShimDiff', 'gbBearingDiffL', 'transmissionHousing'], tools: ['feelerGauge'], limits: ['diffClear'], warnings: ['This is a clearance, not a preload. Honda gives no turning torque for the differential.', 'Zero is inside the standard, but it can also hide a shim that is too thick. Honda does not say how to tell the two apart.'], sources: ['diffShim'], order: 'inferred', orderNote: 'Follows the trial fit.' }),
  step({ id: 'shim-diff-fit', phase: 'differential-shim', title: 'Fit the chosen differential shim', text: 'Open the housings again and take the differential out. Put the chosen 72 mm shim in the transmission housing.', fits: ['gbShimDiff'], items: ['transmissionHousing'], sources: ['diffShim'] }),
  // ----- lever assembly together -----
  step({ id: 'lever-on-select', phase: 'lever-build', title: 'New seals and the select lever', text: 'Fit a new oil seal, the dust cover and a new dust seal. Grease the bores, fit the select lever with its cover, then the roller and its bolt.', fits: ['gbSealShift', 'gbDustCover', 'gbDustSeal', 'gbShiftLeverCover', 'gbSelectLever', 'gbRoller', 'gbRollerBolt'], items: ['gbShiftCover'], fasteners: ['roller'], uses: ['grease'], replace: ['gbSealShift', 'gbDustSeal'], directions: ['dirSealShift'], sources: ['leverView'], order: 'inferred', orderNote: 'Honda gives an exploded view and no steps.' }),
  step({ id: 'lever-on-shaft', phase: 'lever-build', title: 'Shift lever, spring and shift arm', text: 'Stack the collar, select spring, spring plate and interlock with the shift arm inside it. Grease the shift lever shaft, push it through and lock the arm with its spring washer and bolt.', fits: ['gbSelectSpringCollar', 'gbSelectSpring', 'gbSelectSpringPlate', 'gbInterlock', 'gbShiftArm', 'gbShiftLever', 'gbWasherArm', 'gbBoltArm'], items: ['gbShiftCover'], fasteners: ['shiftArm'], uses: ['grease'], directions: ['dirWasherArm'], advice: ['The shift lever turns and the select lever lifts it, and it springs back.'], sources: ['leverView'], order: 'inferred', orderNote: 'Honda gives an exploded view and no steps.' }),
  step({ id: 'vss-together', phase: 'lever-build', title: 'Speed sensor gear', text: 'Refit the gear, spring and washer to the sensor with a new E-ring.', fits: ['gbVssGear', 'gbVssSpring', 'gbVssWasher', 'gbVssERing'], items: ['gbVssBody'], replace: ['gbVssERing'], sources: ['clutchHousingView'], order: 'inferred', orderNote: 'Honda gives an exploded view and no steps.' }),
  step({ id: 'forks-together', phase: 'casing', title: 'Put the forks together', text: 'Slide the 5th fork rod through the 3-4 fork and into the 5-R shift piece. Lock the piece with the spring washer and the 8 mm special bolt.', fits: ['gbFork12', 'gbFork34', 'gbFork5', 'gbPiece5R', 'gbWasher8', 'gbBolt8'], fasteners: ['piece5R'], directions: ['dirWasher8'], sources: ['assembly', 'forkView'] }),
  // ----- casing -----
  step({ id: 'case-diff', phase: 'casing', title: 'Magnet and differential', text: 'Stand the clutch housing on its timber again. Oil the contact surfaces. Fit the magnet in its slot and lay the differential in the clutch housing.', fits: ['gbMagnet'], groupsOn: ['differentialAssembly'], items: ['clutchHousing', 'gbSealDiffR'], uses: ['mtf'], move: { way: 'clutch', sources: ['assembly'] }, sources: ['assembly'] }),
  step({ id: 'case-washers', phase: 'casing', title: 'Mainshaft washers', text: 'Clean the 36 mm spring washer and the 26 mm washer. Lay the spring washer on the ball bearing, then the flat washer on top.', fits: ['gbWasher36', 'gbWasher26'], items: ['gbBearingMainFront'], directions: ['dirWasher36'], move: { way: 'clutch', sources: ['assembly'] }, warnings: ['The spring washer has a right way up: the shim calculation depends on it.'], sources: ['assembly', 'mainShim'] }),
  step({ id: 'case-endplay', phase: 'mainshaft-shim', title: 'Prove the mainshaft end play', text: 'Put the chosen shim and oil guide plate M in the transmission housing. Set only the mainshaft in the clutch housing, close the housings dry with several 8 mm bolts and tap the shaft home. Slide the base and collar over the shaft and clamp the holder with its lip towards the gearbox, in the groove just inside the splines. Screw its bolt in until it just touches the wide face of the base. Seat the shaft again, then set a dial gauge to zero on its end. Turn the holder bolt clockwise until the gauge stops. The reading is the end play. Then take the tools off, lift the housing off again and take the mainshaft out.', trial: true, items: ['gbShimMain', 'gbOilGuideM', 'gbMainshaft', 'gbWasher36', 'gbWasher26', 'gbJointBolt', 'clutchHousing', 'transmissionHousing'], tools: ['plasticHammer', 'shaftBase', 'shaftCollar', 'shaftHolder', 'dialGauge'], limits: ['mainEndPlay'], figures: [{ label: 'Most the holder bolt may turn after the gauge stops', figure: wmFig([null, 60], 'deg', 'not-compared', ['mainShim']) }], warnings: ['Turn the holder bolt no more than 60 degrees after the gauge stops, or the gearbox can be damaged.', 'No sealant for this trial.'], checks: ['If the end play is outside the standard, check the thickness of the shim again, choose another and repeat the test. Do not close the gearbox until it is right.'], sources: ['mainShim'], order: 'inferred', orderNote: 'Honda puts this on its own page, names only the mainshaft and does not say whether its gears are on. It fits here, before the countershaft and its snap ring get in the way.' }),
  step({ id: 'case-shafts', phase: 'casing', title: 'Both shafts with the forks', text: 'Tape the mainshaft splines. Mesh the two shafts, set the forks in their sleeves and lower all of it into the clutch housing together.', groupsOn: ['mainshaftAssembly', 'countershaftAssembly', 'shiftForks'], items: ['clutchHousing', 'gbSealInput'], tools: ['vinylTape'], move: { way: 'clutch', sources: ['assembly'] }, warnings: ['Bare splines cut the new input seal.'], sources: ['assembly'] }),
  step({ id: 'case-reverse', phase: 'casing', title: 'Lock cam and reverse shift fork', text: 'Bolt in the reverse lock cam, then the reverse shift fork.', fits: ['gbLockCam', 'gbLockCamBolt', 'gbReverseFork', 'gbReverseForkBolt'], items: ['clutchHousing'], fasteners: ['lockCam', 'reverseFork'], sources: ['assembly'] }),
  step({ id: 'case-idler', phase: 'casing', title: 'Reverse idler', text: 'Set the idler gear in the claw of the reverse fork with its boss towards the clutch housing, then slide its shaft in.', fits: ['gbIdler', 'gbIdlerShaft'], items: ['gbReverseFork'], directions: ['dirIdler'], limits: ['reverseForkGap'], move: { way: 'clutch', sources: ['assembly'] }, sources: ['assembly'] }),
  step({ id: 'case-guides', phase: 'casing', title: 'Oil guide, shim and gutter', text: 'Fit oil guide plate M with its finger and mark in line with the groove in the housing. Lay the chosen mainshaft shim on it and fit the oil gutter plate.', fits: ['gbOilGuideM', 'gbShimMain', 'gbGutter'], items: ['transmissionHousing'], directions: ['dirOilGuideM'], advice: ['Both chosen shims are in the housing: one for the mainshaft, one for the differential.'], sources: ['assembly', 'mainShim'] }),
  step({ id: 'case-sealant', phase: 'casing', title: 'Liquid gasket and dowels', text: 'Clean dirt and oil off the joint face of the transmission housing. Run liquid gasket right round it and round each bolt hole. Fit the two dowel pins.', fits: ['gbDowel14'], items: ['transmissionHousing', 'clutchHousing'], uses: ['gasket'], figures: [{ label: 'Longest wait before closing', figure: wmFig([null, 5], 'min', 'not-compared', ['assembly'], 'After that, clean it off and start again.') }], advice: ['Have everything ready: you have 5 minutes.'], sources: ['assembly'] }),
  step({ id: 'case-close', phase: 'casing', title: 'Lower the housing on', text: 'Turn the tapered cone ring until its finger touches the 5th shift fork. Lower the housing, spreading the 52 mm snap ring through the 32 mm hole for the last part, then let the ring drop into the groove of the bearing.', fits: ['transmissionHousing'], items: ['gbConeRing', 'gbFork5', 'gbSnapRing', 'gbBearingCounterOut'], tools: ['snapRingPliers'], directions: ['dirConeRing'], move: { way: 'clutch', sources: ['assembly'] }, figures: [{ label: 'Gap between the ends of the snap ring when seated', figure: wmFig([4.6, 8.3], 'mm', 'not-compared', ['assembly']) }], checks: ['Measure the gap between the ends of the snap ring through the hole.'], advice: ['Get a helper: one spreads the ring while the other lowers the housing.', 'You turn the housing over to lower it. See that both shims and oil guide plate M are still in place just before it goes on.', 'Do not pull the housings together with the bolts if the ring is not free.'], sources: ['assembly'] }),
  step({ id: 'case-sealscrew', phase: 'casing', title: '32 mm sealing screw', text: 'Put liquid gasket on the thread of the sealing screw and fit it.', fits: ['gbSealingScrew'], uses: ['gasket'], fasteners: ['sealingScrew'], sources: ['assembly'] }),
  step({ id: 'case-bolts', phase: 'casing', title: 'Joint bolts', text: "Fit the hanger and all fourteen bolts finger-tight. Tighten them in a cross pattern in several steps.", fits: ['gbHanger', 'gbJointBolt'], fasteners: ['joint'], items: ['gbPipeClip'], sources: ['assembly'] }),
  step({ id: 'case-lever', phase: 'casing', title: 'Shift lever assembly', text: 'Clean the joint face of the shift arm cover and put liquid gasket on it. Fit the two dowel pins and the shift lever assembly.', fits: ['gbDowel8'], groupsOn: ['shiftLeverAssembly'], items: ['transmissionHousing'], uses: ['gasket'], sources: ['assembly'] }),
  step({ id: 'case-lever-bolts', phase: 'casing', title: 'Cover bolts and breather tube', text: 'Tighten the four bolts of the shift arm cover. Fit the breather tube with its clips.', fits: ['gbShiftCoverBolt', 'gbBreather', 'gbBreatherClamp'], items: ['gbBreatherClip', 'gbBreatherPlug', 'gbBreatherBracket'], fasteners: ['shiftCover', 'breatherBracket'], sources: ['assembly', 'transHousingView'] }),
  step({ id: 'case-detents', phase: 'casing', title: 'Detents and reversing light switch', text: 'Drop in the two steel balls and springs, then fit the set screws with new 12 mm washers. Fit the reversing light switch with a new 18 mm washer.', fits: ['gbBall', 'gbBallSpring', 'gbWasher12', 'gbSetScrew', 'gbWasher18'], others: ['Reversing light switch'], fasteners: ['setScrew', 'reverseSwitch'], replace: ['gbWasher12', 'gbWasher18'], sources: ['assembly'] }),
  step({ id: 'case-plugs', phase: 'casing', title: 'Drain and filler plugs', text: 'Fit the drain plug with a new washer. Fit the filler plug finger-tight for now: it comes out again to fill the gearbox.', fits: ['gbWasher14', 'gbDrain', 'gbWasher20', 'gbFiller'], fasteners: ['drain'], replace: ['gbWasher14'], warnings: ['There is no oil in the gearbox yet. Tie a label to the filler plug. It gets its torque only after filling.'], sources: ['assembly'] }),
  step({ id: 'case-vss', phase: 'casing', title: 'Speed sensor', text: 'Put a new O-ring on the speed sensor and set the sensor in the clutch housing.', fits: ['gbVssRing'], groupsOn: ['speedSensor'], replace: ['gbVssRing'], sources: ['assembly'] }),
  step({ id: 'case-vss-bolt', phase: 'casing', title: 'Speed sensor bolt', text: 'Bolt the speed sensor down.', fits: ['gbVssBolt'], items: ['gbVssBody'], fasteners: ['speedSensor'], sources: ['assembly', 'clutchHousingView'] }),
  step({ id: 'case-bench', phase: 'checks', title: 'Bench check', text: 'Turn the mainshaft by hand and select every gear with the levers. Then test the reversing light switch: its two terminals must connect only in reverse.', items: ['gbMainshaft', 'gbShiftLever', 'gbSelectLever'], others: ['Reversing light switch'], level: 'unknown', warnings: ['Only the switch test is from the manual.'], advice: ['Each gear goes in and comes out without force, and the output turns in every gear.'], sources: ['reverseSwitch'], order: 'inferred', orderNote: 'Added here because a fault is easier to correct before the gearbox goes back.' }),
  // ----- clutch -----
  step({ id: 'clutch-off', phase: 'clutch', title: 'Clutch off and measured', text: 'Check the heights of the spring fingers, then hold the ring gear and loosen the pressure plate bolts in a cross pattern in several steps. Take off the pressure plate and the disc and measure both. Measure the runout of the flywheel, pushing it towards the engine each time you turn it.', items: ['gbFlywheelPin'], others: ['Pressure plate', 'Clutch disc', 'Flywheel'], fasteners: ['pressurePlate'], tools: ['ringGearHolder', 'clutchAlign', 'dialGauge', 'feelerGauge'], limits: ['clutchFingers', 'clutchWarp', 'discThick', 'rivetDepth', 'flywheelRunout'], checks: ['Look for wear, cracks and burning on the pressure plate and the flywheel face, for wear where the release bearing touches the spring fingers, and for worn teeth on the ring gear.', 'Replace the disc if it is burnt or oily, and find where the oil came from.'], sources: ['clutch'] }),
  step({ id: 'clutch-pilot', phase: 'clutch', title: 'Pilot bearing', text: 'Turn the pilot bearing with a finger. It must turn smoothly and quietly, and its outer race must sit tight. If not, pull it out and drive in a new one to the depth below, with a light coat of oil.', items: ['gbPilotBearing'], tools: ['slideHammer', 'pilotRemover', 'driver', 'pilotAttachment'], figures: [{ label: 'Depth of the pilot bearing below the face', figure: wmFig([1.8, 2.2], 'mm', 'not-compared', ['clutch']) }], sources: ['clutch'] }),
  step({ id: 'clutch-flywheel', phase: 'clutch', title: 'Flywheel, only if it came off', text: 'Hold the ring gear to undo the bolts in a cross pattern in several steps. Fit the flywheel with its bolts finger-tight, hold the ring gear and tighten in a cross pattern in several steps.', others: ['Flywheel'], items: ['gbFlywheelPin'], fasteners: ['flywheel'], tools: ['ringGearHolder'], warnings: ['Honda does not say whether these bolts may be used again.'], sources: ['clutch'] }),
  step({ id: 'clutch-on', phase: 'clutch', title: 'Clutch on', text: "Grease the splines of the disc and centre it with the alignment tool. Fit the pressure plate finger-tight, then tighten in a cross pattern in several steps.", others: ['Clutch disc', 'Pressure plate'], items: ['gbFlywheelPin'], fasteners: ['pressurePlate'], tools: ['clutchAlign', 'ringGearHolder'], uses: ['urea'], limits: ['clutchFingers'], checks: ['The spring fingers are all the same height.'], advice: ['Honda gives no words on which side of the disc faces the flywheel. Look for a mark on the disc and copy the old one.'], sources: ['clutch'] }),
  step({ id: 'clutch-release', phase: 'clutch', title: 'Release bearing and fork', text: 'Grease the fork, its pivot bolt, the bearing and its guide. Slide the fork between the pawls of the bearing, fit the bearing on its guide with the fork through the window, then press the fork squarely on to its pivot bolt.', fits: ['gbReleaseBearing', 'gbReleaseFork', 'gbReleaseSpring'], items: ['gbReleaseForkBolt'], uses: ['urea'], figures: [{ label: 'Grease, end of the fork marked in drawing KCAD01', figure: wmFig([0.4, 1], 'g', 'not-compared', ['install'], "Honda's clutch page prints other amounts: see the conflicts.") }, { label: 'Grease, bore of the release bearing', figure: wmFig([0.5, 1.1], 'g', 'not-compared', ['install']) }, { label: 'Grease, hatched spot on the fork in the inset of KCAD01', figure: wmFig([0.3, 0.9], 'g', 'not-compared', ['install']) }], checks: ['Move the fork both ways: the bearing slides freely.'], sources: ['clutch', 'install'] }),
  // ----- hydraulics -----
  step({ id: 'hyd-slave', phase: 'hydraulics', title: 'Slave cylinder overhaul', text: 'If the cylinder leaks, take the roll pins out, disconnect the clutch line and take off its O-ring. Plug the end of the line with a rag. Take off the boot and push rod and take out the piston, cup and spring. Refit them with a new cup, using brake assembly lube where the drawing shows it. Join the line with a new O-ring and new roll pins.', trial: true, items: ['gbSlaveBody', 'gbSlaveSpring', 'gbSlaveCup', 'gbSlavePiston', 'gbSlaveBoot', 'gbPushRod', 'gbSlaveUnion', 'gbSlaveORing', 'gbRollPin'], uses: ['brakeLube', 'brakeFluid'], replace: ['gbSlaveCup', 'gbSlaveORing', 'gbRollPin'], directions: ['dirSlaveSpring', 'dirSlaveCup'], warnings: ['Use only fresh brake fluid, DOT 3 or DOT 4. Bleed the clutch once the line has been open.', 'Brake fluid damages paint: wash it off with water at once.'], sources: ['slaveView', 'slave'], order: 'inferred', orderNote: 'Honda gives an exploded view and no steps.' }),
  // ----- driveshafts -----
  step({ id: 'shaft-check', phase: 'driveshafts', title: 'Driveshafts on the bench', text: 'Look for split boots, leaking grease and loose bands, for play in the splines and joints, and for a twisted or cracked shaft. Fit a new set ring to the inner joint. Honda names only the left shaft for this ring.', trial: true, items: ['gbShaftBar', 'gbOuterJoint', 'gbInnerJoint', 'gbShaftSetRing', 'gbShaftBoot', 'gbBootBand', 'gbShaftDamper'], replace: ['gbShaftSetRing'], sources: ['shaftInspect', 'shaftInstall'] }),
  step({ id: 'shaft-inner-off', phase: 'driveshafts', title: 'Inner joint off, only if needed', text: 'Take off the set ring and the boot bands. Mark each roller against the joint and draw the joint off over a cloth. Mark the rollers against the spider and take them off. Take out the circlip, mark the spider against the shaft and take it off. Tape the splines, slide off the boot and the damper, then remove the tape.', trial: true, items: ['gbShaftBar', 'gbInnerJoint', 'gbShaftSetRing', 'gbTripodClip', 'gbShaftBoot', 'gbBootBand', 'gbShaftDamper'], tools: ['vinylTape'], directions: ['dirRollers'], warnings: ['Do not drop the rollers when the joint comes off.', 'Boots and joints differ between cars built in Japan and in China: order by VIN.'], sources: ['shaftStrip', 'catShaft'] }),
  step({ id: 'shaft-outer-off', phase: 'driveshafts', title: 'Outer joint off, only if needed', text: 'Open the three tabs of the boot bands with a screwdriver and slide the boot towards the inner end. Wipe off the grease and paint a mark on the shaft level with the end of the joint. Clamp the shaft in a vice and pull the joint off with the adapter and slide hammer. Take off the stop ring, tape the splines, slide off the boot and remove the tape.', trial: true, items: ['gbShaftBar', 'gbOuterJoint', 'gbShaftStopRing', 'gbShaftBoot', 'gbBootBand'], tools: ['threadAdapter', 'shaftHammer', 'vinylTape'], sources: ['shaftStrip'] }),
  step({ id: 'shaft-inner-on', phase: 'driveshafts', title: 'Inner joint on', text: 'Tape the splines, slide on the damper and the boot, and remove the tape. Fit the spider to its marks and secure it with the circlip. Fit each roller to its mark. Pack the joint with the grease from the new set and fit it to its marks. Bring the rollers to the middle of the joint, seat the boot and fit the bands. Fit a new set ring.', trial: true, items: ['gbShaftBar', 'gbInnerJoint', 'gbTripodClip', 'gbShaftBoot', 'gbBootBand', 'gbShaftDamper', 'gbShaftSetRing'], tools: ['vinylTape', 'bandTool'], uses: ['jointGrease'], replace: ['gbShaftSetRing', 'gbBootBand'], directions: ['dirRollers'], figures: [{ label: 'Grease, inner joint', figure: wmFig([100, 110], 'g', 'same-number', ['shaftBuild']) }, { label: 'Mark on the band, from its clip', figure: wmFig([10, 14], 'mm', 'not-compared', ['shaftBuild']) }, { label: 'Tail of the band left beyond the clip', figure: wmFig([5, 10], 'mm', 'not-compared', ['shaftBuild']) }], warnings: ['Hold the shaft with this end pointing up while you fit the rollers and the joint, or they fall off.'], checks: ['Turn the circlip in its groove to prove that it is fully seated.', 'The bands do not move and touch nothing.'], sources: ['shaftBuild'] }),
  step({ id: 'shaft-outer-on', phase: 'driveshafts', title: 'Outer joint on', text: 'Tape the splines, slide on the new bands and the boot, and remove the tape. Fit a new stop ring and push the shaft into the joint until the ring is close to it. Lift the shaft and joint together and drop them from about 10 cm on to a hard surface, so that the joint seats itself. Pack the joint with the grease from the new boot set.', trial: true, items: ['gbShaftBar', 'gbOuterJoint', 'gbShaftStopRing', 'gbShaftBoot', 'gbBootBand'], tools: ['vinylTape'], uses: ['jointGrease'], replace: ['gbShaftStopRing', 'gbBootBand'], figures: [{ label: 'Grease, outer joint', figure: wmFig([95, 105], 'g', 'same-number', ['shaftBuild']) }], warnings: ['Never drive the joint on with a hammer: too much force can damage the shaft.', 'Protect the thread of the joint when you drop it.'], checks: ['The paint mark on the shaft lines up with the end of the joint.'], sources: ['shaftBuild'] }),
  step({ id: 'shaft-length', phase: 'driveshafts', title: 'Set the length and close the boots', text: 'Set each shaft to its length. Set the boots halfway between fully squeezed and fully stretched, with their ends in the grooves. Set the damper on the right shaft. Close the ears of the bands with the pincers.', trial: true, items: ['gbShaftBar', 'gbInnerJoint', 'gbOuterJoint', 'gbShaftBoot', 'gbBootBand', 'gbShaftDamper'], tools: ['bandPincers'], figures: [{ label: 'Length of the left shaft', figure: wmFig([501, 506], 'mm', 'same-number', ['shaftBuild']) }, { label: 'Length of the right shaft', figure: wmFig([787, 792], 'mm', 'same-number', ['shaftBuild']) }, { label: 'Position of the damper on the right shaft', figure: wmFig([516, 520], 'mm', 'not-compared', ['shaftBuild']) }, { label: 'Closed ear of the band, gap at its foot', figure: wmFig([null, 3], 'mm', 'not-compared', ['shaftBuild']) }, { label: 'Closed ear of the band, height', figure: wmFig([null, 6], 'mm', 'not-compared', ['shaftBuild']) }], warnings: ['The drawings show between which points each length is measured. Look at them before you set it.'], checks: ['If an ear is over its figure, close it further.'], sources: ['shaftBuild'] }),
  // ----- refit -----
  step({ id: 'refit-offer', phase: 'refit', title: 'Offer the gearbox up', text: 'Check that both dowel pins are in the clutch housing. Raise the gearbox on the jack until it is level with the engine and slide the shaft into the clutch. Fit the lower bolts.', items: ['gbDowelEngine', 'gbMainshaft', 'gbPilotBearing', 'clutchHousing', 'transmissionHousing'], others: ['Clutch'], fasteners: ['engineJoint'], tools: ['transJack'], move: { way: 'clutch', sources: ['install'] }, advice: ['Do not pull the gearbox on with the bolts.'], sources: ['install'] }),
  step({ id: 'refit-mounts', phase: 'refit', title: 'Front mount, cover plate and rear mount', text: 'Fit the air cleaner stay, the front mount, the plate under the flywheel and the rear mount with its bracket.', fits: ['gbLowerPlate', 'gbLowerPlateBolt'], others: ['Front gearbox mount', 'Rear gearbox mount', 'Air cleaner stay'], fasteners: ['hoistStay', 'frontMount', 'lowerPlate', 'rearBracket', 'rearMount'], sources: ['install'] }),
  step({ id: 'refit-subframe', phase: 'refit', title: 'Subframe', text: 'Raise the subframe on a jack and fit it with new bolts. Then bolt up the rear mount, the steering rack bracket and clamp, and the subframe stay.', others: ['Front subframe', 'Steering rack', 'Rear gearbox mount'], fasteners: ['subframe', 'rearMountSubframe', 'steeringLong', 'steeringShort', 'steeringClamp'], sources: ['install'] }),
  step({ id: 'refit-shafts', phase: 'refit', title: 'Driveshafts', text: 'Push each inner joint into the differential until it is fully home, and guide the outer joint into the hub.', groupsOn: ['driveshafts'], items: ['gbSealDiffL', 'gbSealDiffR'], move: { way: 'out', sources: ['shaftRemove'] }, warnings: ['Keep the shaft straight so that it does not cut the new seal.'], advice: ['Pull on the inner joint by hand: it stays in.'], sources: ['shaftInstall', 'install'] }),
  step({ id: 'refit-heatcover', phase: 'refit', title: 'Heat cover', text: 'Fit the heat cover and tighten its three bolts in order.', fits: ['gbHeatCover', 'gbHeatCoverBolt'], fasteners: ['heatCover'], sources: ['install', 'shaftInstall'] }),
  step({ id: 'refit-hubs', phase: 'refit', title: 'Front hubs', text: 'Refit the track rods with new split pins, the lower arms with their clips or new lock pins, and the stabilizer links. Put each lock pin in from the inside of the car. Fit new spindle nuts, tighten them and stake the shoulder of each nut against the shaft with a drift. Fit the splash shield.', items: ['gbOuterJoint'], others: ['Front hubs', 'Lower arms', 'Track rods', 'Stabilizer links'], fasteners: ['trackRod', 'lowerArm', 'stabilizer', 'spindle'], tools: ['allen5'], warnings: ['Wear eye protection.', 'Do not damage the rubber boots of the ball joints.', 'Line up a castle nut by tightening it, never by loosening it.', 'Wipe grease off the ball joint pins before you tighten the nuts.'], sources: ['install', 'shaftInstall'] }),
  step({ id: 'refit-top', phase: 'refit', title: 'Top mount and upper bolt', text: 'Fit the top gearbox mount bracket and the one upper bolt, then take the hoist off the engine.', items: ['gbMountStud'], others: ['Top gearbox mount'], fasteners: ['topMountNut', 'topMountThrough', 'topMountBolt', 'engineJoint'], sources: ['install'] }),
  step({ id: 'refit-wheels', phase: 'refit', title: 'Wheels on and car down', text: 'Clean the faces where the brake disc and the wheel meet. Fit the front wheels and their nuts, raise the car off its stands, lower it to the ground and tighten the wheel nuts.', others: ['Front wheels', 'Car body'], fasteners: ['wheel'], tools: ['stands'], advice: ['Lower the car only when the hoist is off the engine and nobody is under the car.', 'Tighten the nuts crosswise, and check them again after the road test.'], sources: ['shaftInstall', 'lift'], order: 'inferred', orderNote: "Honda's driveshaft page fits the wheels after the spindle nuts. Here the hoist comes off the engine first." }),
  step({ id: 'refit-cables', phase: 'refit', title: 'Gear cables and plugs', text: 'Plug in the speed sensor and fit its clip. Bolt on the cable bracket. Grease the cable eyes, fit them on the levers with their washers and new split pins, then plug in the reversing light switch.', fits: ['gbCableBracket', 'gbCableBracketBolt', 'gbHarnessStay', 'gbCableWasher', 'gbCotterPin'], items: ['gbCableClip', 'gbShiftLever', 'gbSelectLever', 'gbVssBody'], others: ['Reversing light switch'], fasteners: ['cableBracket'], uses: ['grease'], replace: ['gbCotterPin', 'gbCableClip'], advice: ['The gear lever finds every gear with the engine off.'], sources: ['install', 'cables'] }),
  step({ id: 'refit-slave', phase: 'refit', title: 'Slave cylinder', text: 'Fit the boot of the release fork. Grease the end of the push rod and bolt on the slave cylinder. Line up the mark on the hose and fit it in its clip.', fits: ['gbForkBoot'], groupsOn: ['slaveCylinder'], items: ['gbReleaseFork', 'gbFluidDamper', 'gbFluidBracket'], fasteners: ['slave', 'linePipeClip'], uses: ['urea'], warnings: ['Do not bend the clutch line.'], sources: ['install', 'slave'] }),
  step({ id: 'refit-bleed', phase: 'hydraulics', title: 'Bleed the clutch', text: 'Only if the line was opened. Lead a hose from the bleeder screw into a jar of fluid, keep the reservoir full, and pump the pedal slowly until no more bubbles come. Close the screw and fill the reservoir.', items: ['gbBleederCap', 'gbSlaveBody', 'gbFluidDamper', 'gbFluidBracket', 'gbSlaveUnion', 'gbBanjoWasher'], fasteners: ['bleeder', 'banjo', 'damper'], uses: ['brakeFluid'], warnings: ['Do not overtighten the bleeder screw.'], sources: ['slave'] }),
  step({ id: 'refit-battery', phase: 'refit', title: 'Battery tray, air cleaner and battery', text: 'Fit the battery tray, earth cable and harness clips, then the air cleaner housing. Connect the positive lead first, then the negative one. Enter the radio code and the presets.', others: ['Battery', 'Air cleaner', 'Battery tray'], fasteners: ['batteryTray', 'groundCable'], warnings: ['There is still no oil in the gearbox. Do not start the engine.'], sources: ['install'] }),
  // ----- fluid -----
  step({ id: 'fluid-fill', phase: 'fluid', title: 'Fill the gearbox', text: 'Wait until the liquid gasket has had its time. With the car level and the engine off, fill with Honda MTF through the filler hole until it reaches the edge of the hole. Fit the filler plug with a new washer.', items: ['gbWasher20'], fasteners: ['filler'], uses: ['mtf'], replace: ['gbWasher20'],
    figures: [{ label: 'Fluid after an overhaul', figure: wmFig(1.6, 'L', 'not-compared', ['fluid', 'specs']) }, { label: 'Fluid at a normal change', figure: wmFig(1.5, 'L', 'not-compared', ['fluid', 'specs']) }, { label: 'Shortest wait after closing the housings', figure: { known: true, min: 20, unit: 'min', level: 'honda-earlier', support: 'not-compared', sources: ['assembly'] } }], sources: ['fluid', 'assembly', 'ownersManual'] }),
  // ----- checks -----
  step({ id: 'check-pedal', phase: 'checks', title: 'Clutch pedal', text: 'Take out the floor mat. Loosen the locknut of the adjusting bolt and back the bolt off until it is clear of the pedal. Loosen the locknut of the push rod and turn the rod until the height, stroke, free play and release point are right, then tighten the locknut. With the pedal released, turn the adjusting bolt in until it touches the pedal, then 3/4 to 1 turn more, and tighten its locknut.', others: ['Clutch pedal'], fasteners: ['pedalRodNut', 'pedalStopNut'], figures: [{ label: 'Pedal height from the floor, right-hand drive', figure: wmFig(150, 'mm', 'not-compared', ['clutchPedal', 'specsClutch']) }, { label: 'Pedal stroke', figure: wmFig([130, 140], 'mm', 'not-compared', ['clutchPedal', 'specsClutch']) }, { label: 'Free play', figure: wmFig([6, 20], 'mm', 'not-compared', ['clutchPedal', 'specsClutch']) }, { label: 'Least height where the clutch frees, right-hand drive', figure: { known: true, min: 61, unit: 'mm', level: 'honda-earlier', support: 'not-compared', sources: ['clutchPedal', 'specsClutch'] } }], warnings: ['With no free play the release bearing stays loaded and the clutch can slip.'], sources: ['clutchPedal'] }),
  step({ id: 'check-road', phase: 'checks', title: 'Road test', text: 'Drive the car. Check the clutch, listen for noise and use every gear, reverse included. Then have the front wheel alignment checked.', others: ['Front wheel alignment'], warnings: ['Press the brake pedal until it is hard before you drive.'], advice: ['No whirring with the engine idling in neutral.', 'No clicking in 2nd on a left turn.', 'No leaks at the joint, the plugs or the driveshaft seals.'], sources: ['install', 'faultList', 'clubJazz'] }),
]

// ---------- parts to replace ----------

const NOT_READ = 'The 2008 UK number was not read. Ask for it by VIN.'
const rep = (part: ItemId | null, name: string, count: number | null, number2008: string | null, why: ReplacePart['why'], sources: SourceId[], extra: { lead?: string; note?: string } = {}): ReplacePart => ({ part, name, count, number2008, why, sources, ...extra, ...(number2008 || extra.note ? {} : { note: NOT_READ }) })
/** Leads are numbers for the 2007 US 1.5 Fit. That gearbox differs from this one, so use them only as a question at the parts counter. */
export const REPLACE_PARTS: ReplacePart[] = [
  rep('gbSealInput', 'Input shaft oil seal, 26 x 40 x 7 mm', 1, '91216-PHR-003', 'honda', ['clutchHousingView', 'catClutchCase']),
  rep('gbSealDiffR', 'Differential oil seal, clutch housing, 35 x 58 x 8 mm', 1, '91206-PHR-003', 'honda', ['clutchHousingView', 'catClutchCase']),
  rep('gbSealDiffL', 'Differential oil seal, transmission housing, 35 x 56 x 8 mm', 1, '91205-PL3-A01', 'honda', ['transHousingView', 'catCase'], { note: 'The 2008 list gives two numbers, 91205-PL3-A01 and -A02.' }),
  rep('gbSealShift', 'Shift shaft oil seal, 18 x 30 x 7 mm', 1, '91215-PHR-003', 'honda', ['leverView', 'catLever']),
  rep('gbDustSeal', 'Select lever dust seal, 16 x 23 x 5 mm', 1, '91209-PE9-005', 'honda', ['leverView', 'catLever'], { note: 'The 2008 list gives two numbers, 91209-PE9-003 and -005.' }),
  rep('gbLocknut', '22 mm locknut, countershaft, left-hand', 1, '90201-PB6-020', 'honda', ['counterBuild', 'catCounter'], { note: 'The 2008 list gives this number from gearbox no. 4009203, and 90201-PB6-010 up to 4009202.' }),
  rep('gbWasher14', '14 mm washer, drain plug', 1, '94109-14000', 'honda', ['transHousingView', 'fluid', 'catCase', 'catBlock'], { note: 'The same washer as on the engine oil drain plug.' }),
  rep('gbWasher20', '20 mm washer, filler plug', 1, '94109-20000', 'honda', ['transHousingView', 'fluid', 'catCase'], { note: "Honda's standard number for a 20 mm washer." }),
  rep('gbWasher12', '12 mm washers, set screws', 2, '94109-12000', 'honda', ['transHousingView', 'assembly', 'catCase'], { note: "Honda's standard number for a 12 mm washer." }),
  rep('gbWasher18', '18 mm washer, reversing light switch', 1, null, 'honda', ['transHousingView', 'assembly'], { lead: '90401-P8A-A00' }),
  rep('gbVssRing', 'O-ring, speed sensor', 1, null, 'honda', ['clutchHousingView', 'assembly'], { lead: '78419-S2R-003' }),
  rep('gbVssERing', 'E-ring, speed sensor gear', 1, null, 'honda', ['clutchHousingView'], { lead: '78417-S2R-003' }),
  rep('gbCotterPin', 'Split pins, gear cables at the gearbox, 2.0 x 18 mm', 2, '94201-20180', 'honda', ['cables', 'catCables', 'catSteering'], { note: 'A third is at the gear lever. Replace it if the cable comes off there.' }),
  rep('gbCableClip', 'Shift cable clips, at the gearbox', 2, null, 'honda', ['cables', 'catCables'], { note: 'A third is at the gear lever. ' + NOT_READ }),
  rep('gbSlaveCup', 'Slave cylinder piston cup', 1, null, 'honda', ['slaveView'], { note: 'Only if the cylinder is taken apart. The number was not read.' }),
  rep('gbSlaveORing', 'O-ring, clutch line at the slave cylinder', 1, null, 'honda', ['slave', 'slaveView'], { note: 'Only if the line is opened. The number was not read.' }),
  rep('gbRollPin', 'Roll pins, clutch line at the slave cylinder', 2, null, 'honda', ['slaveView'], { note: 'Only if the line is opened. The number was not read.' }),
  rep('gbShaftSetRing', 'Set ring, inner driveshaft joint, 26 x 1.8 mm', null, null, 'honda', ['shaftInstall', 'shaftBuild', 'catShaft'], { note: 'Honda names only the left shaft on refitting. Look at the right one for a ring. The number was not read.' }),
  rep('gbShaftStopRing', 'Stop rings, outer driveshaft joints', 2, null, 'honda', ['shaftBuild'], { note: 'Only if an outer joint comes off. The number was not read.' }),
  rep('gbBootBand', 'Driveshaft boot bands', null, null, 'honda', ['shaftBuild'], { note: 'Only if a boot comes off. The number was not read.' }),
  rep(null, 'Spindle nuts, 22 mm', 2, null, 'honda', ['shaftInstall', 'install']),
  rep(null, 'Front subframe bolts, 14 x 1.5 mm', 4, null, 'honda', ['install']),
  rep(null, 'Split pins and lock pins, track rods and lower arms', null, null, 'honda', ['install', 'shaftInstall']),
  rep('gbBearingMainFront', 'Mainshaft ball bearing, clutch side, 26 x 52 x 15 mm', 1, '91002-PHR-003', 'measure', ['catClutchCase', 'faultList'], { note: 'If a shaft bearing is noisy, replace all seven bearings. Parts sellers give 91002-PHR-013 as the later number.' }),
  rep('gbBearingMainRear', 'Mainshaft ball bearing, outer end, 26 x 72 x 15.5 mm', 1, '91004-PLW-A01', 'measure', ['catMain', 'faultList']),
  rep('gbNeedleCounter', 'Countershaft needle bearing, 34 x 59 x 20 mm', 1, '91101-PHR-003', 'measure', ['catClutchCase', 'faultList']),
  rep('gbBearingCounterIn', 'Countershaft ball bearing, inner, 6205 special', 1, '91006-PHR-003', 'measure', ['catCounter', 'faultList']),
  rep('gbBearingCounterOut', 'Countershaft ball bearing, outer, 25 x 52 x 14/15 mm', 1, '91003-P21-003', 'measure', ['catCounter', 'faultList']),
  rep('gbBearingDiffR', 'Carrier bearing, clutch side, sealed 6207', 1, '91005-PHR-003', 'measure', ['catDiff', 'faultList'], { note: 'The same bearing is used on both sides. The 2003 car had 91005-PL0-008.' }),
  rep('gbBearingDiffL', 'Carrier bearing, transmission side, sealed 6207', 1, '91005-PHR-003', 'measure', ['catDiff', 'faultList'], { note: 'The same bearing is used on both sides. The 2003 car had 91005-PL0-008.' }),
  rep('gbSleeve34', '3rd/4th synchro set', 1, null, 'measure', ['catMain', 'synchroSleeve'], { note: 'Sleeve and hub are always replaced as a set. The catalogue lists a set that starts 23623-; the full number was not read.' }),
  rep('gbSleeve5', '5th synchro set', 1, '23626-REM-305', 'measure', ['catMain', 'synchroSleeve'], { note: 'Sleeve and hub are always replaced as a set. The 2003 car had 23626-PLW-305.' }),
  rep('gbSleeve12', '1st/2nd synchro set', 1, null, 'measure', ['synchroSleeve', 'catCounter'], { note: 'Sleeve and hub are always replaced as a set. The catalogue lists a set that starts 23521-; the full number was not read.' }),
  rep('gbReverseFork', 'Reverse shift holder (reverse shift fork)', 1, '24230-PWL-010', 'measure', ['catFork', 'reverseFork']),
  rep('gbPilotBearing', 'Pilot bearing', 1, '91006-PWA-008', 'measure', ['catClutch', 'clutch']),
  rep('gbReleaseBearing', 'Release bearing', 1, '22810-PLW-005', 'measure', ['catRelease', 'clutch'], { note: 'Also listed as 22810-RPF-003.' }),
  rep(null, 'Clutch disc', 1, '22200-PWA-005', 'measure', ['catClutch', 'clutch']),
]

// ---------- known faults ----------

export const FAULTS: Fault[] = [
  { id: 'shaftBearings', name: 'Worn shaft bearings', symptom: 'Constant whirring or rattling at idle in neutral, and whenever the clutch pedal is up. It stops when the pedal is pressed.', parts: ['gbBearingMainFront', 'gbBearingMainRear', 'gbNeedleCounter', 'gbBearingCounterIn', 'gbBearingCounterOut', 'gbBearingDiffR', 'gbBearingDiffL'], remedy: 'Honda UK bulletin SJ-04-008-03 of December 2009, as quoted, has all seven bearings replaced. It covers 2003 to 2008 cars.', level: 'owner', confidence: 'good', sources: ['faultList', 'clubJazz'] },
  { id: 'reverseHolder', name: 'Sticking reverse shift holder', symptom: 'Clicking in 2nd gear on left turns only.', parts: ['gbReverseFork', 'gbIdler', 'gbSleeve12'], remedy: 'A forum post quotes the cause as a dirty, partly seized detent ball in the holder: the idler gear does not return and touches reverse gear. The same owner cured it with a new holder.', level: 'owner', confidence: 'one source', sources: ['clubJazz'] },
  { id: 'second', name: 'Hard to select 2nd gear when cold', symptom: '2nd gear is hard to engage until the gearbox is warm.', parts: ['gbRing2', 'gbHub12', 'gbSleeve12'], remedy: 'Cause not known. Check the 2nd gear synchro ring gap and the fluid.', level: 'owner', confidence: 'weak', sources: ['clubJazz'] },
  { id: 'diffBearings', name: 'Noisy differential bearings', symptom: 'Slight whine under hard acceleration in 3rd.', parts: ['gbBearingDiffR', 'gbBearingDiffL'], remedy: 'A dealer named these bearings on one 2005 car and replaced the whole set.', level: 'owner', confidence: 'one source', sources: ['clubJazz'] },
]

// ---------- where sources disagree ----------

export const CONFLICTS: Conflict[] = [
  { id: 'gear1Limit', about: 'Service limit for 1st gear clearance', versions: [{ says: '0.22 mm', sources: ['counterClear'] }, { says: '0.24 mm', sources: ['specs'] }], advice: 'Both are Honda pages. Work to 0.22 mm, the tighter one.', steps: ['counter-measure', 'counter-check'] },
  { id: 'discLimit', about: 'Clutch disc limit in inches', versions: [{ says: '5.0 mm (0.24 in)', sources: ['clutch'] }, { says: '5.0 mm (0.20 in)', sources: ['specsClutch'] }], advice: 'Use the millimetres: 5.0 mm is about 0.20 in.', steps: ['clutch-off'] },
  { id: 'boltThread', about: 'Thread of the shift arm bolt and the 5-R shift piece bolt', versions: [{ says: '5-R shift piece bolt: 8 x 1.0 mm', sources: ['forkView'] }, { says: 'Shift arm bolt: 8 x 1.25 mm', sources: ['leverView'] }, { says: 'Both are the same part, 90029-611-010, 8 x 24 mm', sources: ['catFork', 'catLever'] }], advice: 'One of the two threads must be wrong for 2008. Check the bolt with a thread gauge, and never force it.', steps: ['strip-forks', 'lever-off-shaft', 'lever-on-shaft', 'forks-together'] },
  { id: 'collarOrder', about: 'Place of the 2nd gear distance collar', versions: [{ says: 'Fitted with the friction damper, before the needle bearing and 2nd gear', sources: ['counterBuild'] }, { says: 'Drawn beyond 2nd gear in the exploded view on the same page', sources: ['counterBuild'] }], advice: 'Follow the steps: the needle bearing runs on the collar, inside 2nd gear.', steps: ['counter-off-12', 'counter-on-2'] },
  { id: 'oilGuideName', about: 'Name of the oil guide plate in the transmission housing', versions: [{ says: 'Oil guide plate M', sources: ['assembly', 'strip', 'mainShim'] }, { says: 'Oil guide plate C', sources: ['transHousingView'] }], advice: 'Plate M belongs in the transmission housing, plate C in the clutch housing.', steps: ['strip-guides', 'case-guides'] },
  { id: 'sealTool', about: 'Number of the attachment for the input seal and bearing', versions: [{ says: '07746-0010200 and 07746-0010400 in the tool list', sources: ['mainSeal'] }, { says: '07749-0010200 and 07749-0010400 in the drawings', sources: ['mainSeal'] }], advice: 'Go by the size: 37 x 40 mm for the seal, 52 x 55 mm for the bearing.', steps: ['seal-on-input'] },
  { id: 'inputSealSide', about: 'Which way the old input seal comes out', versions: [{ says: 'Words: from the clutch side', sources: ['mainSeal'] }, { says: 'Drawing KBAD02: levered up and out on the gearbox side', sources: ['mainSeal'] }], advice: 'Follow the drawing. The new seal also goes in from the gearbox side.', steps: ['seal-off-clutch'] },
  { id: 'leverLimit', about: 'Service limit between the shift lever and the select lever, in inches', versions: [{ says: '0.55 mm (0.022 in)', sources: ['leverClear'] }, { says: '0.55 mm (0.024 in)', sources: ['specs'] }], advice: 'Use the millimetres: 0.55 mm is about 0.022 in.', steps: ['lever-off-shaft'] },
  { id: 'forkGrease', about: 'Grease for the release bearing and fork', versions: [{ says: '0.5 to 1.1 g in the bearing, 0.3 to 0.9 g on the spot in the inset, 0.4 to 1.0 g at the end of the fork', sources: ['install'] }, { says: '0.4 to 1.0 g for the bearing and its guide, 1.0 to 1.6 g on the spot in the inset', sources: ['clutch'] }], advice: 'Both are thin films. Keep grease off the clutch disc.', steps: ['clutch-release'] },
  { id: 'motorOil', about: 'Motor oil in the gearbox', versions: [{ says: 'Always Honda MTF', sources: ['fluid'] }, { says: 'SAE 10W-30 or 10W-40 motor oil, API SJ or higher, only until MTF can be had', sources: ['ownersManual'] }], advice: 'Fill with MTF after a rebuild.', steps: ['fluid-fill'] },
]

// ---------- what is still unknown, worst first ----------

const M2008 = "Honda's 2008 workshop manual for the Jazz"
export const UNKNOWNS: Unknown[] = [
  { id: 'edition', rank: 1, what: 'Whether any figure here changed for the 2008 car.', risk: 'Every torque, clearance and limit comes from the 2002 to 2005 manual.', settle: `Ask a Honda dealer or Honda's technical information service for ${M2008}, manual transmission section, by VIN. Compare the mainshaft end play, the differential clearance and the locknut torque first.`, parts: [] },
  { id: 'changedParts', rank: 2, what: 'Figures for the parts whose number changed by 2008: 1-2 fork, 3-4 fork, 5-R shift piece, 5th synchro set and differential carrier.', risk: 'The earlier limits may not fit the new parts.', settle: `${M2008}, shift fork, synchro and differential pages. Or measure a new part from Honda beside the old one.`, parts: ['gbFork12', 'gbFork34', 'gbPiece5R', 'gbHub5', 'gbSleeve5', 'gbRing5', 'gbCarrier'] },
  { id: 'boltPitch', rank: 3, what: 'Which thread the shift arm bolt and the 5-R shift piece bolt have.', risk: 'A bolt with the wrong pitch strips the part.', settle: 'Put a thread gauge on both old bolts, or run each into its own hole by hand.', parts: ['gbBoltArm', 'gbBolt8'] },
  { id: 'faces', rank: 4, what: 'Which way round five parts go: the input shaft seal, the shift shaft seal, the clutch-side mainshaft bearing, the inner countershaft bearing and the countershaft needle bearing. Seven more were read only from drawings without words.', risk: 'A seal the wrong way round leaks.', settle: 'Photograph and mark each part as it comes off.', parts: ['gbSealInput', 'gbSealShift', 'gbBearingMainFront', 'gbBearingCounterIn', 'gbNeedleCounter'] },
  { id: 'diffZero', rank: 5, what: 'How to tell a true zero clearance at the differential from a shim that is too thick. No turning torque or preload is given.', risk: 'A shim that is too thick loads the bearings.', settle: `${M2008}, differential thrust clearance. If a reading is zero, try the next thinner shim and see whether a clearance appears.`, parts: ['gbShimDiff', 'gbBearingDiffL', 'gbBearingDiffR'] },
  { id: 'endplayBuild', rank: 6, what: 'Whether the gears are on the mainshaft when Honda proves the end play.', risk: 'Little: end play depends on the hubs, collars and bearings, which are the same.', settle: `${M2008}, mainshaft thrust clearance adjustment.`, parts: ['gbMainshaft', 'gbShimMain'] },
  { id: 'sealDepth', rank: 7, what: 'Fitting depth of the oil seals and the housing bearings.', risk: 'A seal that sits too deep can block an oil passage or run off its land.', settle: 'Measure the depth of the old seal before you drive it out.', parts: ['gbSealInput', 'gbSealDiffR', 'gbSealDiffL', 'gbSealShift'] },
  { id: 'hydraulicTorque', rank: 8, what: 'Torques for the clutch hydraulic damper, its bracket and the banjo bolt.', risk: 'A leak in the clutch line.', settle: `${M2008}, clutch hydraulics for right-hand drive.`, parts: ['gbFluidDamper', 'gbFluidBracket', 'gbFluidBolt', 'gbBanjoBolt'] },
  { id: 'forkBolt', rank: 9, what: 'Torque of the release fork pivot bolt and of the 10 mm mount studs.', risk: 'Little if they stay in place.', settle: `${M2008}, clutch and engine mount sections.`, parts: ['gbReleaseForkBolt', 'gbMountStud'] },
  { id: 'reuse', rank: 10, what: 'Whether the final driven gear bolts, flywheel bolts, spring washers and snap rings may be used again.', risk: 'A stretched bolt can work loose inside the gearbox.', settle: 'Ask the Honda parts counter. New bolts are the safe choice.', parts: ['gbFinalBolt', 'gbWasher36', 'gbWasher22', 'gbSnapRing'] },
  { id: 'numbers', rank: 11, what: '2008 part numbers for the 18 mm sealing washer, O-ring, E-ring, clips and driveshaft rings.', risk: 'A wrong washer leaks.', settle: "Honda's 2008 UK parts list, transmission case, clutch release, shift lever and driveshaft pages, by VIN.", parts: ['gbWasher18', 'gbVssRing', 'gbVssERing', 'gbCableClip', 'gbShaftSetRing'] },
  { id: 'lengths', rank: 12, what: 'Lengths of the gearbox-to-engine bolts and the mount bolts.', risk: 'A long bolt in a short hole breaks the casting.', settle: 'Push each bolt through a card with a sketch of the holes as it comes out.', parts: [] },
  { id: 'noLimit', rank: 13, what: 'Wear limits for the friction dampers, synchro springs, detent springs, select spring and the bearings, and the gap of the outer 5th synchro ring against the tapered cone ring.', risk: 'Wear has to be judged by eye.', settle: 'Compare with a new part. Honda asks only for a check of wear and operation.', parts: ['gbDamper1', 'gbDamper2', 'gbSpring1', 'gbSpring2', 'gbSpring3', 'gbSpring4', 'gbSpring5', 'gbSpringR', 'gbRingR', 'gbConeRing', 'gbBallSpring', 'gbSelectSpring'] },
]

/** Finds the unknowns that touch a part. */
export const unknownsFor = (part: PartRef): Unknown[] => UNKNOWNS.filter((u) => u.parts.includes(part))
