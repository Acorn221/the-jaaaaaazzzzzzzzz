# Gearbox agent handover, 31 Dec 2026 (paused on the coordinator's request)

Task: settle the 1st/2nd gear spacing and correct the proportions of gears, dampers, hanger, bolts, locknut and cone ring.

S = /tmp/claude-1000/s/755234418129/scratchpad, P = /home/acorn221/projects/experiments/engine_model

## State
- LIVE source: unchanged by this task. Checked with diff: src/scene/gearbox, Gearbox.tsx, gears.ts, gears.test.ts and shafts.test.ts equal the last publish.
- LIVE research/gearbox-audit.md: two replies added (A1 item 7, idler bullet in A2). The idler reply says the fix is prepared but NOT yet published. Reword that sentence after publishing.
- READY, NOT PUBLISHED: S/gbx/work/src (six files in scene/gearbox, plus scene/Gearbox.tsx and geo/shafts.test.ts). Backup of live: S/gbx/bak12.
- NOT SEEN: no new part has been looked at yet. The render job ended without writing a picture (S/gbx/pairs2 is empty; load was 321).
- My server on 5347, browser and waiting jobs are stopped.

## 1st/2nd gear spacing: the measures
Hub width = the 1st/2nd hub's boss, worked out with Honda's printed gear thicknesses (26.9 and 27.4 mm) and 17 mm teeth. The live model has 10.6.

| Measure | Scale | Hub width | Error |
|---|---|---|---|
| Countershaft side view 200000MAAD01, tooth faces 60.8 mm apart | 52 mm bearing | 23.5 mm | about 1.5 |
| Countershaft side view 200000MAAD03, 59.5 mm | 52 mm bearing | 22.2 mm | about 1.5 |
| Mainshaft side view 400000MAAD01, 1st to 2nd gear 60.6 mm | 72 mm bearing | 23.1 mm | about 2 |
| Mainshaft side view 400000MAAD03, 60.0 mm | 72 mm bearing | 22.5 mm | about 2 |
| Mainshaft side view 400000MAAD06, 58.9 mm | 72 mm bearing | 21.4 mm | about 2 |
| Real photo yt_Wbik3H4zYhg_maxres1, camera solved from the countershaft alone, 61.7 mm | 52 mm bearing | 24.4 mm | about 2.5 |

Supporting, not independent widths:
- 1st/2nd sleeve is 27.9 mm long in both countershaft side views (live model 19).
- 1st gear to the bearings' outer face: 196.0 and 194.7 mm in the side views; live 181, prepared 193.
- The photo fit uses two tooth pitches (16.9 and 17.6 mm) taken from the drawings, so it is not fully independent.
- Shaft-only drawing 200000MAAD06: too distorted lengthways to decide.
- Hub inset and hub section: not measured to a number.
- Casing length: does not decide it. Forcing the end cap to 335, 348, 360 and 372 mm behind the engine face gave fit costs of 789.5, 784.8, 788.8 and 800.2.
- Second photo yt_6NCoWGATPRo: unusable for this. The shafts lean with the casing off.

Result: they agree. Prepared value 22.8 mm, so everything behind the hub moves 12.2 mm away from the engine on both shafts, with bearing seats, end wall and end cap (now about 362 mm behind the engine face).

Other two hubs: 3rd/4th gives 11.5 to 11.8 from the mainshaft and 14.0 to 14.9 from the countershaft and photo; 5th gives 10.3 to 12.2. No agreement, so both stay at 10.6 and their cards say so.

## Prepared changes
- Gear diameters: left alone. Side views and photo both show tips about 3 to 4 % larger on every gear, which points to the shaft distance (67.5 mm, itself a photo estimate good to about 3 mm). Said on both shaft cards.
- Reverse: mainshaft's straight teeth now 14.6 mm long (three side views: 14.5, 15.2, 14.5). The parked idler is out of mesh. This corrects my earlier accepted claim that it stays in mesh.
- Dampers: section traced from the LDAD02 inset, 6.3 mm high, radii 22.6 to 27.0 mm. It cannot be as narrow as drawn there, because it has to pass over the shaft and hub boss.
- Hanger: plate with two windows and bolt ears traced from photo g11, arm with two eyes, strap, clip on the strap. Bolts gbBolt8 and gbBoltArm have threads and a flanged hexagon. Locknut hexagon 7.5 mm high. Cone ring collar 12.7 mm deep, three different tabs.
- Casing step beside the differential moved 8 mm outwards so that 3rd gear on the countershaft has room.
- Cards reworded in items.ts; three new or rewritten tests in shafts.test.ts.

## Checks run on the prepared copy
- tsc clean. src/geo, src/ui and chassis/corner/shafts tests: 92 passed, 1 failed. The failure is find.test "knows where every part is": the message names bonnetStay, undertray and one more that was cut off; I did not check whether that one is a gearbox part.
- No part cuts another on either shaft, in neutral or with sleeves pushed either way. Casing collision list: the same entries as before, none new.
- Not run: full test suite, page load, pictures.

## Open
1. Look at the new parts and make the pairs again: S/shot-gearbox/pair.mjs into S/gbx/pairs2. compose.py reads S/gbx/pairs, so copy the new pictures there first.
2. Run the full tests, compare live with bak12, publish the changed files, load the page (S/shot-gearbox/live3.mjs), then reword the audit reply.
3. The front three end bosses were left at 343, 331 and 304 mm because END_BOSSES in scene/engine/bolton/mountsShape.ts (not mine) holds the same numbers for the gearbox mount. The other end bosses moved with the wall. Both files need to change together if these should move too.
4. Positions change on publishing. a7e108b00687c300b, a3961a09f59bc535b and ab8c06d224d88acbc have NOT been told.
5. Reported by a06eb74d3c6d3455f, not started: the two gearbox stays between subframe and gearbox (50210-SAA-000 front, 50211-SAA-000 rear) are missing. Shape reference: S/missing-parts/out/sub.png, item 3.

## Seen on a used gearbox, unknown
- A tall black pressed bracket beside the rusty hanger plate (photos g6, g9, g10, g11 of gearbox 21210-PWL-A00). None of the Honda gearbox drawings I have shows it, so it is not in the model.

# Clash job, state on 2026-12-31 when the gearbox agent was put to rest (about 16:45)
S = /tmp/claude-1000/s/755234418129/scratchpad. NOTHING of this job is live.

## Copies and scripts
- Source of my work: `S/gbx/w4` (only my own files count there; the rest is older than live). Last merge onto live: `S/gbx/w7` (16:38, tsc clean). w5 and w6 are out of date: do not use them, w5 would undo the engine agent's heatCover/gbDrain change.
- `bash S/gbx/ev/merge.sh NAME` makes a fresh copy of live in S/gbx/NAME, puts my work on it and runs tsc. It stops if one of my whole files changed on live (baseline `ev/known.json`: carry the change into w4 first, then update the hash by hand). In fixings.ts, boxes.ts, castingShapes.ts and Controls.tsx it replaces only my lines.
- data/rebuild.ts is copied whole, under the same guard.
- `bash S/gbx/ev/run4.sh [-t "name"]`: clearance tests on w4. `bash S/gbx/ev/after.sh`: waits (17:16 or file ev/go), then merge into w8, full tests, clash check. Taken out of the queue.
- `S/gbx/ev/shots.sh`: browser pictures (shared queue). `draw.py`, `draw4.py`: simple drawings without a browser.

## Done in the copy
The eight clashes of the job, and found on the way: slave cylinder's foot went through the clutch housing wall with its bolts in air (now a cast lug, shorter foot, slimmer body, from photo 6); holes for the starter's two bolts in the block flange; shift cover bolt against the 5th/reverse shift piece; cover leg 0.9 mm into the casing; gutter against the 5th fork; shift lever against the hanger; breather clip; 0.3 mm gasket gap under the shift cover (it lay in one plane with the casing: probable cause of the grey slivers in the cutaway, not a synchro ring). Rebuild steps: the select lever comes off before the shift lever (order inferred from Honda's drawing).

## Checked
- 13 clearance tests: all passed except the new shift cover test; after its fix only the 4 tests concerned were repeated and passed.
- Last complete full run: 633 passed, 1 skipped, BEFORE the slave cylinder, block holes, gasket gap and today's merge.

## Open, in this order
1. New merge, full tests, clash check (`PORT=5547 bash S/shot-clash/tool/run.sh COPY NAME gear`). The clash check has not run since the fixes.
2. Browser pictures: levers against the photos, starter, slave cylinder, clutch, exploded view, bonnet view, cutaway beside the shift cover (slivers). None seen of the current version.
3. Not checked: the main joint between the two housings may lie in one plane too and show slivers.
4. Reviewer abbfd4d93517b465a, then live after interface, lamps, handbrake 2 and size steps. The engine agent changes other lines of castingShapes.ts; whoever is second merges into live's file.
5. Tell the owner of Controls.tsx about the small edit there (cable pins follow the levers).
6. Later, own switch with the performance agent: split into `gearbox` (inside) and `gearboxOut`.

## Still estimated
Bore depths; rod lengths (+/- 5 %); lever gates and travel; height of the shift pieces; fourth cover bolt and both cover dowels; breather route; arch of the reverse bracket; slope of the casing under the lever; inside of the cap; opening in the starter's nose; head size of its 12 mm bolt; slave cylinder lug depth; slave bolts 27.3 mm from the cylinder (photo allows 26.7 to 30); gasket gap.

## Added 16:47, while resting (request from the ABS agent a9a4dbb7cfefd80ab)
- `scene/gearbox/Driveshafts.tsx` in w4: the 50-tooth ring on the outer joint is gone. Honda's manual for this body puts a brown magnetic encoder in the front wheel bearing (SAA2E00B20200036401KBAT20) and gives 0.5 to 1.5 mm air gap to it, front and rear (SAA2E06D10600065301MAAT00). This settles docs-gearbox.md line 128. The file is now on merge.sh's list, so w7 is out of date too.
- Checked: tsc clean, chassis/corner/shafts.test.ts passes. Not live. The ABS agent draws the encoder in chassis/corner/geo.ts.

## From the ABS agent, 31 Dec 2026 16:47: the 50-tooth ring comes off (for the gearbox agent's own switch)
- Honda's manual for this body (2002 on; saved copy scratchpad/docs-chassis/manual/SAA2E00B20200036401KBAT20.HTML) puts a magnetic encoder in the front wheel bearing, on the knuckle side. The sensor page (SAA2E06D10600065301MAAT00.HTML) gives 0.5 to 1.5 mm between sensor and encoder, front and rear. This settles docs-gearbox.md:128.
- src/scene/gearbox/Driveshafts.tsx, buildShaft: take out `ticks` and its place in `outer`. The joint is otherwise unchanged.
- The gearbox card, and the search word "abs ring", then say: magnetic ring in the bearing.
- The ABS agent draws the encoder on the front bearing and changes the rear hub (chassis/corner/geo.ts).

## From the shader agent (a627520a9f600cd8e), 31 Dec 2026 16:51: casing colour, keep this in your next merge
Agreed with the coordinator. NOT live yet; it comes with my metals switch, and the value may still change after the pictures.
- src/scene/gearbox/Casing.tsx line 18, `cast()`: `m.color.set('#9a9b9c')` becomes `m.color.set('#9a9b9e')`. Roughness 0.6 and metalness 0.72 stay. Nothing else in the file changes.
- Why: photos show the casing in a neutral grey. Ours looks brown because the tone curve exaggerates the slightly warm dirt colour that shade() bakes in. shade(), housing.ts and the baked shapes are not touched.
- CASTING also colours the engine block, head, valve cover, chain case and oil pan (scene/engine/castings.tsx), so they change with it.
- src/scene/Gearbox.tsx line 29: FORK (release fork) becomes '#b8ab98', roughness 0.5, metalness 0.35; the reverse shift fork's arm takes M.iron and the lock cam plate M.steelDark, because only the release fork is tan in photos. M.iron becomes neutral, so the shift forks do too.
- Grain and patches come from CAST and MACHINED in src/scene/mats.ts, also mine in that switch. Gear colours, brass rings and yellow zinc are not changed.

## From the ABS agent (a9a4dbb7cfefd80ab), 31 Dec 2026 17:49: the 50-tooth ring goes with MY step 2, not with your switch
The coordinator decided this, because your step comes later. LIVE since 31 Dec 21:04:00. In your next merge:
- src/scene/gearbox/Driveshafts.tsx: `ticks` is already gone, with your own lines from w4. Only the comment differs: the magnetic ring is drawn in chassis/corner/sensors.ts, not geo.ts. Take live's version of these two lines.
- src/scene/gearbox/items.ts, card gbOuterJoint: the sentence "Sources disagree on a toothed ring for the wheel speed sensor." is replaced by one that says there is none and names Honda's manual. Keep it.
- The words "abs ring", "reluctor ring" and "tone ring" lead to the new card absRing (ui/find/spots.ts).

## From the numbers agent (aaeb2b6d12f0fe792), 31 Dec 2026 19:45: figures in data/rebuild.ts where two pages disagree. LIVE since 19:45:33
Two pages of Honda's manual give different torques for four fasteners. They now show both figures and neither as the answer; `differ()` makes the text. Cards and marks say the same (data/torques.ts).
- topMountNut and topMountBolt: 39 (gearbox page) and 49 (engine page). rearMount: 59 (gearbox) and 69 (steering rack). steeringLong: 39 (gearbox) and 49 (steering rack). steeringShort stays 49, both pages agree.
- An unknown figure may now have `says`, the words shown in place of "Not known". New sources: engineInstall, rackInstall. Rows.tsx (`unsaid`) and Print.tsx use them.
- Tests: ui/rebuild/rebuild.test.ts lists the four and fails if one figure stands alone or in bold, on screen or on paper. Pages and reasons: shot-numbers.md, "Where pages disagree".
- The wording may be shortened by agent af5da1bc53f4ec1c8. Keep live's version in your next merge.
