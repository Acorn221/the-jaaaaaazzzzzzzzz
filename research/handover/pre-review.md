# Pre-review of the patches for next time

Reviewer, 31 December 2026, 23:15 to 23:45, on copies of live as of 22:56:20. Nothing here is live. A verdict covers the patch as it was when read; if it changes, it comes back.

| Patch | Verdict |
|---|---|
| ux-cards.patch | OK after changes 1 to 4 |
| numbers-next.md, "Counts" | Wording OK after change 1; washer numbers OK after change 2 |
| steering-joint.patch | OK |
| pump-step.patch | OK after changes 1 to 3 |

**All together:** the three patches and the "Counts" wording apply without conflict. Order used: ux-cards (inside `src`), pump-step, steering-joint, Counts. Types clean.
- Tests of scene and ui with the three patches: 1045 passed. Data, geo, sim and ui with the wording as well: 923 passed. The two runs overlap.
- `src/perf` did not finish within the time limit, so the full run is still needed.
- Production build with the three patches: phone first view 3,329 KB and 253k triangles, full first view 5,781 KB, nothing over the limit. Loading pictures are not in these figures.
- On top of all four, these also apply (tried only, not reviewed): axle-weight-nuts, bonnet-hinge, tailgate-hinge-text, shot-takeoff-next, shot-fx-gentler-lamps, rear-door-roof-draft, dash-notch-draft. Each was tried alone, not one on top of the other.

## 1. ux-cards.patch: OK after these changes

1. **Cards say "No fixings are recorded" although we have them.** Seen on the page for seat belts and strikers. `holdsFor` in targets.ts links a fixing only to its own card id.
   - Strikers: `striker-front-*`, `striker-rear-*` in fixings/doors.ts.
   - Door hinges: `hinge-door-*`, `hinge-body-*`. Check straps: the front strap's bolts on the body. Both read from the code, cards not opened.
   - Seat belts: anchor bolts in fixings/cabin.ts and boot.ts, 32 N·m. The card also says "No torque found", which is wrong.
   - Link them with their own texts (hold the door, mark the place, belt not twisted, pretensioner warning).
   - Striker torque: numbers-torques.md line 49 has 18 N·m, from the US 2008 car. Show it marked as US, or leave it out, but decide.
2. **"Hide it" does the wrong thing.** On the striker card it hides the whole painted body. The six other cards with part `body` (hinges, check straps, wiring boots, labels, buffers, pillar cover) use the same code. For the carpet the page says "1 hidden", but with the carpet on the hidden list it was still drawn. Hide the card's own meshes, or leave the button off. The aerial on live has part `body` too.
3. **Seat belt advice: a source exists for half of it.** Honda's 2008 US Fit handbook, https://www.manualsdir.com/manuals/99893/honda-2008-fit.html?page=24: "If a seat belt is worn during a crash, it must be replaced by your dealer", and fired tensioners must be replaced. So write "any belt worn in a crash", and name the handbook under "How we know". "Frayed or does not lock" is not on that page: keep it as general advice, it is on the safe side.
4. **Air conditioning label, 80050SP0000: keep the number, name it "Air conditioning caution label".** It is the only air conditioning label in the UK list (85262, no. 2). The name is cut there. US shops sell 80050-SP0-H01 as "Label, Air Conditioner Caution (HFC134a)". That it is the label in the photo is likely, not proven.

Checked and right:
- Safety lines: seat belts "never knock, unplug or test"; centre pillar trim, sill trim and carpet the airbag line; both filler pipe covers petrol, and the one opened also has the stands line; label the gas line. Tensioners at the foot of the centre pillars are in docs-wiring.md section 5 (this car) and in the UK brochures of 2005 and 2006.
- All 23 number rows match parts_uk.csv, number and place.
- "Position estimated" is right on all seven. Seat belts need no tag for the place, only the note they have.
- Front towing eye and heel plate without a card: right.

Later: bonnet stops cannot be seen in their picture; four of the nine seat belt rows are also on the pretensioner card.

## 2. numbers-next.md, "Counts"

**Wording OK.** Both drawings opened (SAHEB3400 and KBAD01): split pin three times, clip three times, washers two and two at the gearbox and one at the gear lever. The third of each is at the gear lever.

1. In rebuild.ts the split pin gets the number 94201-20180, but its sources `cables` and `catCables` do not print it. It comes from the UK list, steering gear view 85256, no. 37 (2.0 x 18). Name that source. Then take `gbCotterPin` out of the open point `numbers` (line 877), and "pins" out of its text.
2. **Sealing washers 94109-12000, -14000, -20000: OK to enter**, with the reason in the note, because the field means "2008 UK number":
   - 14 mm: in the UK list, but as the engine's drain washer (85270, no. 18).
   - 12 and 20 mm: not in the UK list. Honda's standard number spells out the size, and the UK list prints the size.
   - Remove the `lead` entries, take the three out of the open point `numbers`, and correct docs-rebuild.md lines 238 to 240.
3. Keep "NOT_READ" on the cable clip. Do not enter 54357-SF1-003 yet.

The note for gbBearingMainFront is fine: "replace all seven" is already in the inspection step.

## 3. steering-joint.patch: OK

- The hole in the toe board matches the shaft: worked out 0.2465, entered 0.2465.
- Whole car: the steering shaft touched a pedal part on live and no longer does. No new contact except the rubber grommet on the floor sheet it sits on.
- 46 tests of controls and chassis pass with this patch alone. Toe board and driver's view look right on phone level and High.
- The joint's place stays an estimate.

## 4. pump-step.patch: OK after these changes

1. **Grommet too small, one clip missing (drawing KBAD02).** Against the cover's step, the drawn grommet is about 50 to 60 mm across; ours is 33. The drawing has two clips near the rim, on opposite sides, and the harness runs over the whole cover, with the pump's lead branching off in the middle. We draw one clip and a lead that ends there. Correct the grommet and add the clip. The harness going on to the other side: draw it as estimated, or note it as open.
2. **Lead 0.1 mm under the carpet: raise the margin to at least 1 mm.** Confirmed over all corners: 0.09 mm at (0.158, 0.361, 0.002), none above the carpet. Phone shapes are thinned to 1 mm, so it could come through there. None was seen on the phone build, but the lead was only looked at with the wiring lines on. The new test uses every seventh corner and a limit of 0.2 mm, so it passes although the real gap is 0.09: test every corner.
3. **Give the cover its number and screws.** UK list 85160: no. 33 "CAP ASSY., FLOOR MAINTENA" 74660SAAJ01 (docs-parts.md line 98 calls it the cover over the pump). No. 44, tapping screw 5 x 12, 9390125220, is probably its screw: the US list has four. Then "screw size EST" can go. Tapping it opens the fuel tank card with the petrol warning: right, keep that.

Checked and right:
- **Opening in the floor:** the cover closes it, floor and cover do not cut each other, and the carpet lies 2.9 mm above the cover.
- **Vent valve and third hose:** the old piece cut the floor sheet; the new one does not. A small contact with the carpet's shape is left, as on live: the valve's rim against a fold of the carpet that hangs below the floor at (0.055, 0.334, -0.0705). Out of sight; cure it in passing.
- **Fuel route:** round to the tank's left corner, two clips, forward at a slant. Matches tank drawing MAAD02.
- **Brake pipes:** moving them outside the fuel lines is right by the drawings. In the whole car they touch nothing they did not touch on live. That they pass over the tank and not beside it stays an estimate; MAAD02 shows a pair beside it.

Still needed before live: the wiring agent's look at the lead, the floor owner's yes, and a picture of the lead on the cover without the carpet. I could not take one, because the carpet cannot be hidden (ux-cards, change 2).

## 5. shot-perf-early-copies.patch: first version, OK after changes 1 to 3 (all made, see section 6)

Read, built in my own copy and run at phone size against 5200, which is the same source without the patch. Fast computer, buffers counted as the page asks for them. A real phone is still needed.

| Phone level | 5200 | with the patch |
|---|---|---|
| Most triangles in one frame, page left alone | 2.03 million (2 runs) | 1.39 and 1.49 million |
| Same, door opened and battery job started within 1.4 to 3 s | 2.29 to 2.40 million (3 runs) | 1.68 to 1.78 million (3 runs) |
| All copies in, page left alone | 8.3 and 8.8 s | 5.7 and 5.9 s |
| Geometry on the graphics card, page left alone | 66 MB | 90 and 92 MB |
| Same, with door and battery | 83 to 88 MB | 109 to 117 MB |
| Longest frame, page left alone | 584 and 605 ms | 469 and 518 ms |

My counts include shadows and every pass, so they are higher than the author's. The saving is about the same share.

1. **Graphics memory is up by 24 to 30 MB, not 15.** The likely cause is the 60 % spare room in `refine()`, which is never given back. Use less there, or bring the batch down to size when it is sealed, then measure again. Aim for the 15 MB promised.
2. **High is not quite untouched.** `b.room(0, v, x, this.gentle ? 0.6 : 0)` has no `thinned` in it. `gentle` is also true on High for three seconds after a late step starts. Measured: 187.0 against 186.2 MB, same triangles, final picture the same. Write `thinned && this.gentle`.
3. **A failed fetch of the copy maker must be tried again.** `onerror` sets `broken` for good and drops the waiting jobs, so the page stays in full detail. It is so on live too, but this patch moves the fetch into the busiest seconds. The author found this as well. Read in the code, not tried.

Parts that change while their copy is being made, by reading:
- **Moved:** safe. Copies belong to the shape, not to the place.
- **Hidden or highlighted:** safe. The part leaves the batch or draws itself; the copy waits.
- **Removed or given another shape:** safe. The old copy is still added and wastes a little memory, as on live.
- **Vertices rewritten:** the part draws itself from then on. The worker has its own copy of the points.
- **Batch thrown away or sealed too early:** cannot happen, `tidy()` skips batches with work outstanding and does not run while parts arrive.
- **New parts for a batch already refined:** they are refined in a second round. This costs another upload, not a fault.

Seen: door, rear door and tailgate opened and the battery job run through to its last step while copies were being made, three times. No page errors, nothing missing or in the wrong place in the pictures looked at. The author's tests in the patch pass.

Before live: the signal-loss test together with the new loading design, full tests, all views beside live, a real phone. The patch also fits on the four patches above.

## 6. shot-perf-early-copies.patch, second version (checksum starts 7b7c47f05d6e): OK for the code

All three changes are in. Read again, types clean, 26 tests pass, built and run like the first version.

| Phone level, page left alone | 5200 | second version |
|---|---|---|
| Geometry on the card once settled | 66 MB | 64 MB |
| Highest while loading | 66 MB | 92 to 93 MB, for some seconds |
| Most triangles in one frame | 2.03 million | 1.44 to 1.46 million |
| All copies in | 6.9 to 8.8 s | 5.6 to 6.0 s |
| Settled picture | | same in every pixel |

- **Door and battery job in the first seconds:** one run, no errors, most triangles 1.79 million, highest memory 111 MB (5200: 83 to 88).
- **High:** 185.5 MB against 186.2, same triangles.
- **File of the copy maker blocked for 9 s:** asked for at 1.3, 3.3, 7.4 and 15.4 s, then all copies were made.

The two places the author asked about:
- **Order in `tidy()`:** right. Spare room is given back first; the batch is sealed on a later round, once the card has the new arrays. It cannot go round in circles, because nothing is spare after `fit()`.
- **`onerror`:** right in Chromium: a lost or missing file gives an event without a message, a fault in the code gives one with a message. Safari's engine does not start on this computer and Firefox is not installed. If one of them does send a message for a lost file, the page stays in full detail, as live does today.

Known, no change asked: if all tries fail and the browser never reports being online again, the waiting batches are never sealed, so the page keeps its own copy of those shapes, on High too. By reading, not tried. Full detail is drawn, nothing is missing.

Before live, as before: signal-loss test together with the new loading design, full tests, all views beside live, a real phone (the short rise in memory matters most there).

## 7. The ten patches together, looked at as a user (00:18 to 00:29)
Combined copy `audit-cards/combined`, built site, High, 1440 x 900, beside photo r54 (Australian i-DSI), the white right-hand-drive car with the scuttle panel off, and Honda's drawing of the pump cover. No page errors in any run. Live untouched.

| Patch | Verdict |
|---|---|
| ux-cards | **Go** |
| counts, counts-docs | **Go** |
| steering-joint | **Go** (judged in section 1 to 4; not looked at again tonight) |
| axle-weight-nuts | **Go** |
| tailgate-hinge-text | **Go** (wording read in the patch, not opened on the page) |
| pump-step | **Go** |
| rear-door-roof-draft | **Go** |
| bonnet-hinge | **Go**, with the loading pictures taken again in the same release |
| shot-takeoff-next | **Go after points 1 to 4 below** |

"Go" is for what I looked at. The whole-car clash run with all ten, the gearbox rebuild and phones are still open.

### shot-takeoff-next: change before live
1. **Scuttle and wiper steps are seen from the wrong side.** `SIDE` in `data/takeoff/parts.ts` was chosen because the bonnet hid the place from the front. It now opens 85 degrees, and from the front the whole scuttle is free. From the side the hinge arm stands in front of the driver's wiper nut, and in step 9 the mark of the driver's frame bolt lies on the painted wing, because the bolt is behind it. The card "Front wiper motor" already looks from the front and shows all marks. Use a view like that, for example eye (2.0, 1.45, 0.25) to (1.15, 0.95, 0.3). Correct the comment too.
2. **The rubber seal stays on.** Step 5 says to pull it off, but nothing moves, and in steps 8 to 11 it hangs in the air without the cover. Take it off in step 5 and list it under "Already off".
3. **Step 6 contradicts itself.** "Take out the clips along the front edge" has below it "Pull the trim straight off next to the clip, with a trim tool behind it." That second text is the `how` of `cowl-front-` in `data/fixings/outside.ts:27`. Keep one; the step is the one with a source.
4. **Coils, step 5.** The 4 marks lie on the black intake pipe, and no rear coil or hole can be seen after the move. Use a view from higher up or from behind, and look at it. "Already off: ... ignition coils" should say the front 4 coils, as the rear 4 are this step's work.

Small: step 9 and 11 say "Look for it before you pull" for a bolt and a nut. "Look for it first" fits all kinds.

Good in both jobs: order, warnings, the battery step marked as our advice, counts that add up (7 + 2 + 1 + 2 clips, 3 bolts), bonnet step and battery step easy to see.

### bonnet-hinge
- **Open:** agrees with r54: angle, arm passing in front of the scuttle's end, both bolts on the bonnet, stay hooked into the side wall beside the front bolt, seal ending at the arm. Much nearer than live.
- **Partly open (two angles) and shut:** nothing seen passing through the scuttle, wipers or wings; gaps when shut are even.
- **Hinge foot and wiper frame's foot:** both stand on the shelf; bolts sit on their plates. All 8 hinge marks are tagged "position estimated".
- Later: the bonnet's rear corners end in a small ragged edge, seen only from about 40 cm. The scuttle's front face looks taller than in r54, with the seal hanging lower below it.
- The open points in fixings.md (bonnet bolts about 20 mm off, stay's foot, driver's wiper pivot about 3 cm) stay open. None spoils the picture.

### The others
- **ux-cards:** the seat belt card shows its 4 kinds of bolt, torques and the crash advice. "Hide it" takes off only the front bumper, and only the carpet. "Air conditioning caution label" is in.
- **counts:** the three washers are in `numbers.ts`.
- **axle-weight-nuts:** both marks sit on the nuts under the beam, tagged as estimated; the torque is on the card.
- **pump-step:** cover with four screws, large grommet, two clips; the lead goes through one clip and into the grommet, as drawn. Cover number is in. The lead is drawn only with "Show wiring", like the other floor wiring; without it the clip and the hole are empty.
- **rear-door-roof:** the door loom lies cleanly on the inner steel, with no loose ends seen. The roof run shows as a dashed line between the lamps, only with "Show wiring".

### Cards under the bonnet
Dipstick, oil filler cap, battery, coolant reserve tank, brake fluid, fuse box, bonnet stay: part easy to see, bonnet never in the way. The headlight bulb is seen from outside through the lamp, bonnet shut: fine. The other cards were not looked at.
- Later, probably older than these patches (not compared with live): the card "Fuse box under the bonnet" also lights up the box inside the car, through the scuttle, and lists "2 x Fuse box inside the car, nut" as what holds it on. That can send someone to the wrong place.
