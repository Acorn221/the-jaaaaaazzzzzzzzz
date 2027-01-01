# Handover: chassis and cabin (a324347d2f2cc1cf1), 31 Dec 2026, about 02:58

Turn order: directly after the pedals (afe4441c731521f1d). Their edits to live chassis/geo.ts (slope end, SHAFT_HOLE) go in first.
Paths below are in this folder; the live tree is /home/acorn221/projects/experiments/engine_model/src.

## Live and complete (only chassis/Underbody.tsx was touched in this round)
- Canister vent hose moved outward at (-1.285, 0.836, -0.676), 7.9 mm further from the new boot trim. a36921474d229e859 was asked to confirm with their own scan.
- Filler pipe moved behind the rear wheel housing: 11.2 mm clear (breather 11.8), 2.5 and 5.4 mm under the rear rail. Rubber boot removed.
- No half-made live edits. The type check passed after each edit; the full test run and a live page check were not repeated.

## In my copy (copy/src), NOT live
Files are listed in mine.lst. The copy was rebased on live at about 02:37, src/ui/find again at about 02:44. Live may have moved since: compare first (golive.sh lists differences, base_src is the live state of 02:37).
- chassis/arch.ts, arch.test.ts: curved front wheel housing wall, one surface for steel, carpet (12 mm inside) and liner (3 mm outside). Replaces the kick block in Interior.tsx. Tyre clears steel by 14.4 mm and liner by 11.4 mm (70 mm bump, 60 mm rebound, full lock, points behind x 1.03 only). Card frWheelFront.
- frame/details.ts: ends of the front cross member, plates behind the front wheels with two bolts, plugs, sealer, small welds. Floor in four pieces, trim by area, no welds or sealer on phones.
- chassis/geo.ts: rib bands, cross ribs and side step from the photos; contains the pedal agent's two values as well.
- frame/floor.ts: hole j in the floor with a plug, gauge bracket removed, new small holes.
- heatPlates.ts: studs. Underbody.tsx: right under cover moved inboard of the rail (x .655 to .872, z .178 to .345).
- frame/lower.ts, Lower.tsx, lowerItems.ts, lower.test.ts, Chassis.tsx (liner cut to the wall), ui/find boxes and places (refind.py puts my entries back on a fresh live folder).
- wiring/Loom.tsx, BodyElectrics.tsx, loomShapes.ts: cabin end of the oxygen sensor lead and the fuse box under the dash hidden in the frame view. aa705690ef4fb1feb was asked to take all three live in their switch. Do not copy the wiring folder over live.

## Unverified last edits (made after the pictures; type check passed, NOTHING else run)
- floor.ts `outline` and `crease` calls that lay mesh edges on ribs, dishes and discs. Two measuring runs did not finish in 80 and 110 s, on a machine at load 180 and swapping, so it is not known whether the code is too slow or only the machine was. MEASURE THIS FIRST. A test of 12 crease steps alone took only 3 to 48 ms each, so those are not the slow part; the whole floorSheet() was never timed.
- ribs now start at x -0.236, under the member; gusset ring creased; liner edge refined; floor edge follows the wall's real curve.

## Open, in order
1. Black slit in the floor at about x .36 to .41, z -.63, beside the left seat mount. Cause not found.
2. Ragged rib ends and rings: check whether the edits above cure them. Jagged liner edge at the front end of the sill likewise.
3. Run tests: frame, chassis, ui, perf. Before these last edits all passed except three find entries that were not mine and are fixed in live. A full run at 5 s limits gives false timeouts; use --testTimeout 60000.
4. Views: foot.sh (own server on 5394, one browser run, shot/views_a324.mjs). Pictures of 02:48 are rib/s1.png and s2.png: footwells and frame view look right. The cameras `door` and `doorL` are useless (inside the open door).
5. Contact scan: fitc/run.sh static, once, on the final state. The last scan was stopped unfinished; its data folder is partial, so ray.py does not work until then.
6. Pairs beside photos (critic-cabin/dl2/23.jpg with view p23; rel/cmp26, 28, 30) to the review agent abbfd4d93517b465a. Go live on their approval.
7. After going live, tell: afe4441c731521f1d (then moves the accelerator to about z .45), a1968cce8f27e00c7 (rail without hole j and without the outer flange waits for my floor).
8. Then: rear footwell and front floor from inside with the seats removed; the final three-camera pairs; tsc, full tests, live console.

## Waiting on others
- Settled: a566248cd07c71898 changes no input, so the wall goes ahead as swept. Tyre listings (their report) give about 193 mm real section width on a 6 inch rim; the model draws 185, so count the 14 mm to the steel as about 10, and the 11 mm to the liner as about 7. Say so on the frWheelFront card. The 1 mm gap to the rail at x 1.40 to 1.50 stays open on their side.
- a06eb74d3c6d3455f may edit Shell.tsx (upper belt anchors) and Underbody.tsx (spare wheel). a36921474d229e859 changes rearFoot in Shell.tsx line 53 with the boot trim.
- a1968cce8f27e00c7: subPad.ts seats; my plates stop at z .454 ahead of x .905, not scanned against them. Painted sill: PAINTED_SILL in Shell.tsx and hiding `jamb` in ScreenPillar.tsx when approved.

## Evidence notes to keep
- Front pans show no lengthwise ribs in the photos. Rear: five left, four right. Depth and direction of the ribs are estimates.
- Hole j: the chart prints 63 mm below the base line; two photos show it in the floor, 8 to 24 mm below. Photos followed.
- Honda's pedal drawing shows an upright wall above the front slope (about x 1.016, unlabelled): open point, not drawn.
- The wall's exact face, lean and radii are estimates; the footwell photos only show that there is no box beside the pedal.

## State 31 Dec, about 03:25
- Copy merged with live (03:07). tsc clean, 277/277 tests. NOT live; pairs in send/ are with reviewer abbfd4d93517b465a.
- Wiring files are out of mine.lst (they belong to aa705690ef4fb1feb); my old versions are in for_aa70/.
- interior/Shell.tsx added to mine.lst (sill cover leg stepped along the floor slope: that was the black slit).
- floorSheet: 68.6k triangles, 1.3 s (live 99.9k, 1.8 s).
- Unfixed: ragged liner edge at the sill's front end; dark specks on the floor and notched holes in view frameTop (cause unknown).
- On approval: merge.sh again (live has moved in other people's files: parts.ts, fx/surface.ts, controls/cover.ts need checking), copy mine.lst + find entries, tsc, full tests with --testTimeout 60000, live console check, tell main the time.
- Then: lines climbing the bulkhead, about 35 mm to the passenger side (research/handover/00-NEXT.md).

## State 31 Dec, 03:45
- LIVE: floor and footwell walls (03:21), arch liner repair (03:30, chassis/liner.ts 03:34), bulkhead lines + brakePipes card + `lining` finish on the front arches (03:42). Backups: before_live_floor/, before_live_lines/.
- Next, in order: bluish carpet strip on the outer edge of both walls; passenger kick panel; white specks by the console (review/le_seat.png); loose sheet by the steering motor cable (review/lf_cab2.png); silencer width and tank shape against UK sources; ragged liner edge; specks and notched holes in frameTop; hole and grommet for the front left pipe at x 1.17, z -0.40.
- When running vitest look at the exit code and at FAIL lines, not only at the count of passed tests.

## Floor, sills and underside, second turn (31 Dec, from 11:54)
STATUS: LIVE since 13:21:18, confirmed by the reviewer in pictures. Backup of the 14 files: /tmp/claude-1000/s/755234418129/scratchpad/shot-chassis/t2/before_live_floor2. Earlier parts of this file are history.
Changed (14 files, list in t2/files.txt):
- interior/Shell.tsx: rear door sill trim (REAR_SILL, rearSill), new card rearSillTrim. Form: Honda's drawing KDAD01 and photo c11. EST: all sizes; clips not drawn.
- chassis/geo.ts: carpet ends at z 0.652 under the trims; rest(x, z, d, up): true offset from the pressed floor for pipes and leads.
- frame/floor.ts: toe board ends at the back wall of the manifold pocket (that was the loose sheet).
- chassis/rack/geo.ts: steering motor cable goes through the toe board's slope at x 1.043, z 0.108 (EST), not into the pocket.
- interior/kick.ts: on both sides the edge stops at the inside of the door seal along the sill and the rear end goes under the sill trim (EST).
- interior/kick.ts, ScreenPillar.tsx: passenger's kick moulding, mirror of the driver's without release (EST: that it mirrors).
- interior/dash/sensors.ts: airbag leads 4.8 mm, come down the tunnel at x 0.72, 0.7 mm or more below the carpet's face (EST route).
- chassis/Pipes.tsx, Underbody.tsx, heatPlates.ts: pipes, hoses and studs no longer rise through the floor; purge hose has fewer segments.
- data/parts.ts, missing/items.ts, ui/find/boxes.ts, places.ts: cards.
Checked and left alone:
- Rear silencer: UK part photos scaled on the listed 810 to 820 mm give about 310 long, about 200 across (+-10); model 312 x 190. The wide one is American.
- Tank: no photo of a UK tank from below found; shape rests on Honda's drawing and 42 litres.
- Front left brake pipe: hole cover and grommet were already there (bay/Bay.tsx pipeGrommets).
- "Notched" holes in the frame view: round holes in a roof bow plate, with a panel edge visible behind them.
- Liner at the sill's front end: clean from three angles.
Open: a hairline of light under the front part of the right rear seal, seen low from behind (camera -1.0, 0.8, 1.15): the sill trim lip was cut from 8.5 to 5 mm to stay out of the painted steel (18 mm into the jamb before); needs a lip that follows the steel. Airbag lead ends are loose at x -0.2, z +-0.64 (the wiring agent knows). airbag unit shows between console and brace from the footwell (dash agent's area); floor disc rings look slightly dashed in the frame view.
Tools: t2/pic.sh, t2/fit/run.sh (corrected clash tool on port 5394; needs fit/snap -> the copy it checks), t2/probes/*.test.ts (put in src/zz to run, and give the file name BEFORE --disable-console-intercept, or every test runs).
