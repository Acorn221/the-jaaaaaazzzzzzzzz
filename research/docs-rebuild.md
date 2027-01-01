# Gearbox rebuild data for a 2008 UK Honda Jazz 1.4 i-DSI, 5-speed manual (SWLM)

The data itself is in `src/data/rebuild.ts`. This file lists the figures, where they came from, and what is missing.

## Read this first

- No Honda workshop manual dated 2008 was found. Every torque, clearance and limit comes from Honda's manual for earlier cars (first issued for 2002). The site that hosts it heads it 2002 to 2008. It is a third-party copy and states no licence. Its pages do not name the gearbox code SWLM.
- Of 62 inspection rows, 38 concern parts that kept their part number from 2003 to 2008, which supports the figure. 11 concern parts whose number changed, so those figures are not confirmed. 13 were not compared.
- The 2008 part numbers, sizes and bolt lengths, and the 2003 to 2008 comparison, are second-hand here. An earlier study read them from a parts catalogue (docs-gearbox.md). For this work only its saved drawings were seen, because that site was off limits.
- Fault reports come from owners and one review site. The Honda bulletin they quote was not found.
- Some 2008 numbers stand in docs-gearbox.md in short form only, such as "-A01 or -A02" or "-020 from 4009203", so a text search for the full number does not find them.
- Tips marked `advice` in the data come from no source.

## Still unknown, worst first

|  | What is missing | What can go wrong | How to settle it |
|---|---|---|---|
| 1 | Whether any figure here changed for the 2008 car. No workshop manual page dated 2008 was found. | Every torque, clearance and limit comes from the manual for earlier cars. | Ask a Honda dealer or Honda's technical information service for Honda's 2008 workshop manual for the Jazz, manual transmission section, by VIN. Compare the mainshaft end play, the differential clearance and the locknut torque first. |
| 2 | Figures for the parts whose number changed by 2008: 1-2 fork, 3-4 fork, 5-R shift piece, 5th synchro set and differential carrier. | The earlier limits may not fit the new parts. | Honda's 2008 workshop manual for the Jazz, shift fork, synchro and differential pages. Or measure a new part from Honda beside the old one. |
| 3 | Which thread the shift arm bolt and the 5-R shift piece bolt have. | A bolt with the wrong pitch strips the part. | Put a thread gauge on both old bolts, or run each into its own hole by hand. |
| 4 | Which way round five parts go: the input shaft seal, the shift shaft seal, the clutch-side mainshaft bearing, the inner countershaft bearing and the countershaft needle bearing. Seven more were read only from drawings without words. | A seal the wrong way round leaks. | Photograph and mark each part as it comes off. |
| 5 | How to tell a true zero clearance at the differential from a shim that is too thick. No turning torque or preload is given. | A shim that is too thick loads the bearings. | Honda's 2008 workshop manual for the Jazz, differential thrust clearance. If a reading is zero, try the next thinner shim and see whether a clearance appears. |
| 6 | Whether the gears are on the mainshaft when Honda proves the end play. | Little: end play depends on the hubs, collars and bearings, which are the same. | Honda's 2008 workshop manual for the Jazz, mainshaft thrust clearance adjustment. |
| 7 | Fitting depth of the oil seals and the housing bearings. | A seal that sits too deep can block an oil passage or run off its land. | Measure the depth of the old seal before you drive it out. |
| 8 | Torques for the clutch hydraulic damper, its bracket and the banjo bolt. | A leak in the clutch line. | Honda's 2008 workshop manual for the Jazz, clutch hydraulics for right-hand drive. The damper is not in the manual pages read. |
| 9 | Torque of the release fork pivot bolt and of the 10 mm mount studs. | Little if they stay in place. | Honda's 2008 workshop manual for the Jazz, clutch and engine mount sections. |
| 10 | Whether the final driven gear bolts, flywheel bolts, spring washers and snap rings may be used again. | A stretched bolt can work loose inside the gearbox. | Ask the Honda parts counter. New bolts are the safe choice. |
| 11 | 2008 part numbers for the 18 mm sealing washer, O-ring, E-ring, clips and driveshaft rings. | A wrong washer leaks. | Honda's 2008 UK parts list, transmission case, clutch release, shift lever and driveshaft pages, by VIN. |
| 12 | Lengths of the gearbox-to-engine bolts and the mount bolts. | A long bolt in a short hole breaks the casting. | Push each bolt through a card with a sketch of the holes as it comes out. |
| 13 | Wear limits for the friction dampers, synchro springs, detent springs, select spring and the bearings, and the gap of the outer 5th synchro ring against the tapered cone ring. | Wear has to be judged by eye. | Compare with a new part. Honda asks only for a check of wear and operation. |

### Parts whose direction is not known

- `gbBearingMainFront`, either face: Honda does not say whether this bearing has a direction. Look for a shield on one side only, and copy the old one.
- `gbBearingCounterIn`, either face: Honda asks for a direction on the outer bearing only and says nothing about this one.
- `gbNeedleCounter`, marked end: Honda does not say which end faces the driver.
- `gbSealInput`, open side with the spring: Honda drives it in from the gearbox side but does not state the direction. Copy the old seal.
- `gbSealShift`, open side with the spring: Honda shows where the seal goes but not its direction. Copy the old seal.

### Directions read only from a drawing

Honda gives no words for these. One agent read each drawing and a second one checked the reading. An auditor then read all seven alone and agrees, though the auditor had seen the part cards before. The 1st/2nd hub is the weakest: it rests on a few dots in one small drawing, so copy the old hub. Compare with the old part.

- `gbWasher8`: The outer edge faces the 5-R shift piece and the middle faces the bolt head. (clutchHousingView)
- `gbWasherArm`: The outer edge faces the shift arm and the middle faces the bolt head. (leverView)
- `gbHub12`: The grooves stop short of the splines on the 2nd gear side. On the 1st gear side they run right into the splines. This rests on a few dots in one small drawing, so copy the old hub. (counterBuild)
- `gbHub34`: The three stop slots are open towards 4th gear and closed towards 3rd gear. (mainBuild)
- `gbSleeve34`: The three short stop teeth are at the 4th gear end. They go in the stop slots of the hub. (mainBuild)
- `gbSealDiffR`: The open side faces into the gearbox and the closed side faces the driveshaft. (diffSeal)
- `gbSealDiffL`: The open side faces into the gearbox and the closed side faces the driveshaft. (diffSeal)

## Where sources disagree

| About | Versions | Advice | Steps |
|---|---|---|---|
| Service limit for 1st gear clearance | 0.22 mm (counterClear)<br>0.24 mm (specs) | Both are Honda pages. Work to 0.22 mm, the tighter one. | counter-measure, counter-check |
| Clutch disc limit in inches | 5.0 mm (0.24 in) (clutch)<br>5.0 mm (0.20 in) (specsClutch) | Use the millimetres: 5.0 mm is about 0.20 in. | clutch-off |
| Thread of the shift arm bolt and the 5-R shift piece bolt | 5-R shift piece bolt: 8 x 1.0 mm (forkView)<br>Shift arm bolt: 8 x 1.25 mm (leverView)<br>Both are the same part, 90029-611-010, 8 x 24 mm (catFork, catLever) | One of the two threads must be wrong for 2008. Check the bolt with a thread gauge, and never force it. | strip-forks, lever-off-shaft, lever-on-shaft, forks-together |
| Place of the 2nd gear distance collar | Fitted with the friction damper, before the needle bearing and 2nd gear (counterBuild)<br>Drawn beyond 2nd gear in the exploded view on the same page (counterBuild) | Follow the steps: the needle bearing runs on the collar, inside 2nd gear. | counter-off-12, counter-on-2 |
| Name of the oil guide plate in the transmission housing | Oil guide plate M (assembly, strip, mainShim)<br>Oil guide plate C (transHousingView) | Plate M belongs in the transmission housing, plate C in the clutch housing. | strip-guides, case-guides |
| Number of the attachment for the input seal and bearing | 07746-0010200 and 07746-0010400 in the tool list (mainSeal)<br>07749-0010200 and 07749-0010400 in the drawings (mainSeal) | Go by the size: 37 x 40 mm for the seal, 52 x 55 mm for the bearing. | seal-on-input |
| Which way the old input seal comes out | Words: from the clutch side (mainSeal)<br>Drawing KBAD02: levered up and out on the gearbox side (mainSeal) | Follow the drawing. The new seal also goes in from the gearbox side. | seal-off-clutch |
| Service limit between the shift lever and the select lever, in inches | 0.55 mm (0.022 in) (leverClear)<br>0.55 mm (0.024 in) (specs) | Use the millimetres: 0.55 mm is about 0.022 in. | lever-off-shaft |
| Grease for the release bearing and fork | 0.5 to 1.1 g in the bearing, 0.3 to 0.9 g on the spot in the inset, 0.4 to 1.0 g at the end of the fork (install)<br>0.4 to 1.0 g for the bearing and its guide, 1.0 to 1.6 g on the spot in the inset (clutch) | Both are thin films. Keep grease off the clutch disc. | clutch-release |
| Motor oil in the gearbox | Always Honda MTF (fluid)<br>SAE 10W-30 or 10W-40 motor oil, API SJ or higher, only until MTF can be had (ownersManual) | Fill with MTF after a rebuild. | fluid-fill |

## Inspection limits

"Part number" compares 2003 with 2008.

| Measured | Standard | Service limit | If outside | Part number | Source |
|---|---|---|---|---|---|
| Mainshaft end play in the closed housings | 0.11 to 0.18 mm | none given | Choose another 72 mm shim. | same | mainShim, specs |
| Shaft diameter at the outer ball bearing (A) | 25.987 to 26 mm | 25.93 mm (min) | Replace the mainshaft. | same | mainInspect, specs |
| Shaft diameter at the 4th and 5th gear distance collar (B) | 28.992 to 29.005 mm | 28.93 mm (min) | Replace the mainshaft. | same | mainInspect, specs |
| Shaft diameter at the 3rd gear needle bearing (C) | 34.984 to 35 mm | 34.93 mm (min) | Replace the mainshaft. | same | mainInspect, specs |
| Shaft diameter at the clutch-side ball bearing (D) | 25.977 to 25.99 mm | 25.92 mm (min) | Replace the mainshaft. | same | mainInspect, specs |
| Shaft diameter at the pilot bearing (E) | 14.87 to 14.89 mm | none given | Honda gives no service limit here. | same | mainInspect, specs |
| Shaft runout, held at both ends, over two turns | max 0.02 mm | 0.05 mm (max) | Replace the mainshaft. | same | mainInspect, specs |
| Clearance between 2nd and 3rd gears | 0.06 to 0.21 mm | 0.33 mm (max) | Measure the thickness of 3rd gear. | same | mainClear, specs |
| 3rd gear thickness | 27.92 to 27.97 mm | 27.85 mm (min) | Below the limit: replace 3rd gear. Within it: replace the 3rd/4th hub and sleeve. | same | mainClear, specs |
| Clearance between 4th gear and the distance collar | 0.06 to 0.19 mm | 0.31 mm (max) | Measure the collar, then 4th gear. | same | mainClear, specs |
| 4th gear thickness | 27.02 to 27.07 mm | 26.95 mm (min) | Below the limit: replace 4th gear. Within it: replace the 3rd/4th hub and sleeve. | same | mainClear, specs |
| Clearance between the distance collar and 5th gear | 0.06 to 0.19 mm | 0.31 mm (max) | Measure the collar, then 5th gear. | same | mainClear, specs |
| 5th gear thickness | 28.92 to 28.97 mm | 28.85 mm (min) | Below the limit: replace 5th gear. Within it: replace the 5th hub and sleeve. | same | mainClear, specs |
| Bore of 3rd, 4th and 5th gears | 39.009 to 39.025 mm | 39.07 mm (max) | Honda gives the figure and no instruction. Replace the worn part. | same | specs |
| Distance collar, length of each side of the flange | 24.03 to 24.06 mm | none given | Outside the standard: replace the collar. | same | mainClear, specs |
| Distance collar, overall length | 51.97 to 52.03 mm | none given | Honda gives the figure and no instruction. Replace the worn part. | same | specs |
| Distance collar, inside diameter | 29.014 to 29.024 mm | 29.06 mm (max) | Honda gives the figure and no instruction. Replace the worn part. | same | specs |
| Distance collar, outside diameter | 34.989 to 35 mm | 34.93 mm (min) | Honda gives the figure and no instruction. Replace the worn part. | same | specs |
| Collar between the 5th hub and the bearing, length | 12 to 12.05 mm | none given | Outside the standard: replace the collar. | same | mainClear, specs |
| Collar between the 5th hub and the bearing, inside diameter | 26.02 to 26.17 mm | none given | Honda gives the figure and no instruction. Replace the worn part. | same | specs |
| Shaft diameter at the ball bearings (A) | 24.98 to 24.993 mm | 24.93 mm (min) | Replace the countershaft. | same | counterInspect, specs |
| Shaft diameter at the 1st gear needle bearing (B) | 37.984 to 38 mm | 37.934 mm (min) | Replace the countershaft. | same | counterInspect, specs |
| Shaft diameter at the clutch-side needle bearing (C) | 34 to 34.015 mm | 33.95 mm (min) | Replace the countershaft. | same | counterInspect, specs |
| Shaft runout, held at both ends, over two turns | max 0.02 mm | 0.05 mm (max) | Replace the countershaft. | same | counterInspect, specs |
| Clearance between 1st gear and the countershaft | 0.03 to 0.12 mm | 0.22 mm (max) | Measure the thickness of 1st gear. | same | counterClear |
| 1st gear thickness | 26.89 to 26.94 mm | 26.86 mm (min) | Below the limit: replace 1st gear. Within it: replace the 1st/2nd hub and sleeve. | same | counterClear, specs |
| Bore of 1st gear | 43.009 to 43.025 mm | 43.07 mm (max) | Honda gives the figure and no instruction. Replace the worn part. | same | specs |
| Clearance between 2nd and 3rd gears | 0.04 to 0.12 mm | 0.24 mm (max) | Measure the collar, then 2nd gear. | same | counterClear, specs |
| 2nd gear thickness | 27.41 to 27.46 mm | 27.36 mm (min) | Below the limit: replace 2nd gear. Within it: replace the 1st/2nd hub and sleeve. | same | counterClear, specs |
| Bore of 2nd gear | 45.009 to 45.025 mm | 45.07 mm (max) | Honda gives the figure and no instruction. Replace the worn part. | same | specs |
| 2nd gear distance collar, length | 27.53 to 27.56 mm | 27.51 mm (min) | Below the limit: replace the collar. | same | counterClear, specs |
| 2nd gear distance collar, inside diameter | 34 to 34.01 mm | 34.04 mm (max) | Honda gives the figure and no instruction. Replace the worn part. | same | specs |
| 2nd gear distance collar, outside diameter | 39.989 to 40 mm | 39.93 mm (min) | Honda gives the figure and no instruction. Replace the worn part. | same | specs |
| Gap between synchro ring and gear, ring held evenly on the cone, all the way round. 1st to 4th | 0.85 to 1.1 mm | 0.4 mm (min) | Replace the ring and the gear. | same | synchroRing, specs |
| Gap between synchro ring and gear, ring held evenly on the cone, all the way round. 5th | 0.85 to 1.1 mm | 0.4 mm (min) | Replace the ring and the gear. | DIFFERENT | synchroRing, specs |
| Clearance between the 1-2 or 3-4 fork and its sleeve | 0.35 to 0.65 mm | 1 mm (max) | Measure the fork fingers. | DIFFERENT | forkClear, specs |
| Clearance between the 5th fork and its sleeve | 0.35 to 0.65 mm | 1 mm (max) | Measure the fork fingers. | DIFFERENT | forkClear, specs |
| Finger thickness, 1-2 and 3-4 forks | 7.4 to 7.6 mm | none given | Outside the standard: replace the fork. Within it: replace the sleeve with its hub. | DIFFERENT | forkClear, specs |
| Finger thickness, 5th fork | 6.7 to 6.9 mm | none given | Outside the standard: replace the fork. Within it: replace the sleeve with its hub. | same | forkClear, specs |
| Clearance between the shift arm and the forks or shift piece | 0.2 to 0.5 mm | 0.62 mm (max) | Measure the width of the shift arm. | DIFFERENT | forkClear, specs |
| Width of the shift arm finger | 12.9 to 13 mm | none given | Outside the standard: replace the shift arm. Within it: replace the fork or shift piece. | not compared | forkClear, specs |
| Bore of the shift arm | 13.973 to 14 mm | none given | Honda gives the figure and no instruction. Replace the worn part. | not compared | specs |
| Clearance between the shift shaft and the shift arm | 0.013 to 0.07 mm | 0.1 mm (max) | Honda gives the figure and no instruction. Replace the worn part. | not compared | specs |
| Clearance between the shift lever and the select lever | 0.05 to 0.35 mm | 0.55 mm (max) | Measure the groove of the shift lever. | not compared | leverClear, specs |
| Groove in the shift lever | 13 to 13.15 mm | none given | Outside the standard: replace the shift lever. Within it: replace the select lever. | not compared | leverClear, specs |
| Finger width of the select lever | 12.8 to 12.95 mm | none given | Honda gives the figure and no instruction. Replace the worn part. | not compared | specs |
| Clearance between the reverse fork and the idler gear | 1.3 to 1.9 mm | 2.5 mm (max) | Measure the width of the reverse fork claw. | same | reverseFork, specs |
| Width of the reverse fork claw | 13.5 to 13.8 mm | none given | Outside the standard: replace the fork. Within it: replace the idler gear. | same | reverseFork, specs |
| Bore of the reverse idler gear | 15.016 to 15.043 mm | 15.08 mm (max) | Honda gives the figure and no instruction. Replace the worn part. | not compared | specs |
| Clearance between the idler gear and its shaft | 0.032 to 0.077 mm | 0.14 mm (max) | Honda gives the figure and no instruction. Replace the worn part. | not compared | specs |
| Clearance between the 72 mm shim and the bearing in the closed housings | 0 to 0.1 mm | none given | Choose another 72 mm shim and measure again. | same | diffShim, specs |
| Backlash of both pinions, with both driveshafts fitted | 0.05 to 0.15 mm | none given | Replace the differential carrier. | DIFFERENT | backlash, specs |
| Clearance between the carrier and the pinion shaft | 0.023 to 0.057 mm | 0.1 mm (max) | Honda gives the figure and no instruction. Replace the worn part. | DIFFERENT | specs |
| Bore of the carrier for the pinion shaft | 18.01 to 18.028 mm | none given | Honda gives the figure and no instruction. Replace the worn part. | DIFFERENT | specs |
| Bore of the carrier for the driveshaft | 26.025 to 26.045 mm | none given | Honda gives the figure and no instruction. Replace the worn part. | DIFFERENT | specs |
| Bore of the pinions | 18.042 to 18.066 mm | none given | Honda gives the figure and no instruction. Replace the worn part. | DIFFERENT | specs |
| Clearance between the pinions and their shaft | 0.055 to 0.095 mm | 0.15 mm (max) | Honda gives the figure and no instruction. Replace the worn part. | DIFFERENT | specs |
| Height difference of the diaphragm spring fingers | max 0.8 mm | 1 mm (max) | Replace the pressure plate. | not compared | clutch, specsClutch |
| Warpage of the pressure plate | max 0.03 mm | 0.15 mm (max) | Replace the pressure plate. | not compared | clutch, specsClutch |
| Clutch disc thickness | 7.25 to 7.95 mm | 5 mm (min) | Replace the disc. | not compared | clutch, specsClutch |
| Depth of the rivets below the lining, both sides | 1.1 to 1.6 mm | 0.2 mm (min) | Replace the disc. | not compared | clutch, specsClutch |
| Runout of the flywheel face over two turns, engine in place | max 0.05 mm | 0.15 mm (max) | Replace the flywheel. Honda advises against resurfacing it. | not compared | clutch, specsClutch |

## Torques

| Fastener | Thread | Count | Torque | Notes | Part number | Source |
|---|---|---|---|---|---|---|
| Drain plug | not read | 1 | 39 N·m | New 14 mm washer. | not compared | transHousingView, fluid, catCase |
| Filler plug | not read | 1 | 44 N·m | New 20 mm washer. | not compared | transHousingView, fluid, catCase |
| 8 mm flange bolts, housing joint | 8 x 1.25 mm | 14 | 27 N·m | Finger-tight first, then in several steps in Honda's numbered crisscross order, 1 to 14, in drawing LDAD10. Bolts 5 and 9 also hold the transmission hanger. | not compared | assembly, transHousingView |
| 32 mm sealing screw | not read | 1 | 25 N·m | Liquid gasket 08C70-K0234M on the thread. | not compared | assembly, transHousingView |
| Set screws, detent springs | not read | 2 | 22 N·m | New 12 mm washers. | same | transHousingView |
| Reversing light switch | not read | 1 | 29 N·m | New 18 mm washer. The switch has a new part number from gearbox no. 4007452. | DIFFERENT | transHousingView, reverseSwitch, catCase |
| 6 mm flange bolts, shift arm cover | 6 x 1.0 mm | 4 | 12 N·m |  | not compared | transHousingView, assembly |
| 6 mm special bolts, reverse shift fork | 6 x 1.0 mm | 2 | 15 N·m |  | not compared | clutchHousingView, assembly |
| 6 mm special bolts, reverse lock cam | 6 x 1.0 mm | 2 | 15 N·m |  | not compared | clutchHousingView, assembly |
| 8 mm special bolt, 5-R shift piece | 8 x 1.0 mm | 1 | 31 N·m |  | not compared | forkView, assembly, catFork |
| Shift arm bolt | 8 x 1.25 mm | 1 | 3.2 kgf·m | This drawing leaves out the N·m. On the 5-R shift piece bolt, which has the same part number in 2008, Honda prints 3.2 kgf·m as 31 N·m. | not compared | leverView, catLever |
| 6 mm bolt, select lever roller | 6 x 1.0 mm | 1 | 9.8 N·m |  | not compared | leverView |
| 6 mm flange bolt, speed sensor | not read | 1 | 9.8 N·m |  | not compared | clutchHousingView |
| 6 mm flange bolt, breather tube bracket | 6 x 1.0 mm | 1 | 12 N·m | Printed for "starter cable bracket B", which seems to be the same bracket. | not compared | clutchHousingView, catClutchCase |
| 22 mm locknut, countershaft | 22 mm, left-hand | 1 | 108 N·m | LEFT-HAND THREAD. Tighten to 108 N·m, loosen, then tighten to 108 N·m again. Stake the tab into the groove of the shaft. Use new. The nut has a new part number from gearbox no. 4009203. | DIFFERENT | counterBuild, catCounter |
| Final driven gear bolts | 10 x 1.0 mm | 10 | 101 N·m | LEFT-HAND THREAD. Crisscross, in several steps. | same | finalGear |
| 8 mm flange bolts, shift cable bracket | 8 x 1.25 mm | 3 | 27 N·m |  | not compared | install, catClutchCase |
| 6 mm bolts, clutch cover plate | 6 x 1.0 mm | 3 | 12 N·m |  | not compared | install |
| Release fork bolt | not read | 1 | UNKNOWN | Leave it in place unless it is loose or worn. For the figure, look in the clutch housing or clutch section of Honda's 2008 workshop manual. | - | clutch |
| Slave cylinder mounting bolts | 8 x 1.25 mm | 2 | 22 N·m |  | not compared | slave, install, catHydraulics |
| Bleeder screw | not read | 1 | 8 N·m | Do not go over it. | not compared | slave, slaveView |
| 6 mm bolt, clutch hose clip | 6 x 1.0 mm | 1 | 9.8 N·m |  | not compared | install |
| Bolts, clutch hydraulic damper and bracket | not read | not read | UNKNOWN | Honda's 2008 workshop manual, clutch hydraulics for right-hand drive. | - | catHydraulics |
| Banjo bolt, clutch hose | not read | not read | UNKNOWN | Two sealing washers. Honda's 2008 workshop manual, clutch hydraulics for right-hand drive. | - | catHydraulics |
| Flywheel bolts | 12 x 1.0 mm | 6 | 118 N·m | Finger-tight, then crisscross in several steps. | not compared | clutch, catClutch |
| Pressure plate bolts | not read | 6 | 25 N·m | Finger-tight, then in several steps in Honda's numbered crisscross order, 1 to 6, in drawing KBAD16. | not compared | clutch |
| Transmission mounting bolts | 12 x 1.25 mm | 6 | 64 N·m |  | not compared | install |
| Air cleaner stay bolts | 8 x 1.25 mm | 2 | 22 N·m |  | not compared | install |
| Front transmission mount bolts | 10 x 1.25 mm | 5 | 39 N·m |  | not compared | install |
| Rear mount bracket bolts, into the gearbox | 10 x 1.25 mm | 3 | 44 N·m |  | not compared | install |
| Rear mount bolt, through the bracket | 12 x 1.25 mm | 1 | 59 N·m |  | not compared | install |
| Front subframe bolts | 14 x 1.5 mm | 4 | 93 N·m | Use new. | not compared | install |
| Rear mount to subframe bolts | 10 x 1.25 mm | 3 | 44 N·m |  | not compared | install |
| Steering rack bracket and subframe stay, long bolts | 10 x 1.25 mm | not read | 39 N·m |  | not compared | install |
| Steering rack bracket and subframe stay, short bolts | 10 x 1.25 mm | not read | 49 N·m |  | not compared | install |
| Steering rack clamp bolts | 10 x 1.25 mm | 2 | 44 N·m |  | not compared | install |
| Top gearbox mount, nuts on the studs | 10 x 1.25 mm | 2 | 39 N·m |  | not compared | install |
| Top gearbox mount, long bolt through the rubber | 10 x 1.25 mm | 1 | 44 N·m |  | not compared | install |
| Top gearbox mount bolt, short | 10 x 1.25 mm | 1 | 39 N·m |  | not compared | install |
| 10 mm studs, top mount | not read | 2 | UNKNOWN | Leave them in place. If one comes out with its nut, look in the engine mount section of Honda's 2008 workshop manual. | - | catCase |
| Battery tray bolts | 8 x 1.25 mm | 3 | 22 N·m |  | not compared | install |
| Ground cable bolt | 6 x 1.0 mm | 1 | 9.8 N·m |  | not compared | install |
| 6 mm bolts, driveshaft heat cover | 6 x 1.0 mm | 3 | 9.8 N·m | In the order 1, 2, 3 of drawing KCAD12: the two upper ones, then the lower one. | not compared | shaftInstall, install, catShaft |
| Lower arm ball joint castle nut | 12 x 1.25 mm | 2 | 49 to 59 N·m | Tighten to the lower figure, then only as far as the next pin hole. Never loosen it to line up. New lock pin. | not compared | shaftInstall, install |
| Track rod ball joint nut | 10 x 1.25 mm | 2 | 43 N·m | New cotter pin. | not compared | install |
| Stabilizer link nut | 10 x 1.25 mm | 2 | 29 N·m | Hold the pin with a 5 mm Allen key. | not compared | install |
| Spindle nut | 22 x 1.5 mm | 2 | 181 N·m | Stake the shoulder of the nut against the driveshaft. Use new. | not compared | shaftInstall, install |
| Wheel nuts | not read | not read | 108 N·m |  | not compared | shaftInstall |
| Gear lever housing bolts | 8 x 1.25 mm | 4 | 22 N·m |  | not compared | cables, catCables |
| 6 mm nuts, cable grommet bracket | 6 x 1.0 mm | 2 | 9.8 N·m |  | not compared | cables |
| Clutch master cylinder nuts | 8 x 1.25 mm | 2 | 13 N·m |  | not compared | master |
| Clutch push rod locknut | not read | 1 | 18 N·m |  | not compared | clutchPedal |
| Clutch pedal adjusting bolt locknut | not read | 1 | 9.8 N·m |  | not compared | clutchPedal |

## Shims

- Mainshaft: distance 1 + distance 2 - (0.75 + 0.11) gives the thickest shim, and - (0.75 + 0.18) the thinnest. Take the middle. Honda lists 41 shims, 0.60 to 1.80 mm. Its example, 2.41 + 0.22, gives 1.70 to 1.77 mm and the 1.74 mm shim, 23969-P21-000. The function returns the same.
- Differential: a clearance of 0 to 0.1 mm, not a preload. Honda lists 17 shims, 1.00 to 1.80 mm, and gives no formula, so the function offers the shims that plain arithmetic allows and the owner measures again.

## Other figures used in the steps

| Step | Figure | Value | Source |
|---|---|---|---|
| Measure and choose the shim | Fitted height of the 36 mm spring washer | 0.75 mm | mainShim |
| Prove the mainshaft end play | Most the holder bolt may turn after the gauge stops | max 60 deg | mainShim |
| Liquid gasket and dowels | Longest wait before closing | max 5 min | assembly |
| Lower the housing on | Gap between the ends of the snap ring when seated | 4.6 to 8.3 mm | assembly |
| Pilot bearing | Depth of the pilot bearing below the face | 1.8 to 2.2 mm | clutch |
| Release bearing and fork | Grease, end of the fork marked in drawing KCAD01 | 0.4 to 1 g | install |
| Release bearing and fork | Grease, bore of the release bearing | 0.5 to 1.1 g | install |
| Release bearing and fork | Grease, hatched spot on the fork in the inset of KCAD01 | 0.3 to 0.9 g | install |
| Inner joint on | Grease, inner joint | 100 to 110 g | shaftBuild |
| Inner joint on | Mark on the band, from its clip | 10 to 14 mm | shaftBuild |
| Inner joint on | Tail of the band left beyond the clip | 5 to 10 mm | shaftBuild |
| Outer joint on | Grease, outer joint | 95 to 105 g | shaftBuild |
| Set the length and close the boots | Length of the left shaft | 501 to 506 mm | shaftBuild |
| Set the length and close the boots | Length of the right shaft | 787 to 792 mm | shaftBuild |
| Set the length and close the boots | Position of the damper on the right shaft | 516 to 520 mm | shaftBuild |
| Set the length and close the boots | Closed ear of the band, gap at its foot | max 3 mm | shaftBuild |
| Set the length and close the boots | Closed ear of the band, height | max 6 mm | shaftBuild |
| Fill the gearbox | Fluid after an overhaul | 1.6 L | fluid, specs |
| Fill the gearbox | Fluid at a normal change | 1.5 L | fluid, specs |
| Fill the gearbox | Shortest wait after closing the housings | min 20 min | assembly |
| Clutch pedal | Pedal height from the floor, right-hand drive | 150 mm | clutchPedal, specsClutch |
| Clutch pedal | Pedal stroke | 130 to 140 mm | clutchPedal, specsClutch |
| Clutch pedal | Free play | 6 to 20 mm | clutchPedal, specsClutch |
| Clutch pedal | Least height where the clutch frees, right-hand drive | min 61 mm | clutchPedal, specsClutch |

## Parts to replace

| Part | 2008 number | Count | Why | Note |
|---|---|---|---|---|
| Input shaft oil seal, 26 x 40 x 7 mm | 91216-PHR-003 | 1 | Honda says replace |  |
| Differential oil seal, clutch housing, 35 x 58 x 8 mm | 91206-PHR-003 | 1 | Honda says replace |  |
| Differential oil seal, transmission housing, 35 x 56 x 8 mm | 91205-PL3-A01 | 1 | Honda says replace | The 2008 list gives two numbers, 91205-PL3-A01 and -A02. |
| Shift shaft oil seal, 18 x 30 x 7 mm | 91215-PHR-003 | 1 | Honda says replace |  |
| Select lever dust seal, 16 x 23 x 5 mm | 91209-PE9-005 | 1 | Honda says replace | The 2008 list gives two numbers, 91209-PE9-003 and -005. |
| 22 mm locknut, countershaft, left-hand | 90201-PB6-020 | 1 | Honda says replace | The 2008 list gives this number from gearbox no. 4009203, and 90201-PB6-010 up to 4009202. |
| 14 mm washer, drain plug | 94109-14000 | 1 | Honda says replace | In the 2008 UK list as the washer of the engine oil drain plug, view 85270, no. 18. |
| 20 mm washer, filler plug | 94109-20000 | 1 | Honda says replace | Honda's standard number for a 20 mm washer. The 2008 UK list prints the size, M-2. |
| 12 mm washers, set screws | 94109-12000 | 2 | Honda says replace | Honda's standard number for a 12 mm washer. The 2008 UK list prints the size, M-2. |
| 18 mm washer, reversing light switch | not read | 1 | Honda says replace | The 2008 UK number was not read. Ask for it by VIN. Number for the 2007 US 1.5, to ask about only: 90401-P8A-A00. |
| O-ring, speed sensor | not read | 1 | Honda says replace | The 2008 UK number was not read. Ask for it by VIN. Number for the 2007 US 1.5, to ask about only: 78419-S2R-003. |
| E-ring, speed sensor gear | not read | 1 | Honda says replace | The 2008 UK number was not read. Ask for it by VIN. Number for the 2007 US 1.5, to ask about only: 78417-S2R-003. |
| Cotter pins, gear cables at the gearbox, 2.0 x 18 mm | 94201-20180 | 2 | Honda says replace | Number from the 2008 UK list, view 85256, no. 37. A third is at the gear lever. |
| Shift cable clips, at the gearbox | not read | 2 | Honda says replace | A third is at the gear lever. The 2008 UK number was not read. Ask for it by VIN. |
| Slave cylinder piston cup | not read | 1 | Honda says replace | Only if the cylinder is taken apart. The number was not read. |
| O-ring, clutch line at the slave cylinder | not read | 1 | Honda says replace | Only if the line is opened. The number was not read. |
| Roll pins, clutch line at the slave cylinder | not read | 2 | Honda says replace | Only if the line is opened. The number was not read. |
| Set ring, inner driveshaft joint, 26 x 1.8 mm | not read | not read | Honda says replace | Honda names only the left shaft on refitting. Look at the right one for a ring. The number was not read. |
| Stop rings, outer driveshaft joints | not read | 2 | Honda says replace | Only if an outer joint comes off. The number was not read. |
| Driveshaft boot bands | not read | not read | Honda says replace | Only if a boot comes off. The number was not read. |
| Spindle nuts, 22 mm | not read | 2 | Honda says replace | The 2008 UK number was not read. Ask for it by VIN. |
| Front subframe bolts, 14 x 1.5 mm | not read | 4 | Honda says replace | The 2008 UK number was not read. Ask for it by VIN. |
| Cotter pins and lock pins, track rods and lower arms | not read | not read | Honda says replace | The 2008 UK number was not read. Ask for it by VIN. |
| Mainshaft ball bearing, clutch side, 26 x 52 x 15 mm | 91002-PHR-003 | 1 | by measurement or wear | A Honda UK bulletin, as quoted by a review site, has all seven bearings replaced when a shaft bearing is noisy. |
| Mainshaft ball bearing, outer end, 26 x 72 x 15.5 mm | 91004-PLW-A01 | 1 | by measurement or wear |  |
| Countershaft needle bearing, 34 x 59 x 20 mm | 91101-PHR-003 | 1 | by measurement or wear |  |
| Countershaft ball bearing, inner, 6205 special | 91006-PHR-003 | 1 | by measurement or wear |  |
| Countershaft ball bearing, outer, 25 x 52 x 14/15 mm | 91003-P21-003 | 1 | by measurement or wear |  |
| Carrier bearing, clutch side, sealed 6207 | 91005-PHR-003 | 1 | by measurement or wear | The same bearing is used on both sides. The 2003 car had 91005-PL0-008. |
| Carrier bearing, transmission side, sealed 6207 | 91005-PHR-003 | 1 | by measurement or wear | The same bearing is used on both sides. The 2003 car had 91005-PL0-008. |
| 3rd/4th synchro set | not read | 1 | by measurement or wear | Sleeve and hub are always replaced as a set. The catalogue lists a set that starts 23623-; the full number was not read. |
| 5th synchro set | 23626-REM-305 | 1 | by measurement or wear | Sleeve and hub are always replaced as a set. The 2003 car had 23626-PLW-305. |
| 1st/2nd synchro set | not read | 1 | by measurement or wear | Sleeve and hub are always replaced as a set. The catalogue lists a set that starts 23521-; the full number was not read. |
| Reverse shift holder (reverse shift fork) | 24230-PWL-010 | 1 | by measurement or wear |  |
| Pilot bearing | 91006-PWA-008 | 1 | by measurement or wear |  |
| Release bearing | 22810-PLW-005 | 1 | by measurement or wear | Also listed as 22810-RPF-003. |
| Clutch disc | 22200-PWA-005 | 1 | by measurement or wear |  |

## Known faults

| Fault | Sign | What is reported | Confidence |
|---|---|---|---|
| Worn shaft bearings | Constant whirring or rattling at idle in neutral, and whenever the clutch pedal is up. It stops when the pedal is pressed. | Honda UK bulletin SJ-04-008-03 of December 2009, as quoted, has all seven bearings replaced. It covers 2003 to 2008 cars. One owner of a 2008 1.4 i-DSI did the job at about 40,000 miles and found the noise came from the bearings at both ends of the mainshaft. | good |
| Sticking reverse shift holder | Clicking in 2nd gear on left turns only. | A forum post quotes the cause as a dirty, partly seized detent ball in the holder: the idler gear does not return and touches reverse gear. The same owner cured it with a new holder. | one source |
| Hard to select 2nd gear when cold | 2nd gear is hard to engage until the gearbox is warm. | Two owners report it and no source gives the cause. Check the 2nd gear synchro ring gap and the fluid. | weak |
| Noisy differential bearings | Slight whine under hard acceleration in 3rd. | A dealer named these bearings on one 2005 car and replaced the whole set. | one source |

## Order of work

135 steps. 111 follow Honda's order. The place of the other 24 was worked out from what sits on what, and each says why.

- Raise the car: Honda's gearbox pages do not mention lifting. The driveshaft page starts with it.
- Front wheels off: Follows from lifting the car.
- Look at the old fluid: Honda's gearbox removal page does not say when to drain. Its driveshaft page drains before the shafts are pulled.
- Shift lever out of its cover: Honda gives an exploded view and no steps.
- Select lever and seals: Honda gives an exploded view and no steps.
- Speed sensor gear: Honda gives an exploded view and no steps.
- Measure before you press anything: Honda puts this on its own page. It has to come before the shaft is pressed apart.
- Measure before you press anything: Honda puts this on its own page. It has to come before the shaft is pressed apart.
- 2nd gear, hub and 1st gear: Honda's strip-down page stops at 3rd gear. This is its assembly order in reverse.
- Clean everything: Honda says this at the start of assembly. Clean parts are also needed for measuring.
- Check the play again: Honda does not ask for this again here. It uses the same limits to prove the build.
- Trial shaft for the shim: Honda puts this on its own page. It needs a bare shaft, so it comes before the mainshaft is built.
- Measure and choose the shim: Follows the trial fit.
- Take the trial shaft apart again: Honda leaves this out. The gears cannot go on until the hubs are off.
- Check the play again: Honda does not ask for this again here. It uses the same limits to prove the build.
- Trial fit of the differential: Honda puts this on its own page. The housings are still empty at this point.
- Measure the side clearance: Follows the trial fit.
- New seals and the select lever: Honda gives an exploded view and no steps.
- Shift lever, spring and shift arm: Honda gives an exploded view and no steps.
- Speed sensor gear: Honda gives an exploded view and no steps.
- Prove the mainshaft end play: Honda puts this on its own page, names only the mainshaft and does not say whether its gears are on. It fits here, before the countershaft and its snap ring get in the way.
- Bench check: Added here because a fault is easier to correct before the gearbox goes back.
- Slave cylinder overhaul: Honda gives an exploded view and no steps.
- Wheels on and car down: Honda's driveshaft page fits the wheels after the spindle nuts. Here the hoist comes off the engine first.

## Pages to open by hand

- Cox Motor Parts refused an automated request (403). Its listing for the seven-bearing kit 91002-PMW-305 needs a look in a browser: https://www.coxmotorparts.co.uk/
- Honda's own service information site for 2008 manuals needs an account. A dealer can print the pages.

## Sources

| Key | Title | Page | Covers | Address |
|---|---|---|---|---|
| removal | Honda workshop manual: Manual Transmission Removal | SAA2E01E34150100000KAAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150100000KAAT00.HTML |
| install | Honda workshop manual: Manual Transmission Installation | SAA2E01E34150100000KCAT00, drawings KCAD01 to KCAD20 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150100000KCAT00.HTML |
| strip | Honda workshop manual: Manual Transmission Disassembly | SAA2E01E34150100000LCAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150100000LCAT00.HTML |
| clutchHousingView | Honda workshop manual: Exploded View, Clutch Housing | SAA2E01E34150100000LCAT00, drawing LCAD01 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150100000LCAT00.HTML |
| transHousingView | Honda workshop manual: Exploded View, Transmission Housing | SAA2E01E34150100000LCAT00, drawing LCAD02 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150100000LCAT00.HTML |
| assembly | Honda workshop manual: Manual Transmission Reassembly | SAA2E01E34150100000LDAT00, drawings LDAD01 to LDAD12 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150100000LDAT00.HTML |
| counterStrip | Honda workshop manual: Countershaft Disassembly | SAA2E01E34150200000LCAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150200000LCAT00.HTML |
| counterBuild | Honda workshop manual: Countershaft Reassembly | SAA2E01E34150200000LDAT00, drawings LDAD01 to LDAD12 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150200000LDAT00.HTML |
| counterInspect | Honda workshop manual: Countershaft Inspection | SAA2E01E34150200000MAAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150200000MAAT00.HTML |
| counterClear | Honda workshop manual: Countershaft Assembly Clearance Inspection | SAA2E01E34150200000MAAT10 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150200000MAAT10.HTML |
| counterBearing | Honda workshop manual: Countershaft Bearing Replacement | SAA2E01E34150217421KBAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150217421KBAT00.HTML |
| mainStrip | Honda workshop manual: Mainshaft Disassembly | SAA2E01E34150400000LCAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150400000LCAT00.HTML |
| mainBuild | Honda workshop manual: Mainshaft Reassembly | SAA2E01E34150400000LDAT00, drawings LDAD01 to LDAD04 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150400000LDAT00.HTML |
| mainInspect | Honda workshop manual: Mainshaft Inspection | SAA2E01E34150400000MAAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150400000MAAT00.HTML |
| mainClear | Honda workshop manual: Mainshaft Assembly Clearance Inspection | SAA2E01E34150400000MAAT10 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150400000MAAT10.HTML |
| mainShim | Honda workshop manual: Mainshaft Thrust Clearance Adjustment | SAA2E01E34150400000MBAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150400000MBAT00.HTML |
| mainSeal | Honda workshop manual: Mainshaft Bearing and Oil Seal Replacement | SAA2E01E34150439501KBAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150439501KBAT00.HTML |
| reverseFork | Honda workshop manual: Reverse Shift Fork Clearance Inspection | SAA2E01E34150339111MAAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150339111MAAT00.HTML |
| leverClear | Honda workshop manual: Shift Lever Clearance Inspection | SAA2E01E34150339122MAAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150339122MAAT00.HTML |
| leverView | Honda workshop manual: Change Lever Assembly Disassembly/Reassembly | SAA2E01E34150339122MFAT00, drawing MFAD01 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150339122MFAT00.HTML |
| cables | Honda workshop manual: Gearshift Mechanism Replacement | SAA2E01E34150339122KBAT00, drawing KBAD01 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150339122KBAT00.HTML |
| forkClear | Honda workshop manual: Shift Forks Clearance Inspection | SAA2E01E34150354901MAAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150354901MAAT00.HTML |
| forkView | Honda workshop manual: Shift Forks Disassembly/Reassembly | SAA2E01E34150354901MFAT00, drawing MFAD01 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150354901MFAT00.HTML |
| diffView | Honda workshop manual: Differential Component Location Index | SAA2E01E34150700000DAAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150700000DAAT00.HTML |
| diffBearing | Honda workshop manual: Differential Carrier Bearings/Speedometer Drive Gear Replacement | SAA2E01E34150719612KBAT10 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150719612KBAT10.HTML |
| diffSeal | Honda workshop manual: Differential Oil Seal Replacement | SAA2E01E34150719632KBAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150719632KBAT00.HTML |
| backlash | Honda workshop manual: Backlash Inspection | SAA2E01E34150719642MAAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150719642MAAT00.HTML |
| finalGear | Honda workshop manual: Differential Final Driven Gear/Carrier Replacement | SAA2E01E34150727002KBAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34150727002KBAT00.HTML |
| diffShim | Honda workshop manual: Differential Thrust Clearance Adjustment (L12A/L13A 5MT) | SAA2E91E34150700000MBAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/91/SAA2E91E34150700000MBAT00.HTML |
| synchroRing | Honda workshop manual: Synchro Ring and Gear Inspection | SAA2E01E34171157322MAAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34171157322MAAT00.HTML |
| synchroSleeve | Honda workshop manual: Synchro Sleeve and Hub Inspection and Reassembly | SAA2E01E34171157331MGAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34171157331MGAT00.HTML |
| fluid | Honda workshop manual: MTF Inspection and Replacement | SAA2E01E34100041701MDAT00, drawing MDAD01 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34100041701MDAT00.HTML |
| reverseSwitch | Honda workshop manual: Back-Up Light Switch Test | SAA2E01E34100014001FEAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34100014001FEAT00.HTML |
| clutch | Honda workshop manual: Clutch Replacement | SAA2E01E34116300000KBAT00, drawings KBAD01 to KBAD19 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34116300000KBAT00.HTML |
| clutchPedal | Honda workshop manual: Clutch Pedal Adjustment | SAA2E01E34116317041MBAT30 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34116317041MBAT30.HTML |
| slave | Honda workshop manual: Clutch Slave Cylinder Replacement | SAA2E01E34116317081KBAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34116317081KBAT00.HTML |
| slaveView | Honda workshop manual: Clutch Slave Cylinder Overhaul | SAA2E01E34116317081LAAT00, drawing LAAD01 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34116317081LAAT00.HTML |
| master | Honda workshop manual: Clutch Master Cylinder Removal | SAA2E01E34116317031KBAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/01/SAA2E01E34116317031KBAT00.HTML |
| lift | Honda workshop manual: Lift and Support Points | SAA2E000000000K0041BAAT00, drawings BAAD12 and BAAD13 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/00/SAA2E000000000K0041BAAT00.HTML |
| shaftRemove | Honda workshop manual: Driveshafts Removal | SAA2E00E16226600000KAAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/00/SAA2E00E16226600000KAAT00.HTML |
| shaftInstall | Honda workshop manual: Driveshafts Installation | SAA2E00E16226600000KCAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/00/SAA2E00E16226600000KCAT00.HTML |
| shaftInspect | Honda workshop manual: Driveshaft Inspection | SAA2E00E16226600000MAAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/00/SAA2E00E16226600000MAAT00.HTML |
| shaftStrip | Honda workshop manual: Driveshafts Disassembly (L12A/L13A) | SAA2E2CE16226600000LCAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/2C/SAA2E2CE16226600000LCAT00.HTML |
| shaftBuild | Honda workshop manual: Driveshafts Reassembly | SAA2EKFE16226600000LDAT00 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/KF/SAA2EKFE16226600000LDAT00.HTML |
| specs | Honda workshop manual: Standards and Service Limits 2, Manual Transmission and Differential | SAA2E00000000000000NDAT02 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/00/SAA2E00000000000000NDAT02.HTML |
| specsClutch | Honda workshop manual: Standards and Service Limits 1, Clutch | SAA2E00000000000000NDAT01 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/00/SAA2E00000000000000NDAT01.HTML |
| schedule | Honda workshop manual: Maintenance Schedule for Normal Conditions, European Model | SAA2EAJ000000000000JBAT01 | Honda workshop manual, as shown at hondafitjazz.com (a third-party copy that its owner calls "Service Manual for 2002 - 2008 Jazz", put up in May 2006). Cars from 2002 with the 5-speed manual, L12A and L13A engines. The pages do not name SWLM or the 2008 model year. | http://www.hondafitjazz.com/manual/A00/HTML/AJ/SAA2EAJ000000000000JBAT01.HTML |
| catClutchCase | Honda parts catalogue: M-1 Clutch case | M-1, drawing SAHEM0100 | Honda parts catalogue 17SAA801, 2008 Jazz, Great Britain, 1.4 SE, 5-speed manual. Read as noted in research/docs-gearbox.md, and its drawing seen; the catalogue page itself was not opened again for this file. | no address: see research/docs-gearbox.md |
| catCase | Honda parts catalogue: M-2 Transmission case | M-2, drawing SAHEM0200 | Honda parts catalogue 17SAA801, 2008 Jazz, Great Britain, 1.4 SE, 5-speed manual. Read as noted in research/docs-gearbox.md, and its drawing seen; the catalogue page itself was not opened again for this file. | no address: see research/docs-gearbox.md |
| catRelease | Honda parts catalogue: M-3 Clutch release | M-3, drawing SAHEM0300 | Honda parts catalogue 17SAA801, 2008 Jazz, Great Britain, 1.4 SE, 5-speed manual. Read as noted in research/docs-gearbox.md, and its drawing seen; the catalogue page itself was not opened again for this file. | no address: see research/docs-gearbox.md |
| catMain | Honda parts catalogue: M-4 Mainshaft | M-4, drawing SAHEM0400 | Honda parts catalogue 17SAA801, 2008 Jazz, Great Britain, 1.4 SE, 5-speed manual. Read as noted in research/docs-gearbox.md, and its drawing seen; the catalogue page itself was not opened again for this file. | no address: see research/docs-gearbox.md |
| catCounter | Honda parts catalogue: M-5 Countershaft | M-5, drawing SAHEM0500 | Honda parts catalogue 17SAA801, 2008 Jazz, Great Britain, 1.4 SE, 5-speed manual. Read as noted in research/docs-gearbox.md, and its drawing seen; the catalogue page itself was not opened again for this file. | no address: see research/docs-gearbox.md |
| catLever | Honda parts catalogue: M-6 Shift lever and shift arm | M-6, drawing SAHEM0600 | Honda parts catalogue 17SAA801, 2008 Jazz, Great Britain, 1.4 SE, 5-speed manual. Read as noted in research/docs-gearbox.md, and its drawing seen; the catalogue page itself was not opened again for this file. | no address: see research/docs-gearbox.md |
| catFork | Honda parts catalogue: M-7 Shift fork | M-7, drawing SAHEM0700 | Honda parts catalogue 17SAA801, 2008 Jazz, Great Britain, 1.4 SE, 5-speed manual. Read as noted in research/docs-gearbox.md, and its drawing seen; the catalogue page itself was not opened again for this file. | no address: see research/docs-gearbox.md |
| catDiff | Honda parts catalogue: M-8 Differential | M-8, drawing SAHEM0800 | Honda parts catalogue 17SAA801, 2008 Jazz, Great Britain, 1.4 SE, 5-speed manual. Read as noted in research/docs-gearbox.md, and its drawing seen; the catalogue page itself was not opened again for this file. | no address: see research/docs-gearbox.md |
| catClutch | Honda parts catalogue: E-18 Clutch and flywheel | E-18, drawing SAHEE1800 | Honda parts catalogue 17SAA801, 2008 Jazz, Great Britain, 1.4 SE, 5-speed manual. Read as noted in research/docs-gearbox.md, and its drawing seen; the catalogue page itself was not opened again for this file. | no address: see research/docs-gearbox.md |
| catShaft | Honda parts catalogue: B-21 Front driveshaft | B-21, drawing SAHEB2100 | Honda parts catalogue 17SAA801, 2008 Jazz, Great Britain, 1.4 SE, 5-speed manual. Read as noted in research/docs-gearbox.md, and its drawing seen; the catalogue page itself was not opened again for this file. | no address: see research/docs-gearbox.md |
| catCables | Honda parts catalogue: B-34 Shift lever | B-34, drawing SAHEB3400 | Honda parts catalogue 17SAA801, 2008 Jazz, Great Britain, 1.4 SE, 5-speed manual. Read as noted in research/docs-gearbox.md, and its drawing seen; the catalogue page itself was not opened again for this file. | no address: see research/docs-gearbox.md |
| catHydraulics | Honda parts catalogue: B-23-21 Clutch master cylinder, right-hand drive | B-23-21, drawing SAHEB2321 | Honda parts catalogue 17SAA801, 2008 Jazz, Great Britain, 1.4 SE, 5-speed manual. Read as noted in research/docs-gearbox.md, and its drawing seen; the catalogue page itself was not opened again for this file. | no address: see research/docs-gearbox.md |
| ownersManual | Honda Jazz owner's manual, Manual Transmission Fluid | page 302 of the copy at manualslib.com | Honda Jazz. The page names no year or engine. | https://manualslib.com/manual/811004/Honda-Jazz.html?page=302 |
| clubJazz | Club Jazz forum, topic 97: noisy manual gearbox and shaft bearings | replies 1, 2, 37, 41, 42 and 59 | UK owners, Jazz 2002 to 2008. Reply 59 is a 2008 1.4 i-DSI. | https://clubjazz.org/forum/index.php?topic=97.0 |
| faultList | Australian Car Reviews: Honda GD1/GD3 Jazz recalls and faults | Whirring/rattling noise from manual transmission | Quotes Honda UK bulletin SJ-04-008-03, December 2009: GD1, GD5, GE2 and GE3 Jazz, 2003 to 2008. The bulletin itself was not found. | https://www.australiancar.reviews/recalls-faults-honda-gd1-gd3-jazz-2002-08/ |
