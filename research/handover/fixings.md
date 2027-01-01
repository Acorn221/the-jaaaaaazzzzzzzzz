# Handover: fixings (clips, screws, bolts, nuts)

S = /tmp/claude-1000/s/755234418129/scratchpad/fixings. My copy of the app is S/v, my server is port 5231 (its process number is in S/v.pid). State on 31 December 2026, 17:30.

## State
- **Live**: 366 markers, all in src/data/fixings.ts. Live has none of what follows.
- **Batch 1, corrected after the review, waits for the crash bar**: 511 markers (dipstick bolt carried over). 10 marks on the pillar for the rear hinges and strap were taken out: a photo of a 2008 car shows bare paint there. The front bumper's card now lists the screws and clips underneath too (field `also` in kit.ts, one line in ui/find/Card.tsx).
  - data/fixings.ts now only joins data/fixings/{kit,outside,bay,doors,engine,under,cabin}.ts. Same exports, plus `ridesOn`.
  - data/fixings/ride.test.ts is new.
  - scene/find/Fixings.tsx: marks on a door or the bonnet swing with it. This is the interface agent's file.
  - scene/bay/Undertray.tsx and undertray.ts: drawn heads for the arch liners and the rear bumper, and two small tabs under the rear bumper.
- What each group has and lacks, the recheck of the old 366, and the notes for the suspension agent: research/fixings-audit.md.

## Going live
1. `bash S/one/merge.sh` copies live into S/v and leaves my files on top. It stops if live has changed one of mine.
2. Types, full tests, pictures. Then the reviewer (abbfd4d93517b465a).
3. `bash S/one/install.sh` merges live into S/v (one/merge.py carries over marks others added to data/fixings.ts, and stops if one would be lost), checks types and compares. Then the full tests in S/v and ui/find/cards.mjs on port 5231. Then `bash S/one/install.sh go`, which stops if live moved in between, backs up and copies.
4. Then tell every agent with a copy that new markers go into the area files.

## Tools
- `bash S/one/go.sh`: writes the copy's markers to S/audit/fv.json and lists those more than 4 mm from a surface. It uses the clash agent's read of live from 16:32, so shapes made later show up as false alarms (the two clips under the rear bumper). The three heater mounts are in the middle of their bolt holes, which also counts as 4.5 mm.
- `python3 S/one/q3.py ID…`: every surface along the marker's own line, in mm from the marker.
- `python3 S/one/small.py PART…`: every bolt-sized piece of a part, with place and size.
- `python3 S/tools/ds.py OUT WIDTH COLUMNS PAGE…`: drawings on one sheet. `S/tools/pg.py`: a page's text.
- `node S/tools/b1.mjs PREFIX 'VIEWS'`: pictures, with BASE set to the server. Launching waits for a browser place by itself.
- Do not run again: one/batch1.py, batch2.py, batch3.py, fix1.py, heads.py, strk2.py, tools/split.py. Each adds or changes markers once.

## Open
- Next: under the bonnet and engine ancillaries, then fairings, sill covers, number-plate trim, mirrors, brake pipe clips, engine mounts.
- Boot and cabin (groups 7 to 12) are for a second agent. It also has 6 boot markers off their surface, and the tailgate's marks do not swing with it yet: add them to `ridesOn` in kit.ts.
- Not found: torque for door hinges, strikers and the exhaust's front and middle joints; rear hub torque for discs; engine cover nut and idler torque; oil filter type.
- For the interface agent: door hinges, strikers, bonnet pad and bonnet seal belong to `body`, so no card of their own lists them. They need entries in ui/find/spots.ts.

## State at the end of the evening of 31 December (S = /tmp/claude-1000/s/755234418129/scratchpad/fixings)

- Batch 1 (511 marks) is APPROVED by the reviewer, not live yet. It shares one copy with "Show wiring" (agent aa705690ef4fb1feb), after the crash bar is confirmed on live.
  When that agent names its folder: `bash S/one/into.sh FOLDER`. It merges my files in, keeps marks others added, stops if one would be lost, then runs types and data tests. Check that dipstick-bolt, beam-low-R, beam-low-L, beam-high-R and beam-high-L came over. The wiring agent runs the full tests, cards.mjs and sizes, and copies to live.
- If it has to go alone: `bash S/one/install.sh`, full tests in S/v, cards.mjs, then `bash S/one/install.sh go`.
- Marks measured against the shapes after the lamps' second switch: no bumper, grille or lamp mark is more than 4 mm off, except the 2 clips under the rear bumper, whose tabs are new in this batch.
- Batch 2 is written in S/w, no pictures and no review yet: 50 marks: engine mounts 24, water pump 9, fans 8, throttle 4, fuel rail 2, thermostat 2, reserve tank 1; 28 of them estimated. Measured: none more than 4 mm off.
- Left out on purpose: the clutch master cylinder's 2 nuts (Honda draws them on the pedal side, the model has them in the engine bay) and the brake master cylinder's 2 nuts (the model has none). Torques are known: 13 and 15 N·m.

## For whoever owns the doors

- The model has rear hinge plates and bolt heads, and a check strap bracket, on the pillar beside the striker. A photo of a 2008 UK car (critic-cabin/dl2/21.jpg) shows bare paint there: the hinge arm goes in at the pillar's front edge.

## For the brakes: nuts of the two master cylinders (nothing is marked until the model is right)

The owner of the brakes and clutch has to correct the shape first. Coordinates are the car's axes in metres: x forward, y up, z to the car's right.

- **Clutch master cylinder**, `src/scene/bay/clutch.ts`, function `clutch()`. The model draws its 2 hexagon nuts on the flange in the engine bay, at (1.134, 0.7265, 0.2085) and (1.134, 0.7265, 0.2555). Honda's drawing SAA2E01E34116317031KBAD02 shows the 2 nuts (C) on the pedal side, inside the cabin: the studs belong to the cylinder and go through the bulkhead. So the nuts belong behind the bulkhead at the same height and side, and the engine bay side has none. 13 N·m, 8 x 1.25 mm.
- **Brake master cylinder**, `src/scene/bay/Bay.tsx`, part `servo`. The model has no nuts between cylinder and servo. Honda's drawing SAA2EM0D14300014781KDAD02 shows 2 nuts (D) on the servo's studs, one on each side of the cylinder's flange, on the engine bay side. 15 N·m. The brake pipe nuts (B) are also 15 N·m.
- KDAD01 of the same page shows a bolt for the clutch fluid tank's bracket, 9.8 N·m. The model has none marked.
- The servo's own 4 nuts are in the US parts list only. They are on the cabin side, behind the pedals. No torque was looked up.

Both drawings are from the European Jazz manual, 2002 to 2005 edition. Whether they show a right-hand-drive car was not checked, so take the side from the model and photos. Once the nuts are drawn, tell the fixings agent: suggested ids `clutch-master-nut-1`, `-2`, `brake-master-nut-1`, `-2`.

## State at 18:45 on 31 December (replaces the section "State at the end of the evening" where they differ)

- Batch 1 is merged into the shared copy S/../show-wiring/m1 (515 marks, with crash bar and dipstick) and live since 18:51.
- Batch 2 (engine bay, 50 marks): reviewed, small fixes made. Goes live in the third shared copy from then, with the headlight plugs. Folder S/b2 (made on live of 18:51).
- Batch 3 (72 marks: boot, tailgate, rear belts, pillar and sill trims, front belts, window glass and channels; the old boot marks that were off are moved onto the model). Folder S/b3.
- Batch 4 (42 marks: steering wheel and column, airbags, control unit, inner glovebox, gear lever housing, seats, nuts under the rear lamps). In S/w.
- New: `data/fixings/counts.ts` holds what a source counts, with a pattern for the ids that are marked. The card then says by itself what has no mark ("Not marked, because their places were not found: ..."). So never write in a text or note how many are marked; `counts.test.ts` checks that.
- New: `boot.ts` and `seats.ts`. Ids that start with `gate-` swing with the tailgate, ids that start with `glass-` go up and down with the window.
- My small changes in files of others (parts.ts, places.ts, targets.ts) are in `S/one/texts.py FOLDER/src`; with a second argument `2` only what batch 2 needs. It stops if a text has changed. Take live again first: the handbrake step changes parts.ts and places.ts.
- Merging: batch 1 is live since 18:51, so one/merge.py, into.sh and install.sh are done with. Use `python3 S/one/into2.py FOLDER BATCH [BASE]`: three-way, stops on a conflict or a lost mark, never on live. Order: `S/b2`, then `S/b3`, then `S/w S/b3`. Tried in a row on a copy of live: 515, 565, 637, 679 marks, and the result equals S/w.
- Do not run again: one/batch3b.py, batch3c.py, batch4.py, batch5.py.
- For whoever owns the steering column: Honda draws the column's 2 nuts and 2 bolts from below; the model shows their heads on top of the mounting plates.

## State at 19:20 on 31 December (replaces the sections above where they differ)

- Batches 2, 3 and 4 were approved by the reviewer on content and go live together (679 marks), in one copy with the wiring agent's headlight plugs, after the part numbers and torques step. Everything is in S/w; S/b2 and S/b3 are no longer needed.
- Merge: `python3 S/one/into2.py FOLDER v4` (batches 2 to 4) or `... FOLDER w` (with batch 5, only after its review). It also runs `S/one/texts.py`, which holds all my changes in files of others: Card.tsx, places.ts, targets.ts, parts.ts and data/torques.ts. Both can be run twice without harm. They stop if a text or a torque row they need has been renamed.
- Torques: `data/torques.ts` (part numbers agent) is the main list, by fixing id. texts.py adds my ids to 24 of its rows and adds 3 rows for the rear doors. Where two pages of the manual disagree (`mount-rear-long` 59 or 69, `mount-top-short` 39 or 49) the fixing itself has no torque, so that the card shows both.
- New torques found in the text of the manual's drawings (scratchpad/shot-numbers/all.txt): tailgate struts and latch 9.8, tailgate hinges 22, right engine mount 49 (bolts), 39 (nuts on the arm), 74 (nut in the middle), front window regulator 8, rear window channel 8 N·m.
- The steering wheel and front seats cards carry the airbag warning in red; the front belt anchors warn of the pretensioner in the reel.
- Batch 5 (31 marks, in S/w only, not reviewed yet): mirror nuts 6, radio screws 7, instrument screws 4, rear wiper 1 + 3, high brake light 2, bonnet hinges 8. All places are estimated except the wiper arm nut. S/v4 is the state without it. Do not run one/batch6.py, fix6.py or fix7.py again.
- For whoever owns the bonnet: the model has only one small plate for each hinge, on the body, and no arm on the bonnet. That is why the 4 marks on the bonnet are judged.
- For whoever owns the tailgate: Honda's drawing (SAA2E00J54300065722KBAD02, seen from inside) shows the rear wiper motor's round end towards the car's left of the spindle; the model has it on the right. The drawing is of the European car; no photo was compared.
- Doubtful: fan-5 to fan-8 (an owner of an American car says the foot only stands on a peg).

## State at 20:15 on 31 December (replaces the sections above where they differ)

- Batches 2 to 5 (710 marks) are approved and go live together with the headlight plugs, after the wording step. Merge: `python3 S/one/into2.py FOLDER w`, only w. S/v4 is not needed.
- A fixing belongs on a card only if that part comes off when it is undone (reviewer's rule). `ofItsDoor` in kit.ts puts hinge and strap bolts on the card of their own door. Rear wiper and High brake light are new entries in spots.ts.
- texts.py now also changes spots.ts, boxes.ts, Wipers.tsx and Boot.tsx (two mesh names). Do not run one/fix8.py, fix9.py or fix10.py again.
- Notes: one source line, nothing about the model. The tag shows that a place is estimated.
- To do: draw the bonnet's hinge arms, so that their 4 bolts can sit where they belong; the 4 tailgate hinge nuts above the roof lining; outer door handles; research/fixings-audit.md still describes 366 marks.

## 20:25, joint copy
- Batches 2 to 5 are merged into `show-wiring/m3` (scratch) with the wording step and the headlight plugs: 726 marks. From here on that copy is the source, not `fixings/w`.
- Sentences with "not marked" are gone from the notes where `counts.ts` counts the missing ones; the card shows them once as "Not marked: …".
- Marks that said "No torque found" although `torques.ts` has a figure are corrected: front regulator, both exhaust joints, gear lever housing. A test in `numbers.test.ts` guards the linked rows.

## 20:43, live
- Batches 2 to 5 are live since 20:43:19, 726 marks, without the wiring step (its cable and plug C136 still cut into other parts). Old files: scratch `fixings/backup-204318`. Do not put them back whole: later steps changed the same files. Take out only the failing lines, and tell the reviewer first.
- The source is live itself now. Start the next batch from a fresh copy of it.
- The driveshaft nut is on the `driveshaft` card. Its text is the reviewer's; the gearbox guide gets the same warning.
- Still open: 4 tailgate hinge nuts above the roof lining, outer door handles, speakers, the bonnet hinge arm in the model, the third bolt of the wiper frame, tailgate trim clips and cowl clips that are counted but not marked. `counts.ts` lists every known gap.
- Full tests on a copy of live from 20:49:14: 904 passed, 1 skipped, none failed. Batches 2 to 5 are done.

## 21:50, round 6 live
- 75 more marks, live since 21:50:40: 805 in all (75 from this round and 4 ABS sensor bolts from the ABS step since the 726). Full tests on the copy: 1,096 passed, none failed. Old files: scratch `fixings/backup-215040`. Do not put them back whole; take out only the failing lines and tell the reviewer first.
- New: instruments 20, trim round the fuse cover 6, cabin fuse box nuts 2, dash ends 6, impact sensors 6, carpet behind the rear seats 7, rear seat foot guides 6, seatback catches 4, tailgate handle 2, tailgate catch 2, tailgate hinge nuts 4, rear lamp screws 2, outer door handles 8. All are estimated except the fuse box nuts and the side impact sensors.
- Corrected counts: whole dash 10 bolts, not 12 (3 at each end, 2 at the tunnel, 2 at the brake pedal support). The 4 clips and 2 screws once listed for the fuse cover hold the trim round it; the lid just pulls off. The 8 clips of the seat foot covers are out, because no source gives a number.
- Outer door handles: the US list gives 4 bolts for each pair of doors. That they hold the handles is a reading, so the row is called "likely bolt".
- Impact sensors carry no tool and no method, only "Leave this to a garage". Keep it that way.
- Counted but not marked, on purpose: outside sill covers and front arch fairings (not in the model), dash trays and duct, dash bolts at the tunnel and pedal support, driver airbag bolts, side airbag nuts, column switch screw, arch liner clip and bolt on the left ledge, tailgate trim clips (Honda's drawing and the steel's holes disagree). The bonnet hinge arm is F13 in TODO.md.
- Added by others since: `canister-bracket` (21:52:40) and 4 master cylinder nuts (22:08:20), so 810 marks. All five are in the list of `estimated.test.ts`. The totals in research/fixings-audit.md are from 21:50, before these.

## Tools for the round 6 marks: what the sources we hold really say (31 December, 21:56)
Written or drawn in a source. Nothing here is live yet; `TOOL_SIZES` in `src/data/extra.ts` belongs to the number agent.

| Mark | Tool named or drawn | Fastener written | Source |
|---|---|---|---|
| dash-end, passenger's side | 21 mm open-ended spanner, only for the adjusting nut behind the bolt, if it did not wind in by itself. The bolt then has to be replaced. Bolt: hex head drawn, no size | 8 x 1.25; UK list 90111SAA003 8x82 and 90112SAA003 8x62, US 3 + 3 = 6 marks. Which length goes to which end: not told | HM 26220200000, step 14; UKP 85336 |
| dash-end, driver's side | hex head drawn, no size | as above | HM 26220200000 |
| cluster-lower-screw, cluster-upper | cross-head drawn, no size | probably 9391314420, 4x16 | HM 26220234721; a Honda fitting sheet (AII 37590, US 2007) has the same 4 and 5 screws and lists a Phillips screwdriver |
| tray-trim-screw | cross-head drawn, no size. One screw is black, one silver: do not swap them | not found | HM 26220228761 |
| foot-guide-screw | cross-head drawn, no size | not certain | HM 46166453681 |
| foot-guide-bolt, seatback-catch | hex head drawn, no size | 8 x 1.25; UK list has 8x16 and 8x20 in the seat views, which is which: not told | HM 46166453681, 46166454031 |
| lid-striker | cross-head drawn, no size | 90120SV4000, US 2 = 2 marks | HM 18573900000; UKP 85229 |
| lid-hinge-nut | no tool | 9407108080, 8 mm nut with washer, US 4 = 4 marks | HM 18573900000; UKP 85229 |
| gate-handle | hex nut drawn, no size | 6 x 1.0; 9405006080, US 2 = 2 marks | HM 18573958101; UKP 85229 |
| fuse-box-nut | no tool | 6 x 1.0 | HM 54226562001 |
| handle-outer | no tool | 934030601208, 6x12, US 4 a pair of doors; that they hold the handles is a reading | UKP 85227, 85228 |
| tail-screw | screw drawn, head not readable | not found | HM 32173100000 |
| cluster-panel, cluster-lower-clip, tray-trim-clip | none: pull by hand. For the instruments Honda says not to prise with a flat screwdriver | - | HM 26220234721, 26220228761 |
| carpet-rear | not found | not found | - |

- So one spanner size is written, the 21 mm one. Usual heads for the threads (10 mm on M6, 12 mm on M8) would be guesses and need the "usually" tag.
- The door strikers (`striker-front`, `striker-rear`) use the same screw as the tailgate catch, 90120SV4000. Honda draws it with a cross-head, so "tool not found" there can become "Phillips"; the size is still not written.

## Suspension step, 22:10
- Ray test on its copy (shapes of 21:58): 97 marks on struts, arms, subframe, rear axle, brakes, rack and arch liners, none moved. Car at rest only. Tool: scratch `fixings/tools/susp.py OLD NEW`, needs two shape dumps of the clash tool.

## Rear door latch marks, 22:38
- The door trim step moved the rear edge of the rear doors, so the six rear latch marks sat 6 to 8 mm inside the metal. Corrected, live since 22:38:00: one line in `src/data/fixings/doors.ts`. Old files: scratch `fixings/backup-223800`. If it fails, take out only that line's change.
- Same check on the other marks, car at rest: 238 marks on doors, mirrors and cabin trim, nothing else more than 5 mm off (door hinge marks up to 2 mm). 27 marks on the pipes and tank: unchanged, apart from one floor cover mark that the pipe step moved together with its cover. The belt mouldings have no marks of their own.
- Tool: scratch `fixings/tools/marks.py OLD NEW PATTERN`, needs two shape dumps of the clash tool. Repeat it after every step that moves metal.
- Full tests on live of 22:29:42, round 6 included: 1,166 passed, 1 skipped, none failed. The latch correction is in the second run, from 23:10 at the earliest.

## Cards that wrongly said "No fixings are recorded", 22:44:58, live
- Of 414 cards, 293 said it, 108 of them wrongly: 8 have marks listed under a main part, 61 have torques, 39 are welded parts. The first now list the marks, the second point to "Torques", the third no longer have the heading. 185 still say it, rightly.
- Files: `src/ui/find/Card.tsx` and bay, doors, engine, outside and under in `src/data/fixings`. Old files: scratch `fixings/backup-224458`.
- purgeValve, oilPump, gbReleaseFork and gbReleaseForkBolt have a torque row that says no torque was found, so the "Torques" pointer leads there. Left as it is.
- The latch and card changes are in the second full run, on live of 22:56:20. It passed on the copy of 22:56:48: 1,255 passed, 1 skipped, none failed.

## Patches for the next batch, 23:49, NOT live, NOT reviewed
Made against live of 22:56:20. Each fits alone and all three fit together. Apply inside `src` with `patch -p1`. All three together, 23:49: types clean; interface, data, body, bay and loading tests: 935 passed, 1 skipped, 1 failed only because the test copy had an old `index.html` (passes with today's). The two viewing directions came after that run; the 583 tests nearest to them pass. No full run.

| Patch (this folder) | What | Open |
|---|---|---|
| `axle-weight-nuts.patch` | 2 new marks, `beam-weight-1`, `-2`, on the nuts the model already has under the rear axle; 9.8 N·m, 6 x 1.0 mm (HM 44100022501, 2002 to 2005) | place is the model's own nuts, so estimated |
| `tailgate-hinge-text.patch` | one sentence on the hinge nut card: if a child seat anchor sits on the same studs, its 2 nuts and the anchor come off first | see below |
| `bonnet-hinge.patch`, picture `bonnet-hinge.jpg` | bonnet hinge, its arm and foot plate, the shelf it stands on, wiper frame's foot, rear seal's ends, bonnet frame's edge, stay's hook; 9 marks moved | see below; needs review, a full run and a look at every view listed there |

### Tailgate hinge nuts
- The 4 marks are live already and lie on the hinge mount's surface. HM 18573900000 draws 2 studs a side, next to each other along the hinge pin, as marked. Distances cannot be read from it.
- The same drawing has a child seat anchor on those studs, held by 2 more nuts a side, 8 x 1.25 mm, 22 N·m. The model has no such anchor and nobody has checked whether the UK car has it, so those 4 nuts are not marked. A photo of a UK car's roof with the lining down would settle it.

### Outer door handles
- The 8 marks are live already, on the door's inner skin, 14 to 22 mm in from the handle. No patch.
- HM 16126720801, drawing 3, shows the back of a front handle through the hole in the door. One bolt head seems to show at the handle's front end, low down; a second cannot be made out. The drawing was not measured against the model. Rear doors: no drawing found. So place, and that these bolts hold the handles, stay estimated. No torque or tool found.

### Bonnet hinge: fault on live
- Live has the pin and the 4 body bolts about 20 cm too far back, inside the dash, and the bonnet opens 49 degrees. The draft opens it 85 (photo r54: about 87).
- **Correction to the first draft:** its places were said to be good to 15 mm. They were not. The photo cameras in `research/photos-front/ba4.json` put the strut towers 52 mm further forward and 27 mm further in than Honda's frame chart. The cameras were solved again, tied to the chart, with a third photo added (white right-hand-drive car, scuttle panel off: docs-photos `nazotoki/wiper_cowl_top_10.jpg`, close view `_08.jpg`). Scripts and cameras: scratch `fixings/ba5`. As a check, the model's rear seal falls on the real one across the whole car.
- Places now: pin (1.148, 0.979), to about 20 mm; front body bolt (1.193, 0.903, 0.628), to about 15 mm; rear body bolt estimated from Honda's drawing (HM 18533200000). The 8 hinge marks stay "Position estimated".

What was wrong in each of the four clashes:

| Clash | Wrong part | Evidence | Now |
|---|---|---|---|
| Wiper frame's foot at the pin | the foot, not the pin | white car: it stands ahead of the pivot and 5 cm below it, on a shelf behind the strut tower | foot at (1.183, 0.9095, 0.578); mark `wiper-frame-1` moved with it; shelf drawn on both sides |
| Bonnet's rear corners in the scuttle and covers | the bonnet's frame: 24 mm deep right at the edge | both cars: a thin hem, the frame comes down in steps further in | hem at the rear and side edges; scuttle and covers untouched |
| Arm against the rear seal | the seal's ends, and how the arm bends | white car, close view: the seal ends at the arm's inner edge | seal ends at z 0.607 and sits 6 mm further forward; arm bends past its end |
| Stay 50 mm too short | nothing: a misreading | r54 shows the tip of a right-angle hook at the picture's top edge; the white car shows the same hook | the stay ends in a hook that goes inwards into the bonnet's frame |

- Clash check, bonnet from shut to open in 7 steps: only the pin in its own eye and the seal's normal squeeze are left, plus 2 to 3 mm between the bonnet's outermost corner and the hinge cover about a third of the way up.
- Marks checked on the shapes: all 5 within 0.5 mm of their bolts.

Open:
1. The bonnet's own bolts lie about 20 mm further back in r54 than in the draft.
2. How the arm bends between its two ends, the hem's step widths, the hook's length and the shelf's outline are estimates.
3. The stay's foot and bends were solved with the old cameras, so they may be a few centimetres too far forward. The same goes for anything else near the bulkhead that was placed with `ba4.json`, such as the reservoir heights in `bay/layout.ts`.
4. For the owner of the wipers: against the white car, the driver's pivot is about 3 cm too far out (z 0.586, photo 0.556) and the passenger's about 5 cm too far forward (x 1.272, photo about 1.22). Not changed. The passenger's foot of the frame (`wiper-frame-2`) is also about 3 cm further forward and lower than its pivot in the photo; the model has it level.

### What depends on the open bonnet: look at all of these after the change
**Code that reads the angle or the axis**
- `scene/body/hinges.ts` (AXIS, OPEN, SWING), `scene/Body.tsx` (turns the bonnet; edges and gaps that change once it opens), `scene/body/Bonnet.tsx` and `stay.ts` (stay follows from a table; hook, holder), `scene/body/Front.tsx` (edge colour), `scene/bay/Nose.tsx` and `noseShown.ts` (front steel appears), `scene/frame/InCar.tsx`, `scene/find/Fixings.tsx` (marks that ride on the bonnet: `bonnet-seal-`, `bonnet-pad-`, `bonnet-hinge-`).
- Only open or shut matters: `perf/needs.ts`, `scene/fx/Stage.tsx`, `engine/OilCap.tsx`, `bay/AirCon.tsx`.

**Views**
- "Take me there" for the 87 cards under the bonnet (`ui/find/actions.ts`, `places.ts`, `spots.ts`). Looked at with the draft: battery, oil filler cap, dipstick, bonnet stay, "Look round". All fine.
- Views from behind or beside the bonnet were the ones at risk; all were looked at. `plugEx` and `washerBottle` had the open bonnet across half the picture, so the draft gives both a direction from the front (`ui/find/places.ts`). `exhaustManifold`, `coolantTank`, `acHigh`, `impactSensor` and `bonnetStayClip` are fine as they are. The other cards have not been looked at.
- 11 of the 87 have no direction of their own.
- Fuse box under the bonnet, relays, bulbs and wiring runs (`ui/fault/Panel.tsx`, `scene/fault/Scene.tsx`); "Something's wrong" and ageing marks (`ui/wrong/marks.ts`).

**Take-off jobs with the bonnet open:** headlamps, front bumper, battery, glovebox, pollen filter, front door trims, door mirrors. Not yet in use, so not checked: cowl cover, wiper motor, coils (cowl cover and wiper motor also use the scuttle and the linkage that changed).

**Tests:** `scene/body/stay.test.ts` (one line changed: it now checks the hook where it goes through the wall), `scene/bay/bay.test.ts`, `noseShown.test.ts`, `scene/find/clicks.test.ts` and `view.test.ts`, `data/fixings/ride.test.ts`, `data/takeoff/takeoff.test.ts`, `perf/perf.test.ts`.

**Loading pictures** (`perf/stills.mjs`): not looked at with the draft. The bonnet's rear edge, seal and hinge covers show from outside, so take them again with the release build.
