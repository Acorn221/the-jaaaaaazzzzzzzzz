# ABS (agent a9a4dbb7cfefd80ab), started 31 Dec 2026 16:41

Scratch: S = /tmp/claude-1000/s/755234418129/scratchpad ; mine S/shot-abs (pictures ref/, downloads dl/, place solve py/place.py).

## Sources
| What | Address or file | Car | Shows |
|---|---|---|---|
| Unit off the car, motor side | https://erepar.fr/reparation/honda/jazz-1-2002-2008/abs-esp-jazz-1-2002-2008/reparation_abs-honda-jazz-honda-nisshinbo ; ref/e1big.png | Jazz 2002-2008; steering side and engine not given | block, round motor with 2 ears, 2 studs, plugs in 2 ports, plug mouth beside the motor. Named "Honda Nisshinbo" |
| Unit in the bay | https://redriven.com/reviews/honda/jazz/used-honda-jazz-gd-review/ ; ref/r54unit.png | right-hand drive, i-DSI, Australia, year not given | top face: 4 pipes, 3 plugged bores, red marks; inlet nut high on the motor face, front end; comb clip for pipes behind; red part at the outer front corner |
| Same | S/refs/extra/Gd3engine.jpg ; ref/gd3unit.png | right-hand drive GD3 1.5; address not known | same block; nuts yellow plated; both inlets on the motor face; white label outboard; dark housing in front; same red part |
| Manual: 25-pin list, system | S/docs-chassis/manual/SAA2E06D10600000000CAAT10.HTML | Honda, this body, 2002 on | all pin colours; pin 16 "EBD" drives the brake warning lamp |
| Manual: removal | ...06D10600012345KDAT10.HTML | same | lock pulled UP ejects the plug; six pipes; two 6 mm nuts |
| Manual: sensors | ...06D10600065301MAAT00.HTML, KBAT00.HTML; S/refs-gaps/hm/...KBAD01, 02.png | same (rear drawn with drum brakes) | MAGNETIC ENCODER front and rear; air gap 0.5 to 1.5 mm; 6 mm bolt 9.8 N.m; routes of leads |
| Manual: wheel bearing | ...00B20200036401KBAT20.HTML | same | front bearing carries the encoder (brown), on the knuckle side |
| Manual: pipes | S/refs-gaps/hm/SAA2E00D14300014751MAAD01.png | left-hand drive drawing | unit right front; six pipes in one flat bundle; pipe nuts at unit, master cylinder, hoses 15 N.m |
| Parts drawings | S/docs-parts/hondapartsnow/v/abs_modulator.png, brake_lines_abs.png | 2008 US Fit, left-hand drive, OTHER unit | bundle, block clips, bracket principle only |
| Rear sensor photos | carparts247.co.uk/bremi-102789.html (57470-SAA-003); winparts.co.uk p1406606 (57475-SAA-003) | Jazz II 1.2 and 1.3/1.4 i-DSI | body with brass bush, two sleeves, stiff channel, holders, round grommet, orange 2-pin plug |
| Numbers | search results only, eBay pages refuse automated reading | Jazz GD, one listed as 2007 1.4 i-DSi SE | 57110-SAA-J50, marked SAA-J5, A4.0440-0139.6 |

Not opened: eBay, ecutesting, autotronics, controlunits, autodoc (all refuse automated reading).

## Decisions
- Unit: Nisshinbo, most likely 57110-SAA-J50. Maker from one repairer's page (a second in a search result), number from sellers' listings. Not checked against a VIN; the card says "likely, check by VIN".
- No separate brake balance valve: the unit does it (EBD on pin 16; none in the US list for the ABS car).
- The toothed ring on the outer driveshaft joint is WRONG for this car, and so was the rear 48-tooth ring: both are smooth magnetic rings.
- Place of the unit: two camera solves, r54 (mine) and kolesa m_12 with m_10 (the A/C agent's). They differ by 1.5 cm; the unit stands between them. Doubt about 2 cm.
- Size from the M6 studs in the unit photo: 77 x 44 x 97 mm, motor 58 mm across. DERIVED, 10 percent.
- Bends of the four outlet pipes: read off r54 with its camera, heights by continuity from the nuts, about 1 cm. The front outlet's pipe is hidden under the A/C hose for half its way.
- Front sensor plug: an orange plug lies on the arch ahead of the strut tower in kolesa m_12 (solved x 1.38-1.43, y 0.65, z 0.53-0.55). Taken to be the ABS one: same orange as the rear one, harness end points forwards. NOT PROVEN.
- Rear sensor plug: about 6 cm above the floor grommet (lead photos). The wiring agent has taken this place (show-wiring/w3 rearShapes.ts).
- Rear plug halves, checked 18:41 by building both from source: the wiring agent's nose sits 9 mm in my mouth, 0.8 mm clear of the walls. My half was turned so that its latch side is up and got a slot for the other half's catch (ROLL_R in corner/sensors.ts). ESTIMATED: the slot and which side is up.

## Estimates
Which outlet feeds which wheel; bracket; depth of the control unit; plug cover; the way of the pipes behind the comb clip; block clip at x 1.283; 10 mm hexagon of the pipe nuts; master cylinder ports; front sensor's shape (taken from the rear one); all sensor and lead places to 1-3 cm; ring sizes. A red part at the unit's outer front corner shows in two photos: not identified, not drawn.

## For the lamps agent: front rail and washer cap against photo r54
Measured 31 Dec, 17:45, through the photo's fitted camera (S/frame/t2/ba4.json) at the height of our own rail; script S/shot-abs/py/rail.py. Ours = live's shapes of 16:36 (rail: scene/Body.tsx; cap: scene/bay/Bay.tsx). Nothing of this was changed by me. Live's body files changed at 17:41; the diff touches the bonnet's rear corners, bumper seams and grille dish, and a new picture with those files shows this rail at the same place.

**Rail, inner edge, driver's side: ours lies 13 to 25 mm too far in towards the engine, so it hides part of the ABS block.**

| Place in the photo (x, z) | Ours too far in, mm |
|---|---|
| 1.577, 0.534 | 13 |
| 1.607, 0.521 | 21 |
| 1.623, 0.510 | 24 |
| 1.642, 0.498 (widest error) | 25 |
| 1.655, 0.480 (corner by the lamp bolt) | 17 |
| 1.683, 0.477 | 14 |
| 1.697, 0.472 | 11 |
| 1.704, 0.461 | 4 |
| 1.712, 0.444 | 1 |

Lamp's bolt at that corner: ours (1.660, 0.482), photo (1.634, 0.500), both at our height 0.796; ours is 26 mm too far forward and 18 mm too far in. Round hole in the rail: ours 20 mm too far in.

**Washer cap: the size is right (59 x 65 mm; photo 58-59 x 67-69), the place and the turn are not.** One photo cannot tell height from depth, so either:
- at our height (y 0.745): photo's middle (1.652, 0.428), ours (1.625, 0.411): ours 28 mm too far back and 18 mm too far in; or
- 25 mm lower (y 0.72): photo's middle (1.628, 0.423): ours 12 mm too far in, right in x.

The cap's pointed end looks forward in the photo and towards the engine in ours: about 80 degrees apart.

Doubt: a few millimetres from the camera and from reading the edges by eye. The front end of the table agrees with the photo to 1-4 mm, so the camera is not simply shifted there.

## NOW: both steps are live
- Step 1 (unit, plug, bracket, six pipes): live since 31 Dec 19:38:37, backup S/shot-ac/live-193837/src.
- Step 2 (sensors, rings, leads): live since 31 Dec 21:04:00, backup S/shot-abs/live-210400/src, list files.txt beside it. New file: scene/chassis/corner/sensors.ts. NEVER put these old files back whole: later steps (suspension, wiring, loading) build on the same files. To undo, tell the reviewer first, then take out only this step's lines from the live of that day: S/shot-abs/step2.patch, tried with `patch -R -p1` on a copy of src, conflicts by hand.
- Before step 2's copy: types clean, 595 related tests pass on the merge with the fault finder. Full tests on live of 21:04, run by the loading agent (aecda6308b9a0d914): 942 passed, 1 failed because of an old index.html in its copy. Reviewer confirmed the page on phone and wide. Second full run, by the part numbers agent on live of 21:12:45: 933 passed, 1 skipped, 0 failed. Size of live of 21:04:19 (loading agent, without the still picture of about 30 KB): phone first view 3,358 KB of 3,500 and 259.4 thousand triangles, full 5,852 KB of 7,500; absSensors 95 KB full, 73 KB phone.
- Clash run abs4 against abs3: no pair with wheel corners, sensors, leads or driveshafts new or more than 0.1 mm deeper. Thirteen new or deeper pairs in other parts are on the reviewer's later list.
- Rear wire's card: viewing direction changed to [-0.3, -0.3, 0.9]; the old one ended over the rear door. Late loading does not change the view: same camera place with the parts loaded before or fetched now. Settling took 7 to 14 s in most runs on a busy machine (19.6 s once); not timed on a quiet one.
- Test copies need live's own index.html as well (ui/start.test.ts compares it with Hud.tsx).
- Still to do some day: the longer rear channel (below), and everything under "Estimates".

The sections below are the history up to the copy.

## Files (as of the afternoon)
- Step 1, unit and pipes: S/shot-abs/step1/src, rebuilt on live by `bash S/shot-abs/step1.sh`. Goes live with the A/C step (a07564dc87763f8e5 leads).
- Step 2, sensors, rings, leads: S/shot-abs/step2/src, rebuilt by `bash S/shot-abs/step2.sh`, which also makes S/shot-abs/t3 = live + both.
- Working copy S/shot-abs/app; untouched base of 16:46 S/shot-abs/base/src.
- Step 2 also takes the 50 teeth off the driveshaft joint (coordinator's decision), with the gearbox agent's lines from S/gbx/w4 and its card gbOuterJoint; noted in gbx.md for that agent's later merge.
- Checks without a browser: py/over.py, lay.py (over r54), clear.py (unit to live shapes), sens.py (sensors, both sides, body 60 mm down). old/zz.search.test.ts searched the front loop.

## State
Log of the evening of 31 Dec, before step 2 went live.
- Step 1 (14 files, scene/find/Tap.tsx is new): with the A/C merge (a07564dc87763f8e5). That agent reports its clash check and full tests done, card check and pictures running, then the reviewer.
- Step 2 (14 files): sent to the reviewer (abbfd4d93517b465a) for content and pictures. Goes live after step 1: its front lead is clear only of step 1's new brake pipes (9.6 mm at worst, against 0.1 mm to the old ones).
- Both steps on live of 18:30 (crash bar): types clean, 377 related tests pass. Full run on live of 17:54: 678 passed, 1 skipped; repeat at the real merge.
- Clash run "abs3" (S/shot-clash/runs/abs3, 33 positions, live of 17:54 with both steps): the rear lead no longer touches its bolt. Left: the front loop bends 1.4 mm into its own sleeve at full lock and full bump (2 of 33); the old bonnet cable in the pump motor goes with step 1. The rest are bolts in holes, grommets and clips in sheet metal.
- After the reviewer's approval of step 2's content (18:45): front plug "most likely" in the card's main text; stands warning on both ring cards; rear plug half turned and slotted; rear lead's channel got the real part's open holder and pair of open hooks (`hook` in corner/sensors.ts, from the Bremi and Japanparts photos). ESTIMATED: which way the hooks open and what they grip. They are on the inner side because outside they come within 1.2 mm of the wheel. No new close places at rest and with the body 60 mm down (py/sens.py); no browser clash run with the hooks yet.
- Both steps on live of 18:51 (Show wiring): types clean, 353 related tests pass.
- Step 1's text on the unit's nuts: plug and six pipes off first, then the nuts (py/cards.py).
- Pictures: S/shot-abs/shoots.sh (photo view m_12, front loop at both locks without the wheel), shoota.sh (rear lead alone; needs t9/alone.html and t9/src/zz.alone.ts, never to be merged).
- Reviewer accepted all five points and the changed channel (19:25). At the merge after step 1: types, full tests, cards.mjs, sizes, full clash run, new absRearLead picture, then ask for "copy now". Agent af5da1bc53f4ec1c8 changes the red texts in targets.ts first: keep its lines and care.test.ts, and see that the ABS ring and wire cards are covered there.
- For later: the rear channel should be longer, with its bend at the hook end and some free lead before the first sleeve (photos s1, s3, s4 in S/shot-abs/dl/sens). The card says it is simplified.
- 19:29: step 2's card texts shortened to the user's new wording rule (passed on by af5da1bc53f4ec1c8): facts plain, sources one line each under "How we know", guesses tagged "Estimated" or "Position estimated". This replaces the longer notes the reviewer saw. Step 1's texts are left as they are; that agent cleans them up.
- Both steps on live of 19:27:55 (safety texts, care.test.ts): types clean, 413 finder and data tests pass.
- Step 2 is now 15 files: it adds the ABS sensor, ring and wire cards to ui/find/care.test.ts (py/cards2.py).
- The rear wire's card with the new hooks is NOT photographed yet: the run of 19:12 ended in the queue at its time limit. S/shot-abs/shots/card-absRearLead*.png are from 18:46, before the hooks.
- Step 1 is LIVE since 19:38:37 with the A/C step (backup S/shot-ac/live-193837/src).
- Step 2 is merged on live of 19:49:53 (part numbers, "view stays put"): fixed copy S/shot-abs/m, 18 files, made by `bash S/shot-abs/snap.sh`. golive.sh is a dry run; golive.sh GO backs up and copies. Checks: final.sh (full tests, heavy.lock), size.sh (build.lock), page.sh (late loading, all cards), early.sh (clash run abs4, two pictures).
- Coordinator, 20:00: not in the first view. The sensors, rings and leads are their own shape file `absSensors` (perf/builders.ts), drawn through <Abs> in corner/Corners.tsx when `useNeed('wheelSensors')` (perf/needs.ts) or "Show wiring" is on. With them in `corners`, the phone's first view was 3,431 KB of 3,500.
- The wiring agent (aa705690ef4fb1feb) draws the harness halves of the front plugs in BodyElectrics.tsx under the same condition. Tell it if the condition, its name, or place or turn of the front plugs changes, and in one line when step 2 is live.
- The performance agent (aecda6308b9a0d914) merges onto step 2: it moves the last subframe <Part> out of Corners.tsx and adds a rule `underneath` to perf/needs.ts. Tell it when step 2 is live, and before any change to those lines or to the condition in useNeed().
- Size of step 2 at 20:06: phone first view 3,358 KB of 3,500, full 5,849 KB of 7,500, without the still picture (about 30 KB). absSensors: 95 KB full, 73 KB on phones.

## Cards and clicks
- The last argument of spot(...) must be the id of a real <Part> that holds the mesh, or be left out if the mesh is in none. Otherwise the card stays on "Still loading this part" for ever; no test shows it. src/ui/find/cards.mjs lists such cards as "stuck".
- Meshes in no <Part> do not react to a click. <Tap id> in scene/find/Tap.tsx opens their card. Inside a <Part> the mesh's name is enough.
- Checks in the browser: S/shot-abs/shootc.sh (pictures of the cards), shootk.sh (clicks on every ABS piece); both FOLDER PORT OUT.

## Evening, last state before the copy (20:38)
- Step 2 merged on live of 20:37:29 (wording, part numbers 1 to 3, door mirrors): S/shot-abs/m, 20 files, types clean, 532 related tests pass. Card texts follow the wording step's style; wire cards have the open tag "Route estimated" (ui/find/guessed.ts).
- Reviewer: content approved. Accepted: loading check (six cases), all 412 cards, size (phone first view 3,346 KB, full 5,838 KB). Wheel taken off by the card's button: nothing jumps (S/shot-abs/jump.mjs).
- Still needed for "copy now": clash comparison (run abs4) and the pictures of absRearLead and absRing. Full tests may run on live after the copy (after.sh).
