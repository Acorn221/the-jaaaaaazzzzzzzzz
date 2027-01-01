# Handbrake version 2, then the charcoal canister (controls agent afe4441c731521f1d)
Written 31 Dec 2026, at rest until the coordinator writes that the interface steps are live. S = /tmp/claude-1000/s/755234418129/scratchpad/shot-hand (scratch, may be cleared).

## State
- Version 1 is live since 16:10 and confirmed. Backup of live before it: S/before-live/src.
- Dark plate over the carpet: closed, not a fault (the outlet of the rear foot duct, `hvRear`).
- Version 2 is built in S/v2 (base S/v2-live = live of about 16:12), not live. The canister is started in S/c1 (= v2 plus canister), not finished.
- My preview servers are stopped; nothing of mine runs or waits in the browser queue.

## Version 2: what is in it
Files: data/parts.ts, scene/chassis/Pipes.tsx (one number), scene/interior/console/{brake.ts, brake.test.ts, Console.tsx, geo.ts}, ui/find/{boxes.ts, places.ts, find.test.ts}.
- Slimmer grip and hood, narrower slot, ridges beside the lever, shorter card text.
- Tray floor as one flat sheet: my denser outline had made a dotted V on it. Seen in pictures at 18:09: V gone. The first try left half the pocket's floor open and lit the edges of all recess floors from the wrong side; both cured, and a new test in brake.test.ts fails on each.
- Cable strap 6 mm to the rear in Pipes.tsx (`bodyClip`, -0.8 -> -0.806), clear of the brake pipe; a check in brake.test.ts fails on the old place.
- Handbrake card shows the lever from between the front seats (`core` and `from` in places.ts; box worked out from the shapes, still to be confirmed with measure.mjs). A test covers a wide and an upright screen. View not yet seen.
- "lets nothing touch as the lever moves" is lighter: 20.6 s -> 6.1 s for the run at about the same load. All 17 lever positions kept; it no longer measures unused distances and keeps its search trees. Own limit 240 s. It still fails with the skirt moved 12 mm sideways. Tried at 18:00 on seven sets of shapes, version 1's faults among them: same result as the heavy test on all seven (S/faults.txt).
Results: clash check clean in my parts (run `handv2`, before tray floor check in a picture and before the card view). 647 tests passed, 1 skipped, build clean, BEFORE the card view and the lighter test; after those only the finder's tests, the lever test and types.
Next: merge onto live three ways (live, S/v2-live, S/v2), types, full tests, build, pictures (S/pics.mjs: top0,top1,slot0,slot1,photoS,near,sideD, and the card on desktop and phone), lever test against old faults, then the reviewer's go.

## Canister: findings
Evidence, approval and conditions are in clashes.md, section 3.
- At the bulkhead it does not fit: accelerator cable and pedal sensor (their place is the wiring agent's estimate), brake pipes and fuel lines are there. So it stands about 75 mm ahead of it.
- Space agreed with the wiring agent (aa705690ef4fb1feb): x 1.215-1.300, y 0.525-0.765, z -0.290 to -0.180; valve and hoses below y 0.795, because the pedal sensor's lead crosses at (1.251,.811,-.300), (1.269,.807,-.220), (1.275,.804,-.166). That lead's route is an estimate and could move in their switch 4. Their starter cable is moved about 10 mm clear in their copy. They have no right-hand-drive tank drawing and nothing on the vapour line.
- Engine agent (a281fa0f89c62745e): I change VAPOUR in bolton/throttleShape.ts after its third point, and merge, because they change FORWARD in the same file.
- Way up: crossed by that lead, the battery cable (y about 0.86), the bonnet seal's support (y 0.945) and the front edge of the panel below the windscreen (y 0.985). The manual only names the hoses. Card says the panel and wiring may be in the way; still to settle.
- New neighbour to ask: the air conditioning agent (a07564dc87763f8e5). The refrigerant pipes now reach x 1.182 at y 0.69-0.79, z -0.193 to -0.137, about 3 cm from the canister. Purge and valve hoses run through (1.24,.835,-.150), (1.233,.79,-.175) and along (1.262, 0.57-0.72, -0.169).

## Canister: state of the copy S/c2 (31 Dec, evening; replaces S/c1)
Handbrake version 2 and the canister, merged onto live of 18:10: merge again onto live before the switch. Types clean, 313 tests of the related files passed; no full tests.
Gaps from `bash S/clear.sh c2` (clash agent's saved car with A/C and ABS; since the evening it measures both ways, before it missed things near the middle of flat faces):
- Box: 4.5 mm to the throttle's parts, 5.4 mm to the starter cable on its live route, over 20 mm above the shift lever at rest and about 10 mm with it slid up for 5th and reverse.
- Vapour and feed line pass the gearbox harness stay on its left, 8.6 mm clear, bulkhead 3 mm, brake pipes 2.5 mm. On live the feed runs through the stay.
- Valve hose to accelerator cable 5.2 mm. Purge hose to the loom 3.2 mm. A/C pipes 25 mm or more. ABS pipes and bonnet cable clear.
- First clash run (`canister`) found the purge hose ending 10 mm inside the box: its port pointed inwards. Cured, with a test.
- Slides now on the front face, as Honda's location page shows them from the front left. The shift lever has a test too.
Clash run `canister2` clean: only its own hoses on their ports (made before the slides moved). **S/c3** = the canister merged onto the wiring agent's show-wiring/m2 (live of 18:51 + wiring 2 and 3 + handbrake version 2); types clean, 355 related tests pass; the bracket bolt's mark is now in data/fixings/bay.ts. Final clash run `canister3` on S/c3. Review sheet: S/can_v.png. `canister3` clean on exactly S/c3. WITH THE REVIEWER since 31 Dec, evening. Open: its go, then merge onto live, full tests, build, cards.mjs.
Fuel lines and rear brake pipes ahead of the tank: see clashes.md section 4 and the order of work below.

## Order of work (coordinator, 31 Dec, about 18:25)
1. Handbrake version 2 to the reviewer. 2. Canister to the reviewer.
3. Line bundle under the floor (fuel feed, vapour line, two rear brake pipes), which run through each other ahead of the tank:
   - order and spacing from the manual's drawings and the underside photos already saved; respace all four with their clips;
   - keep clear: undertray, handbrake cables, heat plates, the tank's fittings, the wiring agent's floor cables (scratchpad show-wiring);
   - clip marks in src/data/fixings.ts move with them, add or change by id only;
   - Pipes.tsx was changed by the ABS agent (a9a4dbb7cfefd80ab: front ends, colour): build on its copy in scratchpad shot-abs, or on live once it is in;
   - add a test for the spacing.
4. Column cover 9.7 mm in the lower dash, column 12 mm in the dash.
5. Brake master cylinder has no nuts, the clutch one shows its nuts on the wrong side of the bulkhead: fixings.md, "for the brakes".

## Version 2: APPROVED by the reviewer (31 Dec), not on live
Pictures, card and clash result passed. Goes live in ONE copy with wiring switches 2 and 3, led by the wiring agent (aa705690ef4fb1feb). After the first shared copy is on live that agent sends its folder. Then: merge the nine files into it (`bash S/mergeinto.sh THEIR_SRC OUT`: three-way, S/v2-live against S/v2/src; line by line in ui/find/places.ts, boxes.ts, find.test.ts, which the crash bar changes too), types, my own tests, ?part=handbrake must end on the lever on wide screen and phone, then report to the wiring agent (DONE 31 Dec, 19:05: merged into show-wiring/m2, link proven in S/link_v2.png). It runs the full tests, cards.mjs and sizes once for both and makes the copy.
Next round, asked for by the reviewer and the coordinator (first two), no hold:
- Seen from the side the hood has a kink where the photo shows one smooth arch (S/pair8.png).
- From above the lever is still a little wide against its slot (S/pair7.png).
- The light rims round slot and pocket are brighter and thinner than the soft edge in the photo.

## Canister: way up, measured in the model (S/up.py)
Straight up: the pedal sensor's lead (y .80-.82, flexible, its route estimated), a battery cable at the edge (y .86), then the support of the bonnet seal and the panel below the windscreen from y .944, over the whole width. There are about 160 mm to lift. Forward of that the air filter housing (x from 1.331, up to y .87) stops it. So one of the two comes off first: with the air filter housing out it lifts 160 mm, goes 130 mm forward and up in front of the seal. Honda's page names only the three hoses, so the card says "may have to come off first".

## Line bundle: evidence so far (31 Dec, evening)
- PHOTO research/photos-underside/v5664_28.jpg (2006 US Fit from below, front of the car at the bottom, so picture left = car's left), clip at about (825, 1409) px: **order from the car's left inwards: two thin pipes (brake), then two thick ones (fuel).** The model has it the other way round: brake inside, fuel outside (`bundle`, Pipes.tsx). In the photo each pair keeps together, with a wider gap between the pairs; one clip holds all four, open towards the rear bend.
- First reading off the enlarged picture, not yet measured with the camera fit: thin to thin about 9 mm, thin to thick about 17, thick to thick about 15. Scale taken from the thick line being about 8 mm, so EST.
- Behind the clip all four bend to the car's left and rise ahead of the tank; the tank hides the rest. So nothing shows how brake and fuel lines pass each other above the tank: EST.
- The left front floor cover hides them ahead of the clip.
- MANUAL drawings SAA2E00D14300014751MAAD01 (brake, left-hand drive) and SAA2E07A20326428001MAAD01 (fuel): the pairs as separate runs, no spacing readable.
- US car, left-hand drive. That the UK car has the same order under the floor is an inference.


## Line bundle: read from the photo (v5664_28.jpg, 2006 US car from below)
At the clip just ahead of the tank, in photo pixels from the car's left inwards: thin pipes at about 823 and 831, thick ones at about 849 and 867 (gaps about 8, 18 and 18 px; a thick line is about 9 px wide).
Not yet scaled to mm: take the scale from the camera fit, not from an assumed pipe size. Where the pairs pass each other above the tank's front edge is hidden (EST).

## State, 31 Dec 2026, after 19:14
Handbrake version 2 is live (19:14:33, one copy with the wiring agent's floor, rear and tank wiring).
Line bundle: before it goes to the reviewer, send the folder path to the wiring agent (aa705690ef4fb1feb), who checks it against scene/wiring/floorShapes.ts and rearShapes.ts.
Wording rule from the user (via main, 31 Dec 2026): a guess gets only the tag "Estimated" or "Position estimated", no reasons, never dropped; sourced facts plain, source in "How we know", one line each; no notes about our model; nothing twice. Keep red safety lines.
Canister, kept here instead of on the card: size, exact spot, bracket and most hose routes are EST; not confirmed for a 2008 UK car; the small block low at the back in Honda's drawing is left out (throttle parts 7.6 mm away).
Suspension agent (a566248cd07c71898), copy shot-susp/n1, not live yet: rear handbrake cable passes under the front edge of the axle's plate (photos 28 and 30). cable.ts FLEX_L 0.335 (EST), OUT_BODY (0, -0.342, 0.94); Pipes.tsx `cables` has three new points before the floor clip. Keep these when respacing the lines, and check the new lines against that cable.
Live now also has the ABS agent's pipes and the air conditioning. Canister copy shot-hand/c4 merged onto that live. Suspension cable points: take them from shot-susp/n2 (merged onto live of 19:41), not n1; its cable is not yet checked against tank, floor and exhaust.
Canister shape approved by the coordinator (can_v4.png). Merged copy: shot-hand/c6 (base c6-live, live of 20:58). Full tests queued in heavy.lock.lane3 by shot-hand/intest.sh, which merges again into shot-hand/go; copy to live only what shot-hand/tested.sha covers. If it has to come off live later: take out only the canister's own lines. Cut-off 23:30.

## Canister live, 31 Dec 2026, 21:52:40
Ten files; backup /tmp/claude-1000/s/755234418129/scratchpad/shot-hand/live-before-canister-215240 (scratch folder, not permanent).
Open: canister-bracket is not yet in the "fixing" list of src/ui/find/estimated.test.ts; "Show it alone" shows box and valve only; fuel lines run through the brake pipes ahead of the tank (next job); then column, master cylinder nuts.

## Master cylinder nuts live, 31 Dec 2026, 22:08:20
Seven files; backup /tmp/claude-1000/s/755234418129/scratchpad/shot-hand/live-before-nuts-220820 (scratch folder, not permanent). Brake: 2 nuts on the bay side; clutch: 2 nuts on the pedal side (sources in fixings.md and the head of scene/bay/clutch.ts). EST: nut spacing, flange shape, width of the clutch pedal bracket.
canister-bracket is now in the "fixing" list of estimated.test.ts.
Later (reviewer): Honda draws the servo's two studs at a slant, the model has them level; the brake drawing shows two small parts per stud, perhaps washer and nut, look in the parts list; the clutch nuts' surface looks like cast iron from close up.

## Column in the dash: measured, NOT changed (31 Dec 2026, 22:23)
Bigger than a small move. All of it is in one mesh, the grey surround (scene/interior/dash/surround.ts, `half`); the lower dash cover now clears the column cover by 15 mm.
- The column cover cuts the surround at x 0.561 to 0.644, y 0.824 to 0.886, z 0.255 to 0.405: its half width is about 75 mm there, the opening's only 66 mm, narrowing to 58 mm at the top (`inner.column`).
- The steel column tube cuts it at x 0.607 to 0.633, y 0.863 to 0.876, z 0.294 to 0.366: the opening stops at 0.863 (`COLUMN`), the tube's top is at about 0.876.
- Why it is not small: three bands of the surround share their points along the top of the notch and the foot of the dials (`LOW` 0.888), so notch, bands and the small sheet over the column (`sill` in dash/build.ts) must change together, and the edge above the column cover is in the driver's view.
- To try: opening half width about 78 mm, top at about 0.880 (room to `LOW` only 8 mm); then compare the driver's view with the photos. Or narrow the hidden rear of the column cover (`shroud` in controls/build.ts, factors 0.93 and 0.84, no source for them); that alone does not free the steel tube.

## Line bundle live, 31 Dec 2026, 22:23:31
Five files (Pipes.tsx, Underbody.tsx, lines.test.ts, data/fixings/outside.ts, ui/wrong/spots.ts); backup /tmp/claude-1000/s/755234418129/scratchpad/shot-hand/live-before-lines-222330 (scratch folder, not permanent).
- PHOTO: order at the clip (v5664_28.jpg). EST: spacing (`ROW`), the place where the pairs change sides (x 0.77 to 0.87), the run over the tank (`OVER_TANK`), the cover clip at z -0.195.
- The fuel lines pass round the outside of the pump lead and its grommet (0.268, -0.052): a change to `buildTankWires` or `OVER_TANK` must keep that; lines.test.ts checks it.
- Smallest gaps: 1.3 mm between the fuel lines at x 1.05, 1.3 mm brake pipe to floor at (0.284, 0.322, -0.229), 1.6 mm fuel lines to the pump ring. Handbrake cable to brake pipes 7.9 mm.
- Open: the two fuel lines start beside the pump's outlet and do not join it.

> The section below from 22:38 is the measuring. Its patch column-pump-draft.patch is REPLACED by three patches, see the last section. Do not apply it.

## Next step, prepared 31 Dec 2026, 22:38: column, pedals, pump top (NOTHING of this is live)
Draft: column-pump-draft.patch beside this file, five files in src/scene, made against live of 22:38. Not ready to copy: see "Blocks" in both parts. Working copy: /tmp/claude-1000/s/755234418129/scratchpad/shot-hand/p1 (scratch folder, not permanent; older than the dark studio, so never copy whole files from it).

### Column and pedals
Smallest move that clears everything measured: lower joint 10 mm to the car's left (`JOINT_LOW` z 0.2902 to 0.2802) and a larger notch in the grey surround. Wheel, column length and pedals stay.

| Gap, mm (pedals through their full travel) | live | joint 10 mm left |
|---|---|---|
| shaft to brake arm | 14 | 19 |
| shaft to pedal bracket and springs, at rest | 10.3 | 15.7 |
| shaft to brake pad | 49 | 52 |
| shoe on the clutch | 41 | 32 |
| shoe on the brake | 26 | 24 |
| shaft to the steel part at the pinion | 19.9 | 14.9 |

- At 20 mm the clutch shoe has only 23 mm and the pinion part 11.9 mm, so 10 mm is the better compromise.
- The pinion follows the joint. The hole in the toe board does not: `SHAFT_HOLE.z` in chassis/geo.ts must go from 0.2534 to 0.2465 (in the draft).
- Notch: half width 77.5 mm, top at `LOW` (0.888). Cover and steel tube no longer cut the surround: nearest vertices 4.1 mm (cover) and 56 mm (tube).
- **Blocks:** the notch leaves a raw square corner in the grey trim and a dark gap above the column cover, both in the driver's view. It needs a finished edge, probably together with `sill` in dash/build.ts, and then a comparison with the photos.

What the drawings show does not fit yet:
- DRAWING (US parts drawing SLN4B3200; manual SAA2E00F00000057101KDAD01, SAA2EK0F00000057101MCAD01): lower shaft about 0.6 of the column's length, small bend at the upper joint. Read by eye from perspective drawings. Ours: 1.27 and 29 degrees.
- Lengthening our column (`COLUMN_END` 0.36 to 0.48) gives 0.71, but the bend grows to 39 degrees and the shaft runs 12 mm into the brake light switch and touches the brake arm. It would need switch, bracket and brake arm about 20 mm further right.
- So length and bend cannot both be met with the present wheel and lower joint. The joint's height and place are EST; the wheel is PHOTO (15/11/6 mm, 3 degrees).
- Open: a side view or a measurement of the lower joint or upper joint in a right-hand-drive car. Until then do not lengthen the column.

### Pump top and fuel lines
Honda's drawings (SAA2E07A20326428301KBAD02 and KBAD04, scaled on the 140 mm lock ring; direction in the car good to about 15 degrees). From the pump's centre, mm, x forward, z right:

| Part | x | z | points |
|---|---|---|---|
| feed outlet, with quick-connect fitting | -32 | -10 | forward, about 43 long |
| vapour outlet | -10 | +13 | backwards, about 32 long |
| third hose | +12 | +37 | backwards |
| electrical plug | +32 | +15 | |
| blank boss | -8 | -39 | |

- The draft (chassis/pumpTop.ts) draws the three outlets, the blank boss and the fitting, and both lines now start on their outlets.
- **Blocks:** the feed overlaps the electrical plug by 1.7 mm, because our plug sits at (+14, -18). lines.test.ts fails on this, rightly. Plug and lead (`buildTankWires`, wiring/rearShapes.ts) belong to the wiring agent; proposal: plug to (+32, +15). Not yet discussed with them.
- **Blocks:** the vapour line has only 0.4 mm to the floor at (0.121, 0.344, -0.025) and 0.7 mm to the pump ring.
- The vent valve is on the wrong side: drawing about (0.04, -0.06) in car x, z; ours (0.09, +0.03).
- The third hose is not connected to anything in the draft. No picture of the drafted pump top has been taken.

### Route over the tank: ours is wrong
From the tank drawing SAA2E07A20326428001MAAD02, car x, z in m, good to about 0.03, up to 0.06 far from the pump:
- Feed: ring front (0.27, 0.00), (0.315, -0.04), (0.32, -0.08), (0.30, -0.13), clip A (0.25, -0.16), (0.18, -0.23), clip B (0.14, -0.30), left corner (0.15, -0.39 to -0.44), clip C (0.24, -0.45), down the front at (0.34 to 0.37, -0.35), (0.53, -0.22) into the bundle.
- Vapour: from the rear (0.09, 0.05), (0.15, -0.09), (0.165, -0.13), clip B, corner, clip C, (0.30 to 0.37, -0.35), (0.54, -0.24).
- Ours drop over the front edge near z -0.23. Photo v5664_28.jpg agrees with the drawing there: all four lines climb over the edge at about 45 degrees to the car's left.
- Room between tank and floor along that route: about 12 mm at x 0.14, 22 mm at x 0.22 to 0.26, 13 mm at x 0.30 to 0.34. An 8 mm line fits.
- Rear brake pipes: the drawings put them left of the fuel lines, clip D at about (0.17, -0.46). Open: over the tank or beside it.
- All these pictures are of left-hand-drive cars; the same route on the UK car is an inference.

### Order for next time
1. Agree the plug's place with the wiring agent. 2. Pump top, both pairs over the tank and the vent valve in one step. 3. Joint and toe board hole. 4. Notch with a finished edge, compared with photos.

## Pump step, prepared 31 Dec 2026, 23:05 (NOTHING of this is live)
Three separate patches beside this file, each fits live of 23:02 on its own and together. W = /tmp/claude-1000/s/755234418129/scratchpad/shot-hand (scratch folder, not permanent), merged copy W/pumplive.

| Patch | What | State |
|---|---|---|
| pump-step.patch (9 files) | pump top, plug, cover, opening in the floor, route over the tank | nearly ready, see "Before live". Contains the wiring agent's pump-plug-draft.patch: do not apply that one as well |
| steering-joint.patch (2 files) | lower joint 10 mm to the left, toe board hole with it | types clean, 47 tests of controls and chassis pass on top of the pump step |
| dash-notch-draft.patch (1 file) | larger notch in the grey surround | NOT ready: raw corner in the driver's view |

### What the pump step does
- **Opening and cover** (new chassis/pumpCover.ts): the floor had no opening over the pump. Now 82 mm radius (CHART: the circle in Honda's repair chart; the drawing gives 85). Cover from KBAD02: four screws on a 103 mm radius, step, ribs, boss, grommet 44 mm behind the middle. EST: heights, screw size, steel. The disc pressed into floor and carpet at that place is gone.
- **Vapour line**: the tight place lay inside the real opening. Now 1.6 mm to the floor, 1.6 to the cover, 2.0 to the ring.
- **Lead** (wiring/rearShapes.ts, the wiring agent's file): over the cover, through the grommet, forward to the plug at (+32, +15). Clip on the cover DRAWING; rest of the way EST.
- **Third hose** joined to the breather beside the filler neck. EST that it is this hose.
- **Vent valve** moved behind and left of the pump (0.055, -0.06), DRAWING about 30 mm. Nothing is connected to it yet.
- **Route** (new chassis/overTank.ts): fuel lines to the tank's left corner, two clips, then forward and down at a slant. Clip B is 0.05 further forward than in the drawing, because our tank leaves only 12 mm at x 0.14. The fuel tank's card already says "Route of the fuel lines estimated".
- **Rear brake pipes** moved too: they had to, or they would cross the fuel lines twice. They now run outside them round the corner and in behind the tank, as the drawings show. EST: over the tank's left side and not beside it.

### Smallest gaps, mm
Feed to floor 1.1 at (0.294, 0.321, -0.327); vapour to floor 1.6; brake pipes to tank 2.0, to floor 2.2; third hose more than 0.9 everywhere; pump lead to carpet 0.1 at (0.158, 0.361, 0.002). Against the saved whole car of 22:18 the four lines touch nothing new. Cover, lead and third hose were only checked against floor, carpet, tank, ring and lines.

### Tests
lines.test.ts has two new tests: gaps over the tank with cover and lead under the carpet; and every shape built for the underbody is really drawn (without it the tests stayed green while cover and pump top were missing from the page).

817 related tests (scene, data, search) pass on the merged copy, types clean, no page errors. Triangles: about 8,700 more, nearly all in the underbody shapes; download size not measured.
Pictures: W/pfsheet.png (cover on the floor, tank's front from below, route) and W/pusheet2.png (pump top with the cover left out). No picture yet of the lead on the cover, nor of the brake pipes' new way from above.

### Before live
1. Wiring agent: look at the new lead in their file. 2. Owner of frame/floor.ts: one import and one line for the opening. 3. Whole-car clash run with the new shapes. 4. Review.

### Open
- The cover opens the fuel tank's card; it has no card, name or marked screws of its own yet.
- Does the lead's 0.1 mm to the carpet need more room? The carpet is soft and lies on it in the real car.
- Which hose goes to the vent valve; what the third hose really is.
- All route drawings are of left-hand-drive cars. A photo of the tank's top in a right-hand-drive car would settle both pairs.

## Pump step after the reviewer's three points, 31 Dec 2026, 23:52 (NOTHING of this is live)
pump-step.patch is saved again; it replaces the version of 23:02 and fits live of 23:52. Where this section differs from the one above, this one counts. steering-joint.patch is unchanged.

1. **Grommet and clips:** grommet 55 mm across (DRAWING KBAD02), laid along the cover's slope. Second clip added on the opposite side. It is empty: in the drawing a harness crosses the whole cover through both clips and the pump's lead branches off it. Open: where that harness goes on to.
2. **Lead under the carpet:** smallest margin 3.1 mm over the cover, the same with the phone's thinned shapes. The carpet now rises 3 mm over the cover (`PRESS.overPump` in chassis/geo.ts, EST; the version on live also raises it there, by up to 4 mm). A second tight place, 0.5 mm at the tunnel's step (x 0.374), is gone too: the lead follows the floor there. The new test takes every corner of lead, cover, screws, grommet and clips, full and thinned to 1 mm with the page's own encoder, limit 1 mm.
3. **Numbers:** cover 74660SAAJ01 was already on the fuel tank card (data/numbers.ts line 969), nothing to add. The screw 9390125220 (5 x 12) is NOT entered: the UK list prints it only for the tank's page, without naming the cover. The model's screws use that size, marked EST. The list also has a 5 mm screw grommet, 91601SH3013, four in the US list: probably what the screws go into.

**Found on the way: the lead ran through the feet of the gear lever's housing** (x 0.31 to 0.45). Both lanes did, z -0.052 on live and z 0.034 in the plug draft. It now runs between the feet at z 0.002, checked against the saved whole car, with a test. Wiring agent: please look at this in rearShapes.ts.

Third hose is black now, like the other pipe ends.

Checks: types clean; 140 tests (chassis, frame, wiring, data) and 590 (interior, search) pass. src/perf not run: a run that included src/perf/bake did not finish in 105 seconds. Pictures beside this file, no page errors: pump-lead.jpg (lead on the cover) and pump-brakes.jpg (brake pipes from above). For them carpet, console, seats, handbrake and rear heater duct were left out, for the second the floor too; the lead was switched on by hand, because the page draws it only in the wiring view.

Before live: the wiring agent's look at the lead, the floor owner's yes, whole-car clash run, full tests, the reviewer.

### Update, 31 Dec 2026, 23:54
- The wiring agent agrees with the lead's path. Their two small height corrections in rearShapes.ts are in, and pump-step.patch is saved again. The lead is still at least 1 mm under the carpet at every corner, full and phone shapes (test); types clean, 140 related tests pass (chassis, frame, wiring, data). The exact margin was not measured again, and the pictures are from before this change.
- The reviewer finds the opening in the floor right.
- Before live: whole-car clash run, full tests, the reviewer's look at the changed patch.
