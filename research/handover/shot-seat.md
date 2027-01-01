# Handover: seats and boot cover (agent a77fabd6e4ce3e677), paused 2026-12-31

## Done and live
- Seats, folding, headrests, cloth, latch strikers: live since 02:21 (reported earlier).
- Boot cover (critic item 19): `src/scene/interior/seats/CargoCover.tsx`, new `cover.ts` (shapes), new `cover.test.ts`.
  Near-black vinyl with faint grain, dashed stitching, sag, creases at the hooks, riveted tabs, wavy flap edge.
  Depth of sag, waves and creases is estimated from photos A10, dl2/10, dl2/13.
- After the copy to live: types clean; seat and boot tests 33/33 (60 s limit).
  The cover test folds each rear seat and lifts each cushion past the cover, and checks it against the boot lining: no contact.
- No live edit is half made.

## Not checked
- The boot cover has NOT been seen on the live page. First try timed out while the page was still loading; the retry was stopped for this pause.
  Pictures come from my private copy of live, taken before the copy: `shot-seat/pair_cover.png` (photos left, model right).
- To retry: `node shot-seat/env/covm.mjs shot-seat/env/covl` (views dl10 and hook, port 5199).

## Remaining differences on the cover
- Grain is fainter than in the photos: stronger grain gave bright specks along the flap.
- The cassette rail is matt grey; in the photos it is glossy black.
- The flap's wave is shallower than in dl2/10.

## Ready, not started
- Nothing is waiting to be copied to live.

## Open
- When a06eb74d3c6d3455f's `<SeatFeet>` is live: delete `feet`/`foot()` from `build.ts`/`pose.ts`, point `feet.test.ts` at the new shapes, rerun seat tests. Stay out of `Seats.tsx` until they are done.
- a06eb74d3c6d3455f has not been told about the cover: by its formulas the middle of the sheet sags about 6 mm more than before (lowest about y 1.02); the flap's edge is no lower than before, apart from millimetre creases by the hooks.
- FIRST JOB when resumed: widen the rear seatback (request from a36921474d229e859, arrived during the pause; not started, not answered, and I have not checked the photo readings myself).
  - They will NOT build a return on the trim; the gap is to be closed from the seat side.
  - Their readings (A10, dl2/10): seatback's outer edge at |z| 0.649-0.654 at y about 0.72; ours ends at 0.595-0.597. If the back stands 40 mm further rearward, 0.63.
  - Below y 0.68 their trim over the wheel arch is at |z| 0.602, so the back must be narrower there. Whether the wide part folds past the trim is unknown: sweep test.
  - Black latch plate moves from the body to the seatback's rear face: |z| 0.594-0.608 to 0.644-0.659, lower edge y 0.74, rounded lower corner, bolt at |z| 0.625, y 0.755; top unclear. Loop crosses at y 0.81-0.82, |z| 0.616-0.676, so the plate probably surrounds the latch opening.
  - Pictures: `bootside/gap.jpg`, `bootside/c13zoom.jpg`.
  - Before going live: tell them the new width so they can recheck the gap, and whether their pad at z 0.652 round the loop should be flush.
- Side camera anchor: a369's version would move seats and hinge 80-90 mm back and 40 mm up; needs a known dimension.
- Seat differences already reported: front backrests less reclined than A9, pale cloth under the raised cushion, hinge cover edge about 25 mm high, cloth/dash brightness 1.13 against 0.85 in the photo.
- Pictures taken before loading ends show triangular patches in the paint; they go once loading finishes. Wait for `__batches.stats.pending === 0`.

## Files
- Old cover: `shot-seat/env/CargoCover.live.tsx` (to undo: put it back as `CargoCover.tsx`, remove `cover.ts` and `cover.test.ts`).
- Private copy: `shot-seat/floorprep/try` (port 5418, stopped; sync from live before reuse).

# Second turn, 2026-12-31 from 08:37 (READY, NOT LIVE; waits for the reviewer)
Copy: scratchpad/shot-seat/turn2 (src), port 5442; pairs in turn2/pairs; files as they were before: turn2/base.
Files to copy to live: interior/Seats.tsx, interior/Shell.tsx (rear belt's run only), interior/seats/{build,pose}.ts, tests seats/{feet,sweep,width}.test.ts (width is new).
- Backrest: outer edge from |z| 0.595 to 0.645. Photos A10 and dl2/10 give 0.644 to 0.656 (0.63 if the back stood 40 mm further rearward). Estimated: where it narrows at the foot.
- Not matched: the top corners narrow to 0.60 (photo 0.644), because this model's door seal and trims come in there; release handle 16 mm further in than the photo.
- Black latch plate on the seat with a slot; the body's loop is bare and turned square to the seatback. Plate thickness estimated.
- Rear belts hang between seat and door (photo A14), so the wider back folds past them.
- Loose head restraints lie at y 0.461 on the carpet (were 18.6 mm in it). The left one rises 55 mm only when lifted out: the centre belt's cover in the roof is above it.
- Unused front feet removed from build.ts. seats/feet.test.ts now only checks that; on the deletion list.
- Cloth against A9: not changed.
- Honda says the head restraints may stay on when folding (at their lowest); they do NOT have to come off. The card does it in that order.

### Second turn, after the reviewer's conditions (09:22) - READY, NOT LIVE
- Exact files: /tmp/claude-1000/s/755234418129/scratchpad/shot-seat/turn2/ready (checksums in sums.txt), built on live as of about 09:14. Originals: turn2/base.
- Black strip down the inner edge of each half (PHOTO A10), joint at 0.120 m left/right of centre; no light line through the gap.
- Loose restraints turned 7.1 deg to their resting angle (CALCULATED), each 0.25 mm above the boot carpet.
- Clash run repeated on this state (24 states, 11 fold stages): no new seat contact; restraint in the roof lining gone. tsc clean, 509/509 tests, folding from the card both ways, no console errors.
- Blue paint beside the folded seat and dark blotches on the luggage cover are on live too, not from this change. The paint is the rear door's inner skin (DoorInside) seen past the door trim.
- Known difference: the fold line in the carpet below the backrest sits higher than in A10 (old).
- Clash tool also lists glovebox against dash moulding, 35.7 mm (not seats; not looked into).
- Servers of mine still running: 5441, 5442, 5447.

### Backrest edge smoothed, merged onto live after the memory fix (10:08) - READY, NOT LIVE, waiting for the reviewer
- Files to copy now EIGHT: Seats.tsx, Shell.tsx, seats/{build,pose,upholstery}.ts, seats/{feet,sweep,width}.test.ts. Frozen in /tmp/claude-1000/s/755234418129/scratchpad/shot-seat/turn2/ready2 (replaces turn2/ready). Live checksums at the merge: turn2/live-at-merge.txt.
- Lower outer edge: one curve (PHOTO A14, its course EST) instead of two cut-backs. Latch plate's lower corner follows it; side panel over the latch starts 26 mm higher (EST).
- tsc clean, 509/509, folding both ways, 24-state clash run same as before the smoothing. Server of mine still running: 5449 (5441, 5442, 5447, 5448 stopped).

### LIVE since 10:08:38, confirmed by the reviewer
- Eight files copied; backup: /tmp/claude-1000/s/755234418129/scratchpad/shot-seat/turn2/backup-live-100838 (seven files; width.test.ts is new). tsc clean and 509/509 tests on live.
- All my servers are stopped.
- Later list: black cover beside the hinge arm (A14), where the carpeted board's corner shows; "Magic Seats" camera looks through the open doors, which cover half the seat; bare steel floor (frFloor, scene/frame/Lower.tsx) shows in the rear door opening near x -0.73, z 0.65: for whoever does carpet and sill trim; carpet fold line below the backrest sits higher than in A10.
- User's deletion list: src/scene/interior/seats/feet.test.ts.
