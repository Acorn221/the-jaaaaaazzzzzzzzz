# Handover: shader and lighting agent (updated 2026-12-31 22:56)

## Status now
Work folder N = /tmp/claude-1000/s/755234418129/scratchpad/shot-fx/nicer (temporary, a restart may clear it).

**Both steps are live.**
- Step one (ground, metals, bay plastics): live since 20:56:31, backup N/backup-205631.
- Dark studio: live since 22:27:53, backup N/backup-222753. Live just before it: N/f14.live/src. Live just after it: N/f14/src. 14 files.

**How the dark studio works**
- Low, Medium and High get it; phones keep the bright studio. `const DARK = !thinned` in src/scene/World.tsx, settled once per page by its first level (src/scene/fx/quality.ts). Picking a level by hand across that border reloads the page.
- All values are in src/scene/fx/studio.ts. Room, floor and reflections are in fx/Stage.tsx.
- The room fades to an even, light working room when the bonnet or boot is open, in any view but the whole car, with the body or casings not solid, with parts pulled apart, with wiring on, and when the camera is low or inside the car: `working()` in Stage.tsx.
- Any other page can ask for the light room: `workLight(name, on)` in fx/worklight.ts, with its own name, given back when it closes. Used by scene/wrong/Glow.tsx and scene/takeoff/TakeOff.tsx.
- "Show it alone" stays in the dark room.
- After closing "Take a part off" close to the car, the room stays light until the camera moves away: the view does not move, and a camera inside or right at the car counts as working on it. Tested on live, not a fault.
- Paint colour value is unchanged (`#77a2bc`). Hue stayed within 1 degree of step one in the views measured.

**Checked**
- Full pass on the merge of 22:10: 1,122 passed, 1 skipped, 0 failed. On the exact version copied: types and 723 related tests. Shared full run on live as of 22:29:42, with the dark studio in it: 1,166 passed, 1 skipped, 0 failed.
- Fresh loads at High and Medium: no black patch or flash. Switching to the light room and back returns the same picture (N/SIX). Phone picture equals live (N/PF).
- Release build of the 21:52 merge: phone first view 3,383 KB and 261,600 triangles, full first view 6,000 KB.

**Open**
1. Speed is NOT proven for either step, only "no slowdown found"; the machine's noise was about 6 ms. aecda6308b9a0d914 times High before and after the dark studio on 2027-01-01 from 00:15 to 00:40. For step one the reviewer's condition still stands: compare N/base18, a control and N/w18 on a quiet machine; if High is more than 0.5 ms slower, name the piece (N/m5.sh has variants with the old shadow and the old floor). Phone level has no usable frame times.
2. Loading pictures of a release must match the look: aecda6308b9a0d914 is doing this (index.html, perf/stills.mjs, perf/release.mjs).
3. Dark studio on phones: not done, because the highlight over the front arch was ragged even with the softest light tried (N/S7/sheet.png). The cause looks like the simplified phone shapes; live has the same ragged patches, only fainter. Smoother shapes there come first. The version with the dark studio on phones too is N/g8.
4. Small: with "Show it alone" a faint outline of the hidden car stays on the floor (6 of 255 darker); which mesh casts it is not found. The front wing has a fine ragged edge in its highlight.
5. Wishes: battery, air box and hoses further apart in tone; rough cast on the housing and fine turning marks on shafts, only as strong as in a close-up photo.

**Worth knowing**
- Automated browsers get High unless the address has `?quality=`, so a phone-sized check without it does not show the phone level.
- The dev server has no ready-made phone shapes; judge phones on a release build.
- drei's contact shadow has no depth test; ours is src/scene/fx/GroundShadow.tsx. perf/Perf.tsx owns scene.onBeforeRender.
- Fork colours: shift forks and reverse bracket neutral dark grey (video still Wbik3H4zYhg), only the release fork is tan. The lock cam plate's dark steel is EST.
- fix13.py (older notes below) must not be applied.

---
# Earlier notes, from before the dark studio went live (partly out of date)

## Status at 20:28
- Rear seat bands, navy tint in shaded cloth and the bluish carpet strip: LIVE since 05:11, approved by the reviewer. The four files were src/perf/batcher.ts, src/scene/fx/surface.ts, src/scene/fx/ScenePass.ts and src/scene/mats.ts.
  The bands were NOT crease shading, as written further down: shaders for still-empty batches were built flat-shaded. fix13.py must not be applied again.
- Not done: timing of the two extra comparisons per pixel on phones (uFxSide in surface.ts), and whether the batch fix ends the two slightly different light states between loads.
- Heater casing edge with the dash hidden: my under-dash shade, left as it is on the reviewer's advice.
- New job from the user: make the rendering look nicer. Work folder: /tmp/claude-1000/s/755234418129/scratchpad/shot-fx/nicer
  - Comparison with photos: nicer/five.png. List sent to the coordinator, order agreed: 1 ground and studio surround, 2 metals and bay plastics, 3 window glass if still needed.
  - Coordinator: light and shade may change, the paint's colour value may not; hue in mid-tones stays within a few degrees. First view approved.
  - STEP ONE: LIVE since 20:56:31, old files in nicer/backup-205631. Merged copy nicer/w18, live before it nicer/base18. Full tests are in the run of the part numbers agent (aaeb2b6d12f0fe792).
    Speed on High: no slowdown found (20:43, nicer/m6.sh): live 37.1 ms, a second copy of live 42.9, step one 43.0, so the machine's noise is about 6 ms. Accepted by the reviewer for tonight on one CONDITION: repeat live before the step, a control and the step on the version that went live once the machine is quiet; if High is more than 0.5 ms slower, name the piece that costs it (variants with the old shadow s15 and old floor f15 are prepared, nicer/m5.sh).
    Newest merge nicer/w17. Ready by 22:45, otherwise tomorrow.
  - Found: drei's contact shadow has no depth test, so the roof overwrote the floorpan and the shadow came out pale (fixed by src/scene/fx/GroundShadow.tsx, our own copy with the depth test on; the first fix through scene.onBeforeRender was dropped, as perf/Perf.tsx owns that hook).
  - Evidence for the forks: shift forks and the reverse bracket are neutral dark grey (video still Wbik3H4zYhg), only the release fork is tan. The lock cam plate's dark steel is EST.
  - Live order: dipstick, lamps' second switch, crash bar, then this or the A/C. New still pictures come with it (npm run release).
  - Tests: use --testTimeout 90000 --hookTimeout 90000; at 5 s slow tests time out when the machine is busy.
  - The plain floor of medium and below was 10 to 18 steps paler than High's mirrored one, part of the flash on a change of level: darkened to #8a9298 in final1.py (estimated from the measured difference, new picture still to be measured).
  - DIRECTION A, dark studio, approved by the coordinator from the High pictures, not live: nicer/r3. All values in src/scene/fx/studio.ts, room, floor and reflections in fx/Stage.tsx, working light for other modes by workLight(name, on) in fx/worklight.ts. The other two looks are kept in nicer/keep-bc.
    Moving it to newer live: git merge-file with base w13/src, mine r3/src, theirs the new step one copy. Goes live after step one, at the latest 23:30.
    OPEN: jagged light over the front arch on phones (finer, softer reflection built in, not yet seen in a picture), view from underneath, highlight of a picked part, rear indicators, frame times, full tests. "Something's wrong" is open when useWrong has open or small (src/ui/wrong/state.ts); connect it in working() in Stage.tsx.
    ScenePass.ts, Effects.tsx and quality.ts belong to the flash agent (ae36de93eda1c7280) until it reports; the look needs one line in Effects.tsx (bloom strength).
  - Contact shade under the tyres is no longer part of a selection (userData.shade; scene/find/live.ts, FindScene.tsx, chassis/wheel/Wheel.tsx): in nicer/r6, goes live with direction A.
  - TODO, small: with "Show it alone" a faint outline of the hidden car stays on the floor, 6 of 255 darker. It fits the sun's shadow of the car by its position; which mesh still casts it is not found. Seen in nicer/S6/brakeF-only.png.
  - Phone level, direction A: the light broke up over the front arch and on both bumper corners, because without ready-made shapes (dev server, plain test builds) perf/batcher.ts draws unchecked coarse copies of the panels. nicer/r4 = A on the merge of 20:53, nicer/r5 = the same with large glossy panels drawn whole on phones. nicer/m9.sh compares them on dev servers, nicer/m8.sh builds r4 as a release and takes phone pictures.
  - Earlier wishes for round two: battery, air box and hoses further apart; rough cast on the housing, fine turning marks on shafts, only as strong as in a close-up photo.
  - MIRRORED FLOOR ON HIGH, streaks fixed, live 22:47:03 (backup nicer/backup-224703). Files: src/scene/fx/Mirror.tsx (new, replaces drei's MeshReflectorMaterial), mirror.test.ts (new), Stage.tsx.
    Cause: beside a panel CameraRig.tsx shifts the view sideways (setViewOffset). A mirrored camera sees left and right swapped, but drei gives it the same shift, so the mirror picture ends too early and its edge is drawn on as streaks. Fix: the shift is turned round for the mirror camera.
    TRAP when photographing: __cam(...) sets __freecam, which switches that shift off, so the fault does not show. Read __camera.view first, then set __freecam=false and __camera.setViewOffset(...) again (nicer/q.mjs).
    Checked on live: first view, side view with the shift, High > Medium > High > Low > High by script (the menu itself not clicked). Frame time not measured on its own.
  - PAINT, GENTLER LAMPS: ready, NOT live, the user decides. Patch: research/handover/shot-fx-gentler-lamps.patch (only src/scene/fx/studio.ts; apply in the project folder with patch -p1). Sheet: shot-fx-gentler-lamps.jpg beside it (today, b weaker, c smaller, d roll-off, two real cars).
    Recommended: c, smaller lamps. Pale paint (all of red, green, blue above 190) falls from 27.3 to 13.8 % from the front, and from 3-10 % to 2-6 % in the other five views. The highlights stay crisp.
    Near-white paint (all above 215) is only 0.3-2.1 % today, against 2.1 % and 11.8 % on the two photos (hand-drawn areas, other light, so only a rough yardstick). The white look in pairs1.png and pairs2.png came from brightening those sheets by 35 %.
    The roll-off hardly lowers the pale share and turns highlights greyer: not worth it.
    BEFORE GOING LIVE: only High was photographed. Low and Medium use the same lamps and need the same numbers and pictures. Look at the windscreen with the bonnet open (the overhead lamp was made soft for it) and at jagged edges over the arches. The whole car gets about a tenth darker. Phones are not affected. Tests not run with it.
    Measuring: nicer/paint.mjs (pictures), mask.mjs (paint mask), p1stat.py (numbers and sheet).

---
# Older notes, from the pause in the night (partly out of date)

Nothing of mine is running. No live file is half-edited.
Lab folder: /tmp/claude-1000/s/755234418129/scratchpad/shot-fx/lab (called LAB below).

## Done and live
- Cabin lit by its real windows, clearer glass, soft glass edge, neutral studio key light, charcoal engine cover, contact shadow. Reported and accepted.
- Reflected skyline and ground in src/scene/World.tsx (GROUND, Walls): no hard corners any more. This removed the large torn edges on the rear door and below the fuel flap. Paint colour held (front view lightness .734 to .736, same hue; side view +.006). tsc clean.
  Tests at that time: 266 of 267 passed. The failure, src/ui/find/find.test.ts "knows where every part is" (bonnetStay, undertray and one more), is about part names and is not mine.
- Seat cloth by a77fabd6e4ce3e677 is live.
- Panel normals by a2b00510aa9b4b1bc are live (small shards at handle cups, flap, arch lip). NOT yet confirmed by me in a browser picture.

## Ready, not live
- LAB/fix13.py: two faults in src/scene/fx/ScenePass.ts, reported by abbfd4d93517b465a on the rear seat backs.
  1. Hard bands and square blotches: crease shading samples at the same distances for every pixel. Fix: vary the distances per pixel.
  2. Navy tint in shaded cloth: shading applied after the cabin's colour correction. Fix: remove the correction, shade, put it back (only with the camera inside).
  The cause is read from the code and the picture; the fix is type-checked and builds, but has NOT been seen in a picture.
  Apply: `python3 LAB/fix13.py /home/acorn221/projects/experiments/engine_model` (exact replacements; it stops if the file has changed).

## Open, in this order
1. Seat bands: shoot before and after from -0.2,1.15,0.05 to -0.85,0.55,0 with doors open. View "rear" in LAB/finr.mjs; before = LAB/distO, after = LAB/distN2. Rebuild both if the live source has moved on. Also check grain in flat areas and the outside front view. Then apply fix13, run tsc and vitest, send the pair to abbfd4d93517b465a.
2. Paint: shoot flap and door cameras again with the new normals, plus daylight (not checked since the ground pattern changed), and send the coordinator before and after. Before = LAB/D1/studio-flap_base.png and studio-door_base.png. After my fix, before the new normals = LAB/E1.
3. Patches round the door handles from 2.8 m: view "far" in LAB/finq.mjs, with and without ?batch=0. From 1 m the simplified meshes made no difference.
4. Cabin, now that the cloth is live: measure centre vents, right spoke, dash top and daytime dash again (LAB/pc.py, areas against A9 and dl2/23; last values are for LAB/LW).
5. a9905a51143cdc547 is adding uFxLamp (map lamps, ceiling lamp) to surface.ts with my agreement. Review their diff: it belongs after the `radiance` mix, uses the Shared class, no new define.
6. aecda6308b9a0d914 was asked to confirm the cabin light's cost: about +0.1 ms inside, +0.2 to 0.5 ms outside, measured on a loaded machine.
7. Seen, not mine: a pale gap at the top of the rear wheel arch in LAB/E1/studio-door.png, which was not there in the earlier picture.

## How to shoot
`cd LAB; ./fin.sh <outdir> <dist> <mode-view,...> <log> finr.mjs` with mode studio, day or night. Free port, shared browser queue. If a run logs "page.waitForFunction: Timeout", the machine was too busy to load the page: run it again.
Build: copy the live src to LAB/src, then `npx vite build --emptyOutDir --outDir <dist>`.
Photo pairs: /tmp/claude-1000/s/755234418129/scratchpad/shot-fx/pairs
