# Part numbers and torques on the cards

State, 31 Dec 2026. Each backup is all of `src` as it was just before that copy, with the changed files in `files.txt` beside it, in the scratchpad folder `shot-numbers/`.

| Portion | What | Live since | Backup |
|---|---|---|---|
| 1 | Part numbers and torques on cards and marks | 19:45:33 | `backup-194533` |
| 2 and 3 | Other makes, "Also fits", tool sizes, US figures, shim lists, service data, more numbers and torques | 20:26:06 | `backup-202606` |
| 4 | Numbers and tools of the marks that came at 20:43; tyre pressure search opens the list | 20:57:12 | `backup-205712` |
| 5 | Numbers for 12 more cards, wheel nut, two torques; "Ask a Honda dealer with your VIN" on cards searched without a result | 21:21:14 | `backup-212114` |
| 6 | Clutch cover, one row in `numbers.ts` | 22:04:00 | `backup-220400` |
| 7 | Split pin, front mainshaft bearing and eight estimated clutch rows, in `numbers.ts` | 22:51:56 | `backup-225156` |

Other agents' work has gone live since the first two, in some of the same files. Do not put those whole folders back: take out single rows.

Data in `src/data/numbers.ts`, `src/data/torques.ts` and `src/data/extra.ts` (plain rows, keyed by card id and by fixing id without its number and side). Read and shown by `src/ui/numbers/`; both load only when a card is open or a number is typed. Tests: `numbers.test.ts` and `extra.test.ts` in `src/ui/numbers/`.

To add one: put a row under the card's `@id` line. A bolt that also has a mark on the car names its fixing id in the row, so the mark shows the same figure. The test fails when `torques.ts`, `fixings.ts` and `rebuild.ts` differ.

A card without a number says "No part number found. Ask a Honda dealer with your VIN." `NO_NUMBER` in `extra.ts` holds the cards that say something else, such as a part that is not listed on its own.

In `extra.ts`: `OTHER_MAKES`, `ALSO_FITS`, `TOOL_SIZES`, `US_DIFFERS`, `SHIMS`, `SERVICE`. Each block's comment gives its columns. A last cell `e` means probable: shown as "Estimated", a tool as "usually".

48 Honda numbers have other makes' numbers, 26 rows of service data.

`listOf(ids)` in `lookup.ts` gives the numbers for a set of cards, for a job list. Nothing uses it yet.

## Rules for the rows

- No source, no number. Two sources that differ: both shown, or neither.
- No estimated number or torque on brakes, steering, suspension, wheels or engine mounts.
- A sided part needs its side proven on the seller's page.
- No tool on the airbag fixings (a job for a specialist) or the steering wheel bolt (sources differ: 14 or 19 mm). No breaker bar in any tool row; a test checks that.
- hondadirectparts.co.uk refused automated reading. Nothing from it is used.
- Do not read these sites again, they limited or barred automated reading: carparts247.co.uk, asapgearboxparts.co.uk, simplycarparts.co.uk, jdmshop.eu, eco-torque.co.uk.

## Sources

- Second sources for the numbers people order most: `research/numbers-check.md`.
- Portion 5: `research/numbers-last.md`, also what was left out and why. A test reads that file.
- Portions 2 to 4: `research/numbers-gaps.md`, `numbers-gearbox.md`, `numbers-fasteners.md`, `numbers-torques.md`, `numbers-service.md`. They give the source of each row and what was left out.
- Part numbers: Honda parts list, UK car (`research/parts_uk.csv`). Rows marked `g` come from `research/docs-gearbox.md` and `docs-rebuild.md` (same kind of list, read earlier; its pages were not kept, so they could not be read again). Rows marked `us` are for the 2007 US car and say so in their name.
- Rows marked `s`, water pump and thermostat: the UK list at hand lacks those pages, so the numbers come from a UK seller's pages that name the 1.4 i-DSI with engine L13A5 (winparts.co.uk p319834 and p320228, read 31 Dec 2026). The card says so. The starter shows two numbers, both tagged "Estimated". For crankshaft, rods and pistons only US 1.5 numbers were found, which are for another engine, so they stay without a number.
- Quantities: the UK list gives none. Most were compared with the US list, whose 1.5 engine has 16 valves; this engine has 8. The valve gear counts follow from 8 valves (found by an audit, 31 Dec 2026). Left blank because only the US engine supports them: stem seals, valve cover bolts, engine cover rubbers, air cleaner clips, exhaust joint bolts and springs, 24 mm sealing bolts, timing sensor plate bolt, oil strainer seal.
- An audit read every row (`research/audit-numbers.md`, 31 Dec 2026). Its errors are corrected and its certain additions are in; the ones it calls probable (bulb of the map lamps, inner body panels) are left out.
- Where the list gives a later number, the card shows the later one and says which it replaces. Both are found by the search.
- Torques: Honda workshop manual, third-party copy, 2002 to 2005 cars. Rows with a page that starts with US08 come from Honda's 2008 US manual and say so on the card (`research/numbers-torques.md`). The sprung bolts of the rear exhaust joint come from Honda's fitting sheet for the US car (AII 37490).
- Pages for cars "without ETCS" have a throttle cable; this car's throttle is electronic. Each such row says so on the card (keys that start with 07, 95 or M3).
- Engine oil drain plug, 39 N·m: drawing 00A32200043701KBAD01 (Engine Oil Replacement) prints "A, 39 N·m (4.0 kgf·m, 29 lbf·ft), do not overtighten", and A is the drain bolt. The saved picture lacks its labels; they were read back from the record of an earlier fetch the same day.

## Where pages disagree

Cards, marks and the rebuild guide say the same sentence, with both figures and neither as the answer (`data/torques.ts`, `data/rebuild.ts`; a test compares them).

| Fastener | One page | Other page |
|---|---|---|
| Top gearbox mount, two nuts and the short bolt, 10 x 1.25 | 39 (gearbox installation, 01E34150100000KCAD14) | 49 (engine installation, 95A18223800000KCAD06) |
| Rear mount, long bolt, 12 x 1.25 | 59 (gearbox installation, 01E34150100000KCAD06) | 69 (steering rack installation, K0F18100057111KCAD05) |
| Steering rack bracket, long bolts, 10 x 1.25 | 39 (gearbox installation, 01E34150100000KCAD09 and KCAD11) | 49 (steering rack installation, K0F18100057111KCAD02 and KCAD03) |
| Compressor mounting bolts, 8 x 1.25 | 22 (compressor replacement, 07G10110100000KBAD02) | 24 (engine installation, 95A18223800000KCAD09) |

Looked at a second time for an explanation. Each pair shows the same bolt in the same place, and on every page the N·m, kgf·m and lbf·ft agree with each other, so none is a misprint like 3.4 for 34. All are for the manual gearbox where the page says so. Two things may matter but settle nothing:
- The engine page is for cars with a throttle cable. This car's throttle is electronic. The gearbox and rack pages name no version.
- The gearbox page's stays (KCAD09, KCAD11) look like those of the left-hand-drive drawing KCAD02. But the rack page gives 49 for all four bolts of both left-hand and right-hand drive.

Settled: the front brake hose bolt is 34 N·m. The caliper drawing (00D14300014711LAAD01) prints 3.4 N·m, but beside it 3.5 kgf·m and 25 lbf·ft, which are 34 N·m. Two other pages print 34.

Other misprint: the hose bracket at the front damper prints 22 N·m, 2.2 kgf·m and 26 lbf·ft. 22 N·m is 16 lbf·ft.

## Torque not found

These rows say "No torque found" on the card:

- throttle: Throttle body nuts and bolts
- purgeValve: Purge valve screws
- oilPump: Bolts and nuts
- gbReleaseForkBolt, gbReleaseFork: Release fork bolt
- brakeR: Caliper, bracket and hub bolts
- brakeR: Bleed screw and hose bolt
- rearBeam: Hub bolts
- airbag: Driver's airbag, bolts
- doorFR, doorFL, doorRR, doorRL: Hinge bolts

The 2002 to 2005 manual covers cars with rear drums. Its 64 N·m for the rear hub bolts is for those cars and is not used.

## Choices the list leaves open

Coils A and B (front or rear row), inner track rods and boots A and B (side), driveshaft joints and boots (built in Japan or China), release bearing (two makes), gear lever dust seal and left differential seal (two versions each). The card names both.

## Safety torques

Read twice: once on the page or drawing by eye, once by a script that looks for the figure and thread in that page's own text. Page = SAA2E + key.

| Card | Fastener | Value, N·m | Thread | Page |
|---|---|---|---|---|
| head | Cylinder head bolts | 29, then a further 130° |  | 90A14600000000KCAT00 |
| cam | Camshaft sprocket bolt | 56 |  | 90A14600000000KCAT00 |
| rocker | Rocker shaft bolts | 29 |  | 90A14666300000KCAT00 |
| rod | Connecting rod bolts | 9.8, then a further 90° |  | 00A18316600000KCAT00 |
| bearingBridge | Main bearing bridge bolts | 25, then a further 40° |  | 00A18316600000KCAT00 |
| pulley | Crankshaft pulley bolt | 54, then a further 90° |  | 00A14673217531KDAT00 |
| driveshaft | Driveshaft nut | 181 | 22 x 1.5 mm | 00B20200036401KBAD01 |
| driveshaft | Lower ball joint nut | 49-59 | 12 x 1.25 mm | 00E16226600000KCAD01 |
| brakeF | Caliper bolts | 22 | 8 x 1.0 mm | 00D14300014711LAAD01 |
| brakeF | Caliper bracket bolts | 108 | 12 x 1.25 mm | 00D14300014711LAAD01 |
| brakeF | Brake hose bolt | 34 |  | 00D14300014751KBAD05 |
| brakeF | Bleed screw | 8 |  | 00D14300014711LAAD01 |
| brakeF | Disc screws | 9.8 | 6 x 1.0 mm | 00B20200036401KBAD05 |
| brakeF | Splash guard screws | 6 | 5 mm | 00B20200036401KBAD01 |
| brakeF | Driveshaft nut | 181 | 22 x 1.5 mm | 00B20200036401KBAD01 |
| brakePipes | Pipe unions | 15 |  | 00D14300014751MAAD01 |
| brakePipes | Front hose to caliper | 34 |  | 00D14300014751KBAD05 |
| brakePipes | Front hose bracket, at the damper | 22 | 8 x 1.25 mm | 00B20200036401KBAD03 |
| servo | Master cylinder nuts | 15 |  | M0D14300014781KDAD02 |
| servo | Pipe unions | 15 |  | M0D14300014781KDAD02 |
| wheel | Wheel nuts | 108 |  | 00B20200036401KBAD02 |
| absUnit | Pipe unions | 15 |  | 00D14300014751MAAD01 |
| absFront | Sensor bolt | 9.8 | 6 mm | 06D10600065301KBAD01 |
| absRear | Sensor bolt | 9.8 | 6 mm | 06D10600065301KBAD02 |
| handbrake | Lever bolts | 22 | 8 x 1.25 mm | 00D00060845111KBAD01 |
| handbrake | Cable clamp bolts | 9.8 | 6 x 1.0 mm | 00D00060845111KBAD01 |
| strut | Top nut | 44 |  | 00B20200019101KBAD03 |
| strut | Damper to hub nuts | 69 | 12 x 1.25 mm | 00B20200019101KBAD02 |
| strut | Damper shaft nut, strut taken apart | 34 | 12 x 1.25 mm | 00B20200019101KBAD09 |
| lowerArm | Front bolt | 69 | 12 x 1.25 mm | 00B20200037701KBAD02 |
| lowerArm | Rear bolt, also holds the subframe | 93 | 14 x 1.5 mm | 00B20200037701KBAD02 |
| lowerArm | Ball joint nut | 49-59 | 12 x 1.25 mm | 00B20200037701KBAD01 |
| subframe | Subframe bolts | 93 | 14 x 1.5 mm | 90J20170700000KBAD01 |
| subframe | Anti-roll bar clamps | 22 | 8 x 1.25 mm | 00B20200056851KBAD01 |
| subframe | Anti-roll bar link, upper nut | 29 | 10 x 1.25 mm | 00B20200056861KBAD03 |
| subframe | Anti-roll bar link, lower nut | 38 | 10 x 1.25 mm | 00B20200056861KBAD03 |
| rack | Track rod end nut | 43 | 10 x 1.25 mm | K0F18100057111KCAD09 |
| rack | Inner track rod to the rack | 74 |  | 21F18100057111LAAD01 |
| rack | Rack clamp bolts | 44 | 10 x 1.25 mm | 01E34150100000KCAD10 |
| rack | Rack bracket, short bolts | 49 | 10 x 1.25 mm | 01E34150100000KCAD09 |
| rack | Rack bracket, long bolts | Two pages of Honda's manual disagree: 39 on the gearbox page, 49 on the steering rack page. Check a manual for your car before you tighten it. | 10 x 1.25 mm | 01E34150100000KCAD09 K0F18100057111KCAD03 |
| eps | Motor bolts | 20 | 8 x 1.25 mm | 00F18100025145KBAD01 |
| eps | Column joint bolts | 28 | 8 x 1.25 mm | 00F00000057101KDAD02 |
| eps | Column to the body, bolts | 22 | 8 x 1.25 mm | 00F00000057101KDAD01 |
| eps | Column to the body, nuts | 13 | 8 x 1.25 mm | 00F00000057101KDAD01 |
| steering | Centre bolt | 39 |  | K0F00000057161KCAD03 |
| steering | Column joint bolts | 28 | 8 x 1.25 mm | 00F00000057101KDAD02 |
| rearBeam | Beam to bracket bolts | 69 | 12 x 1.25 mm | 00B44100013601KBAD04 |
| rearBeam | Support bracket bolts | 29 | 10 x 1.25 mm | 00B44100057298KBAD01 |
| rearBeam | Weight on the beam | 9.8 | 6 x 1.0 mm | 00B44100022501KBAD01 |
| rearSpring | Damper, top nut | 29 | 10 x 1.25 mm | 00B44100019102KBAD08 |
| rearSpring | Damper, lower bolt | 54 | 10 x 1.25 mm | 00B44100019102KBAD07 |
| airbag | Passenger's airbag, nuts | 9.8 |  | 00H46400012803KBAD03 |
| sideAirbag | Mounting nuts | 6.3 |  | 00H46400055381KBAD03 |
| srsUnit | Torx bolts | 9.8 |  | 00H46400056801KBAD02 |
| impactSensor | Front sensors, Torx bolts | 9.8 |  | 00H46400027195KBAD02 |
| impactSensor | Side sensors, Torx bolt | 9.8 |  | 00H46400055411KBAD02 |
| pretensioner | Front belt, upper and lower anchor bolts | 32 | 7/16-20 UNF | K0J26273400000KDAD01 |
| pretensioner | Rear belt, upper and lower anchor bolts | 32 | 7/16-20 UNF | K0J26273400000KDAD02 K0J26273400000KDAD03 |
| seats | Seat to floor bolts | 34 | 10 x 1.25 mm | 00J46127053901KDAD03 |
| seats | Backrest bolts | 47 | 10 x 1.25 mm | 00J46127053901MFAD01 |
| magic | Seat to floor bolts | 34 | 10 x 1.25 mm | 00J46166453902KDAD02 |
| magic | Backrest bolts, 10 mm | 47 | 10 x 1.25 mm | 00J46166453902MFAD01 |
| magic | Backrest bolts, 8 mm | 22 | 8 x 1.25 mm | 00J46166453902MFAD01 |
| magic | Backrest striker bolts | 22 | 8 x 1.25 mm | 00J46166454031KBAD01 |

## Cards with no part number (98)

absPlug, bayRibbed, bootFloor, brakePipeNuts, cabinTrim, countershaft, crank, frAPost, frBowB, frBows, frDamper, frGate, frHeader, frHeel, frPlugs, frQuarter, frRailEnd, frRearHeader, frRoofRail, frSeatBack, frSeatMount, frTankFront, frTankRear, frWelds, frWellJoint, frWellMember, frWheelFront, gbBallSpring, gbBootBand, gbCableBracket, gbCableClip, gbCountershaft, gbDamper1, gbFinalBolt, gbFinalGear, gbFluidBolt, gbFlywheelPin, gbFork12, gbFork34, gbFork5, gbGear1, gbGear2, gbGear3, gbGear3c, gbGear4, gbGear4c, gbGear5, gbGear5c, gbHanger, gbHub12, gbHub34, gbIdler, gbInterlock, gbLockCam, gbLowerPlate, gbLowerPlateBolt, gbMagnet, gbMainshaft, gbPiece5R, gbPinion, gbPinionShaft, gbPushRod, gbRing1, gbRing2, gbRing3, gbRing4, gbSetScrew, gbShaftDamper, gbShaftSetRing, gbShaftStopRing, gbShiftLeverCover, gbShimDiff, gbShimMain, gbSideGear, gbSlaveBoot, gbSlaveCup, gbSlavePiston, gbSlaveSpring, gbSlaveUnion, gbSleeve12, gbSleeve34, gbSnapRing, gbSpring1, gbSpring2, gbSpring3, gbSpring4, gbTripodClip, gbVssSpring, gbVssWasher, gbWasher22, gearCase, hvSeal, impactBeam, mainshaft, mirrors, rod, roofLining, spareWheel

Portion 7 (22:51:56, backup `backup-225156`) gave nine of them a number and changed the front mainshaft bearing to 91002-PHR-013. The rest in order of need, with every number held: `research/numbers-next.md`.

## Cards with no torque row (266)

absPlug, acCondenser, acHigh, acLow, acSwitch, batteryTerminals, bayRibbed, block, body, bonnetCable, bonnetSeal, bonnetStay, bonnetStayClip, bootFloor, brakeFluid, brakeSwitch, cabinTrim, camSensor, canister, ceilingLamp, centreMirror, cluster, console, coolantSensor, coolantTank, cowlCover, crankSensor, dipstick, doorHandle, doorHandleIn, doorSeal, doorTrim, ecu, frAPillar, frAPillarIn, frAPost, frAPostIn, frBPillar, frBPillarIn, frBeam, frBowB, frBows, frDamper, frFloor, frGate, frGauge, frHeader, frHeel, frHousing, frLampPanel, frPanel, frPlugs, frQuarter, frQuarterIn, frRail, frRailEnd, frRear, frRearHeader, frRearRail, frRoofRail, frRoofRailIn, frSeatBack, frSeatMount, frSill, frSillIn, frSupport, frTankFront, frTankRear, frUpperRail, frWelds, frWellJoint, frWellMember, frWheelFront, frontIndicatorBulb, fuelCap, fuelFlap, fuseBox, fuseBoxCabin, fuseCover, gateTrim, gbBall, gbBallSpring, gbBanjoWasher, gbBearingCounterIn, gbBearingCounterOut, gbBearingDiffL, gbBearingDiffR, gbBearingMainFront, gbBearingMainRear, gbBleederCap, gbBootBand, gbBreather, gbBreatherClamp, gbBreatherClip, gbBreatherPlug, gbCableClip, gbCableWasher, gbCarrier, gbCollar2, gbCollar45, gbCollar5, gbConeRing, gbCotterPin, gbDamper1, gbDamper2, gbDowel14, gbDowel8, gbDowelEngine, gbDustCover, gbDustSeal, gbFlywheelPin, gbFork12, gbFork34, gbFork5, gbForkBoot, gbGear1, gbGear2, gbGear3, gbGear3c, gbGear4, gbGear4c, gbGear5, gbGear5c, gbGutter, gbHarnessStay, gbHub12, gbHub34, gbHub5, gbIdler, gbIdlerShaft, gbInnerJoint, gbInterlock, gbMagnet, gbMainshaft, gbNeedle1, gbNeedle2, gbNeedle3, gbNeedle4, gbNeedle5, gbNeedleCounter, gbOilGuideC, gbOilGuideM, gbPilotBearing, gbPinion, gbPinionShaft, gbPipeClip, gbPushRod, gbReleaseBearing, gbReleaseSpring, gbRing1, gbRing2, gbRing3, gbRing4, gbRing5, gbRingR, gbRollPin, gbSealDiffL, gbSealDiffR, gbSealInput, gbSealShift, gbSelectLever, gbSelectSpring, gbSelectSpringCollar, gbSelectSpringPlate, gbShaftBar, gbShaftBoot, gbShaftDamper, gbShaftSetRing, gbShaftStopRing, gbShiftLever, gbShiftLeverCover, gbShimDiff, gbShimMain, gbSideGear, gbSlaveBoot, gbSlaveCup, gbSlaveORing, gbSlavePiston, gbSlaveSpring, gbSlaveUnion, gbSleeve12, gbSleeve34, gbSleeve5, gbSnapRing, gbSpeedoGear, gbSpring1, gbSpring2, gbSpring3, gbSpring4, gbSpring5, gbSpringR, gbTripodClip, gbVssERing, gbVssGear, gbVssRing, gbVssSpring, gbVssWasher, gbWasher12, gbWasher14, gbWasher18, gbWasher20, gbWasher22, gbWasher26, gbWasher36, gbWasher8, gbWasherArm, gloveInner, grille, headlampAdjusters, headlamps, headlightBulb, heater, highBrakeLight, hingeCovers, horn, hvAcPipes, hvCables, hvDrain, hvDucts, hvEvapDuct, hvEvapTray, hvEvaporator, hvFan, hvFeet, hvFilter, hvFilterTray, hvFlaps, hvHoses, hvIntake, hvLinkage, hvMatrix, hvMatrixCover, hvRear, hvResistor, hvSeal, hvSensor, hvValve, hvValveCover, impactBeam, innerFender, knockSensor, loom, mainshaft, mapLamp, mapSensor, mirrors, oilCap, oilSwitch, pedalSensor, pedals, piston, plateLamps, radiator, radiatorCap, rearSillTrim, roofLining, seatFootCovers, spareWheel, subframeWeight, sunvisors, synchro, tailLamps, toolKit, undertray, valveEx, valveIn

## Marks with no tool (31 kinds)

rear-top-bolt, tail-foot, horn-bolt, striker-front, striker-rear, gearbox-sealing, alternator-adjust, belt-idler, hose-banjo, arm-bracket, rack, track-rod, damper-top, belt-front-upper, belt-front-lower, wheel-bolt, airbag-nut, srs-bolt, belt-rear-upper, belt-rear-lower, abs-nut-rear, abs-nut-front, abs-pipe-out, abs-pipe-in, master-pipe, abs-comb, abs-pipe-block, ac-joint-suction, ac-joint-discharge, ac-joint-condenser, ac-clamp-bolt

Fixings round 6 adds more marks with no tool yet: cluster-panel, cluster-lower-screw, cluster-lower-clip, cluster-upper, tray-trim-clip, tray-trim-screw, fuse-box-nut, dash-end, carpet-rear, foot-guide-screw, foot-guide-bolt, seatback-catch, gate-handle, lid-striker, lid-hinge-nut, tail-screw, handle-outer. crash-front and crash-side stay without a tool: work for a garage.
