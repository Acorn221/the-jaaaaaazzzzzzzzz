/**
 * Every separate part of the gearbox, in Honda's words. Pure data: data/parts.ts spreads it into PARTS.
 * Torques, limits and clearances appear in `text` only where the named manual page gives them. That manual covers earlier cars, and nothing
 * found shows that it applies to a 2008 UK car, so every card with such a figure says so. Whatever was judged is named in the note.
 */
import type { PartInfo } from '../../data/parts'

const CH = "exploded view 'Clutch Housing' (SAA2E01E34150100000LCAD01)", TH = "exploded view 'Transmission Housing' (SAA2E01E34150100000LCAD02)", RE = 'transmission reassembly page (SAA2E01E34150100000LDAT00)'
const RB = 'release bearing page (SAA2E01E34116300000KBAT00)'
const PB = 'pilot bearing page (SAA2E01E34116300000KBAT00)', SC = 'slave cylinder drawing (SAA2E01E34116317081LAAD01)', SH = 'gear cable drawing (SAA2E01E34150339122KBAD01)'
const MS = 'mainshaft reassembly drawing (SAA2E01E34150400000LDAD01)', CS = 'countershaft reassembly drawing (SAA2E01E34150200000LDAD01)', FK = 'shift fork drawing (SAA2E01E34150354901MFAD01)', CL = 'change lever drawing (SAA2E01E34150339122MFAD01)', DF = 'differential drawing (SAA2E01E34150700000DAAD01)'
const MI = 'mainshaft inspection page (SAA2E01E34150400000MAAT00)', MC = 'mainshaft clearance page (SAA2E01E34150400000MAAT10)', CI = 'countershaft inspection page (SAA2E01E34150200000MAAT00)', CC = 'countershaft clearance page (SAA2E01E34150200000MAAT10)', SY = 'synchro sleeve and hub page (SAA2E01E34171157331MGAT00)'
/** Figures someone might rebuild from. */
const FIGURE = /N·m|kgf|clearance|limit|thick when new|thicknesses|mm long/i, CAUTION = " Figures from the 2002 to 2005 manual."
/** The level follows the weakest thing the note admits to. A note that only covers a figure says nothing about shape and place, so those count as estimated. */
const JUDGED = /estimated|judged/i, WORKED = /calculated|scaled|follows|photo|list|traced|drawing/i
const levelOf = (est: string) => (JUDGED.test(est) ? 'estimated' : WORKED.test(est) ? 'derived' : 'sourced') as 'sourced' | 'derived' | 'estimated'
/** Cards with sizes but no torque or limit. */
const SIZE = /\d ?mm\b|\d x \d|\d teeth/, SIZES = ' Check sizes against the old part before you rebuild.'
/** `src` = the page that shows the part; `est` = what had to be judged for the model. */
const item = (name: string, text: string, src: string, est = 'Size estimated.'): PartInfo => {
  const note = JUDGED.test(est) || WORKED.test(est) ? est : `${est} Shape and position estimated.`
  return { name, text: FIGURE.test(text) ? text + CAUTION : SIZE.test(name + text) ? text + SIZES : text, evidence: { level: levelOf(note), note: `Shown in Honda's ${src}. ${note}` } }
}
/** Honda's own parts catalogue for this car: 2008, Great Britain, 1.4 SE, 5-speed manual. Read as shown by a third-party site. */
const HB = "UK parts catalogue", KIT = `Honda's ${HB} gives`, CAT = KIT
const SHOP = 'a seller\'s listing', UNIT = 'Photos of a used gearbox.'
const EST = 'Size and position estimated.'

const NC = ' Direction estimated: mark it as it comes off.', NCN = "Direction estimated."
const DRAWN = 'Direction read from the drawing.'

const RAW = {
  // mainshaft, from the clutch end
  gbSealInput: item('Input shaft oil seal', '26 x 40 x 7 mm. Keeps gearbox oil away from the clutch. Honda says to replace it. One used.' + NC, CH, `The size is printed there. ${NCN}`),
  gbBearingMainFront: item('Mainshaft ball bearing, clutch side', 'Sits in the clutch housing behind the oil seal. One used.' + NC, CH, `The shaft is 25.977 to 25.990 mm here (${MI}). ${KIT} 26 x 52 x 15 mm. ${NCN}`),
  gbWasher36: item('36 mm spring washer', 'Dished washer between the ball bearing and the 26 mm washer. Its outer edge points towards the gears. One used.', CH, `Honda draws the direction and repeats it in the ${RE}. Thickness and dish estimated.`),
  gbWasher26: item('26 mm washer', 'Flat washer between the spring washer and the mainshaft. One used.', CH, 'Thickness is estimated.'),
  gbMainshaft: item('Mainshaft', 'Driven by the clutch disc. 1st, reverse and 2nd gears are part of the shaft.', MS, `Journal diameters are from the ${MI}. Tooth counts calculated, gear spacing scaled from Honda's side views. Distance between the two shafts estimated.`),
  gbNeedle3: item('3rd gear needle bearing', 'Lets 3rd gear turn freely on the shaft. First part on after the shaft.', MS, `The shaft is 34.984 to 35.000 mm here (${MI}). ${CAT} 35 x 39 x 24 mm.`),
  gbGear3: item('3rd gear, mainshaft', 'Turns freely until the 3rd/4th sleeve locks it. 27.92 to 27.97 mm thick when new.', MS, `Thickness from the ${MC}; the tooth count is calculated.`),
  gbRing3: item('Synchro ring, 3rd gear', 'Also called a baulk ring. It rubs on the cone of 3rd gear to match speeds before the sleeve can slide across.', MS),
  gbSpring3: item('Synchro spring, 3rd gear', 'Wire ring between the 3rd gear synchro ring and the hub.', MS),
  gbHub34: item('3rd/4th synchro hub', 'Pressed on to the mainshaft splines. Three slots take the stops in the sleeve. Honda draws the slots open towards 4th gear. Mark one face before you press it off.', MS, `${DRAWN} The stops are from Honda's mainshaft reassembly page (SAA2E01E34150400000LDAT00). Width and the other sizes estimated.`),
  gbSleeve34: item('3rd/4th synchro sleeve', 'Slides towards 3rd or 4th gear. Its three stops must line up with the slots in the hub. Honda draws them at the 4th gear end. Mark one face before removal. Honda replaces it with its hub as a set.', MS, `${DRAWN} The set rule is from the ${SY}. Size estimated.`),
  gbSpring4: item('Synchro spring, 4th gear', 'Wire ring between the hub and the 4th gear synchro ring.', MS),
  gbRing4: item('Synchro ring, 4th gear', 'Baulk ring for 4th gear.', MS),
  gbGear4: item('4th gear, mainshaft', 'Turns freely on a needle bearing on the distance collar. 27.02 to 27.07 mm thick when new.', MS, `Thickness from the ${MC}; the tooth count is calculated.`),
  gbNeedle4: item('4th gear needle bearing', 'Runs on the clutch-side half of the distance collar.', MS, `${CAT} 35 x 39 x 24 mm.`),
  gbCollar45: item('Distance collar, 4th and 5th', 'Flanged collar that carries the 4th and 5th gear bearings. One oil hole in each half. Each side is 24.03 to 24.06 mm long.', MS, `Both lengths are from the ${MC}, the other sizes from Honda's specification page (SAA2E0Q000000000000NDAT02): 29.014 to 29.024 mm inside, 34.989 to 35.000 mm outside. Diameter of the flange estimated.`),
  gbNeedle5: item('5th gear needle bearing', 'Runs on the outer half of the distance collar.', MS, `${CAT} 35 x 39 x 24 mm.`),
  gbGear5: item('5th gear, mainshaft', 'Turns freely until the 5th sleeve locks it. 28.92 to 28.97 mm thick when new.', MS, `Thickness from the ${MC}; the tooth count is calculated.`),
  gbRing5: item('Synchro ring, 5th gear', 'Baulk ring for 5th gear.', MS),
  gbSpring5: item('Synchro spring, 5th gear', 'Wire ring between the 5th gear synchro ring and the hub.', MS),
  gbHub5: item('5th synchro hub', 'Pressed on to the mainshaft splines after 5th gear. Not symmetrical: the sloped shoulder faces the ball bearing. Compare the new hub with the old one. Three deeper grooves take the long teeth of the sleeve.', MS, 'Size estimated.'),
  gbSleeve5: item('5th synchro sleeve', 'Slides towards 5th gear. The long chamfer on its outside faces the ball bearing. Compare the new sleeve with the old one. Moving the other way it presses the outer synchro ring against the tapered cone ring.', MS, 'Size estimated.'),
  gbSpringR: item('Synchro spring, outer side of 5th hub', 'Second wire ring of the 5th hub, on the side away from 5th gear.', MS),
  gbRingR: item('Synchro ring, outer side of 5th hub', 'Works against the tapered cone ring instead of a gear.', MS),
  gbCollar5: item('Distance collar, 5th hub to bearing', 'Plain collar, 12.00 to 12.05 mm long, inside the tapered cone ring.', MS, `Length from the ${MC}, inside 26.02 to 26.17 mm from Honda's specification page (SAA2E0Q000000000000NDAT02). ${CAT} 35 mm outside.`),
  gbConeRing: item('Tapered cone ring', 'Fixed cone for the outer synchro ring. Its finger must touch the 5th shift fork when the housing goes on.', MS, `The finger rule is from the ${RE}, the uneven projections from Honda's 2008 UK drawing SAHEM0400. Angles and size estimated.`),
  gbBearingMainRear: item('Mainshaft ball bearing, outer end', 'Last part on the mainshaft. The shielded side faces outwards, away from the gears.', MS, `The shaft is 25.987 to 26.000 mm here (${MI}). ${KIT} 26 x 72 x 15.5 mm.`),
  gbShimMain: item('72 mm shim, mainshaft', 'Open ring between the ball bearing and oil guide plate M. Chosen by measurement to give a mainshaft thrust clearance of 0.11 to 0.18 mm. It comes in many thicknesses, from 0.60 to 1.80 mm.', TH, "Honda's thrust clearance page (SAA2E01E34150400000MBAT00). Thickness estimated: never copy it."),
  gbOilGuideM: item('Oil guide plate M', 'Feeds oil into the hollow end of the mainshaft. Its finger and mark line up with a groove in the housing.', RE, `Drawn in the ${TH}, where its label reads plate C. ${EST}`),
  gbGutter: item('Oil gutter plate', 'Trough inside the transmission housing that catches oil thrown up by the gears and leads it to oil guide plate M.', TH, `Photos. ${EST}`),
  // countershaft
  gbOilGuideC: item('Oil guide plate C', 'Sits in the clutch housing under the countershaft needle bearing and guides oil into the shaft.', CH, EST),
  gbNeedleCounter: item('Countershaft needle bearing', 'Carries the clutch end of the countershaft, in the clutch housing.' + NC, CH, `The shaft is 34.000 to 34.015 mm here (${CI}). ${KIT} 34 x 59 x 20 mm. ${NCN}`),
  gbCountershaft: item('Countershaft', 'Carries drive to the differential. The small final drive gear is part of the shaft.', CS, `Journal diameters are from the ${CI}. Gear spacing scaled from Honda's side views. Distance between the two shafts and the other sizes estimated.`),
  gbNeedle1: item('1st gear needle bearing', 'First part on after the shaft.', CS, `The shaft is 37.984 to 38.000 mm here (${CI}). ${CAT} 38 x 43 x 22 mm.`),
  gbGear1: item('1st gear, countershaft', 'Turns freely until the 1st/2nd sleeve locks it. 26.89 to 26.94 mm thick when new.', CS, `Thickness from the ${CC}; the tooth count is calculated.`),
  gbDamper1: item('Friction damper, 1st gear', 'Its fingers fit the grooves of the 1st/2nd hub. Honda says to check it for wear.', CS, `The finger rule is from Honda's countershaft reassembly page. ${EST}`),
  gbRing1: item('Synchro ring, 1st gear', 'Baulk ring for 1st gear.', CS),
  gbSpring1: item('Synchro spring, 1st gear', 'Wire ring between the 1st gear synchro ring and the hub.', CS),
  gbHub12: item('1st/2nd synchro hub', 'Splined to the countershaft. Its grooves take the fingers of both friction dampers. Honda draws a direction: the grooves in the boss stop short of the splines on the 2nd gear side and run right into them on the 1st gear side. Compare it with the old one.', CS, `${DRAWN} Width scaled from Honda's side views. The direction and the other sizes are estimated.`),
  gbSleeve12: item('Reverse gear (1st/2nd sleeve)', 'One part doing two jobs: it slides to lock 1st or 2nd gear, and the straight teeth round it are the reverse gear. Those teeth go towards 1st gear.', CS, 'Tooth count calculated, length scaled from Honda\'s side views. The other sizes are estimated.'),
  gbSpring2: item('Synchro spring, 2nd gear', 'Wire ring between the hub and the 2nd gear synchro ring.', CS),
  gbRing2: item('Synchro ring, 2nd gear', 'Baulk ring for 2nd gear.', CS),
  gbDamper2: item('Friction damper, 2nd gear', 'Goes on with the distance collar; its fingers fit the grooves of the 1st/2nd hub.', CS, `The finger rule is from Honda's countershaft reassembly page. ${EST}`),
  gbCollar2: item('Distance collar, 2nd gear', 'Carries the 2nd gear needle bearing. Shown as in Honda\'s exploded view, outside 2nd gear; Honda\'s steps fit it before the friction damper, the needle bearing and 2nd gear. 27.53 to 27.56 mm long. It has two oil holes in the middle.', CS, `Length from the ${CC}. Honda's specification page (SAA2E0Q000000000000NDAT02) gives 34.000 to 34.010 mm inside and 39.989 to 40.000 mm outside.`),
  gbNeedle2: item('2nd gear needle bearing', 'Lets 2nd gear turn on its distance collar.', CS, `${CAT} 40 x 45 x 22.5 mm.`),
  gbGear2: item('2nd gear, countershaft', 'Turns freely until the 1st/2nd sleeve locks it. 27.41 to 27.46 mm thick when new.', CS, `Thickness from the ${CC}; the tooth count is calculated.`),
  gbGear3c: item('3rd gear, countershaft', 'Pressed on to the shaft. Its long boss faces 4th gear.', CS, 'The tooth count is calculated.'),
  gbGear4c: item('4th gear, countershaft', 'Pressed on to the shaft after 3rd gear. Its long boss faces 3rd gear.', CS, 'The tooth count is calculated.'),
  gbGear5c: item('5th gear, countershaft', 'Pressed on to the shaft after 4th gear. Its ridge faces 4th gear and its ring-shaped recess faces the bearings.', CS, 'Height of its ridge estimated.'),
  gbBearingCounterIn: item('Countershaft ball bearing, inner', 'First of two bearings side by side. Honda labels it a ball bearing.' + NC, CS, `The shaft is 24.980 to 24.993 mm here (${CI}). Honda's ${HB} calls it a special ball bearing, 6205; 25 x 52 x 15 mm is the standard size of that number. ${NCN}`),
  gbBearingCounterOut: item('Countershaft ball bearing, outer', 'Ball bearing with a groove for the 52 mm snap ring. Direction matters: the groove and the shield go on the locknut side, away from the gears.', CS, `The direction is from the cut-away in that drawing and from the locknut page (SAA2E01E34150200000LDAD12). ${KIT} 25 x 52 mm and prints its width as 14/15 without explaining it.`),
  gbSnapRing: item('52 mm snap ring', 'Holds the countershaft bearing in the housing. It is spread open through the 32 mm sealing screw hole.', RE, 'Thickness is estimated.'),
  gbWasher22: item('22 mm spring washer', 'Dished washer under the locknut. Its outer edge points towards the bearing.', CS, 'Honda draws the direction. Thickness and dish estimated.'),
  gbLocknut: item('22 mm locknut', 'Left-hand thread. Honda: use a new one, tighten to 108 N·m, loosen, tighten to 108 N·m again, then stake its tab into the groove.', CS, "Torque and method are from Honda's countershaft reassembly page. Height scaled from a drawing, width from a photo."),
  // selector rods
  gbFork12: item('1-2 shift fork', 'Fork, rod and shift piece in one. Three notches in the rod take the detent ball.', FK, EST),
  gbFork34: item('3-4 shift fork', 'Fork, rod and shift piece in one. The 5th shift fork rod slides through a hole in this fork.', FK, EST),
  gbFork5: item('5th shift fork', 'Fork and rod. The 5-R shift piece bolts on to the rod.', FK, `The notches are drawn in the ${CH}. ${EST}`),
  gbPiece5R: item('5-R shift piece', 'Moves the 5th fork one way and works the reverse shift fork the other way.', FK, EST),
  gbWasher8: item('8 mm spring washer, 5-R shift piece', 'Dished washer under the 8 mm special bolt. Honda draws its outer edge towards the shift piece. Compare it with the old one.', FK, `Direction read from the ${CH}. ${EST}`),
  gbBolt8: item('8 mm special bolt, 5-R shift piece', 'Locks the shift piece to the 5th fork rod. 8 x 1.0 mm thread, 31 N·m. Honda prints two threads: 8 x 1.0 mm for the 5-R shift piece and 8 x 1.25 mm for the shift arm, yet its 2008 catalogue lists one bolt for both. Compare the threads before you fit it.', FK, 'Thread and torque are printed there.'),
  gbBall: item('Detent steel balls', 'Two, one for the 1-2 rod and one for the 3-4 rod. Each clicks into a notch to hold the gear.', TH, `${CAT} 5/16 inch.`),
  gbBallSpring: item('Detent springs', 'Two, one behind each steel ball.', TH),
  gbWasher12: item('12 mm washers, set screws', 'Two sealing washers. Honda says to replace them.', TH, 'Thickness is estimated.'),
  gbSetScrew: item('Set screws', 'Two, on top of the housing. They hold the detent springs and balls. 22 N·m.', TH, 'The torque is printed there.'),
  // reverse
  gbIdler: item('Reverse idler gear', 'Slides along its shaft to join the straight teeth of the mainshaft and the reverse gear. Parked, it is clear of both. Its boss faces the clutch housing.', CH, 'Tooth count scaled from the drawing. Where it parks is estimated.'),
  gbIdlerShaft: item('Reverse gear shaft', 'Fixed shaft for the reverse idler gear.', CH, EST),
  gbReverseFork: item('Reverse shift fork', 'Rocks on its bracket: the 5-R shift piece moves one end and the claw slides the idler gear.', CH, `${EST}`),
  gbReverseForkBolt: item('6 mm special bolts, reverse shift fork', 'Two, holding the bracket to the clutch housing. 15 N·m.', CH, 'The torque is printed there.'),
  gbLockCam: item('Reverse lock cam', 'Bracket with a cam arm, beside the final driven gear. It goes in before the reverse shift fork.', CH, `The order is from the ${RE}. How its top piece moves is not known. ${EST}`),
  gbLockCamBolt: item('6 mm special bolts, reverse lock cam', 'Two, holding the lock cam to the clutch housing. 15 N·m.', CH, 'The torque is printed there.'),
  // change lever
  gbShiftLever: item('Shift lever and shaft', 'Turned by the shift cable, with a heavy block on it.', CL, `${UNIT} The length inside is estimated.`),
  gbDustCover: item('Dust cover', 'Rubber cap over the shaft oil seal.', CL),
  gbSealShift: item('Oil seal, shift shaft', 'Under the dust cover. Honda says to replace it.' + NC, CL, `${CAT} 18 x 30 x 7 mm. ${NCN}`),
  gbShiftCover: item('Shift arm cover', 'Casting that carries the shift lever and select lever. Four bolts and two dowel pins hold it, sealed with liquid gasket.', CL, UNIT),
  gbShiftCoverBolt: item('6 mm flange bolts, shift arm cover', 'Four. 12 N·m.', TH, 'The torque is printed there.'),
  gbDowel8: item('8 x 10 mm dowel pins', 'Two, locating the shift arm cover on the housing.', TH, 'The size is printed there. Positions estimated.'),
  gbSelectSpringCollar: item('Select spring collar', 'Seats the top of the select spring against the cover.', CL),
  gbSelectSpring: item('Select spring', 'Pushes the shift shaft back along its axis after a gear is selected.', CL, 'Size estimated.'),
  gbSelectSpringPlate: item('Select spring plate', 'Between the select spring and the interlock.', CL),
  gbInterlock: item('Interlock', 'Bracket round the shift arm. It blocks the rods that are not chosen, so two gears cannot be selected together.', CL),
  gbShiftArm: item('Shift arm', 'Bolted to the shift shaft inside the interlock. Its finger pushes the chosen rod.', CL, "Honda gives a 13.973 to 14.000 mm bore and a finger 12.9 to 13.0 mm wide (SAA2E01E34150354901MAAT00). The other sizes are estimated."),
  gbWasherArm: item('Spring washer, shift arm', 'Dished washer under the shift arm bolt. Honda draws its outer edge towards the shift arm. Compare it with the old one.', CL, `${DRAWN} ${EST}`),
  gbBoltArm: item('Shift arm bolt', '8 x 1.25 mm thread, printed as 3.2 kgf·m, about 31 N·m. Honda prints two threads: 8 x 1.0 mm for the 5-R shift piece and 8 x 1.25 mm for the shift arm, yet its 2008 catalogue lists one bolt for both. Compare the threads before you fit it.', CL, 'Thread and torque are printed there.'),
  gbSelectLever: item('Select lever', 'Worked by the select cable. It lifts and lowers the shift shaft to choose a rod.', CL, UNIT),
  gbDustSeal: item('Dust seal, select lever', 'Where the select lever enters the cover. Honda says to replace it.', CL, `${CAT} 16 x 23 x 5 mm.`),
  gbShiftLeverCover: item('Shift lever cover', 'Cover on the end of the select lever, where it meets the shift lever.', CL, EST),
  gbRoller: item('Roller, select lever', 'Small pin under the 6 mm bolt that keeps the select lever in the cover.', CL, `${CAT} 4 x 19.8 mm. What it does is estimated.`),
  gbRollerBolt: item('6 mm bolt, roller', '6 x 1.0 mm thread, 9.8 N·m.', CL, 'Thread and torque are printed there.'),
  gbBreather: item('Breather tube', 'Lets air in and out as the gearbox warms and cools. It runs from the shift arm cover to a bracket by the release fork.', TH, `Honda's 2008 UK drawings (SAHEM0600 and SAHEM0100). Route estimated.`),
  gbBreatherClamp: item('Breather tube clip, cover end', 'One of two clips of different types on the breather tube.', TH, `Honda's 2008 UK drawing SAHEM0600 shows it at this end. ${EST}`),
  // casing hardware
  gbJointBolt: item('8 mm flange bolts', 'Fourteen, joining the two housings. 27 N·m, in a cross pattern in several steps.', TH, `The torque is printed there, the pattern is from the ${RE}, and positions are traced from Honda's tightening-order drawing.`),
  gbDowel14: item('14 x 20 mm dowel pins', 'Two, lining up the housings.', CH, "The size is printed there; positions are traced from Honda's gasket drawing."),
  gbHanger: item('Transmission hanger', 'Lifting bracket held by two of the 8 mm flange bolts. Its arm points towards the engine.', TH, `Photo and Honda drawings. The arm and the strap for the clutch pipe clip are estimated.`),
  gbPipeClip: item('Clutch pipe clip', "Clips on the transmission hanger and holds the clutch pipe.", `${HB} (drawing SAHEM0200, in the dashed box)`, "Honda workshop manual (2002 to 2005). Size estimated."),
  gbSealingScrew: item('32 mm sealing screw', 'Closes the hole used to reach the 52 mm snap ring. 25 N·m, with liquid gasket on the thread.', TH, `The torque is printed there; the gasket is from the ${RE}.`),
  gbFiller: item('Filler plug', 'Fill and check the gearbox fluid here. Tighten to 44 N·m.', TH, 'The torque is printed there.'),
  gbWasher20: item('20 mm washer, filler plug', 'Sealing washer. Honda says to replace it.', TH, 'Thickness is estimated.'),
  gbDrain: item('Gearbox drain plug', '39 N·m. Not the engine oil plug: this one is low on the passenger\'s side of a UK car and faces the wheel. The engine\'s is in the oil pan and faces the back of the car.', TH, 'The torque is printed there.'),
  gbWasher14: item('14 mm washer, drain plug', 'Sealing washer. Honda says to replace it.', TH, 'Thickness is estimated.'),
  gbWasher18: item('18 mm washer, reversing lamp switch', 'Sealing washer under the switch, which is part of the wiring. Honda says to replace it.', TH, 'Thickness is estimated.'),
  gbMagnet: item('Magnet', 'Catches steel particles in the oil. It stands in a slot in the clutch housing and goes in with the differential.', CH, `The order is from the ${RE}. ${EST}`),
  gbBreatherPlug: item('Breather tube plug', 'Short pipe pushed into the free end of the breather tube.', `${HB} (drawing SAHEM0600)`, EST),
  gbBreatherClip: item('Breather tube clip, bracket end', 'Holds the tube and pushes into the bracket by the release fork.', `${HB} (drawing SAHEM0600)`, 'Photos. Shape estimated.'),
  gbBreatherBracket: item('Breather tube bracket', "On the clutch housing by the opening for the release fork.", `${HB} (drawing SAHEM0100)`, 'Photos. Outline estimated.'),
  gbBreatherBracketBolt: item('6 mm flange bolt, breather tube bracket', '6 x 12 mm. One used. 12 N·m: estimated, check your manual.', `${HB} (drawing SAHEM0100)`, `The torque is from the ${CH}.`),
  gbCableBracket: item('Shift cable bracket', 'Cast bracket on top of the clutch housing. The two cables sit in its slots.', `${HB} (drawing SAHEM0100)`, `Photos. ${UNIT}`),
  gbCableBracketBolt: item('8 mm flange bolts, shift cable bracket', 'Three, 8 x 45 mm.', `${HB} (drawing SAHEM0100)`, 'The size is printed there. Count and positions from photos.'),
  gbHarnessStay: item('Wiring harness stay', 'Sits on the shift cable bracket, under one of its bolts.', `${HB} (drawing SAHEM0100)`, `${EST}`),
  gbMountStud: item('10 mm studs, top mount', 'Two, 10 x 70 mm. The top gearbox mount bolts on to them.', `${HB} (drawing SAHEM0200)`, 'The size is printed there. Positions and visible length measured on photos.'),
  // clutch release
  gbReleaseBearing: item('Release bearing', 'Pushes the clutch fingers when the pedal goes down. Packed with grease: Honda says not to wash it in solvent.', RB, UNIT),
  gbReleaseFork: item('Release fork', 'Lever that moves the release bearing. It leaves the clutch housing through a hole.', RB, UNIT),
  gbReleaseForkBolt: item('Release fork bolt', 'The pivot. The dimple in the fork presses on to it.', RB, EST),
  gbReleaseSpring: item('Release fork set spring', 'Clips the fork to its bolt. Squeeze it with pliers to take the fork off.', RB, EST),
  // clutch side
  gbPilotBearing: item('Pilot bearing', 'Carries the tip of the mainshaft. It sits 1.8 to 2.2 mm below the face; that is Honda\'s limit.', PB, 'The tip is 14.870 to 14.890 mm. Honda names both the flywheel and the crankshaft as its seat. The size, 15 x 28 x 7 mm, is from a seller listing for the part number on Honda\'s 2008 UK page.'),
  gbDowelEngine: item('14 x 20 mm dowel pins, engine joint', 'Two. Check that they are in the clutch housing before you fit the gearbox.', "installation page (SAA2E01E34150100000KCAT00)", 'Which holes they use is estimated.'),
  gbLowerPlate: item('Clutch cover', 'Plate that closes the bottom of the clutch housing under the flywheel.', 'installation drawing (SAA2E01E34150100000KCAD05)', 'Outline and bends estimated.'),
  gbLowerPlateBolt: item('6 mm bolts, clutch cover', 'Three: two into the clutch housing, one up into the engine. 6 x 1.0 mm thread, 12 N·m.', 'installation drawing (SAA2E01E34150100000KCAD05); the two holes in the housing measured on a photo', 'Position of the bolt into the engine estimated.'),
  gbSlaveBody: item('Clutch slave cylinder', 'Fluid from the pedal moves its piston. Check the wall for scoring.', SC, UNIT),
  gbSlaveSpring: item('Slave cylinder spring', 'Its small end faces the piston.', SC),
  gbSlaveCup: item('Piston cup', 'Rubber seal on the piston, lip towards the spring. Honda says to replace it.', SC),
  gbSlavePiston: item('Slave cylinder piston', 'Pushes the rod. Check it for wear.', SC),
  gbForkBoot: item('Boot, release fork', 'Rubber cover that closes the hole where the release fork leaves the clutch housing.', 'installation page (SAA2E01E34150100000KCAT00)', UNIT),
  gbSlaveBoot: item('Boot, slave cylinder', 'Keeps dirt off the push rod. It must fit securely over the body.', SC),
  gbPushRod: item('Push rod', 'Passes the movement of the piston to the release fork.', SC),
  gbSlaveUnion: item('Clutch line union', 'Joins the clutch line to the slave cylinder.', SC),
  gbSlaveORing: item('O-ring, clutch line', 'Seals the union in the slave cylinder. Honda says to replace it.', SC),
  gbRollPin: item('Roll pins', 'Two, locking the union in the slave cylinder. Honda says to replace them.', SC),
  gbBleeder: item('Bleeder screw', 'Lets air out of the clutch line. 8 N·m.', SC, 'The torque is printed there. Size estimated.'),
  gbBleederCap: item('Bleeder screw cap', 'Rubber cap over the bleeder screw.', SC),
  gbFlywheelPin: item('Flywheel locating pins', 'Three, in the clutch face of the flywheel, one between each pair of cover bolts. They centre the clutch cover.', `${HB} (drawing SAHEE1800)`, 'What they do and their size are estimated.'),
  gbFluidDamper: item('Clutch hydraulic damper', 'In the clutch line, between the hose and the pipe to the slave cylinder.', `${HB} (drawing SAHEB2321)`, `${EST} The drawing gives the order of the parts, not where they sit in the car.`),
  gbFluidBracket: item('Bracket, clutch hydraulic damper', 'Carries the damper on the gearbox. Its upright has two holes.', `${HB} (drawing SAHEB2321)`, EST),
  gbFluidBolt: item('Bolts, damper and bracket', 'Drawn as two types: one for the damper, one for the bracket.', `${HB} (drawing SAHEB2321)`, 'Number, length and positions estimated.'),
  gbBanjoBolt: item('Banjo bolt, clutch hose', 'Hollow bolt that joins the hose to the damper.', `${HB} (drawing SAHEB2321)`, EST),
  gbBanjoWasher: item('Sealing washers, banjo bolt', 'Two, one on each side of the hose end.', `${HB} (drawing SAHEB2321)`, EST),
  // driveshafts
  gbOuterJoint: item('Outer joints', 'Two ball joints, one at each front wheel. 26 teeth into the wheel hub.', `${HB} (drawing SAHEB2100)`, `The teeth, 84 mm outside and the 54 mm seal land are from ${SHOP}. The ring for the wheel speed sensor is in the wheel bearing, not on the joint: Honda workshop manual (2002 to 2005). Overall length and the other sizes are estimated.`),
  gbInnerJoint: item('Inner joints', 'Two joints, each with a three-legged spider and rollers that slide in the housing. The high shoulder of each roller faces outwards on the spider. 25 teeth into the differential.', `${HB} (drawing SAHEB2100)`, `The roller rule is from Honda's driveshaft reassembly page (SAA2EKFE16226600000LDAT00), the teeth from ${SHOP}. The other sizes are estimated.`),
  gbShaftSetRing: item('Set rings, inner joints', 'Two, 26 x 1.8 mm. Each springs into place in the differential and holds the shaft there.', `${HB} (drawing SAHEB2100)`, 'The size is printed there.'),
  gbTripodClip: item('Circlips, inner joints', 'Two, 23 mm. Each holds the spider on its shaft.', `${HB} (drawing SAHEB2100)`, 'The size is printed there.'),
  gbShaftStopRing: item('Stopper rings, outer joints', 'Two. Each holds the outer joint on its shaft.', `${HB} (drawing SAHEB2100)`),
  gbShaftBar: item('Driveshaft bars', 'Two solid bars, one on each side, with splines at both ends. The right one is longer and carries the dynamic damper.', `${HB} (drawing SAHEB2100)`, `Lengths follow from Honda's assembled lengths, the 28 teeth from ${SHOP}. Diameter estimated.`),
  gbShaftBoot: item('Driveshaft boots', 'Four, one on each joint. They keep the grease in and dirt out.', `${HB} (drawing SAHEB2100)`, `The outer boot's 113.5 mm length is from ${SHOP}. The other sizes are estimated.`),
  gbBootBand: item('Boot bands', 'Two on each boot, plus one on the damper.', `${HB} (drawing SAHEB2100)`, 'Fasteners and sizes estimated.'),
  gbShaftDamper: item('Dynamic damper, right driveshaft', 'Rubber weight on the right driveshaft only, beside the inner boot.', `${HB} (drawing SAHEB2100)`, "Its distance is from Honda's driveshaft reassembly steps. Diameter estimated."),
  gbHeatCover: item('Heat cover, right driveshaft', 'Metal strap round the right inner joint.', `${HB} (drawing SAHEB2100)`, EST),
  gbHeatCoverBolt: item('6 mm bolts, heat cover', 'Three, 6 x 14 mm: two above and one below.', `${HB} (drawing SAHEB2100)`, 'The size is printed there. Count and positions estimated.'),
  // gear cables, gearbox end
  gbCableClip: item('Shift cable clips', 'Two at the gearbox, holding the cables in the bracket. A third is at the gear lever. Honda says to replace them.', SH, EST),
  gbCableWasher: item('Washers, cable ends', 'Four: on each cable end one of 1.6 mm and one of 0.5 mm, both between the eye and the split pin. The gear lever end has one more washer.', SH, `${KIT} both thicknesses. Diameters, and which of the two lies next to the eye, are estimated.`),
  gbCotterPin: item('Split pins, cable ends', 'Two at the gearbox, one through each lever pin. A third is at the gear lever. Honda says to replace them.', SH, EST),
  // speed sensor
  gbVssBody: item('Vehicle speed sensor', 'Counts turns of the differential for the speedometer.', CH, `${UNIT} Size estimated.`),
  gbVssRing: item('O-ring, speed sensor', 'Honda says to replace it.', CH),
  gbVssGear: item('Speed sensor gear', 'Driven by the speedometer drive gear.', CH, 'Tooth count estimated.'),
  gbVssSpring: item('Spring, speed sensor gear', 'Between the gear and the washer.', CH),
  gbVssWasher: item('Washer, speed sensor gear', 'Between the spring and the E-ring.', CH),
  gbVssERing: item('E-ring, speed sensor gear', 'Holds gear, spring and washer on the sensor. Honda says to replace it.', CH),
  gbVssBolt: item('6 mm flange bolt, speed sensor', '9.8 N·m.', CH, 'The torque is printed there. Position estimated.'),
  // differential
  gbCarrier: item('Differential carrier', 'Holds the bevel gears. The final driven gear bolts to its flange.', DF, 'Size scaled from the drawing.'),
  gbFinalGear: item('Final driven gear', 'The chamfer on its inside diameter faces the carrier.', DF, "The chamfer rule is from Honda's final driven gear page (SAA2E01E34150727002KBAT00). The tooth count is calculated."),
  gbFinalBolt: item('Final driven gear bolts', 'Ten, with left-hand threads. They go in from the clutch side, through the gear into the carrier. 10 x 1.0 mm thread, 101 N·m, in a cross pattern in several steps.', DF, "Thread, torque and direction are from Honda's final driven gear page (SAA2E01E34150727002KBAT00 and its drawing KBAD01)."),
  gbSpeedoGear: item('Speedometer drive gear', 'Between the carrier and the clutch-side bearing. Two fingers fit two grooves in the carrier. It turns the speed sensor gear.', DF, 'Photos. Tooth count estimated.'),
  gbBearingDiffR: item('Carrier bearing, clutch side', 'Ball bearing on the speedometer gear side of the carrier. Its sealed side faces outwards.', DF, 'Bearing 6207, 35 x 72 x 17 mm, from parts listings.'),
  gbBearingDiffL: item('Carrier bearing, transmission side', 'Ball bearing on the final gear side of the carrier. Its sealed side faces outwards.', DF, 'Bearing 6207, 35 x 72 x 17 mm, from parts listings.'),
  gbShimDiff: item('72 mm shim, differential', 'Open ring between the carrier bearing and the transmission housing. Chosen by measurement to give a side clearance of 0 to 0.1 mm. It comes in 17 thicknesses, 1.00 to 1.80 mm.', TH, "Honda's thrust clearance page (SAA2E91E34150700000MBAT00). Thickness estimated: never copy it."),
  gbSealDiffR: item('Differential oil seal, clutch side', '35 x 58 x 8 mm. Honda draws the open side facing into the gearbox. Compare it with the old seal. Honda says to replace it.', CH, "Honda's fitting drawing (SAA2E01E34150719632KBAD04). The size is printed in the exploded view."),
  gbSealDiffL: item('Differential oil seal, transmission side', '35 x 56 x 8 mm. Honda draws the open side facing into the gearbox. Compare it with the old seal. Honda says to replace it.', TH, "Honda's fitting drawing (SAA2E01E34150719632KBAD03). The size is printed in the exploded view."),
  gbPinionShaft: item('Differential pinion shaft', 'Cross pin that carries the two small bevel gears.', DF, 'Size, and how it is locked, estimated.'),
  gbPinion: item('Differential pinions', 'Two small bevel gears on the cross pin.', DF, 'Tooth counts and size estimated.'),
  gbSideGear: item('Differential side gears', 'Two bevel gears splined to the driveshafts.', DF, 'Tooth counts and size estimated.'),
} satisfies Record<string, PartInfo>
export type ItemId = keyof typeof RAW
/** Honda gives these the same part number for the UK 1.4 SE in 2003 and in 2008, so the workshop manual's figures should carry over. */
const SAME = 'gbMainshaft gbNeedle3 gbGear3 gbRing3 gbSpring3 gbHub34 gbSleeve34 gbSpring4 gbRing4 gbGear4 gbNeedle4 gbCollar45 gbNeedle5 gbGear5 gbCollar5 gbConeRing gbBearingMainRear gbShimMain gbCountershaft gbNeedle1 gbGear1 gbDamper1 gbRing1 gbSpring1 gbHub12 gbSleeve12 gbSpring2 gbRing2 gbDamper2 gbCollar2 gbNeedle2 gbGear2 gbGear3c gbGear4c gbGear5c gbBearingCounterIn gbBearingCounterOut gbBall gbBallSpring gbSetScrew gbFork5 gbReverseFork gbLockCam gbFinalGear gbFinalBolt gbSpeedoGear gbShimDiff gbInnerJoint gbOuterJoint'.split(' ')
/** These have another number in 2008. */
const CHANGED = 'gbFork12 gbFork34 gbPiece5R gbRing5 gbSpring5 gbHub5 gbSleeve5 gbSpringR gbRingR gbCarrier gbPinionShaft gbPinion gbSideGear'.split(' ')
/** Sizes printed in the 2008 UK catalogue that agree with, or add to, what the card says. */
const PRINTED: Partial<Record<ItemId, string>> = {
  gbSealInput: '26 x 40 x 7 mm', gbSealDiffR: '35 x 58 x 8 mm', gbSealDiffL: '35 x 56 x 8 mm', gbCollar45: '29 x 35 x 52 mm', gbCollar2: '34 x 40 x 27.5 mm', gbShimMain: '41 shims of 72 mm, 0.60 to 1.80 mm thick in steps of 0.03 mm', gbShimDiff: '17 shims of 72 mm, 1.00 to 1.80 mm thick in steps of 0.05 mm',
  gbReverseForkBolt: '6 x 22.5 mm', gbLockCamBolt: '6 x 22.5 mm', gbBolt8: '8 x 24 mm, the same bolt as on the shift arm', gbBoltArm: '8 x 24 mm, the same bolt as on the 5-R shift piece', gbShiftCoverBolt: '6 x 20 mm', gbRollerBolt: '6 x 8 mm', gbVssBolt: '6 x 20 mm', gbJointBolt: '8 x 40 mm', gbDowel14: '14 x 20 mm, drawn twice here and twice on the engine side', gbDowelEngine: '14 x 20 mm, drawn twice here and twice between the housings', gbDowel8: '8 x 10 mm', gbBearingDiffR: 'a sealed 6207', gbBearingDiffL: 'a sealed 6207', gbCotterPin: '2.0 x 18 mm',
}
export const GEARBOX_ITEMS = Object.fromEntries((Object.entries(RAW) as [ItemId, PartInfo][]).map(([id, p]) => {
  const more = [PRINTED[id] && `${KIT} ${PRINTED[id]}.`, SAME.includes(id) && 'Honda lists the same part number for 2003 and 2008.', CHANGED.includes(id) && "The 2008 part has another number than the one in the manual: check by VIN."].filter(Boolean).join(' ')
  return [id, more ? { ...p, evidence: { ...p.evidence!, note: `${p.evidence!.note} ${more}` } } : p]
})) as Record<ItemId, PartInfo>
