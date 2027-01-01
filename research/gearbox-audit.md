# Independent audit: 5-speed gearbox (SWLM), clutch, hydraulics, driveshafts, and the rebuild data

Read only; nothing in the project was changed. Paths are under `/home/acorn221/projects/experiments/engine_model/src`. "M-1", "M-5" etc. are Honda's 2008 catalogue views in `S/docs-gearbox/drawings`. Codes such as LDAD01 are drawings in the saved Honda workshop manual, which covers earlier cars. My parts list was written before I opened the builder's list.
Axis: +z is the clutch end; the locknut end is −z.

# PART A. PARTS AUDIT

## A1. Proven errors, worst first

1. **Friction dampers 1 and 2 face the wrong way and cut into the 1st/2nd hub.**
   - Evidence: countershaft LDAD01 insets (34150200000): fingers at the hub, body and friction cone on the gear side.
   - Model: `scene/gearbox/small.ts:38` (`damper`) and `:95`. Measured: damper 1 spans −0.1 to +5.1 mm from the hub centre, and its body (radius 25.2 to 28.2) lies inside the solid hub web (|z| up to 3.5 mm, radius 21 to 29.5). Damper 2 is the mirror image.
   - Sure: high. Correction: build the body away from the hub, towards the gear; only the fingers enter the hub. The text in `rebuild.ts` (dirDamper1, dirDamper2) is right, so the picture contradicts the text.
2. **3rd/4th hub and sleeve lack the stop features that show which way round they go.**
   - Evidence: mainshaft LDAD01 and LDAD03 (34150400000): three stop slots in the hub and three short stop teeth in the sleeve; the step says to align the stops.
   - Model: `hub()` in `small.ts:27` and the sleeve builder make only long teeth and deep grooves. By reading the code.
   - Sure: high. Correction: add slots open to 4th and closed to 3rd, and short teeth at the 4th gear end. Until then, say on both cards that the direction cannot be seen in the model.
3. **1st/2nd hub is drawn the same on both faces.** Already on the builder's list, and real. Honda's inset shows two different faces (LDAD01). Direction cannot be learnt from the model. Correction: draw the two faces, or say so on the card.
4. **1st/2nd sleeve never engages 1st gear.**
   - Evidence: LDAD01 and M-5 draw the splines over the full width.
   - Model: `scene/gearbox/build.ts:78` (`sleeveA`). Splines run −10.6 to +3.05 mm from the hub centre. Moved 5 mm towards 1st they reach +8.05, but the dog teeth start at +11.9. The 2nd side is reached.
   - Sure: high (measured). Correction: run the splines on through the reverse-teeth section to its +z end.
5. **Long distance collar (4th/5th) floats.**
   - Evidence: Honda's shim method (34150400000, mainshaft clearance) needs hub, collar, hub, collar and bearing clamped solid.
   - Model: `small.ts:55-60`. Collar −463.85 to −411.9 mm; the 3/4 hub boss ends at −408.9 (3.0 mm gap) and the 5th hub boss starts at −468.7 (4.9 mm gap).
   - Sure: high (measured). Not in the builder's known differences. Correction: make the hub bosses meet the collar.
6. **4th and 5th gear needle bearings: 23.0 and 23.25 mm against 24.** The difference is real, but **the reason given is wrong**. Cards and PARTS-final rows 7 and 8 say the neighbours leave less room; the model's own collar seats are 24.05 mm each side. Margins in `small.ts:89` trimmed them. The badge also says "sourced". Correction: 24.0 mm.
7. **Harness holder, M-2 (SAHEM0200) callout 3, is missing**: no row, card or shape. It is also drawn in LCAD02. `gbHarnessStay` is a different part, from M-1. Sure: high that there is no row; correction: add it, or list it as not modelled.
   - *Reply from the gearbox work, 31 Dec 2026:* callout 3 is the oil gutter plate, which is modelled as `gbGutter`. SAHEM0200 callout 3 and the part LCAD02 labels "oil gutter plate" have the same trough, side branch and foot. The part that was missing is the clutch pipe clip on the transmission hanger (SAHEM0200, dashed box marked B-23-20/21; also drawn in LCAD02). It is now `gbPipeClip`.
8. **Exploded view: the snap ring sits beyond the locknut.** M-5 draws bearing 12, snap ring 11, washer 9, nut 10. Model: `build.ts:94-101`; `gears.test.ts` (HONDA.counter) fixes the same order. The ring does stay in the housing, so this may be deliberate, but a reader would take it for the last part on the shaft. Correction: put it at the outer bearing's groove, or in the housing.
9. **Starter pinion overlap is real**: up to 1.98 mm of tooth overlap at other crank angles, 0 at crank angle zero. `starter.tsx` advances the pinion only while cranking, so the phase is lost. Correction: on engaging, set the pinion from the crank angle x 109/9. Row 133 says only "no overlap at crank angle zero".
10. **"Sourced" badges on parts whose shape or place is estimated.** `levelOf` in `items.ts` returns "sourced" whenever the note has no trigger word. The note supports only the torque or size on: gbBolt8, gbSetScrew, gbReverseForkBolt, gbLockCamBolt, gbShiftCoverBolt, gbBoltArm, gbRollerBolt, gbSealingScrew, gbFiller, gbDrain, gbBreatherBracketBolt, gbBall, gbNeedle4, gbNeedle5, gbTripodClip. Correction: state the shape and place separately, or make "estimated" the default.
11. **Stale card texts.** `data/parts.ts:46` says 110 teeth, the model has 109; `:47` calls 190 mm estimated while `spec.ts:128` says derived. PARTS-final rows 6 and 102 are stale. `layout.ts:2` says "for this car", but the figures are for earlier cars.
12. **Thread conflict not on the cards.** The shift arm bolt card says 8 x 1.25 and the 5-R piece bolt card 8 x 1.0, and both say it is the same 8 x 24 bolt. Neither warns that these disagree. `rebuild.ts` CONFLICTS does. Correction: copy the warning to both cards.
13. **Driveshaft small parts do not separate at 100 percent "Pull apart"**; boot bands vanish when not solid; the bare shaft has no card (`Driveshafts.tsx:81, 91, 124-125`).

## A2. Probable errors
- In reverse the 1st/2nd sleeve turns against its hub: `Gearbox.tsx:81, 99` add `S.off` to the sleeve only. In reality the splines lock them. Correction: apply the mesh offset to the idler instead.
- The reverse idler is always in mesh with the mainshaft gear, while its card says it slides to join both gears.
  - *Reply from the gearbox work, 31 Dec 2026:* the audit was right that something was wrong here, and my first answer (that the idler stays in mesh with the mainshaft) was wrong too. It rested on the exploded view LDAD01, where the mainshaft's straight teeth look 22 to 26 mm long. Three of Honda's true side views (SAA2E01E34150400000MAAD01, 03 and 06, scaled on the 72 mm bearing) give 14.5, 15.2 and 14.5 mm, with about 23 mm of plain shaft behind them. The parked idler has to clear the reverse teeth of the 1st/2nd sleeve even in 2nd gear, which puts it beside that plain shaft: out of mesh with both gears. The card's original wording, that it slides to join both, was right. The corrected model and card are live since 05:02 on 31 Dec 2026. No page says in words where the idler parks.
- 26 mm washer has an outside diameter of 41 mm against 36 for the spring washer; M-4 draws them nearly equal.
- The flange of the tapered cone ring stands 3.8 mm off the bearing it should rest on.
- "No fixings are recorded for this part yet." (`ui/find/Card.tsx:49`) appears on gearbox parts although `rebuild.ts` now holds their fixings.
- Master cylinder internals are one row (154, "Outside only"); the workshop drawing (34116317031LAAD01) shows piston, spring, push rod, circlip, stopper, seal and O-ring.

## A3. Evidence cannot decide
- Bend direction of the cone ring tabs; the 5th/reverse detent; the breather clip; outer countershaft bearing 14 or 15 mm wide.
- Tooth counts of 1st, 2nd, 4th and 5th for the 2008 car; hub and ring sizes; quantities (the 2008 catalogue has no quantity column).
- Material of the dust cover and the shift lever cover.
- M-5 draws the dampers outside their gears; the manual's steps settle the order, and the model follows the steps.

## A4. Order, power flow, wording
- **Order along both shafts:** right element by element, except findings 1, 5 and 8. Helix hands, gear thicknesses (26.9, 27.4, 27.9, 27.0, 28.9 mm) and collar length (51.95 against 52) agree.
- **Power flow, measured on a running frozen copy:** main/counter 3.143, 1.241, 0.969, 0.805 in 1st, 3rd, 4th, 5th; reverse −3.231; final drive 4.111 throughout. These agree with the tooth counts and the counter turns backwards only in reverse.
- **2nd gear was not confirmed by that run.** It logged a still mainshaft with the clutch pedal at 1.00, most likely because my script fought the automatic shifter. The formula in `sim/vehicle.ts:186` covers 2nd like the others.
- **Wording that could mislead a rebuilder:** neither README nor the on-screen text warns about rebuild use, though each card says to follow the workshop manual. The caution is missing on size-only cards: gbSealInput, gbWasher36, gbBearingCounterOut, gbSnapRing, gbWasher8, gbRoller, gbHanger, gbCableBracketBolt, gbMountStud, gbOuterJoint, gbInnerJoint, gbShaftSetRing, gbTripodClip, gbHeatCoverBolt, gbCableWasher, gbSealDiffR, gbSealDiffL.
- **Builder's known differences:** all three are real. The list lacks findings 1, 2, 4, 5 and 7.

## A5. My list against the model (187 entries)
| Result | Count | Parts |
|---|---|---|
| Right (present, count and order; size where evidence gives one) | 172 | all others |
| Wrong | 10 | 3/4 hub, 3/4 sleeve, 4th needle, 5th needle, long collar, both friction dampers, 1/2 hub, 1/2 sleeve, snap ring (exploded place) |
| Missing | 1 | harness holder M-2/3 |
| Not decidable | 4 | mainshaft tooth counts, cone ring tabs, outer countershaft bearing width, dust cover |

"Right" does not prove shape: many shapes are estimates.

# PART B. REBUILD DATA (`data/rebuild.ts`, live file identical to the copy I read)

**I found no wrong torque, limit, shim or thread, and no step that traps a gear or builds a shaft in the wrong order.** The problems are omissions, one wrong arrow and unclear points.

## B1. Errors and omissions, worst first
1. **Wheels, lifting and wheel nuts are absent from the steps.** `wheel` (108 N·m, line 518) is in FASTENERS but no step uses it. Nothing says to loosen the wheel nuts, raise and support the car, take the wheels off or refit them. Honda: driveshaft removal steps 1 to 3 (16226600000KAAT00) and installation step 7 (KCAT00: clean the faces of disc and wheel; 108 N·m on KCAD03). Correction: add both ends to `rem-hubs` and `refit-hubs`. Sure: high.
2. **Trial shaft is never taken apart again** (`shim-main-trial`, 700, and `shim-main-measure`, 701). A warning says the hubs must come off, but no step presses off bearing, collars and hubs. `main-on-3` (703) cannot be done until they are off. Correction: add a step.
3. **End-play proof (`case-endplay`, 724) lacks two Honda points**: fit the holder so that its lip is towards the transmission, and recheck the shim thickness if the play is outside the standard. The step gives no action for a bad result, although the limit row says to choose another shim. Sure: high.
4. **Driveshaft overhaul (`shaft-overhaul`, 750) leaves out Honda's warnings** (LDAT00): hold the shaft with the inner joint up so the rollers do not fall; seat the outer joint by dropping it about 10 cm on a hard surface, **not with a hammer**; do not damage its thread; turn the circlip in its groove to prove it is seated; check the paint mark at the outer joint. Sure: high.
5. **Input seal: Honda's words and drawing disagree, and nobody notes it** (`seal-off-clutch`, 685). The text (34150439501KBAT00 step 3) says "from the clutch side". Drawing KBAD02 shows it levered up and out **on the gearbox side**, the side it is driven in from. Our text follows the words, our arrow the drawing. Correction: list it in CONFLICTS; do not force the seal out through the clutch side.
6. **Wrong arrow for the clutch-side differential seal** in the same step. One OUTWARD arrow covers five parts, but this seal is driven out from the inside, so it leaves towards the engine. Correction: its own step or arrow. Sure: high on geometry.
7. **Filler plug, `case-plugs`:** the text says finger-tight, but the step lists the filler torque (44 N·m). Someone may tighten it dry and forget the fluid. Correction: remove `filler` from that step; `fluid-fill` has it.

## B2. Small doubts
- The radio code is mentioned on removal only; Honda's last refit step asks for it.
- Flywheel bolt count is "not read"; drawing KBAD13 shows 6.
- Six fasteners are used by no step: `wheel`, `releaseForkBolt`, `leverHousing`, `mountStud`, `cableGrommet`, `masterNuts`. Only `wheel` belongs to this job.
- Shift lever/select lever limit 0.55 mm: the inspection page prints 0.022 in, the specification table 0.024 in (about 0.61 mm). Add to CONFLICTS; 0.55 is the tighter one.
- The file header says "Nothing here is estimated", yet `advice` lines have no source and 20 steps have an inferred place. The document admits both. Reword the header.
- Washer, O-ring and E-ring numbers marked as US 1.5 leads must stay leads. I did not find these in the 2008 notes: 91205-PL3-A02, 91209-PE9-005, 90201-PB6-020. They come from another study's list (`S/audit-gearbox`).

## B3. The seven directions, read by me before opening DIRECTIONS
Not fully blind: I had already seen the part cards. All seven agree.

| Part | My reading | Drawing | Clarity |
|---|---|---|---|
| Diff seal, transmission housing | driven from outside, open side into the gearbox | 34150719632KBAD03 | side clear, open side fairly clear |
| Diff seal, clutch housing | the same | KBAD04 | the same |
| Washer, 5-R piece bolt | outer edge to the piece, middle to the bolt head | LCAD01 inset | clear |
| Washer, shift arm bolt | outer edge to the arm, middle to the bolt head | 34150339122MFAD01 inset | clear |
| 1st/2nd hub | grooves stop short on the 2nd gear face, run through on the 1st gear face | 34150200000LDAD01 inset | **moderate: a few pixels in one drawing** |
| 3rd/4th hub | stop slots open to 4th, closed to 3rd | 34150400000LDAD01, LDAD03 | clear |
| 3rd/4th sleeve | short stop teeth at the 4th gear end | same two | clear |

Keep the 1st/2nd hub as a reading, but mark it weaker than the others and tell the reader to copy the old hub.
Other directions rechecked and right: 36 mm spring washer (LCAD01 and LDAD02 agree: outer edge to the gears), both carrier bearings (seal outward), slave spring, tripod rollers, final gear chamfer.

## B4. Checked and matching
- **Limits:** gearbox, synchro, fork, lever, reverse, differential and clutch.
- **Torques and threads:** 5-R bolt 31; reverse fork and lock cam 15; sealing screw 25; drain 39; filler 44; set screws 22; reversing switch 29; shift cover 12; speed sensor 9.8; breather bracket 12; housing joint 27 (14 bolts, 5 and 9 at the hanger); final gear 101, 10 x 1.0, **left-hand**; locknut 108, **left-hand**; flywheel 118; pressure plate 25, order 1 to 6; slave 22; bleeder 8; master nuts 13; pedal locknuts 18 and 9.8; lever housing 22; mounts, subframe, steering, hubs, spindle 181.
- **Shims:** both charts (41 and 17) and Honda's worked example.
- **Others:** fluid 1.5/1.6 L, pedal figures, pilot bearing depth, grease weights, driveshaft lengths and damper position.
- **Order:** strip-down, both shaft builds, casing, removal, refit, clutch.

# NOT CHECKED
- 2nd gear in the running model (above); starter and gear teeth overlap were measured, but not every pair of parts in the assembled and exploded state.
- `housing.ts` and `bell.ts` in full; the lever-end linkage; the car's bay beyond searches.
- The clutch part of Honda's specification table, so the 0.20 in entry in CONFLICTS is unconfirmed.
- The fault reports, and the remaining 2008 part numbers beyond a text search of the catalogue notes.
- Whether any figure changed for 2008: no 2008 workshop page exists in the evidence.
- Blank exploded views seen on the live page came from reloads while others saved files; not reported as a fault.
